import { FinalCtaSection } from "@/components/home/final-cta-section";
import { HeroSection } from "@/components/home/hero-section";
import { HowItWorksSection } from "@/components/home/how-it-works-section";
import { UseCasesSection } from "@/components/home/use-cases-section";

export default function Home() {
  return (
    <div className="relative overflow-hidden">
      <div className="home-grid pointer-events-none absolute inset-0 opacity-40" />
      <HeroSection />
      <HowItWorksSection />
      <UseCasesSection />
      <FinalCtaSection />
    </div>
  );
}