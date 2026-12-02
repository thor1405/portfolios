import { SmoothScroll } from "@/components/providers/SmoothScroll";
import { Loader } from "@/components/sections/Loader";
import { Nav } from "@/components/sections/Nav";
import { Hero } from "@/components/sections/Hero";
import { About } from "@/components/sections/About";
import { Projects } from "@/components/sections/Projects";
import { HardwareLab } from "@/components/sections/HardwareLab";
import { TechEcosystem } from "@/components/sections/TechEcosystem";
import { Infrastructure } from "@/components/sections/Infrastructure";
import { Education } from "@/components/sections/Education";
import { Strengths } from "@/components/sections/Strengths";
import { Terminal } from "@/components/sections/Terminal";
import { Contact } from "@/components/sections/Contact";
import { Footer } from "@/components/sections/Footer";
import { Cursor } from "@/components/ui/Cursor";
import { Background } from "@/components/sections/Background";

export default function Home() {
  return (
    <SmoothScroll>
      <Loader />
      <Background />
      <Cursor />
      <Nav />
      <main id="main" className="relative z-10">
        <Hero />
        <About />
        <Projects />
        <HardwareLab />
        <TechEcosystem />
        <Infrastructure />
        <Education />
        <Strengths />
        <Terminal />
        <Contact />
      </main>
      <Footer />
    </SmoothScroll>
  );
}
