import { useMemo, useRef, useState } from "react";
import { Box, Link, Typography } from "@mui/material";
import { OpenInNew } from "@mui/icons-material";
import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";
import { formatDuration } from "@/lib/duration";

const RADIUS = 360;
const TURN = 110;
const TILE_RISE = 220;
const PERSPECTIVE = 1400;
const EXP_GAP = 1;
const EXP_FIRST = 1;
const ABOVE = 2;
const BELOW = 2;

function ExperienceCard({ event, index, total }) {
  const duration = formatDuration(event.date);
  return (
    <Box
      sx={{
        width: 360,
        p: 2.5,
        borderRadius: 2,
        bgcolor: "text.primary",
        color: "background.default",
        boxShadow: "0 24px 60px rgb(0 0 0 / 0.28)",
        position: "relative",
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
      <Typography
        sx={{
          fontWeight: 800,
          fontSize: "0.7rem",
          letterSpacing: "0.22em",
          opacity: 0.6,
          mb: 1,
        }}
      >
        {String(index + 1).padStart(2, "0")} / {String(total).padStart(2, "0")}
      </Typography>
      <Typography sx={{ fontWeight: 800, fontSize: "1.2rem", lineHeight: 1.2 }}>
        {event.title}
      </Typography>
      <Typography sx={{ fontSize: "0.75rem", opacity: 0.7, mt: 0.5, mb: 1.25 }}>
        {event.date}
        {duration && ` · ${duration}`}
      </Typography>
      <Typography sx={{ fontSize: "0.8rem", lineHeight: 1.55, opacity: 0.85 }}>
        {event.description}
      </Typography>
      {event.link && (
        <Link
          href={event.link}
          target="_blank"
          rel="noopener noreferrer"
          sx={{
            mt: 1.25,
            display: "inline-flex",
            alignItems: "center",
            gap: 0.5,
            fontSize: "0.8rem",
            fontWeight: 600,
            color: "inherit",
          }}
        >
          View Attendance Summary
          <OpenInNew sx={{ fontSize: 14 }} />
        </Link>
      )}
    </Box>
  );
}

const CARD_W = 360;
const SLICES = 14;
// share of each card's scroll spent locked flat at the centre
const HOLD = 0.3;

// The card is cut into vertical strips and each strip is bent onto the cylinder, so the card curves with the spiral.
// Opacity lives on the strips only, because fading a 3D parent flattens its children.
function Mount({ k, centre, children }) {
  const angle = useTransform(centre, (c) => (k - c) * TURN);
  const y = useTransform(centre, (c) => (k - c) * TILE_RISE);
  const opacity = useTransform(centre, (c) => {
    const t = Math.min(1, Math.max(0, (Math.abs(k - c) - 0.2) / 0.6));
    return 1 - t * t * (3 - 2 * t);
  });
  const pointerEvents = useTransform(centre, (c) =>
    Math.abs(k - c) < 0.25 ? "auto" : "none",
  );
  const sliceW = CARD_W / SLICES;

  return (
    <Box
      component={motion.div}
      style={{ rotateY: angle, y, pointerEvents }}
      sx={{
        position: "absolute",
        top: 0,
        left: 0,
        width: 0,
        height: 0,
        transformStyle: "preserve-3d",
      }}
    >
      <motion.div
        style={{
          x: "-50%",
          y: "-50%",
          position: "absolute",
          top: 0,
          left: 0,
          width: CARD_W,
          transformStyle: "preserve-3d",
        }}
      >
        <motion.div
          style={{
            transformStyle: "preserve-3d",
            position: "relative",
          }}
        >
          <div style={{ visibility: "hidden" }} aria-hidden>
            {children}
          </div>
          {Array.from({ length: SLICES }, (_, i) => {
            const dx = (i + 0.5) * sliceW - CARD_W / 2;
            const phi = (dx / RADIUS) * (180 / Math.PI);
            return (
              <motion.div
                key={i}
                aria-hidden={i !== 0}
                style={{
                  opacity,
                  position: "absolute",
                  top: 0,
                  bottom: 0,
                  left: i * sliceW,
                  width: sliceW + 0.5,
                  overflow: "hidden",
                  backfaceVisibility: "visible",
                  transformOrigin: `${CARD_W / 2 - i * sliceW}px 50% 0`,
                  transform: `rotateY(${phi}deg) translateZ(${RADIUS}px) translateX(${-dx}px)`,
                }}
              >
                <div style={{ width: CARD_W, marginLeft: -i * sliceW }}>
                  {children}
                </div>
              </motion.div>
            );
          })}
        </motion.div>
      </motion.div>
    </Box>
  );
}

// A speck of dust on the spiral path. It rides the same helix as the cards, so it trails between them.
function Dust({ k, centre, seed, edge }) {
  const angle = useTransform(centre, (c) => (k - c) * TURN);
  const y = useTransform(centre, (c) => (k - c) * TILE_RISE);
  const opacity = useTransform([angle, centre], ([a, c]) => {
    const depth = 0.45 + 0.55 * ((Math.cos((a * Math.PI) / 180) + 1) / 2);
    return Math.max(0, 1 - 0.22 * Math.abs(k - c)) * depth * edge;
  });
  const size = 4 + (seed % 4);
  const drift = ((seed * 37) % 30) - 15;
  const radius = RADIUS - 22 - ((seed * 53) % 22);
  const accent = seed % 2 === 0;

  return (
    <Box
      component={motion.div}
      style={{ rotateY: angle, y }}
      sx={{
        position: "absolute",
        top: 0,
        left: 0,
        width: 0,
        height: 0,
        transformStyle: "preserve-3d",
        pointerEvents: "none",
      }}
    >
      <motion.div
        aria-hidden
        style={{
          opacity,
          position: "absolute",
          top: drift,
          left: 0,
          width: size,
          height: size,
          borderRadius: "50%",
          z: radius,
          background: accent
            ? "linear-gradient(135deg, var(--mui-palette-accent-from), var(--mui-palette-accent-to))"
            : "var(--mui-palette-text-primary)",
          boxShadow: accent
            ? "0 0 8px var(--mui-palette-accent-to)"
            : "0 0 6px rgb(0 0 0 / 0.35)",
        }}
      />
    </Box>
  );
}

const slide = {
  initial: { opacity: 0, y: 24, filter: "blur(6px)" },
  animate: { opacity: 1, y: 0, filter: "blur(0px)" },
  exit: { opacity: 0, y: -24, filter: "blur(6px)" },
  transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1] },
};

// Liner notes around the card, like the sleeve of an album: a heading on top, the chapter on the left, the details on the right.
function Notes({ events, current, step }) {
  const titleOpacity = useTransform(step, [0, 0.3], [1, 0]);
  const titleY = useTransform(step, [0, 0.3], [0, -24]);
  const event = events[current];
  const duration = formatDuration(event.date);
  return (
    <>
      <Box
        component={motion.div}
        style={{ opacity: titleOpacity, y: titleY }}
        sx={{
          position: "absolute",
          top: { md: 96, lg: 104 },
          left: 0,
          right: 0,
          textAlign: "center",
        }}
      >
        <Typography
          sx={{
            fontSize: "0.72rem",
            fontWeight: 700,
            letterSpacing: "0.32em",
            opacity: 0.55,
          }}
        >
          ABOUT ME
        </Typography>
        <Typography
          sx={{
            fontWeight: 800,
            letterSpacing: "-0.03em",
            lineHeight: 1.05,
            fontSize: "clamp(2rem, 4.2vw, 3.6rem)",
          }}
        >
          The path so far
        </Typography>
      </Box>

      <Box
        sx={{
          position: "absolute",
          top: "50%",
          left: "5vw",
          width: 230,
          transform: "translateY(-50%)",
          display: { xs: "none", lg: "block" },
        }}
      >
        <AnimatePresence mode="wait">
          <motion.div key={current} {...slide}>
            <Typography
              sx={{
                fontWeight: 800,
                fontSize: "5.5rem",
                lineHeight: 0.9,
                letterSpacing: "-0.05em",
                color: "transparent",
                WebkitTextStroke: "1.5px var(--mui-palette-text-primary)",
              }}
            >
              {String(current + 1).padStart(2, "0")}
            </Typography>
            <Box
              sx={{
                mt: 2,
                width: 48,
                height: 3,
                borderRadius: 2,
                background:
                  "linear-gradient(90deg, var(--mui-palette-accent-from), var(--mui-palette-accent-to))",
              }}
            />
            <Typography
              sx={{
                mt: 1.5,
                fontSize: "0.75rem",
                fontWeight: 700,
                letterSpacing: "0.24em",
                textTransform: "uppercase",
              }}
            >
              {event.label}
            </Typography>
          </motion.div>
        </AnimatePresence>
      </Box>

      <Box
        sx={{
          position: "absolute",
          top: "50%",
          right: "5vw",
          width: 230,
          transform: "translateY(-50%)",
          textAlign: "right",
          display: { xs: "none", lg: "block" },
        }}
      >
        <AnimatePresence mode="wait">
          <motion.div key={current} {...slide}>
            <Typography
              sx={{
                fontSize: "0.72rem",
                letterSpacing: "0.2em",
                opacity: 0.55,
              }}
            >
              PERIOD
            </Typography>
            <Typography sx={{ fontWeight: 800, fontSize: "1.15rem", mt: 0.5 }}>
              {event.date}
            </Typography>
            {duration && (
              <Typography sx={{ fontSize: "0.85rem", opacity: 0.7 }}>
                {duration}
              </Typography>
            )}
            <Box
              sx={{
                mt: 2.5,
                display: "flex",
                flexWrap: "wrap",
                justifyContent: "flex-end",
                gap: 0.75,
              }}
            >
              {event.tags.map((tag) => (
                <Box
                  key={tag}
                  sx={{
                    px: 1.25,
                    py: 0.4,
                    borderRadius: 5,
                    border: "1px solid",
                    borderColor: "text.primary",
                    fontSize: "0.72rem",
                    fontWeight: 600,
                  }}
                >
                  {tag}
                </Box>
              ))}
            </Box>
          </motion.div>
        </AnimatePresence>
      </Box>
    </>
  );
}

// Cards ride a coil around an invisible cylinder, turning with it, so a card shows its back once it has gone round. Scrolling turns it and slides it up continuously,
// so each experience swings to the front as you go.
export default function HelixTimeline({ events, header }) {
  const ref = useRef(null);
  const last = events.length - 1;
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end end"],
  });
  const raw = useTransform(scrollYProgress, (p) => {
    const x = Math.min(last, Math.max(0, ((p - 0.02) / 0.96) * last));
    const i = Math.min(last - 1, Math.floor(x));
    const t = Math.min(1, Math.max(0, (x - i - HOLD) / (1 - 2 * HOLD)));
    return i + t * t * (3 - 2 * t);
  });
  const step = useSpring(raw, { stiffness: 120, damping: 28, mass: 0.6 });
  const { scrollYProgress: enter } = useScroll({
    target: ref,
    offset: ["start end", "start 35%"],
  });
  const enterOpacity = useTransform(enter, [0, 0.8], [0, 1]);
  const enterY = useTransform(enter, [0, 1], [140, 0]);
  const enterScale = useTransform(enter, [0, 1], [0.86, 1]);
  const enterBlur = useTransform(enter, [0, 0.9], ["blur(14px)", "blur(0px)"]);
  const headerY = useTransform(scrollYProgress, [0, 0.18], [0, -260]);
  const headerOpacity = useTransform(scrollYProgress, [0, 0.14], [1, 0]);
  const [current, setCurrent] = useState(0);
  useMotionValueEvent(step, "change", (x) => setCurrent(Math.round(x)));
  const centre = useTransform(step, (s) => EXP_FIRST + EXP_GAP * s);

  const specks = useMemo(() => {
    const list = [];
    const from = EXP_FIRST - 0.45;
    const to = EXP_FIRST + EXP_GAP * last + 0.45;
    let i = 0;
    for (let k = from; k <= to; k += 0.016) {
      const edge = Math.min(1, (k - from) / 0.3, (to - k) / 0.3);
      list.push({ k, seed: i++, edge: Math.max(0, edge) });
    }
    return list;
  }, [last]);

  const mounts = useMemo(() => {
    const list = [];
    const from = EXP_FIRST - ABOVE;
    const to = EXP_FIRST + EXP_GAP * last + BELOW;
    for (let k = from; k <= to; k++) {
      const slot = k - EXP_FIRST;
      const isExp = slot >= 0 && slot % EXP_GAP === 0 && slot / EXP_GAP <= last;
      if (isExp) {
        const i = slot / EXP_GAP;
        list.push({
          k,
          node: (
            <ExperienceCard event={events[i]} index={i} total={events.length} />
          ),
        });
      }
    }
    return list;
  }, [events, last]);

  return (
    <Box
      ref={ref}
      sx={{
        position: "relative",
        width: "100%",
        height: `${100 + last * 130}vh`,
      }}
    >
      <Box
        sx={{
          position: "sticky",
          top: 0,
          pointerEvents: "none",
          height: "100vh",
          overflow: "hidden",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <Notes events={events} current={current} step={step} />
        {header && (
          <Box
            component={motion.div}
            style={{ y: headerY, opacity: headerOpacity }}
            sx={{ position: "absolute", top: 0, left: 0, right: 0 }}
          >
            {header}
          </Box>
        )}
        <motion.div
          style={{
            opacity: enterOpacity,
            y: enterY,
            scale: enterScale,
            filter: enterBlur,
          }}
        >
          <Box
            sx={{
              position: "relative",
              mt: header ? "20vh" : 0,
              width: "1px",
              height: "1px",
              perspective: `${PERSPECTIVE}px`,
            }}
          >
            <Box
              sx={{
                position: "absolute",
                top: 0,
                left: 0,
                transformStyle: "preserve-3d",
                transform: `translateZ(${-RADIUS}px)`,
              }}
            >
              {specks.map(({ k, seed, edge }) => (
                <Dust
                  key={seed}
                  k={k}
                  centre={centre}
                  seed={seed}
                  edge={edge}
                />
              ))}
              {mounts.map(({ k, node }) => (
                <Mount key={k} k={k} centre={centre}>
                  {node}
                </Mount>
              ))}
            </Box>
          </Box>
        </motion.div>
      </Box>
    </Box>
  );
}
