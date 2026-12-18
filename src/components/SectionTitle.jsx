import { Box, Typography } from "@mui/material";
import { motion } from "framer-motion";

// Section heading whose words slide up from behind a mask when scrolled into view.
export default function SectionTitle({
  children,
  align = "center",
  sx,
  immediate = false,
}) {
  const words = String(children).split(" ");
  return (
    <Typography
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
            {...(immediate
              ? { animate: { y: 0 } }
              : {
                  whileInView: { y: 0 },
                  viewport: { once: true, amount: 0.6 },
                })}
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
