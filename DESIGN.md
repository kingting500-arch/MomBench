---
version: alpha
name: MomBench Sunlit Sky Conservatory
description: Uplifting, WCAG AA-compliant maternity companion design system combining airy periwinkle-sky mist, coastal indigo trust, joyful cherry-blossom rose accents, hand-painted botanical watercolor baby art, and a tranquil twilight night mode.
---

# MomBench · 安孕工作台 Design System (v2.0 · Sunlit Sky Conservatory)

## Overview

MomBench is a private, local-first iOS Standalone PWA maternity workbench designed to bring calm clarity and joyful optimism to every week of pregnancy.

Moving beyond generic warm-beige defaults, v2.0 embraces a **Sunlit Sky Conservatory** atmosphere: an airy periwinkle-sky mist canvas kissed by morning butter-yellow sunlight, pure luminous porcelain cards with delicate sky hairlines, hand-painted botanical watercolor baby-size illustrations melting seamlessly into pure white paper, coastal indigo controls, and joyful cherry-blossom highlights. After 21:30, the palette shifts effortlessly into a **Starry Twilight Conservatory** night mode free of harsh neon blue glare.

## Colors

Every foreground/background pairing satisfies WCAG AA (`>= 4.5:1` for text, `>= 3:1` for UI boundaries), using hue-shifted luminance ramps so gradients stay luminous and never turn chalky or muddy.

- **Coastal Indigo (`#254C7E` / container ink `#1C3D69`)**: Primary audio & action controls, active navigation accent, and confident clinical clarity.
- **Cherry Blossom (`#C93D5B` / bright petal `#E35F7B` / container ink `#A62946`)**: Gestation week pill, baby size badge, primary capture `+` FAB, and warm emotional warmth.
- **Botanical Mint (`#277255` / container ink `#1B5941`)**: Safe dietary/medication verdicts (`安心吃` / `安心用`) and completed daily habits.
- **Sunlit Honey (`#9A5612` / container ink `#85480D`)**: Moderate-caution guidance (`适量吃` / `谨慎用`) and FDA recall evidence callouts.
- **Crimson Berry (`#BF3244` / container ink `#9A2133`)**: Strictly reserved for medical red-flag triage and contraindications.

```yaml
colors:
  primary: "#254C7E"
  on-primary: "#FFFFFF"
  secondary: "#C93D5B"
  on-secondary: "#FFFFFF"
  tertiary: "#9A5612"
  on-tertiary: "#FFFFFF"
  error: "#BF3244"
  on-error: "#FFFFFF"
  light:
    surface: "#F1F5FC"
    surface-container-low: "#E8EFF9"
    surface-container: "#FFFFFF"
    on-surface: "#182438"
    on-surface-variant: "#475A74"
    primary-container: "#E4EEF9"
    on-primary-container: "#1C3D69"
    secondary-container: "#FDEBF0"
    on-secondary-container: "#A62946"
    tertiary-container: "#FEF4E3"
    on-tertiary-container: "#85480D"
    error-container: "#FCEAEF"
    on-error-container: "#9A2133"
  dark:
    surface: "#151621"
    surface-container-low: "#1D1E2C"
    surface-container: "#232535"
    on-surface: "#F1EFF7"
    on-surface-variant: "#B9C1D4"
    primary-container: "#213049"
    on-primary-container: "#A8C9F2"
    secondary-container: "#3B212D"
    on-secondary-container: "#F8A6B8"
    tertiary-container: "#362B1D"
    on-tertiary-container: "#F2C07E"
    error-container: "#3B2027"
    on-error-container: "#F89AA6"
```

## Typography

Strict 3-size body discipline below the hero (`18px` section heading, `15px` body prose/lists, `13px` labels/meta) paired with architectural `32px` display titles and `font-variant-numeric: tabular-nums` across gestation badges, timers, audio clocks, and percentages. Zero `< 13px` text above the fold.

```yaml
typography:
  display-hero:
    fontFamily: SF Pro Rounded, PingFang SC, sans-serif
    fontSize: 32px
    fontWeight: 800
    lineHeight: 1.18
    letterSpacing: -0.025em
  headline-section:
    fontFamily: SF Pro Rounded, PingFang SC, sans-serif
    fontSize: 18px
    fontWeight: 700
    lineHeight: 1.32
    letterSpacing: -0.015em
  body-md:
    fontFamily: SF Pro Text, PingFang SC, sans-serif
    fontSize: 15px
    fontWeight: 400
    lineHeight: 1.65
    letterSpacing: 0em
  label-sm:
    fontFamily: SF Pro Text, PingFang SC, sans-serif
    fontSize: 13px
    fontWeight: 600
    lineHeight: 1.45
    letterSpacing: 0.01em
```

## Layout & Spacing

Mobile-first single-column sanctuary (`390px` baseline, `0px` horizontal overflow, full `safe-area-inset` padding) scaling cleanly to a docked desktop rail (`244px`) + single-line topbar (`<= 88px`) + two-column workspace (`1.12fr / 1fr`, max `1180px`). HeroBaby centers its hand-painted botanical watercolor illustration cleanly above the title + cherry-pink size pill + sky-to-blossom progress bar, while the bedtime audio player floats as a crisp standalone porcelain card directly below.

```yaml
spacing:
  xs: 4px
  sm: 8px
  md: 12px
  lg: 16px
  xl: 20px
  tap-target: 48px
```

## Elevation & Depth

Depth is expressed through pure porcelain surfaces resting on airy sky-mist with hairline sky-tinted borders (`rgba(37, 76, 126, 0.10)`), gentle diffused sky shadows, and translucent frosted glass navigation chrome (`backdrop-filter: saturate(1.7) blur(22px)`). Hand-painted watercolor illustrations integrate seamlessly onto white hero paper via `mix-blend-mode: multiply` in daylight and glow inside a soft moonlit circular halo at night.

## Shapes

Generous organic rounding creates joyful softness while keeping card, pill, and circular FAB geometry consistent across every tab.

```yaml
rounded:
  sm: 14px
  md: 18px
  lg: 24px
  xl: 28px
  full: 9999px
```

## Motion & Micro-interaction

Purposeful, brisk ease-out curves (`180ms–260ms`, `cubic-bezier(0.22, 1, 0.36, 1)`), zero `transition: all`, zero idle floating/bobbing loops, full `@media (prefers-reduced-motion: reduce)` respect, and AI-Era Energy luminescence that illuminates only while the AI midwife streams, RapidOCR/Vision scans, or a week bedtime story plays.

## Voice & Content Strategy

- **Tone of voice**: Sunlit, calm, reassuring, and medically grounded — like a warm senior midwife in a bright garden room.
- **Clarity**: Traffic-light safety always combines color, indicator dot, and explicit Chinese verdict text.
- **Numerals**: All gestation weeks, countdowns, doses, and audio clocks use `tabular-nums`.

## Components

```yaml
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    typography: "{typography.body-md}"
    rounded: "{rounded.full}"
    height: "{spacing.tap-target}"
    padding: "{spacing.xl}"
  button-blossom:
    backgroundColor: "{colors.secondary}"
    textColor: "{colors.on-secondary}"
    typography: "{typography.body-md}"
    rounded: "{rounded.full}"
    height: "{spacing.tap-target}"
    padding: "{spacing.xl}"
  button-caution:
    backgroundColor: "{colors.tertiary}"
    textColor: "{colors.on-tertiary}"
    typography: "{typography.body-md}"
    rounded: "{rounded.full}"
    height: "{spacing.tap-target}"
    padding: "{spacing.xl}"
  button-urgent:
    backgroundColor: "{colors.error}"
    textColor: "{colors.on-error}"
    typography: "{typography.body-md}"
    rounded: "{rounded.full}"
    height: "{spacing.tap-target}"
    padding: "{spacing.xl}"
  canvas-light:
    backgroundColor: "{colors.light.surface}"
    textColor: "{colors.light.on-surface}"
    padding: "{spacing.lg}"
  canvas-dark:
    backgroundColor: "{colors.dark.surface}"
    textColor: "{colors.dark.on-surface}"
    padding: "{spacing.lg}"
  card-light:
    backgroundColor: "{colors.light.surface-container}"
    textColor: "{colors.light.on-surface}"
    rounded: "{rounded.lg}"
    padding: "{spacing.xl}"
  card-dark:
    backgroundColor: "{colors.dark.surface-container}"
    textColor: "{colors.dark.on-surface}"
    rounded: "{rounded.lg}"
    padding: "{spacing.xl}"
  well-light:
    backgroundColor: "{colors.light.surface-container-low}"
    textColor: "{colors.light.on-surface-variant}"
    rounded: "{rounded.md}"
    padding: "{spacing.md}"
  well-dark:
    backgroundColor: "{colors.dark.surface-container-low}"
    textColor: "{colors.dark.on-surface-variant}"
    rounded: "{rounded.md}"
    padding: "{spacing.md}"
  badge-indigo-light:
    backgroundColor: "{colors.light.primary-container}"
    textColor: "{colors.light.on-primary-container}"
    typography: "{typography.label-sm}"
    rounded: "{rounded.full}"
  badge-indigo-dark:
    backgroundColor: "{colors.dark.primary-container}"
    textColor: "{colors.dark.on-primary-container}"
    typography: "{typography.label-sm}"
    rounded: "{rounded.full}"
  badge-blossom-light:
    backgroundColor: "{colors.light.secondary-container}"
    textColor: "{colors.light.on-secondary-container}"
    typography: "{typography.label-sm}"
    rounded: "{rounded.full}"
  badge-blossom-dark:
    backgroundColor: "{colors.dark.secondary-container}"
    textColor: "{colors.dark.on-secondary-container}"
    typography: "{typography.label-sm}"
    rounded: "{rounded.full}"
  badge-caution-light:
    backgroundColor: "{colors.light.tertiary-container}"
    textColor: "{colors.light.on-tertiary-container}"
    typography: "{typography.label-sm}"
    rounded: "{rounded.full}"
  badge-caution-dark:
    backgroundColor: "{colors.dark.tertiary-container}"
    textColor: "{colors.dark.on-tertiary-container}"
    typography: "{typography.label-sm}"
    rounded: "{rounded.full}"
  badge-avoid-light:
    backgroundColor: "{colors.light.error-container}"
    textColor: "{colors.light.on-error-container}"
    typography: "{typography.label-sm}"
    rounded: "{rounded.full}"
  badge-avoid-dark:
    backgroundColor: "{colors.dark.error-container}"
    textColor: "{colors.dark.on-error-container}"
    typography: "{typography.label-sm}"
    rounded: "{rounded.full}"
```

## Do's and Don'ts

- Do preserve generous clean white breathing space around hand-painted watercolor baby illustrations so wet-on-wet blooms fade seamlessly into the porcelain card.
- Do keep the audio player as its own calm standalone card right beneath the hero rather than squeezing controls inside a crowded box.
- Do maintain WCAG AA contrast (`>= 4.5:1`) in both Sunlit Conservatory daylight and Twilight Conservatory night mode.
- Don't revert to beige/cream surfaces, nested card cages, `transition: all`, or harsh neon blue glows at night.
