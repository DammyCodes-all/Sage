---
name: Sage
description: Understand the code before you trust it.
colors:
  sage: "#2C664A"
  sage-strong: "#22523B"
  sage-soft: "#E1EEE3"
  paper: "#F5F3EA"
  surface: "#FBFAF4"
  surface-muted: "#E9ECE2"
  ink: "#17231C"
  muted-ink: "#55645B"
  line: "#D6DBCF"
  amber: "#8A5A12"
  amber-soft: "#FBF4E6"
  rust: "#9E4527"
  rust-soft: "#FBF0EB"
  code: "#141F19"
  code-foreground: "#E8EFE8"
typography:
  display:
    fontFamily: "Instrument Sans, ui-sans-serif, system-ui, sans-serif"
    fontSize: "clamp(2.5rem, 6.2vw, 4.25rem)"
    fontWeight: 600
    lineHeight: 1.02
    letterSpacing: "-0.035em"
  headline:
    fontFamily: "Instrument Sans, ui-sans-serif, system-ui, sans-serif"
    fontSize: "clamp(1.75rem, 3.6vw, 2.5rem)"
    fontWeight: 600
    lineHeight: 1.08
    letterSpacing: "-0.025em"
  title:
    fontFamily: "Instrument Sans, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1.25rem"
    fontWeight: 600
    lineHeight: 1.3
    letterSpacing: "-0.015em"
  body:
    fontFamily: "Instrument Sans, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.65
  label:
    fontFamily: "Instrument Sans, ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.75rem"
    fontWeight: 600
    lineHeight: 1.4
    letterSpacing: "0.04em"
rounded:
  control: "6px"
  sm: "6px"
  md: "8px"
  lg: "10px"
  xl: "14px"
  2xl: "18px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "16px"
  lg: "24px"
  xl: "32px"
components:
  button-primary:
    backgroundColor: "{colors.sage}"
    textColor: "{colors.surface}"
    rounded: "{rounded.control}"
    padding: "0 14px"
    height: "40px"
  button-primary-hover:
    backgroundColor: "{colors.sage-strong}"
    textColor: "{colors.surface}"
    rounded: "{rounded.control}"
  button-secondary:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.control}"
    padding: "0 14px"
    height: "40px"
  input:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.control}"
    height: "40px"
  card:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.xl}"
    padding: "20px"
---

# Design System: Sage

## Overview

**Creative North Star: "The Calibration Instrument"**

Sage is a research instrument, not a marketing site. The interface reads like a well-made lab tool: warm paper, dark ink, one sage accent, and measurement marks everywhere confidence meets accuracy. Every screen answers "what did the learner understand, and how sure were they?" before it answers anything decorative.

Density is calm and phone-first. One primary action per view, generous line length for reading, and code set apart on a dark ink surface so running the code feels separate from reading about it. The only authored motion is the calibration bars drawing once on landing; everything else is a short state change.

**Key Characteristics:**

- Warm paper canvas with ink text and a single sage accent.
- Measurement language: tick marks, mono numbers, confidence against accuracy on the same scale.
- Phone-first, single-column flow that expands to two columns on desktop.
- Borders carry resting elevation; shadows appear only on lift.
- Mono is reserved for code, participant codes, scores and measurements.

## Colors

Warm paper and ink with sage as the single accent. Amber means unverified, rust means error or loss. The same semantic roles remap in dark mode.

### Primary

- **Sage** (#2C664A): Primary actions, verified states, active correctness. Hover deepens to sage-strong (#22523B). Tinted surfaces use sage-soft (#E1EEE3).
- **Sage Strong** (#22523B): Hover and pressed state for primary actions.

### Neutral

- **Paper** (#F5F3EA): Page background.
- **Surface** (#FBFAF4): Cards and panels.
- **Surface Muted** (#E9ECE2): Inset areas and quiet fills.
- **Ink** (#17231C): Primary text.
- **Muted Ink** (#55645B): Secondary text.
- **Line** (#D6DBCF): Borders and dividers.
- **Code Ink** (#141F19): Code block surface, with code-foreground (#E8EFE8) text.

### Named Rules

- **Amber** (#8A5A12, soft #FBF4E6): Unverified languages, attention states. Never used as decoration.
- **Rust** (#9E4527, soft #FBF0EB): Errors, missed answers, destructive actions.
- **The One Accent Rule.** Sage is the only hue that means "go". Amber means "not yet verified", rust means "wrong or lost". Never add a second decorative accent.

## Typography

**Display Font:** Instrument Sans (with ui-sans-serif, system-ui fallback)
**Body Font:** Instrument Sans (with ui-sans-serif, system-ui fallback)
**Label/Mono Font:** JetBrains Mono (with ui-monospace, SFMono-Regular, Menlo fallback)

**Character:** Technical and plain-spoken. Tight, semibold headings; relaxed body for reading; mono only where a machine produced the value.

### Hierarchy

- **Display** (600, clamp(2.5rem, 6.2vw, 4.25rem), 1.02): Landing hero only ("Understand the code before you trust it.").
- **Headline** (600, clamp(1.75rem, 3.6vw, 2.5rem), 1.08): Section titles ("Three ways in", "Confidence did not track comprehension.").
- **Title** (600, 1.25rem, 1.3): Card titles and panel headings.
- **Body** (400, 1rem, 1.65): Prose and descriptions. Measure caps at 44rem.
- **Label** (600, 0.75rem, 0.04em, uppercase): Field labels, table headers, small badges.

### Named Rules

- **The No Eyebrow Rule.** Never put an uppercase kicker above a heading. The heading is the entry point.
- **The Mono As Evidence Rule.** Monospace is reserved for code, participant codes, scores and measurements. Never use it as decoration.

## Layout

Single-column phone flow inside a 72rem page container; prose rarely exceeds a 44rem measure and forms a 34rem one. Sections breathe at 48–64px. Spacing follows a 4px base unit (4 / 8 / 16 / 24 / 32).

Authenticated app views keep the sidebar left and left-align the measure column beside it on desktop (`lg:mx-0`), so content sits close to the nav instead of centering in the leftover space. Marketing and logged-out views stay centered.

The landing is three sections: a hero with a working 3-beat trace exhibit (one real bank bug interrogated step by step), one calibration-gap proof strip, and a close with the 3-step verification pipeline and the start action. Forms are single column with a two-up grid for related fields on small screens and up.

**The One Action Rule.** Each view has one primary action. Everything else is secondary or ghost.

## Elevation & Depth

Flat by default. Resting cards carry a 1px line border and no shadow; depth comes from tonal layering (paper to surface to surface-muted).

### Shadow Vocabulary

- **Extra small** (`box-shadow: 0 1px 2px 0 rgb(23 35 28 / 0.05)`): Active nav item, small lifted chips.
- **Small** (`box-shadow: 0 1px 3px 0 rgb(23 35 28 / 0.08), 0 1px 2px -1px rgb(23 35 28 / 0.06)`): Hover lift on cards that are links.
- **Medium** (`box-shadow: 0 8px 24px -12px rgb(23 35 28 / 0.18), 0 2px 6px -2px rgb(23 35 28 / 0.08)`): Popovers and dropdowns.
- **Large** (`box-shadow: 0 24px 48px -24px rgb(23 35 28 / 0.24), 0 4px 12px -4px rgb(23 35 28 / 0.08)`): Modals and sheets.

### Named Rules

- **The Flat-By-Default Rule.** Surfaces are flat at rest. Shadows appear only as a response to state (hover, popover, modal).

## Shapes

Controls are slightly rounded (6px); cards are soft rectangles (14px); pills are reserved for badges and small status controls. Borders are 1px lines, never heavy outlines.

- Controls (buttons, inputs, selects, textareas, nav items): 6px.
- Small fills and inline code: 4px.
- Cards, code blocks, empty states: 14px.
- Badges, dots, focus rings on pills: full radius.

**The Pill Reserve Rule.** If it is not a badge or a status dot, it is not fully rounded.

## Components

### Buttons

- **Shape:** Slightly rounded (6px).
- **Primary:** Sage background with surface text, 40px tall, 14px horizontal padding, semibold.
- **Hover / Focus:** Deepens to sage-strong; 3px sage ring at 30% on focus-visible; presses translate 1px down.
- **Secondary / Ghost / Danger:** Secondary is a surface button with a line border; ghost is text-only on transparent; danger is rust fill with white text. Link variant is unpadded accent text with underline on hover.

### Badges

- **Style:** Pill, 11–12px semibold, tinted fill per tone (sage, amber, rust, neutral, outline, code). Dots mark live states (verified, unverified).
- **State:** Status only, never decoration. One badge per card header at most.

### Cards / Containers

- **Corner Style:** Soft rectangle (14px).
- **Background:** Surface on paper; inset areas use surface-muted.
- **Shadow Strategy:** Border only at rest; small shadow on hover only when the card is a link.
- **Border:** 1px line.
- **Internal Padding:** 20–24px cards, 24–32px feature cards.

### Inputs / Fields

- **Style:** Surface fill, 1px line border, 6px radius, 40px tall, 12px horizontal padding, 14px text.
- **Focus:** Border shifts to sage with a 3px sage ring at 25%.
- **Error / Disabled:** Error border goes rust with a rust-tinted ring; disabled drops to surface-muted at 70% opacity.

### Navigation

- **Style:** Slim sticky utility header (wordmark left, identity right, paper blur). App navigation lives outside the header: sidebar on desktop, bottom tab bar on mobile.
- **Desktop:** Narrow sidebar column top-anchored under the header, no divider; content sits close beside it. Its icons share the header wordmark's left edge at every width (the aside mirrors the page container's offset). Icon + label rows, 40px tall, 6px radius. The active route is the only item with an accent-soft fill and accent text; inactive items are muted text.
- **Mobile:** Fixed bottom tab bar with four equal tabs (icon + 11px label, 56px targets) and a top indicator on the active tab; a spacer keeps page content clear. No hamburger, no header scroll row.

### Code Block

Pierre Dark syntax highlighting (via Shiki) on an elevated editor slab that
stays dark in both colour schemes. The header carries mac dots, the language
label and filename, plus the verification badge; copy lives in the header.
The body is JetBrains Mono at 13px with muted line numbers. Highlighting is
computed server-side and passed in as HTML so quiz questions render without
shipping a highlighter to the browser.

### Markdown

Question prompts and explanations render light markdown (bold, italic,
inline code, links, lists) through a shared `Markdown` component; raw HTML
never parses, so author markup cannot inject scripts. Answer options stay
plain text on purpose: they are literal program outputs the runner matches
exactly, so markup there would corrupt verification.

### Calibration Bar

Two horizontal bars on the same 0–100 scale: amber for felt confidence, sage for measured accuracy. Values are mono. Bars draw once on first paint and respect reduced motion.

### Confidence Scale

The signature control. Four segmented options in a single bordered row, selected state in sage-soft with sage text. Chosen before the answer is revealed, never after.

## Do's and Don'ts

Concrete guardrails grounded in the shipped implementation.

### Do:

- **Do** use semantic tokens (`bg-surface`, `text-muted`, `border-border`). Never hardcode a ramp value in a component.
- **Do** keep one primary action per view; everything else is secondary or ghost.
- **Do** use mono only for code, participant codes, scores and measurements.
- **Do** keep cards at 14px radius and controls at 6px; reserve pills for badges.
- **Do** keep interactive targets at least 40px tall on mobile.

### Don't:

- **Don't** put an uppercase eyebrow above a heading.
- **Don't** use an editorial serif; the voice is technical, not magazine-like.
- **Don't** add a second accent hue; amber means unverified, rust means error.
- **Don't** put shadows on resting cards; the border is the elevation.
- **Don't** use monospace as decoration.
