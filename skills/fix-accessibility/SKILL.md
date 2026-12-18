---
name: fix-accessibility
description: Finds the barriers in a web interface for people who use a keyboard, a screen reader, zoom or strong contrast, fixes them, and checks the result. Use when the user asks to make a page, a form, a menu or a dialog accessible, to check it against WCAG, the European Accessibility Act or with axe or Lighthouse, or because it does not work with the keyboard, the focus is lost or not visible, a label is missing, or the text is hard to read. Not for a command-line tool, or for the text of the documentation.
license: MIT
compatibility: Needs a shell that can start the interface. The scan uses a browser, such as with Playwright and axe.
allowed-tools: Read(/${CLAUDE_PLUGIN_ROOT}/standards/**)
---

# Fix accessibility

1. See which standards the project has, before you read any. The folder can be missing:

   ```sh
   ls docs/standards
   ```

2. Read the `accessibility` standard in full. It has the rules, and these steps only say when to apply them:
   - If the project has `docs/standards/accessibility.md`, read it, and not the one of the plugin.
   - If it does not, read `${CLAUDE_PLUGIN_ROOT}/standards/accessibility.md`. It is in the plugin: the `standards/` folder is two levels above the folder of this skill.
   - If the project has `docs/standards/accessibility.local.md`, read it too. It has the changes of the project, and wins where the two differ.

3. Read the instructions of the project, such as `AGENTS.md`, and find the pages and the components that the user means, their styles and their tests. If the project has a library of components, fix a problem there, and not in each page that uses it.

4. Start the interface, and use it before you change it: open the page, the dialogs, the menus, and the form with its errors. A scan sees only what is on the screen at that moment.

5. Find the barriers. Read the HTML that the browser gets and the styles, with each rule of the standard, and search for the usual ones:

   ```sh
   git grep -nE '<(div|span|li)[^>]*(onClick|on:click|@click|onclick)' -- '*.astro' '*.html' '*.jsx' '*.svelte' '*.tsx' '*.vue'
   git grep -nE 'outline: *(none|0)|tabindex="[1-9]|user-scalable=no' -- '*.astro' '*.css' '*.html' '*.jsx' '*.scss' '*.svelte' '*.tsx' '*.vue'
   ```

6. Scan each state of step 4 with axe. Use the test tool that the project has. If it has none, ask the user before you add `@playwright/test` and `@axe-core/playwright`. Without a scan, continue, and say so at the end:

   ```ts
   const { violations } = await new AxeBuilder({ page })
     .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
     .analyze();

   expect(violations).toEqual([]);
   ```

   Read `incomplete` too: it has what axe could not decide, such as the contrast of text over an image.

7. Show the user what you found, with the worst first: what stops someone from finishing a task, then what makes it hard. If the user asked only for a check, stop here.

8. Fix the barriers, one kind at a time:
   - Change the element before you add ARIA. When a `<div>` becomes a `<button>`, set its `type`, and correct the styles that the browser adds.
   - Ask before you change how the interface looks, such as a color of the brand. Offer the nearest color that has enough contrast, with the number.
   - Do not invent the text for an image that you cannot see or understand: ask what it says. Write names and messages in the language of the page.
   - Never hide a problem from the scan, with a rule turned off or `aria-hidden` on something that people can use.

9. Check each page again:
   - **Scan**: each state has no violations.
   - **Keyboard**: in a browser that you control, press `Tab` through the page, and write down which element has the focus each time. The order makes sense, the focus is visible, `Enter` and `Space` work, and `Escape` closes a dialog and gives the focus back to the control that opened it.
   - **Contrast**: calculate the colors that the scan left as `incomplete`.
   - **Zoom**: in a window 320 pixels wide, which is the same as a zoom of 400% on a common screen, nothing is cut off, and the page does not move sideways.
   - **Motion**: with less motion in the settings of the browser, the animations that are not necessary stop.

10. Add the scan and the keyboard path to the tests of the project, if it has tests in a browser, and see each test fail without your fix. Then run the checks of the project.

11. Tell the user what you fixed, and what each check of step 9 found. Say which ones did not run. A person must try the main tasks with a screen reader, such as NVDA, VoiceOver or TalkBack: give them the steps, and never say that it passed, or that the page follows WCAG, because a scan found nothing. Do not commit, unless the user asked for it.
