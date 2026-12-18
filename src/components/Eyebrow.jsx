import { Typography } from "@mui/material";
import { motion } from "framer-motion";

// Small spaced-out label above a heading that fades up when it scrolls into view.
export default function Eyebrow({ children, sx, delay = 0 }) {
  return (
    <Typography
      component={motion.div}
      initial={{ opacity: 0, y: 14 }}
      whileInView={{ opacity: 0.55, y: 0 }}
      viewport={{ once: true, amount: 0.6 }}
      transition={{ duration: 0.7, delay, ease: [0.22, 1, 0.36, 1] }}
      sx={{
        fontSize: "0.72rem",
        fontWeight: 700,
        letterSpacing: "0.32em",
        textTransform: "uppercase",
        ...sx,
      }}
    >
      {children}
    </Typography>
  );
}
