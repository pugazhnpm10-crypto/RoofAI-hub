/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        bg: {
          DEFAULT: "#0A0A0F",
          2: "#111118",
          3: "#16161F",
          4: "#1C1C28",
        },
        card: {
          DEFAULT: "#1A1A24",
          2: "#20202E",
        },
        border: {
          DEFAULT: "#2A2A3E",
          2: "#353550",
        },
        text: {
          DEFAULT: "#E8E8F0",
          2: "#9999B8",
          3: "#6666A0",
        },
        accent: {
          DEFAULT: "#6C63FF",
          2: "#8B85FF",
          3: "#3D35CC",
        },
        success: "#22C984",
        danger: "#FF4D6A",
        warning: "#FFB800",
        info: "#00D4D4",
      },
      fontFamily: {
        sans: ["Inter", "system-ui", "sans-serif"],
        mono: ["JetBrains Mono", "Fira Code", "monospace"],
      },
      borderRadius: {
        card: "14px",
        btn: "10px",
      },
      animation: {
        "fade-in": "fadeIn 0.2s ease-out",
        "slide-up": "slideUp 0.3s ease-out",
        "pulse-slow": "pulse 3s infinite",
      },
      keyframes: {
        fadeIn: { from: { opacity: 0 }, to: { opacity: 1 } },
        slideUp: { from: { opacity: 0, transform: "translateY(10px)" }, to: { opacity: 1, transform: "translateY(0)" } },
      },
    },
  },
  plugins: [],
};
