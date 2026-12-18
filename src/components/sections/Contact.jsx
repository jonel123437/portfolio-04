import { useState } from "react";
import {
  Container,
  Typography,
  Box,
  Stack,
  Snackbar,
  Alert,
  CircularProgress,
} from "@mui/material";
import { ArrowOutward } from "@mui/icons-material";
import SectionTitle from "@/components/SectionTitle";
import { motion, easeOut } from "framer-motion";
// Web3Forms access key is public (safe to commit); .env.local overrides it for local dev.
const WEB3FORMS_ACCESS_KEY =
  import.meta.env.VITE_WEB3FORMS_ACCESS_KEY ||
  "4040a0a6-8190-4a86-a810-430b9268a307";
const fadeInUp = {
  hidden: { opacity: 0, y: 30 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: easeOut } },
};

const mono =
  '"JetBrains Mono", "Fira Code", ui-monospace, Menlo, Consolas, monospace';

const socials = [
  {
    label: "LinkedIn",
    href: "https://www.linkedin.com/in/jonel-escaran-5939942b1/",
  },
  { label: "GitHub", href: "https://github.com/jonel123437" },
  { label: "Facebook", href: "https://www.facebook.com/jonelescaran13" },
];

const fieldSx = {
  flex: 1,
  minWidth: 0,
  font: "inherit",
  color: "inherit",
  bgcolor: "transparent",
  border: 0,
  borderBottom: "1px solid rgb(128 128 128 / 0.45)",
  outline: "none",
  py: 0.75,
  resize: "none",
  caretColor: "var(--mui-palette-accent-to)",
  "&::placeholder": { color: "inherit", opacity: 0.35 },
  "&:focus": { borderBottomColor: "var(--mui-palette-accent-to)" },
};

function Field({ label, children }) {
  return (
    <Box sx={{ display: "flex", gap: 1.5, alignItems: "flex-start" }}>
      <Box
        component="label"
        sx={{
          width: 86,
          flexShrink: 0,
          pt: 0.75,
          opacity: 0.55,
          whiteSpace: "nowrap",
        }}
      >
        <Box component="span" sx={{ color: "var(--mui-palette-accent-to)" }}>
          &gt;{" "}
        </Box>
        {label}
      </Box>
      {children}
    </Box>
  );
}
export default function Contact() {
  const [form, setForm] = useState({ name: "", email: "", message: "" });
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState({
    open: false,
    severity: "success",
    message: "",
  });
  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          access_key: WEB3FORMS_ACCESS_KEY,
          subject: "New message from your portfolio",
          ...form,
        }),
      });
      const data = await res.json();
      if (data.success) {
        setFeedback({
          open: true,
          severity: "success",
          message: "Thanks! Your message has been sent.",
        });
        setForm({ name: "", email: "", message: "" });
      } else {
        throw new Error(data.message);
      }
    } catch {
      setFeedback({
        open: true,
        severity: "error",
        message: "Something went wrong. Please try again.",
      });
    } finally {
      setLoading(false);
    }
  };
  return (
    <Box
      id="contact"
      sx={{
        minHeight: "100vh",
        py: 12,
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
      }}
    >
      <Container maxWidth="md">
        <Typography
          sx={{
            textAlign: "center",
            fontSize: "0.75rem",
            fontWeight: 700,
            letterSpacing: "0.32em",
            opacity: 0.55,
            mb: 1.5,
          }}
        >
          CONTACT
        </Typography>
        <SectionTitle
          sx={{
            fontSize: { xs: "2.8rem", md: "clamp(3.4rem, 8vw, 6.5rem)" },
            mb: 2,
          }}
        >
          Let's build something
        </SectionTitle>
        <Typography color="text.secondary" sx={{ textAlign: "center", mb: 6 }}>
          Collaborating, hiring, or just saying hi. All of it is welcome.
        </Typography>

        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: false, amount: 0.25 }}
          variants={fadeInUp}
        >
          <Box
            component="form"
            onSubmit={handleSubmit}
            sx={{
              maxWidth: 640,
              mx: "auto",
              borderRadius: 3,
              overflow: "hidden",
              bgcolor: "text.primary",
              color: "background.default",
              fontFamily: mono,
              fontSize: "0.9rem",
              boxShadow: "0 30px 80px rgb(0 0 0 / 0.22)",
              position: "relative",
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
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                gap: 0.75,
                px: 2.5,
                pt: 2.5,
                pb: 1.5,
                opacity: 0.8,
              }}
            >
              {[0, 1, 2].map((i) => (
                <Box
                  key={i}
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
                contact.sh
              </Box>
            </Box>

            <Stack spacing={2.25} sx={{ px: 2.5, pb: 3, pt: 1 }}>
              <Box sx={{ opacity: 0.55 }}>$ say-hi --to jonel</Box>
              <Field label="name">
                <Box
                  component="input"
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  placeholder="your name"
                  required
                  sx={fieldSx}
                />
              </Field>
              <Field label="email">
                <Box
                  component="input"
                  type="email"
                  name="email"
                  value={form.email}
                  onChange={handleChange}
                  placeholder="you@example.com"
                  required
                  sx={fieldSx}
                />
              </Field>
              <Field label="message">
                <Box
                  component="textarea"
                  name="message"
                  value={form.message}
                  onChange={handleChange}
                  placeholder="what are we building"
                  required
                  rows={4}
                  sx={fieldSx}
                />
              </Field>
              <Box
                component="button"
                type="submit"
                disabled={loading}
                sx={{
                  alignSelf: "flex-start",
                  mt: 1,
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 1,
                  cursor: "pointer",
                  font: "inherit",
                  fontWeight: 700,
                  px: 2.5,
                  py: 1,
                  borderRadius: 2,
                  border: 0,
                  bgcolor: "background.default",
                  color: "text.primary",
                  transition: "transform 0.2s ease, opacity 0.2s ease",
                  "&:hover": { transform: "translateY(-2px)" },
                  "&:disabled": { opacity: 0.6, cursor: "default" },
                }}
              >
                {loading ? (
                  <>
                    sending
                    <CircularProgress size={14} color="inherit" />
                  </>
                ) : (
                  <>
                    send message
                    <ArrowOutward sx={{ fontSize: 16 }} />
                  </>
                )}
              </Box>
            </Stack>
          </Box>
        </motion.div>

        <Stack
          direction="row"
          spacing={4}
          justifyContent="center"
          sx={{ mt: 6, flexWrap: "wrap", rowGap: 1.5 }}
        >
          {socials.map((item, index) => (
            <motion.div
              key={item.label}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: false, amount: 0.5 }}
              transition={{ duration: 0.4, delay: index * 0.1 }}
            >
              <Box
                component="a"
                href={item.href}
                target="_blank"
                rel="noopener noreferrer"
                sx={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 0.5,
                  color: "text.primary",
                  textDecoration: "none",
                  fontWeight: 800,
                  fontSize: "1.15rem",
                  borderBottom: "2px solid transparent",
                  transition: "border-color 0.25s ease",
                  "&:hover": {
                    borderBottomColor: "var(--mui-palette-accent-to)",
                  },
                }}
              >
                {item.label}
                <ArrowOutward sx={{ fontSize: 18 }} />
              </Box>
            </motion.div>
          ))}
        </Stack>
      </Container>

      <Snackbar
        open={feedback.open}
        autoHideDuration={5000}
        onClose={() => setFeedback((prev) => ({ ...prev, open: false }))}
        anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
      >
        <Alert
          onClose={() => setFeedback((prev) => ({ ...prev, open: false }))}
          severity={feedback.severity}
          variant="filled"
          sx={{ width: "100%" }}
        >
          {feedback.message}
        </Alert>
      </Snackbar>
    </Box>
  );
}
