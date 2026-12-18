import { useEffect, useState } from "react";
import { Box } from "@mui/material";
import ArrowUpward from "@mui/icons-material/ArrowUpward";

// A round button that appears after you scroll, and stretches into a "Back to top" pill once the footer is uncovered.
export default function ScrollToTop() {
  const [shown, setShown] = useState(false);
  const [inFooter, setInFooter] = useState(false);
  const [top, setTop] = useState(null);

  useEffect(() => {
    const onScroll = () => {
      const left =
        document.documentElement.scrollHeight -
        window.innerHeight -
        window.scrollY;
      setShown(window.scrollY > 500);
      const vh = window.innerHeight;
      const rest = vh - 80;
      const offset = window.innerWidth >= 900 ? 72 : 48;
      const row = vh * 0.25 + left + offset;
      setInFooter(row < rest);
      setTop(Math.min(rest, row));
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  return (
    <Box
      component="button"
      type="button"
      aria-label="Back to top"
      onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
      sx={{
        position: "fixed",
        right: inFooter ? { xs: 24, md: 64 } : { xs: 16, md: 32 },
        top: top ?? "calc(100vh - 80px)",
        zIndex: 1200,
        height: 48,
        minWidth: 48,
        px: inFooter ? 2.5 : 0,
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        gap: inFooter ? 1 : 0,
        cursor: "pointer",
        font: "inherit",
        fontWeight: 700,
        borderRadius: 24,
        border: "1px solid",
        borderColor: inFooter ? "background.default" : "text.primary",
        bgcolor: inFooter ? "background.default" : "text.primary",
        color: inFooter ? "text.primary" : "background.default",
        opacity: shown ? 1 : 0,
        transform: shown ? "none" : "translateY(16px)",
        pointerEvents: shown ? "auto" : "none",
        transition:
          "right 0.6s ease, padding 0.45s ease, gap 0.45s ease, background-color 0.45s ease, color 0.45s ease, border-color 0.45s ease, opacity 0.3s ease, transform 0.3s ease",
        boxShadow: "0 8px 24px rgb(0 0 0 / 0.2)",
        "&:hover": { transform: shown ? "translateY(-3px)" : undefined },
      }}
    >
      <Box
        component="span"
        sx={{
          maxWidth: inFooter ? 110 : 0,
          overflow: "hidden",
          whiteSpace: "nowrap",
          transition: "max-width 0.45s ease",
        }}
      >
        Back to top
      </Box>
      <ArrowUpward sx={{ fontSize: 20 }} />
    </Box>
  );
}
