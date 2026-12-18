# VS Code terminal commands (Windows PowerShell)

Open VS Code → **File → Open Folder** → choose the extracted `agriwater-ai` folder.

Open **Terminal → New Terminal**, then run these commands one at a time:

```powershell
node -v
npm -v
npm install
Copy-Item .env.example .env.local
notepad .env.local
```

In Notepad, replace `your_gemini_api_key_here` with the key from <https://aistudio.google.com/apikey>, save, and close Notepad. The file should look like:

```env
GEMINI_API_KEY=your_actual_key_here
GEMINI_MODEL=gemini-3.6-flash
```

Then run:

```powershell
npm run dev
```

Open this address in Chrome or Edge:

```text
http://localhost:3000
```

To stop the app, click the terminal and press **Ctrl + C**.

To start it again later:

```powershell
npm run dev
```

To make a production build before deployment:

```powershell
npm run build
```

If `npm install` says that Node.js is too old, install Node.js 20.9 or newer from <https://nodejs.org/> and reopen VS Code.
