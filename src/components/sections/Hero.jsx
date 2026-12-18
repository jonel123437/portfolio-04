import { useRef } from "react";
import { Container, Typography, Box, Button, Stack } from "@mui/material";
import { ArrowOutward } from "@mui/icons-material";
import {
  motion,
  useScroll,
  useTransform,
  useReducedMotion,
} from "framer-motion";
import { scrollToSection } from "@/lib/scroll";
import Magnetic from "@/components/Magnetic";
import Marquee from "@/components/Marquee";
import PromptCard from "@/components/PromptCard";
import FluidSmoke from "@/components/FluidSmoke";

const lines = [
  { text: "I build it.", dir: -1 },
  { text: "Then I test it.", dir: 1, accent: true },
  { text: "Then I ship it.", dir: -1 },
];

const stack = [
  "React",
  "Next.js",
  "Node.js",
  "NestJS",
  "GraphQL",
  "TypeScript",
  "MongoDB",
  "SQL Server",
  "Cypress",
];

const EASE = [0.22, 1, 0.36, 1];

// One headline line: slides up from a mask, then drifts sideways as you scroll.
function Line({ text, dir, accent, index, play, scrollYProgress, reduce }) {
  const drift = useTransform(scrollYProgress, [0, 1], [0, dir * 60]);
  return (
    <Box sx={{ overflow: "hidden", pb: "0.1em", mb: "-0.1em" }}>
      <motion.div style={reduce ? undefined : { x: drift }}>
        <Box
          component={motion.span}
          initial={reduce ? false : { x: `${dir * 110}%`, opacity: 0 }}
          animate={
            play ? { x: 0, opacity: 1 } : { x: `${dir * 110}%`, opacity: 0 }
          }
          transition={{
            duration: 1,
            delay: play ? index * 0.12 : 0,
            ease: EASE,
          }}
          sx={{
            display: "block",
            whiteSpace: "nowrap",
            ...(accent && {
              backgroundImage:
                "linear-gradient(100deg, var(--mui-palette-accent-from), var(--mui-palette-accent-to), var(--mui-palette-accent-from))",
              backgroundSize: "200% 100%",
              WebkitBackgroundClip: "text",
              backgroundClip: "text",
              color: "transparent",
              animation: "heroSweep 6s linear infinite",
              "@keyframes heroSweep": {
                "0%": { backgroundPosition: "0% 0" },
                "100%": { backgroundPosition: "200% 0" },
              },
            }),
          }}
        >
          {text}
        </Box>
      </motion.div>
    </Box>
  );
}

export default function Hero({ play = true }) {
  const reduce = useReducedMotion();
  const heroRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });
  const fade = useTransform(scrollYProgress, [0, 0.8], [1, 0]);

  const scrollTo = scrollToSection;

  const fadeUp = (delay) => ({
    initial: reduce ? false : { opacity: 0, y: 24 },
    animate: play ? { opacity: 1, y: 0 } : { opacity: 0, y: 24 },
    transition: { duration: 0.8, delay: play ? delay : 0, ease: EASE },
  });

  return (
    <Box
      ref={heroRef}
      id="hero"
      sx={{
        position: "relative",
        height: "100svh",
        minHeight: 520,
        display: "flex",
        flexDirection: "column",
        overflow: "hidden",
      }}
    >
      <FluidSmoke heroRef={heroRef} />
      <Container
        maxWidth="xl"
        component={motion.div}
        style={reduce ? undefined : { opacity: fade }}
        sx={{
          position: "relative",
          zIndex: 1,
          flex: 1,
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          pt: { xs: 12, md: "clamp(88px, 12vh, 120px)" },
          pb: { xs: 3, md: "clamp(40px, 10vh, 110px)" },
        }}
      >
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: { xs: "1fr", md: "1.618fr 1fr" },
            gap: { xs: 3, md: 6 },
            alignItems: "center",
          }}
        >
          <Box sx={{ containerType: "inline-size", minWidth: 0 }}>
            <Typography
              component={motion.p}
              {...fadeUp(0.1)}
              sx={{
                maxWidth: 560,
                mb: "clamp(8px, 2vh, 20px)",
                fontSize: "clamp(1rem, 2.4vh, 1.3rem)",
                lineHeight: 1.4,
                color: "text.secondary",
              }}
            >
              <Box
                component="span"
                sx={{ fontWeight: 700, color: "text.primary" }}
              >
                Jonel Escaran
              </Box>
              , full-stack developer and software QA.
            </Typography>

            <Typography
              variant="h1"
              component="h1"
              sx={{
                fontWeight: 800,
                textTransform: "uppercase",
                letterSpacing: "-0.04em",
                lineHeight: 0.95,
                fontSize: "clamp(1.8rem, min(11cqw, 15vh), 8rem)",
              }}
            >
              {lines.map((l, i) => (
                <Line
                  key={l.text}
                  {...l}
                  index={i}
                  play={play}
                  scrollYProgress={scrollYProgress}
                  reduce={reduce}
                />
              ))}
            </Typography>

            <Typography
              component={motion.p}
              {...fadeUp(0.55)}
              color="text.secondary"
              sx={{
                maxWidth: 480,
                mt: "clamp(12px, 3vh, 32px)",
                fontSize: "clamp(0.95rem, 2.2vh, 1.15rem)",
                lineHeight: 1.5,
              }}
            >
              React · Next.js · NestJS · Laravel · GraphQL.
            </Typography>

            <Stack
              component={motion.div}
              {...fadeUp(0.7)}
              direction="row"
              spacing={2}
              sx={{ mt: "clamp(16px, 3.5vh, 36px)" }}
            >
              <Magnetic>
                <Button
                  variant="contained"
                  disableElevation
                  size="large"
                  endIcon={<ArrowOutward />}
                  onClick={() => scrollTo("#projects")}
                  sx={{
                    bgcolor: "text.primary",
                    color: "background.paper",
                    borderRadius: "999px",
                    px: { xs: 3, sm: 4 },
                    fontWeight: 600,
                    "&:hover": { bgcolor: "text.primary", opacity: 0.8 },
                  }}
                >
                  View projects
                </Button>
              </Magnetic>
              <Magnetic>
                <Button
                  variant="outlined"
                  size="large"
                  onClick={() => scrollTo("#contact")}
                  sx={{
                    borderRadius: "999px",
                    px: { xs: 3, sm: 4 },
                    fontWeight: 600,
                    color: "text.primary",
                    borderColor: "text.primary",
                    "&:hover": { opacity: 0.6 },
                  }}
                >
                  Contact me
                </Button>
              </Magnetic>
            </Stack>
          </Box>

          <Box
            component={motion.div}
            {...fadeUp(0.8)}
            sx={{
              display: { xs: "none", md: "flex" },
              justifyContent: "center",
              transform: "translateY(-4vh)",
            }}
          >
            <PromptCard play={play} />
          </Box>
        </Box>
      </Container>

      {/* Tech strip, speeds up with scroll */}
      <Box
        component={motion.div}
        {...fadeUp(0.9)}
        sx={{
          borderTop: "1px solid",
          borderColor: "divider",
          py: 2,
          fontSize: { xs: "1rem", sm: "1.3rem" },
          fontWeight: 600,
          letterSpacing: "0.12em",
          textTransform: "uppercase",
          color: "text.secondary",
        }}
      >
        <Marquee items={stack} />
      </Box>
    </Box>
  );
}
