// src/lib/invoice.ts
// ---------------------------------------------------------------
// Generates a PDF invoice or shipping label for a given order.
// ---------------------------------------------------------------
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import { supabase } from "./supabaseClient";

type OrderItem = {
  id: string;
  product_name: string;
  quantity: number;
  price: number;
};

type Order = {
  id: string;
  created_at: string;
  total_amount: number;
  customer_name: string;
  customer_email: string;
  customer_phone?: string;
  delivery_address: string;
  items: OrderItem[];
  gstin?: string;
  is_corporate?: boolean;
};

// Row shapes returned by Supabase (only the fields used below)
type ProductRow = {
  id: string | number;
  name: string;
};

type OrderItemRow = {
  id: string;
  product_id: string | number;
  quantity: number;
  price_at_purchase?: number | string | null;
  price?: number | string | null;
};

export async function generateInvoicePdf(orderId: string): Promise<ArrayBuffer> {
  // fetch order + items
  const { data: orderData, error: orderError } = await supabase
    .from("orders")
    .select("*, order_items(*)")
    .eq("id", orderId)
    .single();
  if (orderError) throw orderError;

  let customerName = "Walk-in Customer";
  let customerEmail = "";
  let customerPhone = "";
  let orderGstin = "";
  let isCorporate = false;
  let items = [];

  const isStorePurchase = orderData.delivery_address && orderData.delivery_address.includes("IN-STORE:");

  if (isStorePurchase) {
    const nameMatch = orderData.delivery_address.match(/Customer:\s*([^|]+)/);
    if (nameMatch && nameMatch[1]) {
      customerName = nameMatch[1].trim();
    }
    const phoneMatch = orderData.delivery_address.match(/Phone:\s*([^|]+)/);
    if (phoneMatch && phoneMatch[1]) {
      customerPhone = phoneMatch[1].trim();
      customerEmail = `Phone: ${customerPhone}`;
    }

    const storeMatch = orderData.delivery_address.match(/IN-STORE:\s*([^|]+)/);
    const description = storeMatch && storeMatch[1] ? storeMatch[1].trim() : "Store Purchase";

    items = [{
      id: "manual",
      product_name: description,
      quantity: 1,
      price: Number(orderData.total_amount)
    }];
  } else {
    if (orderData.customer_id) {
      const { data: customerData } = await supabase
        .from("customers")
        .select("full_name, email, phone, company_name, gstin, is_corporate")
        .eq("id", orderData.customer_id)
        .single();
      if (customerData) {
        isCorporate = customerData.is_corporate || false;
        customerName = isCorporate && customerData.company_name
          ? customerData.company_name
          : customerData.full_name || "Customer";
        customerEmail = customerData.email || "";
        customerPhone = customerData.phone || "";
        orderGstin = customerData.gstin || "";
      }
    }

    // Fetch all products to map names
    const { data: productsData } = await supabase
      .from("products")
      .select("id, name");
    
    const productMap = new Map();
    if (productsData) {
      productsData.forEach((p: ProductRow) => {
        productMap.set(p.id, p.name);
      });
    }

    items = orderData.order_items.map((it: OrderItemRow) => ({
      id: it.id,
      product_name: productMap.get(it.product_id) || `Product ${String(it.product_id).substring(0,8) || ""}`,
      quantity: it.quantity,
      price: Number(it.price_at_purchase || it.price || 0),
    }));
  }

  const order: Order = {
    id: orderData.id,
    created_at: orderData.created_at,
    total_amount: Number(orderData.total_amount),
    customer_name: customerName,
    customer_email: customerEmail,
    customer_phone: customerPhone,
    delivery_address: orderData.delivery_address || "",
    items,
    gstin: orderGstin,
    is_corporate: isCorporate,
  };

  const doc = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: "a4"
  });

  // 1. Draw Outer Border (Black frame, thin)
  doc.setDrawColor(0);
  doc.setLineWidth(0.3);
  doc.rect(8, 8, 194, 281);

  // 2. Header Content
  doc.setFillColor(218, 37, 29);
  doc.rect(12, 13, 10, 10, "F");
  doc.setFont("helvetica", "bold");
  doc.setFontSize(14);
  doc.setTextColor(255, 255, 255);
  doc.text("SC", 17, 20, { align: "center" });

  doc.setTextColor(218, 37, 29);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(22);
  doc.text("Srinivasa Computers", 25, 18);

  doc.setFillColor(218, 37, 29);
  doc.rect(25, 21, 38, 5.5, "F");
  doc.setFontSize(8);
  doc.setTextColor(255, 255, 255);
  doc.text("SALES & SERVICE", 27, 25);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  doc.setTextColor(0);
  doc.text("S.R. Mallaiah Complex, Beside Kapila Hotel,", 104, 15);
  doc.text("Hyderabad Road, Nizamabad-503 001", 104, 19);
  doc.text("E-mail: srinivasacomputers@hotmail.com", 104, 23);

  doc.setFont("helvetica", "bold");
  doc.text("Cell: 94405 02488", 198, 15, { align: "right" });
  doc.text("GSTIN: 36AOJPB9456L1ZG", 198, 19, { align: "right" });

  doc.setDrawColor(0);
  doc.setLineWidth(0.2);
  doc.line(8, 29, 202, 29);

  // 3. TAX INVOICE Badge
  doc.rect(90, 31, 30, 7);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(10);
  doc.text("TAX INVOICE", 105, 36, { align: "center" });

  // 4. Customer and Order Metadata Row
  doc.setFontSize(10);
  doc.setFont("helvetica", "bold");
  doc.text("M/s.", 12, 48);
  doc.setFont("helvetica", "normal");
  doc.text(order.customer_name, 22, 48);
  doc.line(21, 49, 135, 49);

  if (order.gstin) {
    doc.setFont("helvetica", "bold");
    doc.setFontSize(8.5);
    doc.text(`Client GSTIN: ${order.gstin}`, 12, 53);
  }

  doc.setFont("helvetica", "bold");
  doc.setFontSize(10);
  doc.text("No.:", 145, 44);
  doc.setTextColor(218, 37, 29);
  doc.text(order.id.slice(0, 8).toUpperCase(), 158, 44);
  doc.setTextColor(0);

  doc.setFont("helvetica", "bold");
  doc.text("Date:", 145, 51);
  doc.setFont("helvetica", "normal");
  const orderDate = new Date(order.created_at).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric"
  });
  doc.text(orderDate, 158, 51);

  doc.line(8, 56, 202, 56);

  const tableColumn = [
    "S.No.",
    "Description of Item",
    "Model No. / Sr. No.",
    "Qty.",
    "Rate",
    "Amount"
  ];

  const tableRows = order.items.map((item, index) => [
    (index + 1).toString(),
    item.product_name,
    "-",
    item.quantity.toString(),
    `Rs. ${item.price.toLocaleString("en-IN")}`,
    `Rs. ${(item.quantity * item.price).toLocaleString("en-IN")}`
  ]);

  // Calculate GST Breakdown
  // Standard Indian GST rate for electronics/CCTV: 18% (CGST 9% + SGST 9%)
  const gstRate = 0.18;
  const subtotalPrice = order.total_amount;
  const taxableValue = subtotalPrice / (1 + gstRate);
  const cgst = taxableValue * 0.09;
  const sgst = taxableValue * 0.09;

  autoTable(doc, {
    startY: 58,
    head: [tableColumn],
    body: tableRows,
    theme: "grid",
    margin: { left: 8, right: 8 },
    headStyles: {
      fillColor: [255, 255, 255],
      textColor: [0, 0, 0],
      fontStyle: "bold",
      lineColor: [0, 0, 0],
      lineWidth: 0.2,
      halign: "center",
      valign: "middle",
    },
    bodyStyles: {
      textColor: [0, 0, 0],
      lineColor: [0, 0, 0],
      lineWidth: 0.2,
      valign: "middle",
    },
    styles: {
      fontSize: 9,
      cellPadding: 3,
    },
    columnStyles: {
      0: { cellWidth: 12, halign: "center" },
      1: { cellWidth: 80, halign: "left" },
      2: { cellWidth: 35, halign: "left" },
      3: { cellWidth: 12, halign: "center" },
      4: { cellWidth: 26, halign: "right" },
      5: { cellWidth: 29, halign: "right" },
    },
    foot: [
      ["", "Taxable Value (Subtotal Excl. GST)", "", "", "", `Rs. ${taxableValue.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`],
      ["", "Central GST (CGST @ 9.0%)", "", "", "", `Rs. ${cgst.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`],
      ["", "State GST (SGST @ 9.0%)", "", "", "", `Rs. ${sgst.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`],
      ["", "GRAND TOTAL (INCL. GST)", "", "", "", `Rs. ${order.total_amount.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`]
    ],
    footStyles: {
      fillColor: [255, 255, 255],
      textColor: [0, 0, 0],
      fontStyle: "bold",
      lineColor: [0, 0, 0],
      lineWidth: 0.2,
      halign: "right",
    }
  });

  const brandY = 240;
  doc.setDrawColor(0);
  doc.setLineWidth(0.2);
  doc.circle(20, brandY, 5);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(8);
  doc.text("DELL", 20, brandY + 1, { align: "center" });

  doc.circle(42, brandY, 5);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  doc.text("hp", 42, brandY + 1, { align: "center" });

  doc.setFont("helvetica", "bold");
  doc.setFontSize(10);
  doc.text("lenovo", 64, brandY + 1.5, { align: "center" });

  doc.setFont("helvetica", "bold");
  doc.setFontSize(10);
  doc.text("COMPAQ", 92, brandY + 1.5, { align: "center" });

  const termsY = 252;
  doc.setFontSize(7);
  doc.setFont("helvetica", "bold");
  doc.text("Terms:", 12, termsY);
  doc.setFont("helvetica", "normal");
  doc.text("1. No returns or physical damages.", 12, termsY + 4);
  doc.text("2. Goods once sold cannot be taken back.", 12, termsY + 8);
  doc.text("3. Not responsible for software conflicts, installations & data loss.", 12, termsY + 12);
  doc.text("4. Requested to avail toll-free no.s of companies for service & warranty.", 12, termsY + 16);

  const sigY = 270;
  doc.setFontSize(9);
  doc.setFont("helvetica", "bold");
  doc.text("Signature of Customer", 95, sigY + 6, { align: "center" });
  doc.line(75, sigY + 2, 115, sigY + 2);

  doc.setTextColor(218, 37, 29);
  doc.setFont("helvetica", "bold");
  doc.text("For: Srinivasa Computers", 195, sigY, { align: "right" });
  doc.setTextColor(0);
  doc.setFont("helvetica", "normal");
  doc.text("Authorized Signatory", 195, sigY + 6, { align: "right" });

  return doc.output("arraybuffer");
}

export async function generateShippingLabelPdf(orderId: string): Promise<ArrayBuffer> {
  const { data: orderData, error: orderError } = await supabase
    .from("orders")
    .select("*")
    .eq("id", orderId)
    .single();
  if (orderError) throw orderError;

  let customerName = "Walk-in Customer";
  let customerPhone = "";
  let isCorporate = false;

  if (orderData.customer_id) {
    const { data: customerData } = await supabase
      .from("customers")
      .select("full_name, phone, company_name, is_corporate")
      .eq("id", orderData.customer_id)
      .single();
    if (customerData) {
      isCorporate = customerData.is_corporate || false;
      customerName = isCorporate && customerData.company_name
        ? customerData.company_name
        : customerData.full_name || "Customer";
      customerPhone = customerData.phone || "";
    }
  }

  // Create an A6 Shipping Label
  const doc = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: "a6"
  });

  // Border Frame
  doc.setDrawColor(0);
  doc.setLineWidth(0.4);
  doc.rect(4, 4, 97, 140);

  // Header Title
  doc.setFillColor(218, 37, 29);
  doc.rect(4, 4, 97, 14, "F");
  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.text("SRINIVASA COMPUTERS - SHIP LABEL", 52.5, 13, { align: "center" });

  doc.setTextColor(0);
  doc.setFontSize(8);

  // Sender details
  doc.setFont("helvetica", "bold");
  doc.text("SHIP FROM:", 6, 25);
  doc.setFont("helvetica", "normal");
  doc.text("Srinivasa Computers", 6, 29);
  doc.text("S.R. Mallaiah Complex, Beside Kapila Hotel,", 6, 33);
  doc.text("Hyderabad Road, Nizamabad, TS, 503001", 6, 37);
  doc.text("Ph: 9440502488", 6, 41);

  doc.setDrawColor(180);
  doc.setLineWidth(0.2);
  doc.line(6, 45, 99, 45);

  // Recipient details
  doc.setFont("helvetica", "bold");
  doc.setFontSize(9);
  doc.text("SHIP TO:", 6, 52);
  doc.setFontSize(10);
  doc.text(customerName, 6, 57);
  
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8.5);
  // Break address into multiple lines for safety
  const addressText = orderData.delivery_address || "No Address Provided";
  const addressLines = doc.splitTextToSize(addressText, 90);
  let addrY = 62;
  addressLines.forEach((line: string) => {
    doc.text(line, 6, addrY);
    addrY += 4.5;
  });

  if (customerPhone) {
    doc.setFont("helvetica", "bold");
    doc.text(`Phone: ${customerPhone}`, 6, addrY + 2);
    addrY += 5;
  }

  // Geolocation if coordinates exist
  if (orderData.latitude && orderData.longitude) {
    doc.setFont("helvetica", "italic");
    doc.setFontSize(7.5);
    doc.text(`Coordinates: ${orderData.latitude}, ${orderData.longitude}`, 6, addrY + 3);
    addrY += 6;
  }

  doc.setDrawColor(0);
  doc.setLineWidth(0.3);
  doc.line(4, 110, 101, 110);

  // Barcode simulation
  const barcodeY = 114;
  const barcodeX = 15;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(8.5);
  doc.text(`ORDER ID: ${orderData.id.slice(0, 12).toUpperCase()}`, 52.5, barcodeY + 16, { align: "center" });

  // Draw simulation bars
  let currX = barcodeX;
  doc.setFillColor(0, 0, 0);
  const codeStr = orderData.id.toUpperCase().replace(/[^A-Z0-9]/g, "");
  for (let i = 0; i < 15; i++) {
    const val = (codeStr.charCodeAt(i % codeStr.length) % 4) + 1;
    doc.rect(currX, barcodeY, 0.6 * val, 12, "F");
    currX += 0.6 * val + 0.8;
  }

  // Footer Tagline
  doc.setFont("helvetica", "normal");
  doc.setFontSize(6.5);
  doc.text("Thank you for shopping at Srinivasa Computers Nizamabad!", 52.5, 141, { align: "center" });

  return doc.output("arraybuffer");
}