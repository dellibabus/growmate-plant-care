/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./app/**/*.{ts,tsx}", "./src/**/*.{ts,tsx}"],
  presets: [require("nativewind/preset")],
  // NativeWind initializes its web color scheme when Metro injects the stylesheet.
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        primary: "var(--color-primary)",
        "primary-light": "var(--color-primary-light)",
        background: "var(--color-background)",
        surface: "var(--color-surface)",
        foreground: "var(--color-foreground)",
        "foreground-muted": "var(--color-foreground-muted)",
        accent: "var(--color-accent)",
        border: "var(--color-border)",
        "border-strong": "var(--color-border-strong)",
        success: "var(--color-success)",
        "success-text": "var(--color-success-text)",
        warning: "var(--color-warning)",
        "warning-text": "var(--color-warning-text)",
        error: "var(--color-error)",
        "error-text": "var(--color-error-text)",
        "on-primary": "var(--color-on-primary)",
        "on-accent": "var(--color-on-accent)",
      },
    },
  },
};
