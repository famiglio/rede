---
description: Build interfaces that meet WCAG 2.2 AA - native elements, keyboard access, visible focus, accessible names, contrast, reduced motion, and target sizes.
trigger: glob
globs: '**/*.tsx, **/*.jsx, **/*.html, **/*.vue, **/*.svelte, **/*.astro, **/*.css'
---

<!-- cspell:ignore WCAG -->

# Accessibility (WCAG 2.2 AA)

## Rules

1. Use native elements: `<button>`, `<a href>`, `<input>`, `<select>`, `<main>`, `<nav>`. Never make a `<div>` or `<span>` clickable. Add ARIA only when HTML cannot express the role or the name.
2. Use one `<h1>` per page, do not skip heading levels, put the main content in `<main>`, and add a link that skips to it.
3. Make every control work with the keyboard, with a visible focus of at least 3:1 contrast. In a dialog, keep the focus inside, close on `Escape`, and return the focus to the control that opened it.
4. Give each input a `<label>`, each icon-only button a name, and each meaningful image an `alt` text. Use `alt=""` for decorative images. A placeholder is not a label.
5. Keep text contrast at 4.5:1, and 3:1 for large text and controls. Never show an error or a status with color alone, and link the error to its control.
6. Reduce non-essential animation under `@media (prefers-reduced-motion: reduce)`.
7. Make targets at least 24 by 24 CSS pixels, and 44 by 44 for touch-first interfaces.

Use `skills/building-accessible-interfaces/SKILL.md` for the checks.
