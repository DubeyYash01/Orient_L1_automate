---
name: Orval null param serialization
description: Orval-generated URL builders serialize null as the string "null" — never pass null in params objects
---

Orval's `getGetXxxUrl` URL builder does:
```js
if (value !== undefined) {
  normalizedParams.append(key, value === null ? 'null' : String(value))
}
```

So passing `{ account_id: null }` sends `?account_id=null` which matches nothing on the server.

**Why:** The generated code distinguishes `undefined` (omit) from `null` (serialize), which is surprising.

**How to apply:** Always use conditional spread in query param objects:
```js
// WRONG
{ account_id: selectedId || null }

// CORRECT
{ ...(selectedId ? { account_id: selectedId } : {}) }
```
This applies to all Orval-generated hooks in this project.
