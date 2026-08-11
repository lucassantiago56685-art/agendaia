/** @type {import('tailwindcss').Config} */
export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        royal: {
          DEFAULT: "#3B82F6",
          50: "#EFF6FF",
          100: "#DBEAFE",
          600: "#2563EB",
        },
        violet: {
          DEFAULT: "#7C3AED",
        },
        ai: {
          DEFAULT: "#06B6D4",
        },
        success: "#22C55E",
        warn: "#F59E0B",
        ink: "#111827",
        muted: "#6B7280",
        surface: "#F8FAFC",
        card: "#FFFFFF",
        dark: {
          bg: "#0F172A",
          card: "#1E293B",
          text: "#F8FAFC",
        },
      },
      fontFamily: {
        heading: ["Poppins", "sans-serif"],
        sans: ["Inter", "sans-serif"],
      },
      borderRadius: {
        card: "24px",
      },
      boxShadow: {
        soft: "0 2px 10px -2px rgba(17, 24, 39, 0.08), 0 8px 24px -8px rgba(59, 130, 246, 0.10)",
        "soft-lg": "0 8px 30px -8px rgba(59, 130, 246, 0.25)",
      },
      backgroundImage: {
        "brand-gradient": "linear-gradient(135deg, #3B82F6 0%, #6366F1 40%, #7C3AED 100%)",
        "ai-gradient": "linear-gradient(135deg, #06B6D4 0%, #3B82F6 100%)",
      },
      keyframes: {
        fadeIn: { "0%": { opacity: 0 }, "100%": { opacity: 1 } },
        scaleIn: { "0%": { opacity: 0, transform: "scale(0.96)" }, "100%": { opacity: 1, transform: "scale(1)" } },
        floaty: { "0%,100%": { transform: "translateY(0px)" }, "50%": { transform: "translateY(-4px)" } },
        slideUp: { "0%": { opacity: 0, transform: "translateY(12px)" }, "100%": { opacity: 1, transform: "translateY(0)" } },
      },
      animation: {
        fadeIn: "fadeIn 0.35s ease-out both",
        scaleIn: "scaleIn 0.25s ease-out both",
        floaty: "floaty 3s ease-in-out infinite",
        slideUp: "slideUp 0.4s ease-out both",
      },
    },
  },
  plugins: [],
};
