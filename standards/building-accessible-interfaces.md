---
id: building-accessible-interfaces
description: 'Build interfaces that work with a keyboard, a screen reader, or high zoom.'
labels: [code, frontend]
---

# Accessibility

> Build interfaces that work with a keyboard, a screen reader, or high zoom.

---

## Purpose

An accessible interface works for more people. Aim for [WCAG 2.2](https://www.w3.org/TR/WCAG22/) level AA.

## Prerequisites

- You know basic HTML.

## Dependencies

- None. An automated checker such as [axe](https://www.deque.com/axe/) helps.

---

## Use real HTML elements

### Correct way

```html
<button type="button">Save</button>
```

Also use one `<h1>`, do not skip heading levels, and add a link that skips to the main content.

### Bad way

```html
<div onclick="save()">Save</div>
```

The keyboard cannot reach it, and a screen reader does not announce a button.

## Label and explain

### Correct way

- Give each input a `<label>`, each icon button a name, and each meaningful image an `alt` text.
- Add text or an icon to errors and statuses.

### Bad way

- A placeholder as the only label.
- A red border as the only sign of an error.

## Make it easy to see and use

### Correct way

| What                                | Minimum         |
| ----------------------------------- | --------------- |
| Contrast of normal text             | 4.5:1           |
| Contrast of large text and controls | 3:1             |
| Size of a target                    | 24 by 24 pixels |

In a dialog, keep the focus inside, close on `Escape`, and return the focus to the button that opened it.

### Bad way

- Hiding the focus outline.
- Animations that ignore the "reduce motion" setting.

---

## Examples

```html
<label for="email">Email</label>
<input id="email" type="email" aria-describedby="email-error" />
<p id="email-error">Enter an address such as ada@example.com.</p>
```

To test a page, put the mouse away and complete the main tasks with the keyboard.

---

## Verification

1. Complete the main tasks with the keyboard only.
2. Run axe, and fix the critical and serious problems.
3. Zoom to 200%, and check that nothing is cut off.

## Troubleshooting

| Problem                            | Solution                                                     |
| ---------------------------------- | ------------------------------------------------------------ |
| The keyboard skips a control       | Replace the `<div>` or `<span>` with a `<button>` or a link. |
| A screen reader says only "button" | Give the button a text or an `aria-label`.                   |

## Related

- [Playwright](./testing-with-playwright.md): Test your application in a real browser, the way a person uses it.

<!-- cspell:ignore WCAG -->
