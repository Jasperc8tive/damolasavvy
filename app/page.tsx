import { Hero } from "@/components/sections/Hero";
import { LogoMarquee } from "@/components/sections/LogoMarquee";
import { StatementIntro } from "@/components/sections/StatementIntro";
import { Work } from "@/components/sections/Work";
import { Expertise } from "@/components/sections/Expertise";
import { Services } from "@/components/sections/Services";
import { StatementCraft } from "@/components/sections/StatementCraft";
import { Process } from "@/components/sections/Process";
import { TrustBand } from "@/components/sections/TrustBand";
import { Stories } from "@/components/sections/Stories";
import { Future } from "@/components/sections/Future";
import { Faq } from "@/components/sections/Faq";
import { Enquiry } from "@/components/sections/Enquiry";
import { Footer } from "@/components/sections/Footer";

/**
 * Homepage order follows the visitor's decision path:
 * who → trust → the difference → proof → what I do → how I work →
 * why me → what clients say → objections → enquiry → final CTA.
 */
export default function Home() {
  return (
    <>
      <Hero />
      <LogoMarquee />
      <StatementIntro />
      <Work />
      <Expertise />
      <Services />
      <StatementCraft />
      <Process />
      <TrustBand />
      <Stories />
      <Future />
      <Faq />
      <Enquiry />
      <Footer />
    </>
  );
}
