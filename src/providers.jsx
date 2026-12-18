import { ThemeProvider, CssBaseline } from "@mui/material";
import theme from "./theme";

export default function Providers({ children }) {
  return (
    <ThemeProvider theme={theme} defaultMode="system">
      <CssBaseline />
      {children}
    </ThemeProvider>
  );
}
