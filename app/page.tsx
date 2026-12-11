import { Experience } from "@/components/experience/Experience";
import { JsonLd } from "@/components/JsonLd";
import { Reveal } from "@/components/motion/Reveal";
import { AboutSection } from "@/components/sections/AboutSection";
import { ContactSection } from "@/components/sections/ContactSection";
import { CvSection } from "@/components/sections/CvSection";
import { ProjectsSection } from "@/components/sections/ProjectsSection";
import { ServicesSection } from "@/components/sections/ServicesSection";
import { SkillsSection } from "@/components/sections/SkillsSection";
import { Footer } from "@/components/site/Footer";
import { seo } from "@/lib/content";
import {
  featuredItemListJsonLd,
  professionalServiceJsonLd,
  projectsListJsonLd,
} from "@/lib/jsonld";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: { absolute: seo.titleDefault },
  description: seo.description,
  alternates: { canonical: "/" },
};

export default function HomePage() {
  return (
    <>
      <JsonLd data={[professionalServiceJsonLd(), featuredItemListJsonLd(), projectsListJsonLd()]} />
      <Experience />
      {/* Without JavaScript there is no 3D: skip straight to the sections. */}
      <noscript>
        <style>{"#loader,#scroll,.experience .panel,#topbar{display:none!important}"}</style>
      </noscript>
      <div className="flow">
        <Reveal>
          <AboutSection />
          <SkillsSection />
          <ProjectsSection />
          <ServicesSection />
          <CvSection />
          <ContactSection />
        </Reveal>
        <Footer />
      </div>
    </>
  );
}
