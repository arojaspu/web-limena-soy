---
name: Limeña Soy
description: Cuaderno de ensayo para descubrir encuentros de marinera limeña y solicitar una clase.
colors:
  petrol: "#254A5C"
  petrol-dark: "#1B3644"
  gold: "#E8B33F"
  gold-light: "#F2CF7A"
  cream: "#FBF6EA"
  cream-deep: "#F0E8D7"
  ink-soft: "#405C69"
  line: "rgba(37, 74, 92, 0.28)"
  focus: "#8A5700"
typography:
  display:
    fontFamily: "Bodoni Moda, Georgia, serif"
    fontSize: "clamp(3.2rem, 12vw, 5.4rem)"
    fontWeight: 700
    lineHeight: 0.94
    letterSpacing: "-0.035em"
  body:
    fontFamily: "Lato, Arial, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.6
rounded:
  sm: "4px"
components:
  button-primary:
    backgroundColor: "{colors.gold}"
    textColor: "{colors.petrol-dark}"
    rounded: "{rounded.sm}"
    padding: "0.68rem 1rem"
    height: "2.9rem"
  button-dark:
    backgroundColor: "{colors.petrol-dark}"
    textColor: "{colors.cream}"
    rounded: "{rounded.sm}"
    padding: "0.68rem 1rem"
    height: "2.9rem"
  button-outline:
    backgroundColor: "transparent"
    textColor: "{colors.petrol-dark}"
    rounded: "{rounded.sm}"
    padding: "0.68rem 1rem"
    height: "2.9rem"
  slot-free:
    backgroundColor: "transparent"
    textColor: "{colors.petrol-dark}"
    rounded: "{rounded.sm}"
    padding: "0.6rem 0.8rem"
    height: "3.2rem"
  slot-occupied:
    backgroundColor: "{colors.cream-deep}"
    textColor: "{colors.ink-soft}"
    rounded: "{rounded.sm}"
    padding: "0.6rem 0.8rem"
    height: "3.2rem"
---

# Design System: Limeña Soy

## Overview

**Creative North Star: "Cuaderno de ensayo"**

The page reads as one editorial record: cream paper, petroleum-blue ink, fine rules, and small gold marks inspired by the brand's pearl details. Bodoni Moda gives the school and event a warm, ceremonial voice; Lato keeps dates, availability, and actions quick to scan.

The visual language stays restrained so the real event and the class calendar lead. It uses no invented photography or literal notebook illustration. **Key Characteristics:**
- A single paper-colored canvas framed by petroleum blue.
- Gold reserved for actions, date stamps, and pearl-like accents.
- Editorial serif headlines paired with practical sans-serif details.
- Fine dividers and open spacing instead of stacked generic cards.

## Colors

The palette pairs the confirmed petroleum blue and gold identity with warm paper neutrals.

### Primary
- **Petroleum ink** (#254A5C): navigation, section headings, and supporting emphasis.
- **Deep petroleum** (#1B3644): the page frame, dark actions, and contact section.

### Secondary
- **Marinera gold** (#E8B33F): primary actions, event marks, and small pearl accents.
- **Soft gold** (#F2CF7A): highlights and links on dark surfaces.

### Neutral
- **Warm paper** (#FBF6EA): the main reading surface.
- **Practice paper** (#F0E8D7): secondary sections and occupied schedule slots.
- **Soft ink** (#405C69): supporting text that remains legible on paper.
- **Rule** (rgba(37, 74, 92, 0.28)): quiet dividers between entries.
- **Focus brown** (#8A5700): visible keyboard focus.

**The Pearl Rule.** Use gold for actions and a few precise dots or date marks; do not turn it into a broad decorative texture.

## Typography

**Display Font:** Bodoni Moda (with Georgia, serif fallback; self-hosted).

**Body Font:** Lato (with Arial, sans-serif fallback; self-hosted).

### Hierarchy
- **Display** (700, clamp 3.2rem–5.4rem, 0.94 line-height): the school name in the hero.
- **Headline** (700, clamp 2rem–3.2rem): section titles and the highlighted event.
- **Title** (700, 1.45rem): calendar dates, steps, and supporting entries.
- **Body** (400, 1rem, 1.6 line-height): descriptions, details, and instructions.
- **Label** (700, 0.7–0.85rem): dates, status, and compact metadata; use uppercase only for short editorial labels.

**The Type Rule.** Let Bodoni Moda carry identity and hierarchy; keep dates and interactive details in Lato with natural Spanish capitalization.

## Layout

The page uses one centered paper surface with a maximum width of 1160px. At 680px the header and hero move into desktop composition; at 760px the calendar switches from a mobile date picker to a seven-day view; at 960px the paper gains wider side margins. Keep the hero action and the next event easy to find before secondary information.

The schedule uses a horizontal date chooser on small screens and a compact weekly grid on desktop. Use open spacing, thin horizontal rules, and small grouped details rather than nested cards.

## Elevation & Depth

Depth comes primarily from paper tints, borders, and the contrast between the cream page and petroleum frame. The floating WhatsApp action is the only raised control and uses a soft, offset shadow (`0 4px 14px rgba(27, 54, 68, 0.24)`).

**The Paper Depth Rule.** Prefer tonal paper changes and full, fine borders; reserve the soft offset shadow for the floating contact action.

## Shapes

Controls and schedule entries use restrained 4px corners and thin borders. Date stamps are rectangular and editorial; the pearl motif appears as small circles, never as pills or a repeated background pattern.

## Components

### Buttons
- **Shape:** gently squared corners (4px).
- **Primary:** gold surface, deep petroleum text, bold Lato, and a 2.9rem minimum height.
- **Dark:** deep petroleum surface with cream text; used for the secondary WhatsApp action.
- **Outline:** transparent surface with a petroleum border for lower-priority actions.
- **Hover / Focus:** shift to soft gold or paper tint on hover; use a 3px high-contrast visible focus outline.

### Cards / Containers
- **Event entry:** a date stamp, editorial title, aligned facts, artists, and one WhatsApp action; separated by fine rules rather than a floating card treatment.
- **Hero schedule preview:** a lightly tinted paper panel with a gold top rule; identifies example availability as a demonstration.

### Navigation
- **Style:** compact Lato links on the paper surface; horizontal and scrollable on narrow screens, inline on wider screens. Keep the event ribbon above the header while it is upcoming.

### Schedule slots
- **Available:** bordered paper control with time, gold availability marker, and a WhatsApp handoff.
- **Occupied:** tinted paper control, disabled outside demo mode and visibly struck through.
- **Admin:** the same slot surface becomes a local toggle only when `?admin=1` is active.

## Do's and Don'ts

### Do:
- **Do** keep petroleum, gold, and cream as the dominant identity colors.
- **Do** use fine rules and sparse gold dots to organize information.
- **Do** give headlines an editorial serif voice and keep functional details in a readable sans-serif.
- **Do** preserve natural Spanish date capitalization and visible keyboard focus.

### Don't:
- **Don't** use unapproved logos, event posters, or academy imagery as decoration.
- **Don't** invent schedules, prices, addresses, teachers, or other pending facts.
- **Don't** turn the page into a grid of identical rounded cards or add gradients and glow effects.
- **Don't** make demo availability look like a confirmed, shared schedule.
