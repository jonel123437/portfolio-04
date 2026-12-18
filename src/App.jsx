import { useCallback, useEffect, useRef, useState } from "react";
import Lenis from "lenis";
import { setLenis } from "@/lib/scroll";
import { prefersReducedMotion } from "@/lib/intro";
import CustomCursor from "@/components/CustomCursor";
import ScrollProgress from "@/components/ScrollProgress";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import ScrollToTop from "@/components/ScrollToTop";
import LogoReveal from "@/components/LogoReveal";
import Hero from "@/components/sections/Hero";
import About from "@/components/sections/About";
import Skills from "@/components/sections/Skills";
import Projects from "@/components/sections/Projects";
import Contact from "@/components/sections/Contact";

export default function App() {
  const [introDone, setIntroDone] = useState(prefersReducedMotion());
  const lenisRef = useRef(null);
  const handleDone = useCallback(() => setIntroDone(true), []);

  // Inertia scrolling; it drives the normal page scroll, so scroll-linked animations keep working.
  useEffect(() => {
    if (prefersReducedMotion()) return;
    const lenis = new Lenis({ lerp: 0.1, anchors: false });
    lenisRef.current = lenis;
    setLenis(lenis);
    if (!introDone) lenis.stop();
    let frame;
    const raf = (time) => {
      lenis.raf(time);
      frame = requestAnimationFrame(raf);
    };
    frame = requestAnimationFrame(raf);
    return () => {
      cancelAnimationFrame(frame);
      setLenis(null);
      lenis.destroy();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (introDone) lenisRef.current?.start();
  }, [introDone]);

  return (
    <>
      <CustomCursor />
      <ScrollProgress />
      <Navbar visible={introDone} />
      <LogoReveal onDone={handleDone}>
        {(play) => <Hero play={play} />}
      </LogoReveal>
      <About />
      <Skills />
      <Projects />
      <Contact />
      <Footer />
      <ScrollToTop />
    </>
  );
}
