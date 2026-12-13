import type { Metadata } from "next";
import BlogClientPage from "./BlogClientPage";

export const metadata: Metadata = {
  title: "News & Insights | Technology, Security & Enterprise IT Solutions",
  description:
    "Explore the latest insights on enterprise workstations, network infrastructure security, AMC maintenance contracts, and business IT automation from Srinivasa Computers Nizamabad.",
  openGraph: {
    title: "News & Insights | Srinivasa Computers",
    description:
      "Expert articles on high-performance PC hardware, CCTV security networks, and enterprise IT infrastructure.",
  },
};

export default function BlogPage() {
  return (
    <main className="bg-[#0A0A0A] min-h-screen text-white relative">
      <BlogClientPage />
    </main>
  );
}
