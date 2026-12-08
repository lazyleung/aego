# aego
Startup Weekend Hong Kong Alpha

A freelancing platform that empowers passions to help people.

A static marketing/prototype site (Bootstrap 3 + jQuery) served by a small
Express app.

## Requirements

- Node.js >= 18 (works with modern Node; `express@4` is vendored in `node_modules`)

## Run it

```bash
npm install      # only needed if node_modules is missing
npm run dev      # http://localhost:8000  (no root needed)
```

`npm run dev` is the recommended way to work locally. It is the same as
`node app.js test`.

### Production-like run

```bash
npm start              # port 80 (needs root / CAP_NET_BIND_SERVICE)
PORT=8080 npm start    # any port you like
```

## Configuration

| Variable       | Default | Description                                    |
| -------------- | ------- | ---------------------------------------------- |
| `PORT`         | `80`    | Port to listen on (`test` mode defaults to 8000) |
| `RUN_AS_USER`  | `node`  | User to drop privileges to when started as root |
| `RUN_AS_GROUP` | `node`  | Group to drop privileges to when started as root |

If the app is not started as root the privilege drop is skipped automatically,
so it runs fine as a normal user / in a container.

## Notes / fixes applied

The project was an old internal prototype; the following was repaired to make
it run again:

- Added `package.json` (scripts + `express` dependency) so `npm start` works.
- `PORT` is now configurable via env var instead of being hardcoded to 80.
- Dropping root privileges no longer crashes the process when the `node`
  user/group does not exist or when not running as root.
- Added handling for `EACCES` / `EADDRINUSE` instead of an unhandled
  `error` event crash, plus clean `SIGINT`/`SIGTERM` shutdown.
- Fixed `website/index.html` referencing `../css/star-rating.css` and
  `../js/star-rating.js` (outside the document root, so they 404'd).
- Restored the local `website/js/jquery.min.js` fallback used by every page
  (a copy of jQuery 1.11.3 was sitting unused in `website/css/`).

## Known remaining gaps

- `favicon.ico` and `js/ie8-responsive-file-warning.js` are referenced but
  absent (harmless 404s; the latter is IE8-only).
- Pages load jQuery from the Google CDN first, so they need network access
  for the CDN copy; the local fallback covers offline use.
