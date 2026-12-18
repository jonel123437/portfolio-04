import { useRef, useState } from "react";
import {
  Container,
  Typography,
  GridLegacy as Grid,
  Box,
  useMediaQuery,
  useTheme,
} from "@mui/material";
import SectionTitle from "@/components/SectionTitle";
import ProjectCard from "@/components/ProjectCard";
import {
  motion,
  easeOut,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";

const fadeInUp = {
  hidden: { opacity: 0, y: 30 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: easeOut } },
};

const personalProjects = [
  {
    title: "git.wrapped",
    description:
      "Spotify Wrapped, but for your code. Connect your GitHub account and turn a year of commits, pull requests, and reviews into beautiful, shareable cards — complete with personality insights, top languages, streaks, and a public profile page.",
    techStack: [
      "Next.js",
      "React",
      "TypeScript",
      "Tailwind CSS",
      "NextAuth",
      "GitHub OAuth",
      "GitHub API",
    ],
    liveLink: "https://gitwrapped-tau.vercel.app/",
    repoLink: "https://github.com/jonel123437/gitwrapped",
  },
  {
    title: "Dental Appointment",
    description:
      "A school project front-end for a dental appointment system, with separate login, admin, and student views. Built as a static markup site to design the booking flow and dashboard layouts using only HTML, CSS, and JavaScript.",
    techStack: ["HTML", "CSS", "JavaScript"],
    liveLink:
      "https://jonel123437.github.io/Dental_Appointment_Markup/login/login.html",
    repoLink: "https://github.com/jonel123437/Dental_Appointment_Markup",
  },
  {
    title: "Social App",
    description:
      "A full-stack social media platform where users can create posts, add friends, and interact. Features include authentication, friend system, and future messaging functionality.",
    techStack: ["Next.js", "NestJS", "REST API", "MongoDB", "Mongoose"],
    frontendLink: "https://github.com/jonel123437/chatter-frontend",
    backendLink: "https://github.com/jonel123437/chatter-backend",
  },
  {
    title: "See More Projects",
    description:
      "Check out my other work and repositories on GitHub for more projects and experiments.",
    frontendLink: "https://github.com/jonel123437?tab=repositories",
  },
];

const professionalProjects = [
  {
    title: "Sun* HRIS",
    role: "Full-Stack Developer @ Sun*",
    date: "Oct 2025 - May 2026",
    description:
      "A production Human Resource Information System I worked on at Sun*. Progressed from QA into full-stack development — handling database migrations, building REST and GraphQL APIs, and integrating frontend features, while resolving high-priority production bugs with minimal to no regressions.",
    techStack: [
      "React",
      "Next.js",
      "TypeScript",
      "NestJS",
      "GraphQL",
      "Prisma",
      "SQL Server",
    ],
  },
  {
    title: "Tokyu Roobby",
    role: "Software QA @ Sun*",
    date: "Aug 2024 - Oct 2025",
    description:
      "A client web application where I worked as QA across the full software development lifecycle. Authored and maintained test cases and ran manual, automation, regression, API, and monkey testing, and reviewed pull requests with functionality checks before staging deployment.",
    techStack: ["Cypress", "Playwright", "Jest", "TypeScript"],
  },
];

function ProjectGrid({ projects }) {
  return (
    <Grid
      container
      spacing={4}
      mt={1}
      sx={{ justifyContent: { xs: "center", sm: "flex-start" } }}
    >
      {projects.map((project) => (
        <Grid key={project.title} item xs={10} sm={6} md={4}>
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: false, amount: 0.2 }}
            variants={fadeInUp}
          >
            <ProjectCard {...project} />
          </motion.div>
        </Grid>
      ))}
    </Grid>
  );
}

const stackProjects = [
  ...personalProjects
    .slice(0, 3)
    .map((p) => ({ ...p, group: "Personal project" })),
  ...professionalProjects.map((p) => ({ ...p, group: "Professional work" })),
];
const moreLink = personalProjects[3].frontendLink;

// Cards are dealt like a pile: the top one flies away and the next rises into its place as you scroll.
function StackCard({ project, index, cur }) {
  const y = useTransform(cur, (c) => {
    const d = index - c;
    return d < 0 ? d * 520 : Math.min(d, 3) * 26;
  });
  const scale = useTransform(cur, (c) => {
    const d = index - c;
    return d < 0 ? 1 + d * 0.04 : 1 - Math.min(d, 3) * 0.055;
  });
  const rotate = useTransform(cur, (c) => {
    const d = index - c;
    return d < 0 ? d * -7 : 0;
  });
  const opacity = useTransform(cur, (c) => {
    const d = index - c;
    if (d < 0) return Math.max(0, 1 + d * 3);
    return d > 3 ? 0 : 1;
  });
  const cover = useTransform(cur, (c) =>
    Math.min(1, Math.max(0, (index - c) * 3)),
  );
  const pointerEvents = useTransform(cur, (c) =>
    Math.abs(index - c) < 0.4 ? "auto" : "none",
  );
  return (
    <motion.div
      style={{
        y,
        scale,
        rotate,
        opacity,
        pointerEvents,
        position: "absolute",
        inset: 0,
        zIndex: stackProjects.length - index,
        transformOrigin: "50% 100%",
      }}
    >
      <ProjectCard {...project} />
      <motion.div
        aria-hidden
        style={{
          opacity: cover,
          position: "absolute",
          inset: 0,
          borderRadius: 12,
          background: "var(--mui-palette-background-paper)",
          border: "1px solid var(--mui-palette-divider)",
          pointerEvents: "none",
        }}
      />
    </motion.div>
  );
}

function ProjectsStack() {
  const ref = useRef(null);
  const [current, setCurrent] = useState(0);
  const last = stackProjects.length - 1;
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end end"],
  });
  const raw = useTransform(scrollYProgress, (p) =>
    Math.min(last, Math.max(0, ((p - 0.04) / 0.92) * last)),
  );
  const cur = useSpring(raw, { stiffness: 120, damping: 28, mass: 0.6 });
  useMotionValueEvent(cur, "change", (x) => setCurrent(Math.round(x)));
  const project = stackProjects[current];

  const jumpTo = (i) => {
    const el = ref.current;
    if (!el) return;
    const top = el.getBoundingClientRect().top + window.scrollY;
    const room = el.offsetHeight - window.innerHeight;
    const p = 0.04 + (i / last) * 0.92;
    window.scrollTo({ top: top + room * p, behavior: "smooth" });
  };

  return (
    <Box
      ref={ref}
      sx={{ position: "relative", height: `${100 + last * 38}vh` }}
    >
      <Box
        sx={{
          position: "sticky",
          top: 0,
          height: "100vh",
          overflow: "hidden",
        }}
      >
        <Box sx={{ position: "absolute", top: 96, left: 0, right: 0 }}>
          <SectionTitle
            immediate
            sx={{ mb: 0, fontSize: "clamp(2rem, 4vw, 3.4rem)" }}
          >
            Projects
          </SectionTitle>
        </Box>

        <Box
          sx={{
            position: "absolute",
            top: "54%",
            left: "50%",
            width: "min(640px, 90vw)",
            height: 330,
            transform: "translate(-50%, -50%)",
          }}
        >
          {stackProjects.map((p, i) => (
            <StackCard key={p.title} project={p} index={i} cur={cur} />
          ))}
        </Box>

        <Box
          sx={{
            position: "absolute",
            bottom: 32,
            left: 0,
            right: 0,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 1.25,
            color: "text.primary",
          }}
        >
          <Box sx={{ display: "flex", gap: 1 }}>
            {stackProjects.map((p, i) => (
              <Box
                key={p.title}
                component="button"
                type="button"
                aria-label={`Show ${p.title}`}
                onClick={() => jumpTo(i)}
                sx={{
                  cursor: "pointer",
                  font: "inherit",
                  fontWeight: 800,
                  fontSize: "0.8rem",
                  px: 1.4,
                  py: 0.5,
                  borderRadius: 5,
                  border: "1px solid",
                  borderColor: "text.primary",
                  bgcolor: i === current ? "text.primary" : "transparent",
                  color: i === current ? "background.default" : "text.primary",
                  opacity: i === current ? 1 : 0.55,
                  transition: "all 0.25s ease",
                  "&:hover": { opacity: 1 },
                }}
              >
                {String(i + 1).padStart(2, "0")}
              </Box>
            ))}
          </Box>
          <Typography
            sx={{
              fontSize: "0.72rem",
              fontWeight: 700,
              letterSpacing: "0.24em",
              textTransform: "uppercase",
              opacity: 0.6,
            }}
          >
            {project.group}
          </Typography>
          <Box
            component="a"
            href={moreLink}
            target="_blank"
            rel="noopener noreferrer"
            sx={{
              mt: 0.5,
              color: "text.primary",
              fontWeight: 700,
              fontSize: "0.85rem",
              letterSpacing: "0.04em",
              textDecoration: "none",
              borderBottom: "1px solid",
            }}
          >
            More projects on GitHub &gt;
          </Box>
        </Box>
      </Box>
    </Box>
  );
}

export default function Projects() {
  const theme = useTheme();
  const isDesktop = useMediaQuery(theme.breakpoints.up("md"));
  const reduce = useReducedMotion();
  if (isDesktop && !reduce) {
    return (
      <Box
        id="projects"
        sx={{ bgcolor: "background.default", color: "text.primary" }}
      >
        <ProjectsStack />
      </Box>
    );
  }

  return (
    <Box
      id="projects"
      sx={{
        minHeight: "100vh",
        py: 12,
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
      }}
    >
      <Container maxWidth="lg">
        <SectionTitle>Projects</SectionTitle>

        <Typography variant="h5" sx={{ fontWeight: 600, mt: 4 }}>
          Personal Projects
        </Typography>
        <ProjectGrid projects={personalProjects} />

        <Typography variant="h5" sx={{ fontWeight: 600, mt: 8 }}>
          Professional Work
        </Typography>
        <ProjectGrid projects={professionalProjects} />
      </Container>
    </Box>
  );
}
