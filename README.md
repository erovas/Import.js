# Import.js

A tiny **dependency-free** library to load JavaScript and CSS files in
**synchronous**, **asynchronous**, or **deferred** mode (the default). Built for
legacy projects that must run on **IE11 and up**.

```html
<script src="Import.js"></script>
<script>
  Import.JS('app');                 // loads app.js (defer mode by default)
  Import.CSS('theme', { mode: 'async' });
</script>
```

---

## Features

- **No dependencies.** A single file, ~3 KB unminified.
- **Three loading modes:** `sync`, `async`, and `defer`.
- **`load` / `error` callbacks** in every mode.
- **IE11+ compatible** and works in all modern browsers.
- **Minimal API:** just `Import.JS` and `Import.CSS`.

---

## Compatibility

| Browser          | Support |
|------------------|---------|
| IE 11            | ✅      |
| Edge (legacy)    | ✅      |
| Edge (Chromium)  | ✅      |
| Chrome / Firefox | ✅      |
| Safari           | ✅      |

Requires `XMLHttpRequest`. Does not use `Promise`, `fetch`, `let`/`const`, or
any syntax newer than ES5.

> **IE11 note:** `sync` and `async` modes use `XMLHttpRequest`, so you **must
> serve files over HTTP(S)**. Opening the page via `file://` makes IE11 block
> local requests.

---

## Installation

### Direct

Download `Import.js` and include it before any call to `Import.*`:

```html
<script src="Import.js"></script>
```

### Via CDN

```html
<script src="https://cdn.jsdelivr.net/gh/erovas/Import.js/Import.js"></script>
```

---

## Usage

### Load a JavaScript file

```javascript
Import.JS('app');
```

Loads `app.js` in `defer` mode (the default).

### Load a CSS file

```javascript
Import.CSS('theme');
```

Loads `theme.css` in `defer` mode.

### Choose the mode

```javascript
Import.JS('app', { mode: 'sync' });
Import.JS('app', { mode: 'async' });
Import.JS('app', { mode: 'defer' });   // same as omitting "mode"
```

### Callbacks

```javascript
Import.JS('app', {
  mode: 'async',
  load: function (script) {
    console.log('Ready:', script.tagName);
  },
  error: function (url, status, statusText) {
    console.error('Failed', url, status, statusText);
  }
});
```

```javascript
Import.CSS('theme', {
  mode: 'async',
  load: function (el) {
    console.log('CSS applied:', el.tagName);   // STYLE or LINK
  },
  error: function (url, status, statusText) {
    console.error('Failed', url, status, statusText);
  }
});
```

---

## Loading modes

| Mode      | Behavior                                                                       | Resulting element    |
|-----------|--------------------------------------------------------------------------------|----------------------|
| `defer`   | Delegates loading to the browser via `<script defer>` or `<link rel="stylesheet">`. | `SCRIPT` / `LINK`    |
| `async`   | Downloads via asynchronous `XMLHttpRequest` and injects the content into the DOM. | `SCRIPT` / `STYLE`   |
| `sync`    | Downloads via synchronous `XMLHttpRequest` (**blocks the thread**) and injects the content. | `SCRIPT` / `STYLE`   |

- **`defer`** is the default and the recommended mode in production.
- **`async`** is useful when you need the content **before** continuing and
  don't want to block rendering.
- **`sync`** blocks the main thread. Use it only when execution order is
  strictly required and cannot be handled with `async`.

> In `sync` and `async` modes, `Import.JS` injects the content into an inline
> `<script>` and `Import.CSS` into a `<style>`. In `defer`, `<script>` / `<link>`
> nodes are created and appended to `<head>`.

---

## API

### `Import.JS(src, [options])`

Loads a JavaScript file.

| Parameter | Type     | Description                                                          |
|-----------|----------|----------------------------------------------------------------------|
| `src`     | `string` | URL **without extension**. `.js` is appended automatically.          |
| `options` | `object` | Optional. See [options](#options).                                   |

### `Import.CSS(href, [options])`

Loads a CSS file.

| Parameter | Type     | Description                                                          |
|-----------|----------|----------------------------------------------------------------------|
| `href`    | `string` | URL **without extension**. `.css` is appended automatically.         |
| `options` | `object` | Optional. See [options](#options).                                   |

### Options

| Option   | Type       | Default   | Description                                                             |
|----------|------------|-----------|-------------------------------------------------------------------------|
| `mode`   | `string`   | `'defer'` | `'sync'`, `'async'`, or `'defer'`.                                      |
| `load`   | `function` | `noop`    | Called on load. Receives the DOM element (`SCRIPT`, `STYLE`, or `LINK`). |
| `error`  | `function` | `noop`    | Called on failure. Receives `(url, status, statusText)`.                |

---

## Error handling

```javascript
Import.JS('does-not-exist', {
  mode: 'async',
  error: function (url, status, statusText) {
    console.error('Error ' + status + ' loading ' + url);
  }
});
```

- In `sync` / `async`, `error` fires when the HTTP status is not 2xx or 304, or
  when there is a network failure.
- In `defer`, `error` fires when the browser cannot load the resource.

---

## Full example

```html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <title>Import.js — demo</title>
  <script src="Import.js"></script>
</head>
<body>
  <h1>Demo</h1>

  <script>
    Import.CSS('theme', {
      mode: 'async',
      load: function () { console.log('theme.css applied'); },
      error: function (u, s, t) { console.error('CSS error', u, s, t); }
    });

    Import.JS('app', {
      mode: 'async',
      load: function () { console.log('app.js executed'); },
      error: function (u, s, t) { console.error('JS error', u, s, t); }
    });
  </script>
</body>
</html>
```

---

## Notes for IE11

- **Serve over HTTP(S).** `file://` blocks XHR in IE11.
- **Do not use `styleSheet.cssText`.** In IE11 the assignment is ignored; the
  library uses `appendChild(document.createTextNode(css))`, which is the
  reliable path.
- **No polyfills.** The library does not rely on `Promise`, `fetch`, or modern
  DOM features.
- **`console` guarded.** The "already loaded" message is only emitted if
  `window.console` exists (IE without devtools open does not expose it).

---

## References

- Repository: [github.com/erovas/Import.js](https://github.com/erovas/Import.js)
- Author: Emanuel Rojas Vásquez

---

## License

MIT © Emanuel Rojas Vásquez