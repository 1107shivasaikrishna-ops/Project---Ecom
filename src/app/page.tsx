import Section1Hero from "@/components/home/Section1Hero";
import Section2TrustBar from "@/components/home/Section2TrustBar";
import Section3FeaturedProducts from "@/components/home/Section3FeaturedProducts";
import Section4WhyChooseUs from "@/components/home/Section4WhyChooseUs";
import Section5Categories from "@/components/home/Section5Categories";
import Section6Story from "@/components/home/Section6Story";
import Section7Services from "@/components/home/Section7Services";
import Section8Statistics from "@/components/home/Section8Statistics";
import Section9Testimonials from "@/components/home/Section9Testimonials";
import Section10Showcase from "@/components/home/Section10Showcase";
import Section11Brands from "@/components/home/Section11Brands";
import Section12FAQ from "@/components/home/Section12FAQ";
import Section13Insights from "@/components/home/Section13Insights";
import Section14CTA from "@/components/home/Section14CTA";

const faqs = [
  {
    question: "Do you offer enterprise-level AMC (Annual Maintenance Contracts)?",
    answer: "Yes, we provide comprehensive AMC services tailored for businesses of all sizes. Our contracts include proactive monitoring, guaranteed response times, and preventative hardware maintenance to ensure zero downtime."
  },
  {
    question: "Are your products covered under official brand warranties?",
    answer: "Absolutely. As authorized partners for major brands like HP, Dell, Lenovo, and Apple, all our products come with full manufacturer warranties. We also assist with warranty claims directly."
  },
  {
    question: "Can you design custom networking infrastructures?",
    answer: "Yes, our certified engineers specialize in designing, deploying, and securing enterprise networking environments, including server setups, structured cabling, and advanced CCTV integrations."
  },
  {
    question: "Do you provide on-site repair services?",
    answer: "Yes, for our enterprise clients and AMC partners, we provide rapid on-site diagnostics and repair services to minimize operational disruptions."
  }
];

export default function Home() {
  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "mainEntity": faqs.map((faq) => ({
      "@type": "Question",
      "name": faq.question,
      "acceptedAnswer": {
        "@type": "Answer",
        "text": faq.answer
      }
    }))
  };

  return (
    <div className="bg-[var(--surface-a)] text-white min-h-screen relative">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />
      <Section1Hero />
      <Section2TrustBar />
      <Section3FeaturedProducts />
      <Section4WhyChooseUs />
      <Section5Categories />
      <Section6Story />
      <Section7Services />
      <Section8Statistics />
      <Section9Testimonials />
      <Section10Showcase />
      <Section11Brands />
      <Section12FAQ />
      <Section13Insights />
      <Section14CTA />
    </div>
  );
}
