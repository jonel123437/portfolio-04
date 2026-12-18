import { useLayoutEffect, useMemo, useRef, useState } from "react";
import { Box, useMediaQuery, useTheme } from "@mui/material";
import Grid from "@mui/material/GridLegacy";
import SectionTitle from "@/components/SectionTitle";
import SkillCard from "@/components/SkillCard";
import { skillsData } from "@/lib/skills";
import {
  motion,
  easeOut,
  useReducedMotion,
  useScroll,
  useTransform,
} from "framer-motion";

const fadeInUp = {
  hidden: { opacity: 0, y: 30 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: easeOut } },
};

// Tiles start packed in the middle and blow outward to scattered spots all over the screen as you scroll.
const TILE = 140;

// Tiles start from a loose burst pattern, then get pushed apart until none overlap and all stay on screen.
function scatterAll(total, width, height) {
  const top = -(height / 2 - 215);
  const bottom = height / 2 - 40;
  const items = Array.from({ length: total }, (_, i) => {
    const angle = i * 2.399963 + 0.6;
    const reach = Math.sqrt((i + 0.6) / total);
    const jitter = (((i * 37) % 17) - 8) / 100;
    const scale =
      Math.min(1.25, (bottom - top) / 520) *
      (0.8 + (((i * 31) % 7) / 7) * 0.45);
    return {
      x: Math.cos(angle) * (reach + jitter) * (width / 2 - 120),
      y:
        (top + bottom) / 2 +
        Math.sin(angle) * (reach - jitter) * ((bottom - top) / 2),
      rotate: (((i * 53) % 61) - 30) * 0.9,
      scale,
      r: TILE * scale * 0.78,
    };
  });
  for (let pass = 0; pass < 400; pass++) {
    let moved = false;
    for (let i = 0; i < items.length; i++) {
      for (let j = i + 1; j < items.length; j++) {
        const a = items[i];
        const b = items[j];
        const dx = b.x - a.x || 0.01;
        const dy = b.y - a.y || 0.01;
        const dist = Math.hypot(dx, dy);
        const need = a.r + b.r + 10;
        if (dist < need) {
          const push = (need - dist) / 2;
          a.x -= (dx / dist) * push;
          a.y -= (dy / dist) * push;
          b.x += (dx / dist) * push;
          b.y += (dy / dist) * push;
          moved = true;
        }
      }
    }
    for (const t of items) {
      t.x = Math.max(
        -(width / 2 - t.r - 24),
        Math.min(width / 2 - t.r - 24, t.x),
      );
      t.y = Math.max(top + t.r, Math.min(bottom - t.r, t.y));
    }
    if (!moved) break;
  }
  return items;
}

function ExplodeTile({ skill, index, open, target }) {
  const startRotate = ((index * 29) % 40) - 20;
  return (
    <motion.div
      style={{
        "--e": open,
        position: "absolute",
        top: "50%",
        left: "50%",
        width: TILE,
        marginLeft: -TILE / 2,
        marginTop: -TILE / 2,
        zIndex: skillsData.length - index,
        transform: `translate(calc(var(--e) * ${target.x}px), calc(var(--e) * ${target.y}px)) rotate(calc((1 - var(--e)) * ${startRotate}deg + var(--e) * ${target.rotate}deg)) scale(calc(0.85 + var(--e) * ${target.scale - 0.85}))`,
        willChange: "transform",
      }}
    >
      <SkillCard name={skill.name} logo={skill.logo} />
    </motion.div>
  );
}

function SkillsExplode() {
  const ref = useRef(null);
  const [size, setSize] = useState({ w: 1440, h: 810 });
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end end"],
  });
  const open = useTransform(scrollYProgress, [0.04, 0.66], [0, 1], {
    ease: easeOut,
  });

  const targets = useMemo(
    () => scatterAll(skillsData.length, size.w, size.h),
    [size],
  );

  useLayoutEffect(() => {
    const measure = () =>
      setSize({ w: window.innerWidth, h: window.innerHeight });
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, []);

  return (
    <Box ref={ref} sx={{ position: "relative", height: "230vh" }}>
      <Box
        sx={{
          position: "sticky",
          top: 0,
          height: "100vh",
          overflow: "hidden",
        }}
      >
        <Box
          sx={{
            position: "absolute",
            top: 96,
            left: 0,
            right: 0,
            zIndex: 0,
          }}
        >
          <SectionTitle
            immediate
            sx={{ mb: 0, fontSize: "clamp(2rem, 4vw, 3.4rem)" }}
          >
            Skills & Technologies
          </SectionTitle>
        </Box>
        {skillsData.map((skill, i) => (
          <ExplodeTile
            key={skill.name}
            skill={skill}
            index={i}
            open={open}
            target={targets[i]}
          />
        ))}
      </Box>
    </Box>
  );
}

export default function Skills() {
  const theme = useTheme();
  const isDesktop = useMediaQuery(theme.breakpoints.up("md"));
  const reduce = useReducedMotion();
  if (isDesktop && !reduce) {
    return (
      <Box
        id="skills"
        sx={{ bgcolor: "background.default", color: "text.primary" }}
      >
        <SkillsExplode />
      </Box>
    );
  }

  return (
    <Box
      id="skills"
      sx={{
        minHeight: "100vh",
        py: 12,
        bgcolor: "background.default",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
      }}
    >
      <SectionTitle>Skills & Technologies</SectionTitle>

      <Box sx={{ maxWidth: 900, width: "100%", px: { xs: 2, sm: 0 } }}>
        <Grid
          container
          spacing={{ xs: 2, sm: 4 }}
          justifyContent="flex-start" // align all rows left
        >
          {skillsData.map((skill) => (
            <Grid key={skill.name} item xs={4} sm={6} md={3}>
              <motion.div
                initial="hidden"
                whileInView="visible"
                viewport={{ once: false, amount: 0.2 }}
                variants={fadeInUp}
              >
                <Box sx={{ display: "flex", justifyContent: "center" }}>
                  <SkillCard name={skill.name} logo={skill.logo} />
                </Box>
              </motion.div>
            </Grid>
          ))}
        </Grid>
      </Box>
    </Box>
  );
}
