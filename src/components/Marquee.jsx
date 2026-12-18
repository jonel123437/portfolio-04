import { useRef } from "react";
import {
  motion,
  useAnimationFrame,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform,
  useVelocity,
} from "framer-motion";

const wrap = (min, max, v) => {
  const range = max - min;
  return ((((v - min) % range) + range) % range) + min;
};

// Endless text strip that speeds up (and reverses) with scroll velocity.
export default function Marquee({ items, baseSpeed = 2 }) {
  const baseX = useMotionValue(0);
  const { scrollY } = useScroll();
  const velocity = useSpring(useVelocity(scrollY), {
    damping: 50,
    stiffness: 400,
  });
  const factor = useTransform(velocity, [-2000, 0, 2000], [-4, 0, 4], {
    clamp: false,
  });
  const direction = useRef(1);
  const x = useTransform(baseX, (v) => `${wrap(-25, 0, v)}%`);

  useAnimationFrame((_, delta) => {
    const f = factor.get();
    if (f < 0) direction.current = -1;
    else if (f > 0) direction.current = 1;
    baseX.set(
      baseX.get() +
        direction.current * baseSpeed * (delta / 1000) * (1 + Math.abs(f)),
    );
  });

  const row = items.map((item) => (
    <span key={item} style={{ display: "inline-flex", alignItems: "center" }}>
      {item}
      <span style={{ margin: "0 1.5rem", opacity: 0.4 }}>✦</span>
    </span>
  ));

  return (
    <div style={{ overflow: "hidden", whiteSpace: "nowrap" }}>
      <motion.div style={{ x, display: "inline-block" }}>
        {[0, 1, 2, 3].map((i) => (
          <span key={i} style={{ display: "inline-block" }}>
            {row}
          </span>
        ))}
      </motion.div>
    </div>
  );
}
