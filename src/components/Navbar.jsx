import { useState, useEffect } from "react";
import {
  AppBar,
  Toolbar,
  Button,
  Box,
  Container,
  IconButton,
  Drawer,
  List,
  ListItemButton,
  ListItemText,
} from "@mui/material";
import MenuIcon from "@mui/icons-material/Menu";
import ArrowOutward from "@mui/icons-material/ArrowOutward";
import ThemeToggle from "./ThemeToggle";
import { scrollToSection } from "@/lib/scroll";

const navLinks = [
  { label: "Home", href: "#hero" },
  { label: "About", href: "#about" },
  { label: "Skills", href: "#skills" },
  { label: "Projects", href: "#projects" },
];

const drawerLinks = [...navLinks, { label: "Contact", href: "#contact" }];

export default function Navbar({ visible = true }) {
  const [elevate, setElevate] = useState(false);
  const [docked, setDocked] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleScroll = (e, id) => {
    e.preventDefault();
    scrollToSection(id);
    setMobileOpen(false);
  };

  useEffect(() => {
    const handleScroll = () => {
      setElevate(window.scrollY > 50);
      const left =
        document.documentElement.scrollHeight -
        window.innerHeight -
        window.scrollY;
      setDocked(left < 80);
    };
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    window.addEventListener("resize", handleScroll);
    return () => {
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("resize", handleScroll);
    };
  }, []);

  // Glass over the hero, blurrier and denser once content scrolls under it, solid on hover.
  const glass = (alpha, blur) => ({
    bgcolor: `rgb(var(--mui-palette-background-paperChannel) / ${alpha})`,
    backdropFilter: `blur(${blur}px) saturate(1.5)`,
    WebkitBackdropFilter: `blur(${blur}px) saturate(1.5)`,
  });

  return (
    <AppBar
      position="fixed"
      color="transparent"
      elevation={0}
      sx={{
        top: docked ? 0 : { xs: 8, md: 12 },
        left: docked ? 0 : { xs: 8, md: 12 },
        right: docked ? 0 : { xs: 8, md: 12 },
        width: "auto",
        borderRadius: docked ? 0 : "16px",
        color: docked ? "background.default" : "text.primary",
        border: "1px solid",
        borderColor: docked ? "rgb(128 128 128 / 0.3)" : "divider",
        boxShadow: elevate && !docked ? "0 8px 30px rgb(0 0 0 / 0.12)" : "none",
        ...(docked
          ? {
              bgcolor: "text.primary",
              backdropFilter: "none",
              WebkitBackdropFilter: "none",
            }
          : elevate
            ? glass(0.5, 40)
            : glass(0.2, 20)),
        transition:
          "top 0.5s ease, left 0.5s ease, right 0.5s ease, border-radius 0.5s ease, color 0.5s ease, border-color 0.5s ease, background-color 0.5s ease, box-shadow 0.3s ease, opacity 0.5s ease, transform 0.5s ease",
        opacity: visible ? 1 : 0,
        transform: visible ? "none" : "translateY(-120%)",
        pointerEvents: visible ? "auto" : "none",
        "&:hover": docked ? { bgcolor: "text.primary" } : { ...glass(0.9, 44) },
      }}
    >
      <Container maxWidth={false}>
        <Toolbar disableGutters sx={{ minHeight: { xs: 56, md: 64 } }}>
          {/* Logo */}
          <Box
            component="a"
            href="#hero"
            onClick={(e) => handleScroll(e, "#hero")}
            sx={{
              flexGrow: { xs: 1, md: 0 },
              flexBasis: { md: 0 },
              flex: { md: 1 },
              display: "flex",
              alignItems: "center",
              gap: 1.25,
              color: "inherit",
              textDecoration: "none",
              fontWeight: 700,
              fontSize: "1.25rem",
              letterSpacing: "0.02em",
            }}
          >
            <Box component="span" sx={{ fontWeight: 700 }}>
              Portfolio
            </Box>
          </Box>

          {/* Desktop Links */}
          <Box
            sx={{
              display: { xs: "none", md: "flex" },
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            {navLinks.map((link) => (
              <Button
                key={link.href}
                onClick={(e) => handleScroll(e, link.href)}
                sx={{
                  color: "inherit",
                  fontWeight: 500,
                  mx: 0.5,
                  "&:hover": { backgroundColor: "transparent" },
                }}
              >
                {link.label}
              </Button>
            ))}
          </Box>

          <Box
            sx={{
              display: { xs: "none", md: "flex" },
              flex: 1,
              justifyContent: "flex-end",
              alignItems: "center",
              gap: 1,
            }}
          >
            <ThemeToggle />
            <Button
              variant="contained"
              disableElevation
              endIcon={<ArrowOutward />}
              onClick={(e) => handleScroll(e, "#contact")}
              sx={{
                bgcolor: docked ? "background.default" : "text.primary",
                color: docked ? "text.primary" : "background.paper",
                borderRadius: "8px",
                fontWeight: 600,
                letterSpacing: "0.04em",
                transition: "background-color 0.5s ease, color 0.5s ease",
                "&:hover": {
                  bgcolor: docked ? "background.default" : "text.primary",
                  opacity: 0.8,
                },
              }}
            >
              CONTACT
            </Button>
          </Box>

          {/* Mobile Hamburger */}
          <IconButton
            color="inherit"
            sx={{ display: { xs: "block", md: "none" } }}
            onClick={() => setMobileOpen(true)}
          >
            <MenuIcon />
          </IconButton>

          {/* Mobile Drawer */}
          <Drawer
            anchor="right"
            open={mobileOpen}
            onClose={() => setMobileOpen(false)}
          >
            <Box sx={{ width: 200 }}>
              <List>
                {drawerLinks.map((link) => (
                  <ListItemButton
                    key={link.href}
                    component="a"
                    onClick={(e) => handleScroll(e, link.href)}
                    sx={{
                      color: "text.primary",
                      "&:hover": { color: "primary.main" },
                    }}
                  >
                    <ListItemText primary={link.label} />
                  </ListItemButton>
                ))}
                <Box sx={{ display: "flex", justifyContent: "center", mt: 2 }}>
                  <ThemeToggle />
                </Box>
              </List>
            </Box>
          </Drawer>
        </Toolbar>
      </Container>
    </AppBar>
  );
}
