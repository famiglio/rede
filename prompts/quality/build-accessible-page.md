---
description: Build or review a web page so it meets WCAG 2.2 AA, and test it with the keyboard and an automated check.
argument-hint: '<page or component>'
skills:
  - build-accessible-interface
  - test-with-playwright
---

# Build an accessible page

Make `<page or component>` meet WCAG 2.2 AA.

1. Review it with the `build-accessible-interface` skill: native elements, headings and landmarks, labels, focus, keyboard access, contrast, and reduced motion.
2. Fix each problem in the markup first, and use ARIA only when no native element fits.
3. Add a Playwright test with the `test-with-playwright` skill that uses the page with the keyboard only, and runs an automated accessibility check.

When you finish, list each problem with the WCAG criterion that it failed, and what you changed.
