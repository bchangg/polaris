# project_development_app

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

Everything is saved in one SQLite file. On a Mac it is
`~/Library/Application Support/com.projectdevelopment.desktop/app.db`.
