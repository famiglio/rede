---
name: build-accessible-interface
description: Build and review web interfaces that meet WCAG 2.2 AA - native HTML elements, headings, landmarks and a skip link, keyboard access with a visible focus, dialogs that keep and return the focus, labels and alt text, contrast, errors not shown by color alone, reduced motion and target sizes - and check them with a scan, axe in Playwright, the keyboard, a screen reader and 200% zoom. Use when the user writes or reviews HTML, JSX, Vue, Svelte, Astro or CSS, builds a form, a dialog or a menu, removes a focus outline, or asks whether an interface is accessible.
license: MIT
compatibility: The automated check uses Playwright and @axe-core/playwright.
metadata:
  author: famiglio
  standard: accessibility
---

# Build Accessible Interface

Build interfaces that work with the keyboard, a screen reader and zoom, and check them in every change, as the accessibility standard says.

<!-- famiglio:requirements:start accessibility -->
<!-- Copied from the accessibility standard by `pnpm sync:skills`. Do not edit. -->

- **AX-1** (must) Use native elements, such as `<button>`, `<a href>`, `<input>`, `<select>`, `<main>` and `<nav>`. Never make a `<div>` or `<span>` clickable.
- **AX-2** (must) Add ARIA only when HTML cannot express the role, name, state, or relationship, such as `aria-describedby`.
- **AX-3** (must) Use one `<h1>` for each page, keep the heading levels in order, put the main content in `<main>`, and add a link that skips to it.
- **AX-4** (must) Make every control work with the keyboard, with a visible focus of at least 3:1 contrast.
- **AX-5** (must) In a dialog, keep the focus inside, close on `Escape`, and return the focus to the control that opened it.
- **AX-6** (must) Give each input a `<label>`, each icon-only button a name, and each meaningful image an `alt` text. Use `alt=""` for decorative images. A placeholder is not a label.
- **AX-7** (must) Keep text contrast at 4.5:1, and 3:1 for large text and controls.
- **AX-8** (must not) Show an error or a status with color alone. Link each error to its control.
- **AX-9** (must) Reduce non-essential animation under `@media (prefers-reduced-motion: reduce)`.
- **AX-10** (must) Make targets at least 24 by 24 CSS pixels, and 44 by 44 for interfaces made for touch.

<!-- famiglio:requirements:end -->

## Steps

1. **Read the interface:** its components, its styles, and the end-to-end tests. Find the patterns that break the standard:

   ```sh
   git grep -nE '<(div|span)[^>]*(onClick|on:click|@click|onclick)' -- '*.tsx' '*.jsx' '*.html' '*.vue' '*.svelte' '*.astro' || echo "No clickable div or span."
   git grep -nE 'outline:[[:space:]]*(none|0)' -- '*.css' '*.scss' '*.vue' '*.svelte' '*.astro' '*.tsx' || echo "No removed outline."
   git grep -nP '<img(?![^>]*\balt=)' -- '*.tsx' '*.jsx' '*.html' '*.vue' '*.svelte' '*.astro' || echo "No img without alt."
   ```

2. **Use native elements** (AX-1): `<button>` for actions, `<a href>` for navigation, `<input>`, `<select>` and the landmarks. Add ARIA only when HTML cannot express the role or the name (AX-2).
3. **Structure each page** (AX-3): one `<h1>`, heading levels in order, the main content in `<main>`, and a link that skips to it as the first focusable element.
4. **Support the keyboard** (AX-4). Every control works with `Tab`, `Enter`, `Space`, and the arrow keys where users expect them. Never remove the focus outline without a visible replacement of at least 3:1 contrast. In a dialog, keep the focus inside, close it on `Escape`, and return the focus to its opener (AX-5); the native `<dialog>` with `showModal()` does most of it.
5. **Name every control and image** (AX-6):

   ```html
   <label for="email">Email</label>
   <input
     id="email"
     type="email"
     aria-describedby="email-error"
     aria-invalid="true"
   />
   <p id="email-error">Enter an address such as ada@example.com.</p>

   <button type="button" aria-label="Close">×</button>
   ```

   Meaningful images get an `alt` text, decorative ones `alt=""`. A placeholder is not a label.

6. **Check contrast and color** (AX-7, AX-8): text at 4.5:1, large text and controls at 3:1. Show errors and statuses with text or an icon too, and link each error to its control with `aria-describedby`, as in step 5.
7. **Reduce motion** (AX-9):

   ```css
   @media (prefers-reduced-motion: reduce) {
     * {
       animation: none;
       transition: none;
     }
   }
   ```

8. **Size the targets** (AX-10): at least 24 by 24 CSS pixels, and 44 by 44 for touch.
9. **Add automated checks** with axe in the Playwright tests: follow [references/axe.md](references/axe.md).
10. **Check** the result. Run the searches of step 1 again, then the checks and the tests:

    ```sh
    pnpm lint:check
    pnpm test
    ```

    axe finds about a third of the problems. By hand, complete the main tasks with the keyboard alone, listen to one page with a screen reader, and zoom to 200%. Report to the user what was not checked by hand.

## References

| File                        | Read it to                                          |
| --------------------------- | --------------------------------------------------- |
| [axe.md](references/axe.md) | Check pages for WCAG 2.2 AA with axe in Playwright. |
