import { Box, Typography } from "@mui/material";
import { useRef } from "react";
import { motion, useInView } from "framer-motion";

// Section heading whose words slide up from behind a mask when scrolled into view.
export default function SectionTitle({
  children,
  align = "center",
  sx,
  immediate = false,
}) {
  const words = String(children).split(" ");
  const ref = useRef(null);
  const seen = useInView(ref, { once: true, amount: 0.3 });
  const up = immediate || seen;
  return (
    <Typography
      ref={ref}
      variant="h2"
      component="h2"
      sx={{
        fontWeight: 800,
        letterSpacing: "-0.03em",
        lineHeight: 1.05,
        textAlign: align,
        fontSize: { xs: "2.6rem", sm: "4.5rem" },
        mb: 6,
        ...sx,
      }}
    >
      {words.map((w, i) => (
        <Box
          key={i}
          component="span"
          sx={{
            display: "inline-block",
            overflow: "hidden",
            pb: "0.12em",
            mb: "-0.12em",
            mr: "0.25em",
          }}
        >
          <Box
            component={motion.span}
            initial={{ y: "110%" }}
            animate={{ y: up ? 0 : "110%" }}
            transition={{
              duration: 0.8,
              delay: i * 0.08,
              ease: [0.22, 1, 0.36, 1],
            }}
            sx={{ display: "inline-block" }}
          >
            {w}
          </Box>
        </Box>
      ))}
    </Typography>
  );
}
