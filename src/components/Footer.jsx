import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Box, Typography } from "@mui/material";
import { motion, useScroll, useTransform } from "framer-motion";
import { scrollToSection } from "@/lib/scroll";

const pages = [
  ["Home", "#hero"],
  ["About", "#about"],
  ["Skills", "#skills"],
  ["Projects", "#projects"],
  ["Contact", "#contact"],
];
const socials = [
  ["LinkedIn", "https://www.linkedin.com/in/jonel-escaran-5939942b1/"],
  ["GitHub", "https://github.com/jonel123437"],
  ["Facebook", "https://www.facebook.com/jonelescaran13"],
];

const go = (e, id) => {
  e.preventDefault();
  scrollToSection(id);
};

function Heading({ children }) {
  return (
    <Box
      sx={{
        fontSize: "0.7rem",
        fontWeight: 700,
        letterSpacing: "0.24em",
        textTransform: "uppercase",
        opacity: 0.5,
        mb: 1.5,
      }}
    >
      {children}
    </Box>
  );
}

function FooterLink({ children, ...props }) {
  return (
    <Box
      component="a"
      {...props}
      sx={{
        display: "table",
        color: "inherit",
        textDecoration: "none",
        fontWeight: 600,
        py: 0.4,
        opacity: 0.75,
        backgroundImage:
          "linear-gradient(90deg, var(--mui-palette-accent-from), var(--mui-palette-accent-to))",
        backgroundRepeat: "no-repeat",
        backgroundPosition: "0 100%",
        backgroundSize: "0% 2px",
        transition: "background-size 0.35s ease, opacity 0.2s ease",
        "&:hover": { opacity: 1, backgroundSize: "100% 2px" },
      }}
    >
      {children}
    </Box>
  );
}

const manilaTime = () =>
  new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Manila",
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date());

// The footer sits fixed behind the page, and the page lifts away to uncover it as you reach the end.
export default function Footer() {
  const ref = useRef(null);
  const wrapRef = useRef(null);
  const wordRef = useRef(null);
  const [size, setSize] = useState(0);
  const [time, setTime] = useState(manilaTime);

  useEffect(() => {
    const t = setInterval(() => setTime(manilaTime()), 30000);
    return () => clearInterval(t);
  }, []);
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
      sx={{ position: "relative", height: "100vh", clipPath: "inset(0)" }}
    >
      <Box
        sx={{
          position: "fixed",
          bottom: 0,
          left: 0,
          right: 0,
          height: "100vh",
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
          sx={{ px: { xs: 3, md: 8 }, pt: { xs: 12, md: 15 } }}
        >
          <Typography
            sx={{
              maxWidth: 640,
              fontSize: { xs: "1.6rem", md: "clamp(2rem, 3.4vw, 3.2rem)" },
              fontWeight: 800,
              letterSpacing: "-0.03em",
              lineHeight: 1.1,
            }}
          >
            Thanks for scrolling all the way down. Let's make something good.
          </Typography>

          <Box
            sx={{
              display: "flex",
              flexWrap: "wrap",
              gap: { xs: 4, md: 9 },
              mt: { xs: 4, md: 6 },
            }}
          >
            <Box>
              <Heading>Navigate</Heading>
              {pages.map(([label, id]) => (
                <FooterLink key={id} href={id} onClick={(e) => go(e, id)}>
                  {label}
                </FooterLink>
              ))}
            </Box>
            <Box>
              <Heading>Connect</Heading>
              {socials.map(([label, href]) => (
                <FooterLink
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {label} &#8599;
                </FooterLink>
              ))}
            </Box>
            <Box>
              <Heading>Status</Heading>
              <Box
                sx={{
                  display: "flex",
                  alignItems: "center",
                  gap: 1,
                  fontWeight: 600,
                  mb: 0.75,
                }}
              >
                <Box
                  component="span"
                  sx={{
                    width: 9,
                    height: 9,
                    borderRadius: "50%",
                    bgcolor: "#22c55e",
                    boxShadow: "0 0 0 4px rgb(34 197 94 / 0.25)",
                  }}
                />
                Available for work
              </Box>
              <Box sx={{ opacity: 0.6, fontSize: "0.9rem" }}>
                Manila, PH · {time}
              </Box>
            </Box>
          </Box>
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
