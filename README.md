# Polaris

A desktop project management app, built with Tauri, React and TypeScript.

## Run it

```bash
nvm use
npm install
npm run tauri dev
```

## Test it

```bash
npm test                      # frontend
cd src-tauri && cargo test    # backend
```

## Where your data is

Everything is saved in a SQLite file. On a Mac it is in
`~/Library/Application Support/io.github.bchangg.polaris/`:

- `app-dev.db` when you use `npm run tauri dev`
- `app.db` when you use an installed copy, made with `npm run tauri build`
