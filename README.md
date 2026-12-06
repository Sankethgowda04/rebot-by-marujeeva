# ReBot 2.0 — Clean Linked Platform

## Clean Directory Order
```
rebot-platform/
├── package.json       # Root workspace helper commands
├── build-all.ps1      # Builds & links web + app into dist/
├── web/               # ReBot 2.0 Apple-style sustainability landing site
└── app/               # ReBot OS web app (Wallet, Recycle, Rewards, Grow, Voice, Vault, SQL)
```

## Quick Start (PowerShell)
1. **Install all dependencies once:**
   ```powershell
   npm run install:all
   ```
2. **Run in development (two terminals):**
   - Terminal 1 (Landing site): `npm run dev:web` -> `http://localhost:5173/`
   - Terminal 2 (Linked WebApp): `npm run dev:app` -> `http://localhost:5174/`
3. **Or build the unified production bundle:**
   ```powershell
   .\build-all.ps1
   ```
