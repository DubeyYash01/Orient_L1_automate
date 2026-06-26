---
name: React Fragment import
description: With the new JSX transform, React namespace is not auto-available — import Fragment explicitly
---

This project uses the new JSX transform (`"jsx": "react-jsx"` in tsconfig). This means `React` is never auto-imported into scope. Using `React.Fragment` causes a runtime "React is not defined" error.

**Why:** New JSX transform injects `jsx` calls without a `React` namespace import.

**How to apply:** Always import `Fragment` from react explicitly:
```ts
import { Fragment } from "react";
// then use <Fragment key={id}> not <React.Fragment key={id}>
```
