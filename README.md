# AgriWater AI – Smart Irrigation Assistant

A beginner-friendly Next.js project for the milestone **AI-Based Water Requirement Prediction for Smallholder Farms**.

The application lets a farmer:

- Add, edit, select and delete farms.
- Save farm details in the current browser.
- Retrieve a 7-day weather forecast using the free Open-Meteo geocoding and forecast APIs.
- Estimate crop irrigation water using `ETc = ETo × Kc`, farm area, effective rainfall and an assumed irrigation efficiency.
- View a simple 7-day irrigation plan.
- Ask Google Gemini for farm-aware irrigation explanations and water-saving suggestions.
- Manually record actual water usage and view analytics.

## Requirements

- Node.js 20.9 or newer.
- npm (installed with Node.js).
- VS Code or another code editor.
- A Gemini API key from Google AI Studio for the AI Assistant feature. The rest of the app works without the key.

## Run the application

1. Extract the ZIP file.
2. Open the extracted `agriwater-ai` folder in VS Code.
3. Open **Terminal → New Terminal**.
4. Install the packages:

   ```powershell
   npm install
   ```

5. Create your private environment file:

   ```powershell
   Copy-Item .env.example .env.local
   ```

6. Open `.env.local` in VS Code and replace the placeholder with your own key:

   ```env
   GEMINI_API_KEY=PASTE_YOUR_GEMINI_API_KEY_HERE
   GEMINI_MODEL=gemini-3.6-flash
   ```

7. Start the development server:

   ```powershell
   npm run dev
   ```

8. Open `http://localhost:3000` in your browser.

After changing `.env.local`, stop the server with **Ctrl + C** and run `npm run dev` again.

## Get a Gemini API key

1. Visit <https://aistudio.google.com/apikey>.
2. Sign in with your Google account.
3. Create an API key in a Google AI Studio project.
4. Copy the key into `.env.local` as shown above.

The project uses Google's current **Interactions API** and defaults to `gemini-3.6-flash`. Google currently lists a free tier for eligible projects, but free-tier model access, quotas, regional availability and account eligibility can change. Check the current usage and limits in Google AI Studio. If you receive a 403 or quota error, the app displays a friendly message; do not add billing unless you choose to.

**Privacy note:** Do not enter personal or confidential information into the AI chat. The free Gemini tier may use submitted content to improve Google's products. Requests from this app set `store: false`, but that does not change the provider's free-tier data-use terms.

## Deploy to Vercel

1. Push this project to your GitHub repository. Make sure `.env.local` is not committed; it is already listed in `.gitignore`.
2. Import the repository at <https://vercel.com/>.
3. In Vercel, open **Project → Settings → Environment Variables**.
4. Add `GEMINI_API_KEY` and `GEMINI_MODEL` with your values.
5. Redeploy the project.

The API key must be a server-side environment variable. Do not name it `NEXT_PUBLIC_GEMINI_API_KEY`.

## Project structure

```text
agriwater-ai/
├── app/
│   ├── api/
│   │   ├── ai-advice/route.js     # Secure server-side Gemini API route
│   │   └── weather/route.js       # Open-Meteo geocoding + forecast route
│   ├── analytics/page.jsx
│   ├── assistant/page.jsx
│   ├── farms/page.jsx
│   ├── irrigation/page.jsx
│   ├── weather/page.jsx
│   ├── globals.css
│   ├── layout.jsx
│   └── page.jsx                   # Dashboard
├── components/                    # Reusable UI components
├── context/FarmContext.jsx        # createContext, Provider and shared farm state
├── hooks/useWeather.js            # useState and useEffect API hook
├── lib/
│   ├── constants.js
│   └── water.js                   # Water estimation calculation
├── .env.example
├── .gitignore
├── package.json
└── README.md
```

## How the water estimate works

The project uses a simplified FAO-style estimate:

- `ETc = ETo × Kc`
- Effective rainfall is approximated as `80% × forecast rainfall`.
- Net irrigation depth is `max(ETc − effective rainfall, 0)`.
- Gross irrigation volume is `net irrigation depth × farm area ÷ assumed irrigation efficiency`.
- A depth of 1 mm over 1 m² equals 1 litre.

The crop coefficients in `lib/water.js` are indicative learning values. The efficiencies (drip 90%, sprinkler 75%, surface 60%) are assumptions for the prototype, not measurements from the farm. Update them using suitable local agricultural references before real field use.

## Data storage and limitations

- Farm details and manual usage logs are stored in browser `localStorage`. They are not synced between devices and there is no login or cloud database in this simple milestone build.
- Weather comes from Open-Meteo and requires an internet connection.
- Water values are estimates. The application does not have soil-moisture sensors, a pump meter or automatic irrigation control.
- The AI assistant explains the calculation and provides suggestions; it does not calculate or measure the water requirement. The deterministic formula is the source of the displayed estimate.
- Forecast rain does not guarantee water reaches the crop root zone. Farmers should check field conditions and use local agricultural guidance.


## Milestone 2 requirement coverage

| Requirement | Where it is demonstrated |
|---|---|
| React functional components and JSX | Every page and reusable component |
| Props and reusable components | `PageHeading`, `StatCard`, `WeatherPanel`, `SimpleBarChart`, `AppShell` |
| Routing and navigation | Next.js App Router pages and sidebar/top navigation |
| `useState` and `useEffect` | Farm Context, farm form, assistant chat and weather hook |
| Objects and arrays in state | Farm list, farm form values, chat messages and water-use logs |
| Context API (`createContext`, Provider, `useContext`) | `context/FarmContext.jsx` |
| Controlled forms and validation | Add/edit farm form and water-use form |
| Tailwind responsive layout | Shared responsive layouts and cards throughout the pages |
| REST API integration | Open-Meteo weather/geocoding route and Gemini AI route |
| Loading and error handling | Weather hook, weather panels and AI Assistant page |
| CRUD operations | Create/read/update/delete farms |
| Meaningful AI feature | Gemini explains the farm's water estimate and gives crop-aware irrigation suggestions |
| Deployment readiness | Vercel instructions in this README |

Weather API reference: <https://open-meteo.com/en/docs>. The API is used for location lookup and forecast data; check Open-Meteo's terms for your type of use.
