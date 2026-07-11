/**
 * Design System — TypeScript 类型引用
 * 与 tokens.css 中的 CSS Variables 一一对应
 * 用法：import { colors, radius, shadow } from '@/styles/tokens'
 *       再以 style={{ background: colors.bgSurface }} 方式使用（少数动态场景）
 *       大多数情况直接用 Tailwind class，见 tailwind.config.js
 */

// ── 颜色系统（映射到 CSS var）────────────────────────────────────────────────
export const colors = {
  // 背景层
  bgBase:    'var(--color-bg-base)',
  bgSurface: 'var(--color-bg-surface)',
  bgRaised:  'var(--color-bg-raised)',
  bgSubtle:  'var(--color-bg-subtle)',
  bgMuted:   'var(--color-bg-muted)',

  // 文字
  textPrimary:    'var(--color-text-primary)',
  textSecondary:  'var(--color-text-secondary)',
  textTertiary:   'var(--color-text-tertiary)',
  textQuaternary: 'var(--color-text-quaternary)',
  textOnAccent:   'var(--color-text-on-accent)',

  // 边框
  border:       'var(--color-border)',
  borderStrong: 'var(--color-border-strong)',

  // 填充
  fillPrimary:    'var(--color-fill-primary)',
  fillSecondary:  'var(--color-fill-secondary)',
  fillTertiary:   'var(--color-fill-tertiary)',
  fillQuaternary: 'var(--color-fill-quaternary)',

  // 系统色
  blue:   'var(--color-blue)',
  green:  'var(--color-green)',
  red:    'var(--color-red)',
  orange: 'var(--color-orange)',
  yellow: 'var(--color-yellow)',
  purple: 'var(--color-purple)',
  indigo: 'var(--color-indigo)',
  pink:   'var(--color-pink)',
  teal:   'var(--color-teal)',

  // 语义别名
  primary:  'var(--color-primary)',
  success:  'var(--color-success)',
  warning:  'var(--color-warning)',
  danger:   'var(--color-danger)',
  info:     'var(--color-info)',
} as const

// ── 圆角 ─────────────────────────────────────────────────────────────────────
export const radius = {
  xs:   'var(--radius-xs)',    // 4px
  sm:   'var(--radius-sm)',    // 6px
  md:   'var(--radius-md)',    // 10px
  lg:   'var(--radius-lg)',    // 14px
  xl:   'var(--radius-xl)',    // 20px
  full: 'var(--radius-full)',  // 9999px
} as const

// ── 阴影 ─────────────────────────────────────────────────────────────────────
export const shadow = {
  sm: 'var(--shadow-sm)',
  md: 'var(--shadow-md)',
  lg: 'var(--shadow-lg)',
  xl: 'var(--shadow-xl)',
} as const

// ── 动效时间 ──────────────────────────────────────────────────────────────────
export const duration = {
  fast:   'var(--duration-fast)',    // 100ms
  normal: 'var(--duration-normal)', // 200ms
  slow:   'var(--duration-slow)',   // 350ms
} as const

// ── 语义色说明（注释供开发者参考）────────────────────────────────────────────
/**
 * 使用指南：
 *
 * primary  / blue   → 可点击元素、链接、选中状态、主操作按钮
 * success  / green  → 成功提示、完成状态、✅ 图标
 * warning  / yellow → 温和警告、提示信息、⚠️ 图标（轻）
 *            orange → 强警告、注意操作、⚠️ 图标（重）
 * danger   / red    → 危险操作、错误信息、删除、❌ 图标
 * info     / teal   → 信息提示、说明文字、ℹ️ 图标
 * purple          → AI 功能标记、高级/Pro 徽章
 * indigo          → 次级强调、快捷键提示
 * pink            → 标签色、情感标记
 *
 * 背景使用原则：
 * bg-base     → <body> / 最外层容器
 * bg-surface  → Card / Sheet / Form
 * bg-raised   → Dropdown / Modal / Popover
 * bg-subtle   → Sidebar / Section 分区背景
 * bg-muted    → Input / Code Block / Disabled
 */
