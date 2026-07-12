/**
 * Design System — TypeScript type references
 * Mirrors CSS Variables defined in tokens.css
 * Usage: import { colors, radius, shadow } from '@/styles/tokens'
 *       Then use via style={{ background: colors.bgSurface }} (for rare dynamic cases)
 *       In most cases just use Tailwind classes, see tailwind.config.js
 */

// ── Color system (mapped to CSS variables)────────────────────────────────────────────────
export const colors = {
  // Background layer
  bgBase:    'var(--color-bg-base)',
  bgSurface: 'var(--color-bg-surface)',
  bgRaised:  'var(--color-bg-raised)',
  bgSubtle:  'var(--color-bg-subtle)',
  bgMuted:   'var(--color-bg-muted)',

  // Text
  textPrimary:    'var(--color-text-primary)',
  textSecondary:  'var(--color-text-secondary)',
  textTertiary:   'var(--color-text-tertiary)',
  textQuaternary: 'var(--color-text-quaternary)',
  textOnAccent:   'var(--color-text-on-accent)',

  // Border
  border:       'var(--color-border)',
  borderStrong: 'var(--color-border-strong)',

  // Fill
  fillPrimary:    'var(--color-fill-primary)',
  fillSecondary:  'var(--color-fill-secondary)',
  fillTertiary:   'var(--color-fill-tertiary)',
  fillQuaternary: 'var(--color-fill-quaternary)',

  // System colors
  blue:   'var(--color-blue)',
  green:  'var(--color-green)',
  red:    'var(--color-red)',
  orange: 'var(--color-orange)',
  yellow: 'var(--color-yellow)',
  purple: 'var(--color-purple)',
  indigo: 'var(--color-indigo)',
  pink:   'var(--color-pink)',
  teal:   'var(--color-teal)',

  // Semantic aliases
  primary:  'var(--color-primary)',
  success:  'var(--color-success)',
  warning:  'var(--color-warning)',
  danger:   'var(--color-danger)',
  info:     'var(--color-info)',
} as const

// ── Border Radius ─────────────────────────────────────────────────────────────────────
export const radius = {
  xs:   'var(--radius-xs)',    // 4px
  sm:   'var(--radius-sm)',    // 6px
  md:   'var(--radius-md)',    // 10px
  lg:   'var(--radius-lg)',    // 14px
  xl:   'var(--radius-xl)',    // 20px
  full: 'var(--radius-full)',  // 9999px
} as const

// ── Shadows ─────────────────────────────────────────────────────────────────────
export const shadow = {
  sm: 'var(--shadow-sm)',
  md: 'var(--shadow-md)',
  lg: 'var(--shadow-lg)',
  xl: 'var(--shadow-xl)',
} as const

// ── Animation Durations ──────────────────────────────────────────────────────────────────
export const duration = {
  fast:   'var(--duration-fast)',    // 100ms
  normal: 'var(--duration-normal)', // 200ms
  slow:   'var(--duration-slow)',   // 350ms
} as const

// ── Semantic color notes (for developer reference)────────────────────────────────────────────
/**
 * Usage Guide:
 *
 * primary  / blue   → Clickable elements, links, selected state, primary action buttons
 * success  / green  → Success messages, done state, ✅ icons
 * warning  / yellow → Mild warnings, info messages, ⚠️ icons (light)
 *            orange → Strong warnings, caution actions, ⚠️ icons (heavy)
 * danger   / red    → Danger actions, error messages, Delete, ❌ icons
 * info     / teal   → Info messages, explanatory text, ℹ️ icons
 * purple          → AI feature badge, Premium/Pro badge
 * indigo          → Secondary emphasis, shortcut hints
 * pink            → Tag color, sentiment marker
 *
 * Background usage principles:
 * bg-base     → <body> / outermost container
 * bg-surface  → Card / Sheet / Form
 * bg-raised   → Dropdown / Modal / Popover
 * bg-subtle   → Sidebar / Section background
 * bg-muted    → Input / Code Block / Disabled
 */
