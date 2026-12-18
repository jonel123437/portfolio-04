import { useEffect, useState } from "react";
import { Box, Typography } from "@mui/material";
import { motion, useReducedMotion } from "framer-motion";

const PROMPT = "Build a signup form with email validation";

const REVIEW = [
  { name: "read all 42 lines", at: 2 },
  { name: "understood what each part does", at: 3 },
  { name: "line 17 swallows errors silently", at: 4, failsUntil: 5 },
  { name: "tests pass (3/3)", at: 6 },
];

const LAST_STEP = 7;
const STEP_MS = 1000;
const HOLD_MS = 3400;
const TYPE_MS = 38;

const mono =
  '"JetBrains Mono", "Fira Code", ui-monospace, Menlo, Consolas, monospace';

function Row({ item, step }) {
  const failing = item.failsUntil && step < item.failsUntil;
  const fixed = item.failsUntil && step >= item.failsUntil;
  return (
    <motion.div
      initial={{ opacity: 0, x: -12 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.35 }}
    >
      <Box sx={{ display: "flex", alignItems: "center", gap: 1.25, py: 0.5 }}>
        <Box
          component={motion.span}
          key={failing ? "x" : "ok"}
          initial={{ scale: 0.4 }}
          animate={{ scale: 1 }}
          sx={{
            width: 18,
            textAlign: "center",
            fontWeight: 700,
            color: failing ? "error.main" : "success.main",
          }}
        >
          {failing ? "✕" : "✓"}
        </Box>
        <Box sx={{ color: failing ? "error.main" : "text.primary" }}>
          {fixed ? "line 17 rewritten, errors now handled" : item.name}
        </Box>
        {fixed && (
          <Box
            component={motion.span}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            sx={{
              ml: "auto",
              fontSize: "0.7rem",
              px: 1,
              py: 0.25,
              borderRadius: "999px",
              bgcolor: "success.main",
              color: "#fff",
              whiteSpace: "nowrap",
            }}
          >
            fixed
          </Box>
        )}
      </Box>
      {failing && (
        <Box
          component={motion.div}
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: "auto" }}
          sx={{
            ml: 3.5,
            mb: 0.5,
            fontSize: "0.75rem",
            color: "error.main",
            opacity: 0.85,
            overflow: "hidden",
          }}
        >
          AI said &quot;works perfectly&quot;
        </Box>
      )}
    </motion.div>
  );
}

// Plays the workflow: prompt the AI, read what it wrote, catch what it missed, fix it, test it, ship it.
export default function PromptCard({ play = true }) {
  const reduce = useReducedMotion();
  const [step, setStep] = useState(reduce ? LAST_STEP : 0);
  const [typed, setTyped] = useState(reduce ? PROMPT.length : 0);

  useEffect(() => {
    if (reduce || !play || step !== 0) return;
    if (typed >= PROMPT.length) {
      const t = setTimeout(() => setStep(1), 600);
      return () => clearTimeout(t);
    }
    const t = setTimeout(() => setTyped((n) => n + 1), TYPE_MS);
    return () => clearTimeout(t);
  }, [step, typed, play, reduce]);

  useEffect(() => {
    if (reduce || !play || step === 0) return;
    const t = setTimeout(
      () => {
        if (step >= LAST_STEP) {
          setTyped(0);
          setStep(0);
        } else {
          setStep((s) => s + 1);
        }
      },
      step === LAST_STEP ? HOLD_MS : STEP_MS,
    );
    return () => clearTimeout(t);
  }, [step, play, reduce]);

  const visibleReview = REVIEW.filter((r) => step >= r.at);

  return (
    <Box
      aria-hidden
      sx={{
        fontFamily: mono,
        fontSize: { md: "0.82rem", lg: "0.92rem" },
        bgcolor: "background.paper",
        border: "1px solid",
        borderColor: "divider",
        borderRadius: "16px",
        boxShadow: "0 24px 60px rgb(0 0 0 / 0.12)",
        overflow: "hidden",
        width: "100%",
        maxWidth: 500,
        userSelect: "none",
      }}
    >
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          gap: 0.75,
          px: 2,
          py: 1.25,
          borderBottom: "1px solid",
          borderColor: "divider",
        }}
      >
        {["#ff5f57", "#febc2e", "#28c840"].map((c) => (
          <Box
            key={c}
            sx={{ width: 11, height: 11, borderRadius: "50%", bgcolor: c }}
          />
        ))}
        <Typography
          variant="caption"
          color="text.secondary"
          sx={{ ml: 1.5, fontFamily: "inherit" }}
        >
          ai-assistant
        </Typography>
      </Box>

      <Box sx={{ p: 2.5, minHeight: 320 }}>
        <Box sx={{ color: "text.primary", mb: 1.5, minHeight: "2.6em" }}>
          <Box component="span" sx={{ color: "primary.main" }}>
            ›
          </Box>{" "}
          {PROMPT.slice(0, typed)}
          {step === 0 && (
            <Box
              component="span"
              sx={{
                animation: "promptBlink 1s steps(1) infinite",
                "@keyframes promptBlink": { "50%": { opacity: 0 } },
              }}
            >
              |
            </Box>
          )}
        </Box>

        {step >= 1 && (
          <Box
            component={motion.div}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            sx={{
              mb: 2,
              px: 1.5,
              py: 1,
              borderRadius: "10px",
              bgcolor: "action.hover",
              color: "text.secondary",
            }}
          >
            ✨ Done! All good. 42 lines, works perfectly.
          </Box>
        )}

        {step >= 2 && (
          <Box
            sx={{
              fontSize: "0.7rem",
              letterSpacing: "0.15em",
              textTransform: "uppercase",
              color: "text.secondary",
              mb: 0.5,
            }}
          >
            Jonel&apos;s review
          </Box>
        )}

        {visibleReview.map((r) => (
          <Row key={r.name} item={r} step={step} />
        ))}

        {step >= LAST_STEP && (
          <Box
            component={motion.div}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            sx={{
              display: "inline-block",
              mt: 1.5,
              px: 1.5,
              py: 0.5,
              borderRadius: "999px",
              bgcolor: "success.main",
              color: "#fff",
              fontWeight: 700,
            }}
          >
            🚀 shipped · reviewed by a human
          </Box>
        )}
      </Box>
    </Box>
  );
}
