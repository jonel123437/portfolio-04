import { motion, useScroll, useSpring } from "framer-motion";

// Thin bar along the top edge showing how far down the page you are.
export default function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 120, damping: 24 });
  return (
    <motion.div
      aria-hidden
      style={{
        scaleX,
        transformOrigin: "0 50%",
        position: "fixed",
        top: 0,
        left: 0,
        right: 0,
        height: 3,
        zIndex: 1400,
        background: "var(--mui-palette-text-primary)",
      }}
    />
  );
}
