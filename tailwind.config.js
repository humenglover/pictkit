/** @type {import('tailwindcss').Config} */
export default {
  darkMode: ["selector", "html.dark"],
  content: [
    "./index.html",
    "./src/**/*.{ts,tsx,js,jsx}",
  ],
  theme: {
    // ── 完全使用 Design Token 接管颜色 ─────────────────────────────────────
    extend: {
      colors: {
        // ── 背景层
        "bg-base":    "var(--color-bg-base)",
        "bg-surface": "var(--color-bg-surface)",
        "bg-raised":  "var(--color-bg-raised)",
        "bg-subtle":  "var(--color-bg-subtle)",
        "bg-muted":   "var(--color-bg-muted)",

        // ── 文字（仅作后备，真实映射见 textColor）
        "text-primary":    "var(--color-text-primary)",
        "text-secondary":  "var(--color-text-secondary)",
        "text-tertiary":   "var(--color-text-tertiary)",
        "text-quaternary": "var(--color-text-quaternary)",
        "on-accent":       "var(--color-text-on-accent)",

        // ── 边框
        "border-default": "var(--color-border)",
        "border-strong":  "var(--color-border-strong)",

        // ── 填充
        "fill-1": "var(--color-fill-primary)",
        "fill-2": "var(--color-fill-secondary)",
        "fill-3": "var(--color-fill-tertiary)",
        "fill-4": "var(--color-fill-quaternary)",

        // ── 系统色（完整带 hover/muted/foreground 变体）
        blue: {
          DEFAULT:    "var(--color-blue)",
          hover:      "var(--color-blue-hover)",
          muted:      "var(--color-blue-muted)",
          foreground: "var(--color-blue-foreground)",
        },
        green: {
          DEFAULT:    "var(--color-green)",
          hover:      "var(--color-green-hover)",
          muted:      "var(--color-green-muted)",
          foreground: "var(--color-green-foreground)",
        },
        red: {
          DEFAULT:    "var(--color-red)",
          hover:      "var(--color-red-hover)",
          muted:      "var(--color-red-muted)",
          foreground: "var(--color-red-foreground)",
        },
        orange: {
          DEFAULT:    "var(--color-orange)",
          hover:      "var(--color-orange-hover)",
          muted:      "var(--color-orange-muted)",
          foreground: "var(--color-orange-foreground)",
        },
        yellow: {
          DEFAULT:    "var(--color-yellow)",
          hover:      "var(--color-yellow-hover)",
          muted:      "var(--color-yellow-muted)",
          foreground: "var(--color-yellow-foreground)",
        },
        purple: {
          DEFAULT:    "var(--color-purple)",
          hover:      "var(--color-purple-hover)",
          muted:      "var(--color-purple-muted)",
          foreground: "var(--color-purple-foreground)",
        },
        indigo: {
          DEFAULT:    "var(--color-indigo)",
          hover:      "var(--color-indigo-hover)",
          muted:      "var(--color-indigo-muted)",
          foreground: "var(--color-indigo-foreground)",
        },
        pink: {
          DEFAULT:    "var(--color-pink)",
          hover:      "var(--color-pink-hover)",
          muted:      "var(--color-pink-muted)",
          foreground: "var(--color-pink-foreground)",
        },
        teal: {
          DEFAULT:    "var(--color-teal)",
          hover:      "var(--color-teal-hover)",
          muted:      "var(--color-teal-muted)",
          foreground: "var(--color-teal-foreground)",
        },

        // ── 语义别名（直接用更语义化的名字）
        primary: {
          DEFAULT:    "var(--color-primary)",
          hover:      "var(--color-primary-hover)",
          muted:      "var(--color-primary-muted)",
          foreground: "var(--color-primary-foreground)",
        },
        success: {
          DEFAULT:    "var(--color-success)",
          muted:      "var(--color-success-muted)",
          foreground: "var(--color-success-foreground)",
        },
        warning: {
          DEFAULT:    "var(--color-warning)",
          muted:      "var(--color-warning-muted)",
          foreground: "var(--color-warning-foreground)",
        },
        danger: {
          DEFAULT:    "var(--color-danger)",
          muted:      "var(--color-danger-muted)",
          foreground: "var(--color-danger-foreground)",
        },
        info: {
          DEFAULT:    "var(--color-info)",
          muted:      "var(--color-info-muted)",
          foreground: "var(--color-info-foreground)",
        },

        // ── 灰阶（design token 版，随主题切换）
        gray: {
          50:  "var(--color-gray-50)",
          100: "var(--color-gray-100)",
          200: "var(--color-gray-200)",
          300: "var(--color-gray-300)",
          400: "var(--color-gray-400)",
          500: "var(--color-gray-500)",
          600: "var(--color-gray-600)",
          700: "var(--color-gray-700)",
          800: "var(--color-gray-800)",
          900: "var(--color-gray-900)",
          950: "var(--color-gray-950)",
        },
      },
      textColor: {
        primary: {
          DEFAULT: "var(--color-text-primary)",
          foreground: "var(--color-primary-foreground)"
        },
        secondary: "var(--color-text-secondary)",
        tertiary: "var(--color-text-tertiary)",
        quaternary: "var(--color-text-quaternary)",
        "on-accent": "var(--color-text-on-accent)",
      },

      // ── 圆角
      borderRadius: {
        xs:   "var(--radius-xs)",
        sm:   "var(--radius-sm)",
        md:   "var(--radius-md)",
        lg:   "var(--radius-lg)",
        xl:   "var(--radius-xl)",
        "2xl": "var(--radius-xl)",
        full: "var(--radius-full)",
      },

      // ── 阴影
      boxShadow: {
        sm:   "var(--shadow-sm)",
        md:   "var(--shadow-md)",
        DEFAULT: "var(--shadow-md)",
        lg:   "var(--shadow-lg)",
        xl:   "var(--shadow-xl)",
      },

      // ── 动效
      transitionDuration: {
        fast:   "var(--duration-fast)",
        DEFAULT: "var(--duration-normal)",
        slow:   "var(--duration-slow)",
      },
      transitionTimingFunction: {
        DEFAULT: "var(--ease-default)",
        spring:  "var(--ease-spring)",
      },

      // ── 字体
      fontFamily: {
        sans: [
          "-apple-system", "BlinkMacSystemFont", "Inter", "SF Pro Display",
          "Segoe UI", "Helvetica Neue", "Arial", "sans-serif"
        ],
        mono: [
          "SF Mono", "JetBrains Mono", "Fira Code",
          "Consolas", "monospace"
        ],
      },
    },
  },
  plugins: [require("tailwindcss-animate"), require("@tailwindcss/typography")],
}
