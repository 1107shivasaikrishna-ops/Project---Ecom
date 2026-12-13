// src/lib/excelExport.ts
// ---------------------------------------------------------------
// Export an array of orders to an Excel workbook (xlsx).
// ---------------------------------------------------------------
import * as XLSX from "xlsx";

type ExportOrder = {
  id: string;
  created_at: string;
  delivery_address?: string;
  total_amount: number;
  order_items?: any[]; // eslint-disable-line @typescript-eslint/no-explicit-any
};

export function exportOrdersToExcel(orders: ExportOrder[]): Buffer {
  const ws = XLSX.utils.json_to_sheet(
    orders.map((o) => {
      let customerName = "Website Customer";
      const details = o.delivery_address || "";  
      let phone = "Not Provided";
      let productsOrdered = "No items found";
      
      // Parse out data from delivery address string
      if (o.delivery_address) {
        const nameMatch = o.delivery_address.match(/Customer:\s*([^|]+)/);
        if (nameMatch && nameMatch[1]) {
          customerName = nameMatch[1].trim();
        }
        const phoneMatch = o.delivery_address.match(/Phone:\s*([^|]+)/);
        if (phoneMatch && phoneMatch[1]) {
          phone = phoneMatch[1].trim();
        }
      }

      // If online order, get products from order_items
      if (o.order_items && o.order_items.length > 0) {
        productsOrdered = o.order_items.map((item: any) => `${item.quantity}x ${item.products?.name || "Product"}`).join(", "); // eslint-disable-line @typescript-eslint/no-explicit-any
      } 
      // If offline order, the products are in the IN-STORE description
      else if (o.delivery_address?.includes("IN-STORE:")) {
        const storeMatch = o.delivery_address.match(/IN-STORE:\s*([^|]+)/);
        if (storeMatch && storeMatch[1]) {
          productsOrdered = storeMatch[1].trim();
        }
      }

      return {
        Date: new Date(o.created_at).toLocaleDateString(),
        Customer: customerName,
        "Phone Number": phone,
        Products: productsOrdered,
        Total: o.total_amount,
        "Raw Details (System)": details
      };
    })
  );
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, "Orders");
  return XLSX.write(wb, { type: "buffer", bookType: "xlsx" });
}
