# claudeverstradingview

Connecter TradingView a Claude Code via MCP et CDP.

## Prerequis
- Node.js 18+
- Claude Code
- Google Chrome
- Windows

## Demarrage rapide

### 1. Installer les dependances
npm install

### 2. Configurer vos regles
cp rules.example.json rules.json

### 3. Lancer TradingView avec CDP
.\scripts\launch_tv_debug_windows.bat

### 4. Lancer le serveur MCP
node server.js
