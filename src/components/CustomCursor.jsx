import { useEffect, useState } from "react";
import { motion, useMotionValue, useSpring } from "framer-motion";
import { prefersReducedMotion } from "@/lib/intro";

const INTERACTIVE = "a, button, [role='button'], input, textarea, label";

// Ring that trails the pointer and grows over anything clickable. Fine pointers only.
export default function CustomCursor() {
  const [enabled] = useState(
    () =>
      !prefersReducedMotion() && window.matchMedia("(pointer: fine)").matches,
  );
  const [active, setActive] = useState(false);
  const [visible, setVisible] = useState(false);
  const x = useMotionValue(-100);
  const y = useMotionValue(-100);
  const sx = useSpring(x, { stiffness: 500, damping: 40, mass: 0.4 });
  const sy = useSpring(y, { stiffness: 500, damping: 40, mass: 0.4 });

  useEffect(() => {
    if (!enabled) return;
    const move = (e) => {
      x.set(e.clientX);
      y.set(e.clientY);
      setVisible(true);
      setActive(Boolean(e.target.closest?.(INTERACTIVE)));
    };
    const leave = () => setVisible(false);
    window.addEventListener("pointermove", move, { passive: true });
    document.addEventListener("pointerleave", leave);
    return () => {
      window.removeEventListener("pointermove", move);
      document.removeEventListener("pointerleave", leave);
    };
  }, [enabled, x, y]);

  if (!enabled) return null;

  return (
    <motion.div
      aria-hidden
      style={{
        x: sx,
        y: sy,
        position: "fixed",
        top: 0,
        left: 0,
        zIndex: 2000,
        pointerEvents: "none",
        translateX: "-50%",
        translateY: "-50%",
        borderRadius: "50%",
        border: "1.5px solid #fff",
        mixBlendMode: "difference",
      }}
      animate={{
        width: active ? 64 : 28,
        height: active ? 64 : 28,
        opacity: visible ? 1 : 0,
        backgroundColor: active ? "rgba(255,255,255,1)" : "rgba(255,255,255,0)",
      }}
      transition={{ type: "spring", stiffness: 300, damping: 24 }}
    />
  );
}
