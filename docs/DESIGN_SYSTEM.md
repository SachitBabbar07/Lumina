# LUMINA Design System

> **Version:** 1.0  
> **Last Updated:** August 25, 2026  
> **Status:** Canonical Reference — all UI work must conform to this document

---

## Table of Contents

1. [Design Philosophy](#1-design-philosophy)
2. [Color System](#2-color-system)
3. [Typography](#3-typography)
4. [Spacing](#4-spacing)
5. [Border Radius](#5-border-radius)
6. [Depth & Shadows](#6-depth--shadows)
7. [Component Visual Specs](#7-component-visual-specs)
8. [Motion Design](#8-motion-design)
9. [Responsive Behavior](#9-responsive-behavior)
10. [Accessibility](#10-accessibility)
11. [Master AI Design Prompt](#11-master-ai-design-prompt)

---

## 1. Design Philosophy

### Style

**Dark Ambient Minimalism + Aurora Accent + Restrained Glassmorphism**

### One-Line Summary

> *"The knowledge graph is the product. Everything else is darkness."*

### Core Principles

| # | Principle | What It Means |
|---|-----------|---------------|
| 1 | **Graph Is Hero** | The interactive knowledge graph is the centerpiece of every screen. All other UI exists only to support it. Nothing competes with the graph for visual attention. |
| 2 | **Dark Canvas Makes Nodes Pop** | The near-black background (`#0A0E1A`) is not decorative — it is functional. It provides maximum contrast so colored nodes and edges are immediately legible. |
| 3 | **Restraint Is Premium** | Every surface, glow, gradient, and animation must earn its place. If removing an element doesn't hurt comprehension, remove it. Fewer layers = higher perceived quality. |
| 4 | **Animation Serves Comprehension** | Motion is never decorative. Every animation must help the user understand a relationship, a transition, or a state change. If it doesn't teach, it doesn't move. |
| 5 | **Color Means Something** | Colors are semantic. Indigo = primary action / core concepts. Emerald = process. Blue = component. Orange = event. Pink = person. Violet = definition. Never use accent color purely for decoration. |

---

## 2. Color System

### 2.1 Core Palette

| Token | Role | HEX | Tailwind |
|-------|------|-----|----------|
| `--color-bg` | Page background | `#0A0E1A` | Custom (`bg-[#0A0E1A]`) |
| `--color-surface` | Cards, panels | `#111827` | `gray-900` |
| `--color-surface-elevated` | Raised surfaces, dropdowns | `#1F2937` | `gray-800` |
| `--color-border` | Default borders | `#1F2937` | `gray-800` |
| `--color-border-active` | Active / focus borders | `#374151` | `gray-700` |
| `--color-text-primary` | Headings, important text | `#F9FAFB` | `gray-50` |
| `--color-text-secondary` | Body text, descriptions | `#9CA3AF` | `gray-400` |
| `--color-text-muted` | Captions, placeholders | `#6B7280` | `gray-500` |

### 2.2 Accent Colors

| Token | Role | HEX | Tailwind |
|-------|------|-----|----------|
| `--color-primary` | Primary accent, CTA, active state | `#818CF8` | `indigo-400` |
| `--color-primary-hover` | Primary hover state | `#6366F1` | `indigo-500` |
| `--color-secondary` | Secondary accent, visited links | `#A78BFA` | `violet-400` |
| `--color-highlight` | Highlight, sparklines, active edges | `#22D3EE` | `cyan-400` |

### 2.3 Node Category Colors

Each concept node in the knowledge graph is colored by its semantic category:

| Category | HEX | Tailwind | Usage |
|----------|-----|----------|-------|
| **Core** | `#818CF8` | `indigo-400` | Central / root concepts |
| **Process** | `#34D399` | `emerald-400` | Workflows, algorithms, steps |
| **Component** | `#60A5FA` | `blue-400` | Parts, building blocks |
| **Event** | `#FB923C` | `orange-400` | Historical events, triggers |
| **Person** | `#F472B6` | `pink-400` | People, roles, figures |
| **Definition** | `#A78BFA` | `violet-400` | Terms, definitions, glossary |

> [!IMPORTANT]
> Node colors must always be applied at **full opacity** on the node fill and at **20% opacity** as the node's subtle glow/ring. Never mix category colors on a single node.

### 2.4 Semantic Colors

| Token | Role | HEX | Tailwind |
|-------|------|-----|----------|
| `--color-success` | Success states, correct answers | `#34D399` | `emerald-400` |
| `--color-error` | Errors, incorrect answers | `#F87171` | `red-400` |
| `--color-warning` | Warnings, cautions | `#FBBF24` | `amber-400` |
| `--color-info` | Informational notices | `#60A5FA` | `blue-400` |

### 2.5 Aurora Gradient (Background Only)

The aurora gradient is a **subtle ambient effect** applied only to the page-level background. It must never appear on cards, modals, or components.

```css
/* Aurora gradient — apply to <body> or top-level layout wrapper only */
.aurora-bg {
  background:
    radial-gradient(
      ellipse 80% 50% at 20% 80%,
      rgba(99, 102, 241, 0.15),   /* indigo-500 at 15% */
      transparent
    ),
    radial-gradient(
      ellipse 60% 40% at 80% 20%,
      rgba(139, 92, 246, 0.10),   /* violet-500 at 10% */
      transparent
    ),
    radial-gradient(
      ellipse 50% 50% at 50% 50%,
      rgba(34, 211, 238, 0.08),   /* cyan-400 at 8% */
      transparent
    ),
    #0A0E1A;                       /* base background */
}
```

> [!WARNING]
> Keep individual aurora layers between **8–15% opacity**. Combined perceived opacity should never exceed ~20%. If you can clearly "see" the gradient, it's too strong.

---

## 3. Typography

### Font Family

**Geist** — loaded via `next/font/google` for zero-FOUT, self-hosted delivery.

```tsx
// app/layout.tsx
import { Geist } from 'next/font/google';

const geist = Geist({
  subsets: ['latin'],
  variable: '--font-geist',
});
```

Tailwind config:
```ts
fontFamily: {
  sans: ['var(--font-geist)', 'system-ui', 'sans-serif'],
}
```

### Type Scale

| Token | Size | Tailwind | Weight | Letter Spacing | Line Height | Usage |
|-------|------|----------|--------|----------------|-------------|-------|
| **Hero** | 48px | `text-5xl` | 700 (bold) | `-0.02em` | 1.1 | Landing hero headline |
| **Section** | 30px | `text-3xl` | 600 (semibold) | `-0.01em` | 1.2 | Section headings |
| **Card Title** | 20px | `text-xl` | 600 (semibold) | normal | 1.3 | Card headers, panel titles |
| **Body** | 16px | `text-base` | 400 (regular) | normal | 1.6 | Paragraphs, descriptions |
| **Small** | 14px | `text-sm` | 400 (regular) | normal | 1.5 | Secondary info, metadata |
| **Caption** | 12px | `text-xs` | 500 (medium) | `0.02em` | 1.4 | Labels, badges, timestamps |

### Weight Rules

- **Maximum 3 weights in daily use:** 400 (regular), 500 (medium), 600 (semibold)
- **700 (bold):** Reserved exclusively for the hero headline
- **Never use 300 or lighter** on dark backgrounds — readability degrades rapidly

---

## 4. Spacing

### Base Unit: 4px

All spacing derives from a **4px base grid**. Use Tailwind's default spacing scale:

| Token | Value | Tailwind | Usage |
|-------|-------|----------|-------|
| `xs` | 4px | `p-1`, `gap-1` | Icon padding, tight gaps |
| `sm` | 8px | `p-2`, `gap-2` | Inline element spacing |
| `md` | 12px | `p-3`, `gap-3` | Compact padding |
| `base` | 16px | `p-4`, `gap-4` | Default component padding |
| `lg` | 20px | `p-5`, `gap-5` | Comfortable padding |
| `xl` | 24px | `p-6`, `gap-6` | **Card padding (standard)** |
| `2xl` | 32px | `p-8`, `gap-8` | **Section gaps (standard)** |
| `3xl` | 40px | `p-10`, `gap-10` | Major section breaks |
| `4xl` | 48px | `p-12`, `gap-12` | Page-level padding |
| `5xl` | 64px | `p-16`, `gap-16` | Hero vertical padding |

### Key Spacing Rules

| Context | Spacing | Tailwind |
|---------|---------|----------|
| Card internal padding | 24px | `p-6` |
| Between cards / sections | 32px | `space-y-8` or `gap-8` |
| Page horizontal padding | 16px mobile, 32px tablet, 64px desktop | `px-4 md:px-8 lg:px-16` |
| Between form elements | 16px | `space-y-4` |
| Icon-to-text gap | 8px | `gap-2` |
| Button internal padding | 12px vertical, 24px horizontal | `py-3 px-6` |

---

## 5. Border Radius

| Token | Value | Tailwind | Usage |
|-------|-------|----------|-------|
| `sm` | 6px | `rounded-md` | Small chips, inline tags |
| `base` | 8px | `rounded-lg` | **Buttons, inputs, toggles** |
| `lg` | 12px | `rounded-xl` | **Cards, concept nodes, toasts** |
| `xl` | 16px | `rounded-2xl` | **Modals, slide-over panels** |
| `full` | 9999px | `rounded-full` | **Badges, avatar circles, pills** |

> [!NOTE]
> Never mix radius sizes on adjacent elements. If a card is `rounded-xl`, inner elements should use `rounded-lg` or smaller — never `rounded-2xl`.

---

## 6. Depth & Shadows

### Philosophy: Tonal Elevation, Not Box-Shadows

LUMINA uses **background color stepping** to communicate depth — NOT traditional `box-shadow`. Darker = further back, lighter = closer to user.

| Depth Level | Background | Tailwind | Usage |
|-------------|-----------|----------|-------|
| **Level 0** (Canvas) | `#0A0E1A` | Custom | Page background |
| **Level 1** (Surface) | `#111827` | `bg-gray-900` | Cards, panels at rest |
| **Level 2** (Elevated) | `#1F2937` | `bg-gray-800` | Hovered cards, dropdowns |
| **Level 3** (Prominent) | `#374151` | `bg-gray-700` | Active states, selected items |

### The ONE Exception: Indigo Glow

A subtle **indigo box-shadow** is permitted on exactly two elements:

1. **Detail Panel** (concept side-panel)
2. **Modal dialogs**

```css
/* Indigo glow — use sparingly */
.glow-indigo {
  box-shadow: 0 0 40px rgba(129, 140, 248, 0.15),
              0 0 80px rgba(129, 140, 248, 0.05);
}
```

> [!CAUTION]
> Do NOT add box-shadows to cards, buttons, nodes, toasts, or any other element. If you feel the urge to add a shadow, increase the background lightness by one tonal step instead.

### Glass Effect (Restrained Glassmorphism)

Glass treatment is allowed on **exactly two elements**:

1. **Navbar** — fixed at top
2. **Detail Panel** — slide-in side panel

```css
/* Glass treatment */
.glass {
  background: rgba(17, 24, 39, 0.80);  /* gray-900 at 80% */
  backdrop-filter: blur(24px);          /* backdrop-blur-xl */
  -webkit-backdrop-filter: blur(24px);
  border: 1px solid rgba(31, 41, 55, 0.50); /* gray-800 at 50% */
}
```

Tailwind shorthand: `bg-gray-900/80 backdrop-blur-xl border border-gray-800/50`

> [!WARNING]
> Do NOT apply glass/blur to cards, modals, tooltips, dropdowns, or any other element. Glass is expensive on GPU and loses its premium feel when overused.

---

## 7. Component Visual Specs

### 7.1 Navbar

| Property | Value |
|----------|-------|
| **Position** | Fixed top, full width, z-50 |
| **Height** | 64px (`h-16`) |
| **Background** | Glass: `bg-gray-900/80 backdrop-blur-xl` |
| **Border** | Bottom: `border-b border-gray-800/50` |
| **Logo** | Left-aligned, `text-lg font-semibold text-gray-50` |
| **Nav Links** | `text-sm text-gray-400` → hover: `text-gray-50` |
| **Active Link** | `text-indigo-400` with `bg-indigo-400/10 rounded-lg px-3 py-1.5` |

### 7.2 Hero Section

| Property | Value |
|----------|-------|
| **Layout** | Centered, `max-w-2xl mx-auto`, vertically padded `py-16 md:py-24` |
| **Headline** | `text-5xl font-bold text-gray-50 tracking-tight` (−0.02em) |
| **Subheadline** | `text-lg text-gray-400 mt-4` |
| **Visibility** | Fades out and collapses when graph is active (500ms ease-in-out) |
| **Background** | Inherits aurora gradient from page |

### 7.3 Search Input

| Property | Value |
|----------|-------|
| **Width** | `max-w-xl w-full` |
| **Height** | 56px (`h-14`) |
| **Background** | `bg-gray-900` |
| **Border** | `border border-gray-800` → focus: `border-indigo-500 ring-2 ring-indigo-500/20` |
| **Radius** | `rounded-xl` (12px) |
| **Placeholder** | `text-gray-500`, e.g. "What do you want to learn?" |
| **Text** | `text-base text-gray-50` |
| **Icon** | Left: search icon `text-gray-500` → focus: `text-indigo-400` |
| **Button** | Right-inset: primary button "Explore" or arrow icon |

### 7.4 Graph Canvas

| Property | Value |
|----------|-------|
| **Container** | Full width, `min-h-[600px]`, `bg-[#0A0E1A]`, `rounded-xl` |
| **Library** | React Flow with custom node/edge components |
| **Background** | Match page `#0A0E1A` — no visible canvas border |
| **Controls** | React Flow MiniMap + Zoom controls: `bg-gray-900 border-gray-800 rounded-lg` |
| **Edges** | `stroke: #374151` (gray-700), animated dash on hover, `stroke-width: 1.5` |
| **Active Edge** | `stroke: #818CF8` (indigo-400), `stroke-width: 2` |

### 7.5 Concept Node

| Property | Value |
|----------|-------|
| **Shape** | Rounded rectangle, `rounded-xl` (12px), 160–200px wide |
| **Background** | `bg-gray-900` with left border accent (4px, category color) |
| **Border** | `border border-gray-800` |
| **Text** | `text-sm font-medium text-gray-50`, centered or left-aligned |
| **Hover** | `border-{category-color}/50`, subtle glow: `shadow-[0_0_20px_rgba({color},0.15)]` |
| **Selected** | `border-{category-color}`, stronger glow: `shadow-[0_0_30px_rgba({color},0.25)]` |
| **Category Dot** | 8px circle, category color, top-right or inline |
| **Entry Animation** | `opacity: 0 → 1`, `scale: 0.8 → 1`, 400ms ease-out, 150ms stagger |

### 7.6 Detail Panel

| Property | Value |
|----------|-------|
| **Position** | Right side, fixed or absolute, `w-[420px]`, full height below navbar |
| **Background** | Glass: `bg-gray-900/80 backdrop-blur-xl` |
| **Border** | Left: `border-l border-gray-800/50` |
| **Shadow** | Indigo glow (the ONE exception) |
| **Radius** | `rounded-l-2xl` (left corners only, 16px) |
| **Header** | Concept name `text-xl font-semibold text-gray-50` + category badge |
| **Tabs** | "Explain", "Quiz", "Related" — `text-sm`, underline active in indigo-400 |
| **Content** | `text-sm text-gray-400 leading-relaxed` |
| **Entry** | Slide from right, 300ms spring (stiffness 300, damping 30) |
| **Close** | Top-right X button, `text-gray-500 hover:text-gray-50` |

### 7.7 Difficulty Toggle

| Property | Value |
|----------|-------|
| **Type** | 3-option segmented control |
| **Options** | Beginner · Intermediate · Advanced |
| **Container** | `bg-gray-900 rounded-lg p-1 border border-gray-800` |
| **Inactive Segment** | `text-sm text-gray-400 px-4 py-2 rounded-md` |
| **Active Segment** | `bg-gray-800 text-gray-50 font-medium rounded-md` |
| **Transition** | Background slides between segments, 200ms spring |

### 7.8 Quiz Card

| Property | Value |
|----------|-------|
| **Container** | `bg-gray-900 border border-gray-800 rounded-xl p-6` |
| **Question** | `text-base font-medium text-gray-50 mb-4` |
| **Option (default)** | `bg-gray-900 border border-gray-800 rounded-lg p-4 text-sm text-gray-300` |
| **Option (hover)** | `border-gray-700 bg-gray-800/50` |
| **Option (selected)** | `border-indigo-500 bg-indigo-500/10 text-gray-50` |
| **Option (correct)** | `border-emerald-500 bg-emerald-500/10 text-emerald-400` |
| **Option (incorrect)** | `border-red-500 bg-red-500/10 text-red-400` |
| **Explanation** | `text-sm text-gray-400 mt-4 p-4 bg-gray-800/50 rounded-lg` |

### 7.9 Buttons

#### Primary Button
| Property | Value |
|----------|-------|
| **Background** | `bg-indigo-500` |
| **Text** | `text-white font-medium text-sm` |
| **Padding** | `py-3 px-6` |
| **Radius** | `rounded-lg` (8px) |
| **Hover** | `bg-indigo-600` |
| **Active** | `bg-indigo-700` |
| **Focus** | `ring-2 ring-indigo-500/50 ring-offset-2 ring-offset-[#0A0E1A]` |
| **Disabled** | `opacity-50 cursor-not-allowed` |

#### Secondary Button
| Property | Value |
|----------|-------|
| **Background** | `bg-gray-800` |
| **Text** | `text-gray-300 font-medium text-sm` |
| **Border** | `border border-gray-700` |
| **Hover** | `bg-gray-700 text-gray-50` |
| **Active** | `bg-gray-600` |

#### Ghost Button
| Property | Value |
|----------|-------|
| **Background** | Transparent |
| **Text** | `text-gray-400 font-medium text-sm` |
| **Hover** | `bg-gray-800/50 text-gray-50` |
| **Active** | `bg-gray-800` |

#### Icon Button
| Property | Value |
|----------|-------|
| **Size** | `h-10 w-10` (40px) |
| **Background** | Transparent |
| **Icon** | `text-gray-400`, 20px |
| **Hover** | `bg-gray-800 text-gray-50` |
| **Radius** | `rounded-lg` |

### 7.10 Loading State

| Property | Value |
|----------|-------|
| **Container** | Centered in graph canvas area |
| **Spinner** | Pulsing indigo ring or orbital animation, 48px |
| **Messages** | Rotating text: "Extracting concepts…", "Building connections…", "Mapping knowledge…" |
| **Message Style** | `text-sm text-gray-400`, 800ms fade cycle between messages |
| **Background** | Inherit canvas `#0A0E1A` |

### 7.11 Error Toast

| Property | Value |
|----------|-------|
| **Position** | Bottom-right, 24px from edges |
| **Background** | `bg-gray-900 border border-red-500/30` |
| **Radius** | `rounded-xl` (12px) |
| **Icon** | Red alert circle, `text-red-400` |
| **Title** | `text-sm font-medium text-gray-50` |
| **Message** | `text-sm text-gray-400` |
| **Dismiss** | X button or auto-dismiss after 5s |
| **Entry** | Slide up + fade in, 300ms spring |
| **Exit** | Fade out + slide down, 200ms ease-in |

### 7.12 Tooltips

| Property | Value |
|----------|-------|
| **Background** | `bg-gray-800` |
| **Text** | `text-xs text-gray-300` |
| **Padding** | `px-3 py-1.5` |
| **Radius** | `rounded-md` (6px) |
| **Arrow** | 6px, matching `bg-gray-800` |
| **Delay** | 300ms before showing |
| **Animation** | Fade in, 150ms ease-out |

### 7.13 Badges

| Property | Value |
|----------|-------|
| **Background** | Category color at 10% opacity, e.g. `bg-indigo-400/10` |
| **Text** | Category color at full, e.g. `text-indigo-400` |
| **Font** | `text-xs font-medium` |
| **Padding** | `px-2.5 py-0.5` |
| **Radius** | `rounded-full` |
| **Border** | None |

---

## 8. Motion Design

### Animation Specifications

| Element | Duration | Easing | Property | Details |
|---------|----------|--------|----------|---------|
| **Graph node entry** | 400ms | `ease-out` | `opacity`, `scale` | `0→1` opacity, `0.8→1` scale, **150ms stagger** between nodes |
| **Edge drawing** | 300ms | `ease-out` | `stroke-dashoffset` | SVG dash animation, line draws from source to target |
| **Detail panel slide** | 300ms | Spring | `translateX` | Stiffness: 300, Damping: 30 (Framer Motion spring) |
| **Hero collapse** | 500ms | `ease-in-out` | `opacity`, `height` | Hero fades and collapses when graph activates |
| **Hover effects** | 150ms | `ease-out` | `background`, `border`, `shadow` | All hover transitions use this timing |
| **Tab switch** | 200ms | Spring | `opacity`, layout | Content cross-fades, underline indicator slides |
| **Loading messages** | 800ms | Fade cycle | `opacity` | Messages rotate: fade out → swap text → fade in |
| **Toast enter** | 300ms | Spring | `translateY`, `opacity` | Slides up from below viewport |
| **Toast exit** | 200ms | `ease-in` | `translateY`, `opacity` | Slides down and fades |
| **Button press** | 100ms | `ease-out` | `scale` | Subtle `scale(0.97)` on mousedown |
| **Node hover glow** | 200ms | `ease-out` | `box-shadow`, `border` | Category-colored glow fades in |

### Framer Motion Defaults

```tsx
// Use these as shared transition presets
export const transitions = {
  spring: { type: 'spring', stiffness: 300, damping: 30 },
  smooth: { duration: 0.3, ease: 'easeOut' },
  slow:   { duration: 0.5, ease: 'easeInOut' },
  fast:   { duration: 0.15, ease: 'easeOut' },
} as const;

// Stagger container for node entry
export const staggerContainer = {
  hidden: {},
  show: {
    transition: { staggerChildren: 0.15 },
  },
};

// Individual node entry
export const nodeEntry = {
  hidden: { opacity: 0, scale: 0.8 },
  show:   { opacity: 1, scale: 1, transition: { duration: 0.4, ease: 'easeOut' } },
};
```

### What NOT to Animate

| ❌ Don't Animate | Why |
|------------------|-----|
| **Background colors / gradients** | Causes repaint storms, looks cheap |
| **Body text** | Typed/animated text is distracting for reading |
| **Parallax effects** | Conflicts with the graph canvas, adds no value |
| **Page transitions** | Next.js App Router handles this; manual transitions cause jank |
| **Continuous looping ambient motion** | Drains battery, distracts from content |

---

## 9. Responsive Behavior

### Breakpoint Strategy

LUMINA is **desktop-first**. The graph experience is optimized for large screens.

| Breakpoint | Width | Tailwind | Layout |
|------------|-------|----------|--------|
| **Desktop (optimal)** | 1280px+ | `xl:` | Full layout: graph + side detail panel |
| **Desktop (compact)** | 1024–1279px | `lg:` | Narrower detail panel (360px) |
| **Tablet** | 768–1023px | `md:` | Detail panel → full-width bottom sheet |
| **Mobile** | < 768px | default | Simplified single-column layout |

### Layout Adaptations

#### Desktop (1280px+)
- Graph canvas fills left ~65% of viewport
- Detail panel slides in on right, 420px wide
- Navbar shows all links inline
- Hero section at full size

#### Tablet (768–1023px)
- Graph canvas fills full width
- Detail panel becomes a **bottom sheet** (slides up from bottom, 60% viewport height, draggable)
- Navbar may collapse secondary links into a menu
- Hero section reduces padding

#### Mobile (< 768px)
- Graph canvas fills full width, controls simplified
- Detail panel becomes a **full-screen overlay**
- Single-column layout for all non-graph screens
- Search input goes full-width below a smaller hero
- Difficulty toggle stacks if needed

#### Graph Canvas
- **Always full-width** within its container — no responsive scaling on the canvas itself
- React Flow handles internal pan/zoom at any size
- MiniMap hides on mobile (`hidden md:block`)

---

## 10. Accessibility

### Contrast Ratios

All text must pass **WCAG 2.1 AA** minimum contrast on dark backgrounds:

| Text Color | Background | Ratio | Pass? |
|-----------|------------|-------|-------|
| `#F9FAFB` (gray-50) | `#0A0E1A` | **17.4:1** | ✅ AAA |
| `#F9FAFB` (gray-50) | `#111827` | **14.5:1** | ✅ AAA |
| `#9CA3AF` (gray-400) | `#0A0E1A` | **7.2:1** | ✅ AA |
| `#9CA3AF` (gray-400) | `#111827` | **6.0:1** | ✅ AA |
| `#6B7280` (gray-500) | `#0A0E1A` | **4.6:1** | ✅ AA (large text) |
| `#6B7280` (gray-500) | `#111827` | **3.8:1** | ⚠️ Large text only |
| `#818CF8` (indigo-400) | `#0A0E1A` | **6.3:1** | ✅ AA |

> [!IMPORTANT]
> `gray-500` (`#6B7280`) should ONLY be used for captions/labels at 12px+ with `font-weight: 500`. Never use it for body text.

### Focus States

All interactive elements must show a visible focus ring for keyboard navigation:

```css
/* Global focus style */
:focus-visible {
  outline: none;
  box-shadow:
    0 0 0 2px #0A0E1A,          /* gap ring matching background */
    0 0 0 4px #6366F1;          /* indigo-500 focus ring */
}
```

Tailwind: `focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0A0E1A]`

### Keyboard Navigation

| Element | Key | Action |
|---------|-----|--------|
| Graph nodes | `Tab` / `Shift+Tab` | Navigate between nodes |
| Graph nodes | `Enter` / `Space` | Select node (open detail panel) |
| Graph nodes | `Escape` | Deselect / close detail panel |
| Detail panel tabs | `Arrow Left` / `Arrow Right` | Switch tabs |
| Quiz options | `Arrow Up` / `Arrow Down` | Navigate options |
| Quiz options | `Enter` / `Space` | Select option |
| Modal | `Escape` | Close modal |
| Search input | `Ctrl+K` / `⌘K` | Focus search (global shortcut) |

### Additional Requirements

- **No font weight below 400** on dark backgrounds — light weights are illegible
- **All images** (if any) must have descriptive `alt` text
- **Interactive elements** must have minimum 44×44px touch targets on mobile
- **Animated content** must respect `prefers-reduced-motion`:

```css
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
  }
}
```

---

## 11. Master AI Design Prompt

Copy-paste the following prompt into any AI design tool (v0, Cursor, Copilot, etc.) to establish the LUMINA visual context:

~~~
You are building UI for LUMINA — an AI-powered educational web app that transforms
any topic into an interactive visual knowledge graph. Follow this design system exactly.

STYLE: Dark Ambient Minimalism. The knowledge graph IS the product — everything else
is darkness that exists to make the graph pop.

COLORS:
- Page background: #0A0E1A (near-black navy)
- Surface (cards, panels): #111827 (gray-900)
- Surface elevated (hover, dropdowns): #1F2937 (gray-800)
- Borders: #1F2937, active borders: #374151
- Text primary: #F9FAFB (gray-50) — headings, important content
- Text secondary: #9CA3AF (gray-400) — body text, descriptions
- Text muted: #6B7280 (gray-500) — captions only, never body text
- Primary accent: #818CF8 (indigo-400) — CTAs, active states, links
- Primary hover: #6366F1 (indigo-500)
- Secondary accent: #A78BFA (violet-400)
- Cyan highlight: #22D3EE (cyan-400) — sparklines, highlights
- Success: #34D399, Error: #F87171, Warning: #FBBF24, Info: #60A5FA
- Node categories: Core=#818CF8, Process=#34D399, Component=#60A5FA,
  Event=#FB923C, Person=#F472B6, Definition=#A78BFA

FONTS:
- Font family: Geist (loaded via next/font/google)
- Hero: 48px, bold (700), -0.02em tracking
- Section headings: 30px, semibold (600)
- Card titles: 20px, semibold (600)
- Body: 16px, regular (400), 1.6 line-height
- Small: 14px, regular
- Caption: 12px, medium (500), 0.02em tracking
- Max weights: 400, 500, 600. Use 700 ONLY for hero.

SPACING:
- Base unit: 4px. Card padding: 24px (p-6). Section gaps: 32px (space-y-8).
- Button padding: py-3 px-6. Icon-text gap: 8px (gap-2).

BORDER RADIUS:
- Buttons & inputs: rounded-lg (8px)
- Cards & nodes: rounded-xl (12px)
- Modals & panels: rounded-2xl (16px)
- Badges: rounded-full

DEPTH (Tonal Elevation — NOT box-shadows):
- Depth is communicated through background color: #0A0E1A → #111827 → #1F2937 → #374151
- Do NOT use box-shadow on cards, buttons, or nodes.
- ONE EXCEPTION: subtle indigo glow (rgba(129,140,248,0.15)) on the detail panel and modals only.

GLASS RULES:
- Glass effect (bg-gray-900/80 backdrop-blur-xl border-gray-800/50) is allowed
  ONLY on navbar and detail panel. Nothing else gets glass treatment.

AURORA GRADIENT:
- Subtle radial gradient on the page background ONLY (not on cards or components).
- Uses indigo/violet/cyan at 10-15% opacity. If you can clearly see it, it's too strong.

ANIMATION RULES:
- Graph nodes enter: 400ms ease-out, opacity 0→1, scale 0.8→1, 150ms stagger
- Edges: 300ms SVG stroke-dashoffset draw animation
- Panel slide: 300ms spring (stiffness 300, damping 30)
- Hero collapse: 500ms ease-in-out
- Hover: 150ms ease-out
- Tab switch: 200ms spring
- Loading messages: 800ms fade cycle
- Toast: 300ms spring slide-in
- DO NOT animate: backgrounds, body text, parallax, continuous ambient motion

COMPONENT STYLE:
- Navbar: fixed top, glass, h-16, border-b border-gray-800/50
- Search: h-14, bg-gray-900, rounded-xl, focus ring indigo-500
- Nodes: bg-gray-900, 4px left border in category color, rounded-xl, glow on hover
- Detail panel: right side 420px, glass, rounded-l-2xl, indigo glow shadow, tabs inside
- Buttons primary: bg-indigo-500 text-white rounded-lg hover:bg-indigo-600
- Buttons secondary: bg-gray-800 border-gray-700 text-gray-300 rounded-lg
- Buttons ghost: transparent text-gray-400 hover:bg-gray-800/50
- Badges: bg-{color}/10 text-{color} rounded-full text-xs px-2.5 py-0.5
- Toasts: bg-gray-900 border-{semantic-color}/30 rounded-xl, bottom-right

INTERACTION MODEL:
- Click graph node → detail panel slides in from right with explanation, quiz, related concepts
- Type topic → AI generates graph → nodes animate in with stagger
- Difficulty toggle (Beginner/Intermediate/Advanced) changes content depth

DO's:
✓ Use Tailwind utility classes
✓ Use shadcn/ui components as base, restyle to match this system
✓ Use Framer Motion for animations
✓ Use React Flow for the graph
✓ Keep all text WCAG AA contrast compliant
✓ Show focus-visible rings (indigo-500) on interactive elements
✓ Respect prefers-reduced-motion

DON'Ts:
✗ No gradients on components (aurora is background-only)
✗ No box-shadows except the one indigo glow exception
✗ No glass effect on anything except navbar and detail panel
✗ No font-weight below 400
✗ No font-weight 700 except hero headline
✗ No animated body text or parallax
✗ No rounded corners larger than the parent container
~~~

---

> [!TIP]
> **Using this document:** Search for the component name (e.g., "Quiz Card") to find its exact spec. When in doubt about a color, spacing, or animation value — the value listed here is canonical. If it's not in this document, it doesn't exist in the design system.
