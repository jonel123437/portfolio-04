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
import { scrollToY } from "@/lib/scroll";
import Eyebrow from "@/components/Eyebrow";
import ProjectCard from "@/components/ProjectCard";
import { formatDuration } from "@/lib/duration";
import {
  AnimatePresence,
  motion,
  easeOut,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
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

const mono =
  '"JetBrains Mono", "Fira Code", ui-monospace, Menlo, Consolas, monospace';
const gradient =
  "linear-gradient(90deg, var(--mui-palette-accent-from), var(--mui-palette-accent-to))";

const slugOf = (title) =>
  title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

const linksOf = (p) =>
  [
    p.liveLink && ["Live demo", p.liveLink],
    p.repoLink && ["Code", p.repoLink],
    p.frontendLink && ["Frontend", p.frontendLink],
    p.backendLink && ["Backend", p.backendLink],
  ].filter(Boolean);

function DetailCard({ project, index }) {
  const duration = project.date ? formatDuration(project.date) : "";
  const links = linksOf(project);
  return (
    <Box
      sx={{
        borderRadius: 3,
        overflow: "hidden",
        bgcolor: "text.primary",
        color: "background.default",
        fontFamily: mono,
        boxShadow: "0 30px 80px rgb(0 0 0 / 0.22)",
        position: "relative",
        minHeight: 480,
        "&::before": {
          content: '""',
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          height: 4,
          background: gradient,
        },
      }}
    >
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          gap: 0.75,
          px: 3,
          pt: 3,
          pb: 1.5,
          opacity: 0.8,
        }}
      >
        {[0, 1, 2].map((d) => (
          <Box
            key={d}
            sx={{
              width: 10,
              height: 10,
              borderRadius: "50%",
              bgcolor: "currentColor",
              opacity: 0.35,
            }}
          />
        ))}
        <Box sx={{ ml: 1.5, fontSize: "0.75rem", opacity: 0.7 }}>
          {slugOf(project.title)}.md
        </Box>
        <Box sx={{ ml: "auto", fontSize: "0.75rem", opacity: 0.6 }}>
          {String(index + 1).padStart(2, "0")} /{" "}
          {String(stackProjects.length).padStart(2, "0")}
        </Box>
      </Box>

      <Box sx={{ px: 3, pb: 3.5, pt: 1 }}>
        <Box sx={{ fontSize: "0.85rem", opacity: 0.6, mb: 2.5 }}>
          <Box component="span" sx={{ color: "var(--mui-palette-accent-to)" }}>
            $
          </Box>{" "}
          cat {slugOf(project.title)}.md
        </Box>

        <Box
          sx={{
            fontSize: "0.7rem",
            letterSpacing: "0.24em",
            textTransform: "uppercase",
            opacity: 0.55,
            mb: 1,
          }}
        >
          {project.group}
        </Box>
        <Typography
          component="h3"
          sx={{
            fontFamily: "inherit",
            fontWeight: 800,
            fontSize: { md: "1.9rem", lg: "2.3rem" },
            lineHeight: 1.1,
            letterSpacing: "-0.02em",
            mb: 1,
          }}
        >
          {project.title}
        </Typography>
        {(project.role || project.date) && (
          <Box sx={{ fontSize: "0.82rem", opacity: 0.65, mb: 2 }}>
            {[project.role, project.date, duration]
              .filter(Boolean)
              .join("  ·  ")}
          </Box>
        )}
        <Typography
          sx={{
            fontFamily: "inherit",
            fontSize: "0.9rem",
            lineHeight: 1.75,
            opacity: 0.82,
            mb: 3,
          }}
        >
          {project.description}
        </Typography>

        <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1, mb: 3.5 }}>
          {project.techStack.map((t) => (
            <Box
              key={t}
              sx={{
                fontSize: "0.72rem",
                px: 1.25,
                py: 0.4,
                borderRadius: 5,
                border: "1px solid",
                borderColor: "rgb(255 255 255 / 0.3)",
              }}
            >
              {t}
            </Box>
          ))}
        </Box>

        <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1.5 }}>
          {links.map(([label, href], n) => (
            <Box
              key={label}
              component="a"
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              sx={{
                fontFamily: "inherit",
                fontSize: "0.82rem",
                fontWeight: 700,
                px: 2,
                py: 0.9,
                borderRadius: 2,
                textDecoration: "none",
                bgcolor: n === 0 ? "background.default" : "transparent",
                color: n === 0 ? "text.primary" : "background.default",
                border: "1px solid",
                borderColor:
                  n === 0 ? "transparent" : "rgb(255 255 255 / 0.35)",
                transition: "opacity 0.2s ease",
                "&:hover": { opacity: 0.8 },
              }}
            >
              {label} &#8599;
            </Box>
          ))}
        </Box>
      </Box>
    </Box>
  );
}

// The names stay on the left; scrolling lights each one up in turn and swaps the card on the right.
function ProjectsSplit() {
  const ref = useRef(null);
  const [current, setCurrent] = useState(0);
  const count = stackProjects.length;
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end end"],
  });
  useMotionValueEvent(scrollYProgress, "change", (p) =>
    setCurrent(Math.min(count - 1, Math.max(0, Math.floor(p * count)))),
  );

  const jumpTo = (i) => {
    const el = ref.current;
    if (!el) return;
    const top = el.getBoundingClientRect().top + window.scrollY;
    const room = el.offsetHeight - window.innerHeight;
    scrollToY(top + room * ((i + 0.5) / count), { smooth: true });
  };

  return (
    <Box
      ref={ref}
      sx={{ height: `${100 + count * 45}vh`, position: "relative" }}
    >
      <Box
        sx={{
          position: "sticky",
          top: 0,
          height: "100vh",
          display: "flex",
          alignItems: "center",
          overflow: "hidden",
        }}
      >
        <Container maxWidth="lg" sx={{ pt: 8 }}>
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: "5fr 7fr",
              gap: { md: 6, lg: 10 },
              alignItems: "center",
            }}
          >
            <Box>
              <Eyebrow sx={{ mb: 3 }}>Projects</Eyebrow>
              <Box sx={{ display: "flex", flexDirection: "column", gap: 0.5 }}>
                {stackProjects.map((p, i) => {
                  const on = i === current;
                  return (
                    <Box
                      key={p.title}
                      component="button"
                      type="button"
                      onClick={() => jumpTo(i)}
                      sx={{
                        all: "unset",
                        cursor: "pointer",
                        display: "flex",
                        alignItems: "baseline",
                        gap: 2,
                        py: 0.5,
                        opacity: on ? 1 : 0.22,
                        transition: "opacity 0.35s ease",
                        "&:hover": { opacity: on ? 1 : 0.55 },
                      }}
                    >
                      <Box
                        component="span"
                        sx={{
                          fontFamily: mono,
                          fontSize: "0.8rem",
                          fontWeight: 700,
                          width: 26,
                        }}
                      >
                        {String(i + 1).padStart(2, "0")}
                      </Box>
                      <Box
                        component="span"
                        sx={{
                          fontWeight: 800,
                          fontSize: { md: "1.8rem", lg: "2.4rem" },
                          whiteSpace: "nowrap",
                          letterSpacing: "-0.03em",
                          lineHeight: 1.15,
                          position: "relative",
                          "&::after": {
                            content: '""',
                            position: "absolute",
                            left: 0,
                            bottom: -2,
                            height: 3,
                            width: on ? "100%" : "0%",
                            background: gradient,
                            transition: "width 0.5s ease",
                          },
                        }}
                      >
                        {p.title}
                      </Box>
                    </Box>
                  );
                })}
              </Box>
              <Box
                component="a"
                href={moreLink}
                target="_blank"
                rel="noopener noreferrer"
                sx={{
                  display: "inline-block",
                  mt: 4,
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

            <AnimatePresence mode="wait">
              <motion.div
                key={current}
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -16 }}
                transition={{ duration: 0.3, ease: easeOut }}
              >
                <DetailCard project={stackProjects[current]} index={current} />
              </motion.div>
            </AnimatePresence>
          </Box>
        </Container>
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
        <ProjectsSplit />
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
