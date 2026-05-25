import React, { createContext, useContext, useState } from "react";

const ThemeContext = createContext(null);

const themes = {
  sky: {
    name: "sky",
    background: "#87CEEB",
    surface: "#ffffff",
    text: "#333333",
    muted: "#666666",
    accent: "#2E75B6",
  },
  dark: {
    name: "dark",
    background: "#071227",
    surface: "#0f2433",
    text: "#e6f7ff",
    muted: "#98b0bf",
    accent: "#00b8f4",
  },
};

export const ThemeProvider = ({ children }) => {
  const [mode, setMode] = useState("sky");
  const toggle = () => setMode((m) => (m === "sky" ? "dark" : "sky"));
  const value = { theme: themes[mode], mode, toggle };
  return (
    <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
  );
};

export const useTheme = () => {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error("useTheme must be used within ThemeProvider");
  return ctx;
};

export default ThemeContext;
