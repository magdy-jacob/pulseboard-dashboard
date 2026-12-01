import { LandingNavbar } from "@/components/landing/LandingNavbar";
import { ProvablyHero } from "@/components/landing/ProvablyHero";
import { TechMarquee } from "@/components/landing/TechMarquee";
import { ProjectBento } from "@/components/landing/ProjectBento";
import { AnimatedBeamFlow } from "@/components/landing/AnimatedBeamFlow";
import { InteractivePreview } from "@/components/landing/InteractivePreview";
import { HighlightsGrid } from "@/components/landing/HighlightsGrid";
import { MotionFooter } from "@/components/landing/MotionFooter";

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-zinc-50 text-zinc-900 dark:bg-zinc-950 dark:text-zinc-100">
      <LandingNavbar />
      <main>
        <ProvablyHero />
        <TechMarquee />
        <ProjectBento />
        <AnimatedBeamFlow />
        <InteractivePreview />
        <HighlightsGrid />
      </main>
      <MotionFooter />
    </div>
  );
}
