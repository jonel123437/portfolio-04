import { useEffect, useMemo, useRef, useState } from "react";
import { Box } from "@mui/material";
import {
  motion,
  animate,
  useMotionValue,
  useMotionValueEvent,
  useTransform,
} from "framer-motion";
import { prefersReducedMotion } from "@/lib/intro";
import { FONT, WEIGHT, computeLayout, zoomAt } from "@/lib/introGeometry";

const DURATION = 1.8;
const SUBTITLE = "FULL-STACK DEVELOPER · SOFTWARE QA";

// Black cover with the name cut out. The first scroll gesture plays a timed zoom into the letter J
// that runs to the end on its own, then the page unlocks.
export default function LogoReveal({ children, onDone }) {
  const [play, setPlay] = useState(false);
  const [done, setDone] = useState(false);
  const [size, setSize] = useState(() => ({
    w: window.innerWidth,
    h: window.innerHeight,
  }));
  const started = useRef(false);
  const reduce = prefersReducedMotion();
  const progress = useMotionValue(0);
  const layout = useMemo(() => computeLayout(size.w, size.h), [size]);
  const layoutRef = useRef(layout);

  useEffect(() => {
    layoutRef.current = layout;
  }, [layout]);

  // Written straight to the SVG attribute so the zoom origin is exactly the J, not the element box.
  const zoomRef = useRef(null);
  useMotionValueEvent(progress, "change", (v) => {
    const layout = layoutRef.current;
    const { px, py } = layout;
    const { k, tx, ty } = zoomAt(layout, v);
    zoomRef.current?.setAttribute(
      "transform",
      `translate(${tx} ${ty}) scale(${k}) translate(${-px} ${-py})`,
    );
  });
  const coverOpacity = useTransform(progress, [0.96, 1], [1, 0]);
  const captionOpacity = useTransform(progress, [0, 0.1], [1, 0]);

  useEffect(() => {
    const onResize = () =>
      setSize({ w: window.innerWidth, h: window.innerHeight });
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  useEffect(() => {
    if (reduce) return;
    window.history.scrollRestoration = "manual";
    window.scrollTo(0, 0);
    document.documentElement.style.overflow = "hidden";

    const open = () => {
      if (started.current) return;
      started.current = true;
      animate(progress, 1, {
        duration: DURATION,
        ease: [0.5, 0, 0.25, 1],
        onComplete: () => {
          document.documentElement.style.overflow = "";
          setPlay(true);
          setDone(true);
          onDone?.();
        },
      });
    };

    const onWheel = (e) => e.deltaY > 0 && open();
    const onKey = (e) => {
      if (["ArrowDown", "PageDown", " ", "Enter"].includes(e.key)) {
        e.preventDefault();
        open();
      }
    };
    let touchY = null;
    const onTouchStart = (e) => (touchY = e.touches[0].clientY);
    const onTouchMove = (e) => {
      if (touchY !== null && touchY - e.touches[0].clientY > 8) open();
    };

    window.addEventListener("wheel", onWheel, { passive: true });
    window.addEventListener("keydown", onKey);
    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchmove", onTouchMove, { passive: true });
    window.__openIntro = open;
    return () => {
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchmove", onTouchMove);
      delete window.__openIntro;
      document.documentElement.style.overflow = "";
    };
  }, [reduce, progress, onDone]);

  if (reduce) return children(true);

  const { w, h } = size;
  const textProps = {
    fontFamily: FONT,
    fontWeight: WEIGHT,
    fontSize: layout.fs,
  };

  return (
    <>
      {children(play)}

      {!done && (
        <motion.div
          aria-hidden
          style={{
            opacity: coverOpacity,
            position: "fixed",
            inset: 0,
            zIndex: 1300,
            pointerEvents: "none",
          }}
        >
          <svg
            width="100%"
            height="100%"
            viewBox={`0 0 ${w} ${h}`}
            style={{ display: "block" }}
          >
            <defs>
              <mask
                id="name-cutout"
                maskUnits="userSpaceOnUse"
                x="0"
                y="0"
                width={w}
                height={h}
              >
                <rect width={w} height={h} fill="white" />
                <g ref={zoomRef}>
                  {layout.placed.map((l) => (
                    <text
                      key={l.text}
                      x={l.x}
                      y={l.y}
                      fill="black"
                      {...textProps}
                    >
                      {l.text}
                    </text>
                  ))}
                </g>
              </mask>
              <pattern
                id="intro-grid"
                width="48"
                height="48"
                patternUnits="userSpaceOnUse"
              >
                <path
                  d="M 48 0 H 0 V 48"
                  fill="none"
                  strokeWidth="1"
                  style={{ stroke: "var(--mui-palette-background-default)" }}
                />
              </pattern>
            </defs>
            <g mask="url(#name-cutout)">
              <rect
                width={w}
                height={h}
                style={{ fill: "var(--mui-palette-text-primary)" }}
              />
              <rect
                width={w}
                height={h}
                fill="url(#intro-grid)"
                opacity="0.14"
              />
            </g>
            <motion.g style={{ opacity: captionOpacity }}>
              <text
                x={w / 2}
                y={layout.subY}
                textAnchor="middle"
                fontFamily={FONT}
                fontSize={layout.subSize}
                fontWeight={600}
                letterSpacing={layout.subSize * layout.subSpacing}
                opacity="0.7"
                style={{ fill: "var(--mui-palette-background-default)" }}
              >
                {SUBTITLE}
              </text>
            </motion.g>
          </svg>

          <motion.div style={{ opacity: captionOpacity }}>
            <Box
              component="button"
              type="button"
              onClick={() => window.__openIntro?.()}
              sx={{
                position: "absolute",
                left: "50%",
                bottom: 28,
                transform: "translateX(-50%)",
                border: 0,
                background: "none",
                cursor: "pointer",
                pointerEvents: "auto",
                color: "background.default",
                opacity: 0.7,
                fontWeight: 600,
                textTransform: "uppercase",
                letterSpacing: "0.2em",
                fontSize: { xs: "0.8rem", sm: "0.85rem" },
                animation: "introNudge 1.8s ease-in-out infinite",
                "@keyframes introNudge": {
                  "0%, 100%": { transform: "translate(-50%, 0)" },
                  "50%": { transform: "translate(-50%, 6px)" },
                },
              }}
            >
              Scroll to open
            </Box>
          </motion.div>
        </motion.div>
      )}
    </>
  );
}
