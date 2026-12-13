import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Contact Srinivasa Computers | Best Computer Shop in Nizamabad, Telangana",
  description:
    "Visit Srinivasa Computers at Pragati Nagar, Nizamabad. Call +91-8500027924 for best laptops, pc computers, cash counting machines, CCTV cameras, gaming PCs & IT services. Open Mon-Sat 10 AM to 9 PM.",
  keywords: [
    "Srinivasa Computers contact", "Srinivasa Computers phone number",
    "Srinivasa Computers address", "Srinivasa Computers Nizamabad",
    "computer shop Nizamabad", "laptop store Nizamabad", "computer store near me Nizamabad",
    "best computer shop Pragati Nagar", "computer dealer Nizamabad",
    "laptop shop near me Nizamabad", "IT shop Telangana",
  ],
  openGraph: {
    title: "Contact Srinivasa Computers | Best Computer Shop in Nizamabad",
    description: "Visit us at Pragati Nagar, Nizamabad. Call +91-8500027924 for laptops, pcs, CCTV cameras & more. Open Mon-Sat 10 AM - 9 PM.",
    url: "https://srinivasa-computers.com/contact",
    images: [{ url: "/images/store-front.jpg", width: 1200, height: 630, alt: "Srinivasa Computers Storefront Nizamabad" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Contact Srinivasa Computers | Nizamabad",
    description: "Visit Srinivasa Computers at Pragati Nagar, Nizamabad. Call +91-8500027924. Open Mon-Sat 10 AM - 9 PM.",
    images: ["/images/store-front.jpg"],
  }
};

export default function ContactLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <div>{children}</div>;
}
