import { createFileRoute } from "@tanstack/react-router";
import { Footer } from "@/components/Footer";
import { Beat } from "@/components/home/Beat";
import { Heat } from "@/components/home/Heat";
import { LightsOff } from "@/components/home/LightsOff";
import { Opening } from "@/components/home/Opening";
import { Range } from "@/components/home/Range";
import { TakeApart } from "@/components/home/TakeApart";
import { Nav } from "@/components/Nav";

export const Route = createFileRoute("/")({ component: Home });

function Home() {
  return (
    <>
      <Nav />
      <main>
        <Opening />
        <TakeApart />
        <Heat />
        <Beat />
        <LightsOff />
        <Range />
      </main>
      <Footer />
    </>
  );
}
