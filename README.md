# Valley Fuel 🛥⛽

Mohave Valley boat fuel delivery app — static frontend + Node/Express backend.

---

## Project Structure

```
valley-fuel/
├── frontend/
│   ├── index.html          # Main app
│   ├── css/
│   │   └── style.css       # All styles
│   └── js/
│       ├── api.js          # API client (fetch wrapper)
│       └── app.js          # UI logic & state
├── backend/
│   ├── server.js           # Express entry point
│   ├── routes/
│   │   ├── boats.js        # GET/POST/DELETE /api/boats
│   │   ├── orders.js       # GET/POST /api/orders
│   │   ├── fuel.js         # GET /api/fuel-prices
│   │   ├── conditions.js   # GET /api/conditions
│   │   └── stats.js        # GET /api/stats
│   ├── .env.example        # Copy to .env and fill in values
│   └── package.json
├── .vscode/
│   ├── valley-fuel.code-workspace   # Open this in VS Code
│   └── api.http                     # REST Client test requests
├── amplify.yml             # AWS Amplify build config
├── .gitignore
└── README.md
```

---

## Local Development

### 1. Install backend dependencies
```bash
cd backend
npm install
```

### 2. Set up environment variables
```bash
cp backend/.env.example backend/.env
# Edit backend/.env as needed
```

### 3. Start the backend
```bash
cd backend
npm run dev       # uses nodemon — auto-restarts on changes
```
API will be running at `http://localhost:3001`

### 4. Open the frontend
- Install the **Live Server** VS Code extension
- Right-click `frontend/index.html` → **Open with Live Server**
- Frontend will open at `http://localhost:5500`

### 5. Test the API
Open `.vscode/api.http` in VS Code and use the **REST Client** extension to fire requests.

---

## AWS Amplify Deployment (Frontend)

1. Push this repo to GitHub
2. In AWS Console → Amplify → **New App → Host web app**
3. Connect your GitHub repo, pick `main` branch
4. Amplify detects `amplify.yml` automatically — accept defaults
5. Deploy. Your frontend is live at `*.amplifyapp.com`
6. Add your custom domain in Amplify → **Domain management**

Every `git push` to `main` triggers a new deploy automatically.

---

## Backend Deployment Options

The Express backend needs its own hosting (Amplify only hosts the static frontend).

**Recommended for simplicity:**
- **AWS Elastic Beanstalk** — upload a zip or connect the `/backend` folder
- **AWS App Runner** — container-based, very easy Node.js deployment
- **Render.com** — free tier, deploy from GitHub, zero config

**Once deployed**, update `API_BASE` in `frontend/js/api.js` to point to your backend URL, or set an environment variable in Amplify.

---

## Next Steps / TODOs

- [ ] Replace in-memory data stores in routes with a real database (DynamoDB or RDS)
- [ ] Add user authentication (AWS Cognito or Auth0)
- [ ] Wire up Stripe for payments
- [ ] Add SMS/email order confirmations (Twilio / SendGrid)
- [ ] Integrate a live marine weather API (Open-Meteo / NOAA)
- [ ] Build the "Add a boat" modal
- [ ] Add an admin/driver dispatch view
