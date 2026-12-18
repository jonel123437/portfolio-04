import { useLayoutEffect, useRef, useState } from "react";
import { Box, Typography } from "@mui/material";
import { motion, useScroll, useTransform } from "framer-motion";

// The footer sits fixed behind the page, and the page lifts away to uncover it as you reach the end.
export default function Footer() {
  const ref = useRef(null);
  const wrapRef = useRef(null);
  const wordRef = useRef(null);
  const [size, setSize] = useState(0);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end end"],
  });
  const wordY = useTransform(scrollYProgress, [0, 1], ["35%", "0%"]);
  const wordOpacity = useTransform(scrollYProgress, (v) =>
    Math.min(1, Math.max(0, (v - 0.1) / 0.6)),
  );
  const noteOpacity = useTransform(scrollYProgress, (v) =>
    Math.min(1, Math.max(0, (v - 0.5) / 0.4)),
  );

  useLayoutEffect(() => {
    const fit = () => {
      const wrap = wrapRef.current;
      const word = wordRef.current;
      if (!wrap || !word) return;
      const holder = word.parentElement;
      const current = parseFloat(getComputedStyle(holder).fontSize);
      const perPx = word.getBoundingClientRect().width / current;
      setSize((wrap.clientWidth * 0.94) / perPx);
    };
    fit();
    document.fonts?.ready.then(fit);
    window.addEventListener("resize", fit);
    return () => window.removeEventListener("resize", fit);
  }, []);

  return (
    <Box
      ref={ref}
      component="footer"
      sx={{ position: "relative", height: "75vh", clipPath: "inset(0)" }}
    >
      <Box
        sx={{
          position: "fixed",
          bottom: 0,
          left: 0,
          right: 0,
          height: "75vh",
          bgcolor: "text.primary",
          color: "background.default",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          overflow: "hidden",
          "&::before": {
            content: '""',
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            height: 4,
            background:
              "linear-gradient(90deg, var(--mui-palette-accent-from), var(--mui-palette-accent-to))",
          },
        }}
      >
        <Box
          component={motion.div}
          style={{ opacity: noteOpacity }}
          sx={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "flex-start",
            flexWrap: "wrap",
            gap: 3,
            px: { xs: 3, md: 8 },
            pt: { xs: 6, md: 9 },
          }}
        >
          <Typography
            sx={{
              maxWidth: 420,
              fontSize: { xs: "1.1rem", md: "1.4rem" },
              fontWeight: 700,
              lineHeight: 1.3,
            }}
          >
            Thanks for scrolling all the way down. Let's make something good.
          </Typography>
        </Box>

        <Box ref={wrapRef}>
          <Typography
            component={motion.div}
            style={{
              y: wordY,
              opacity: wordOpacity,
              fontSize: size || undefined,
            }}
            sx={{
              fontWeight: 800,
              letterSpacing: "-0.02em",
              lineHeight: 0.85,
              whiteSpace: "nowrap",
              textAlign: "center",
              userSelect: "none",
            }}
          >
            <span ref={wordRef} style={{ display: "inline-block" }}>
              JONEL ESCARAN
            </span>
          </Typography>
          <Typography
            component={motion.div}
            style={{ opacity: noteOpacity }}
            variant="body2"
            sx={{ textAlign: "center", opacity: 0.6, py: 3 }}
          >
            © {new Date().getFullYear()} Jonel Escaran. All rights reserved.
          </Typography>
        </Box>
      </Box>
    </Box>
  );
}
