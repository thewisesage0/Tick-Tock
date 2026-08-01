import { createFileRoute } from "@tanstack/react-router";
import { CustomCursor } from "@/components/CustomCursor";
import { SmoothScroll } from "@/components/SmoothScroll";
import { Nav } from "@/components/Nav";
import { Hero } from "@/components/Hero";
import { Marquee } from "@/components/Marquee";
import { Collection } from "@/components/Collection";
import { Story } from "@/components/Story";
import { TechGrid } from "@/components/TechGrid";
import { Footer } from "@/components/Footer";

export const Route = createFileRoute("/")({
  component: Landing,
});

function Landing() {
  return (
    <main className="relative min-h-screen text-white overflow-x-hidden">
      <SmoothScroll />
      <CustomCursor />
      <Nav />
      <Hero />
      <Marquee />
      <Collection />
      <Story />
      <TechGrid />
      <Footer />
    </main>
  );
}
