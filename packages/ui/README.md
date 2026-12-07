# @scopesky/ui

The ScopeSky design system for React: 80+ hand-written components styled with
Tailwind CSS and themed in ScopeSky blue, for forms, data tables, menus, dialogs,
feedback and chat interfaces.

- No UI framework underneath: just React, the package's own CSS and `tailwind-merge`, so your `className` overrides the defaults.
- Arabic and RTL first, with English and Arabic text built in.
- Light and dark themes from one set of color tokens.
- Accessible, keyboard-friendly, and ready for plain forms and react-hook-form.
- Every [Lucide](https://lucide.dev) icon (2,500+), tree-shakable, and full TypeScript types.

**📖 Full documentation, setup guides and the component reference:
[github.com/abdullahshakir-dev/scopesky-ui](https://github.com/abdullahshakir-dev/scopesky-ui#readme)**

## Install

```bash
npm install @scopesky/ui
```

Requires React 18 or 19.

## Quick setup

With Tailwind CSS v4, add the styles right after Tailwind in your global stylesheet:

```css
@import "tailwindcss";
@import "@scopesky/ui/styles.css";
```

Without Tailwind v4, import the ready-made stylesheet in your entry file instead:

```tsx
import "@scopesky/ui/ui.css";
```

Then use the components:

```tsx
import { Button } from "@scopesky/ui/button";
import { TextInput } from "@scopesky/ui/fields";

export function SignIn() {
  return (
    <form className="grid max-w-sm gap-4">
      <TextInput label="Email address" type="email" name="email" />
      <Button full>Continue</Button>
    </form>
  );
}
```

Set `data-theme="dark"` on `<html>` for dark mode, and `lang="ar" dir="rtl"` for
Arabic. Text is designed for the Vazirmatn font: see
[Load the fonts](https://github.com/abdullahshakir-dev/scopesky-ui#3-load-the-fonts)
for the recommended setup.

## Documentation

- [Installation](https://github.com/abdullahshakir-dev/scopesky-ui#installation): step by step
- [Quick start: Next.js](https://github.com/abdullahshakir-dev/scopesky-ui#quick-start-nextjs) and [Vite](https://github.com/abdullahshakir-dev/scopesky-ui#quick-start-vite)
- [Core concepts](https://github.com/abdullahshakir-dev/scopesky-ui#core-concepts): imports, controlled inputs, forms
- [Theming](https://github.com/abdullahshakir-dev/scopesky-ui#theming): dark mode and color tokens
- [Arabic and other languages](https://github.com/abdullahshakir-dev/scopesky-ui#arabic-and-other-languages)
- [Component reference](https://github.com/abdullahshakir-dev/scopesky-ui#component-reference): every component with an example and its props
- [Upgrading from 2.x](https://github.com/abdullahshakir-dev/scopesky-ui#upgrading-from-2x)

## License

See [LICENSE](https://github.com/abdullahshakir-dev/scopesky-ui/blob/main/packages/ui/LICENSE).
The icons are from Lucide and are used under Lucide's ISC license; see
[THIRD_PARTY_NOTICES.md](https://github.com/abdullahshakir-dev/scopesky-ui/blob/main/packages/ui/THIRD_PARTY_NOTICES.md).
