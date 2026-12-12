/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./app/**/*.{ts,tsx}", "./src/**/*.{ts,tsx}"],
  presets: [require("nativewind/preset")],
  // NativeWind initializes its web color scheme when Metro injects the stylesheet.
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        forest: "var(--color-forest)",
        sage: "var(--color-sage)",
        background: "var(--color-background)",
        surface: "var(--color-surface)",
        ink: "var(--color-ink)",
        accent: "var(--color-accent)",
      },
    },
  },
};
