# Project Change Desk: frontend

React app for Project Change Desk. A Designer uploads versions of a project
brief, an AI comparison lists what changed, a Reviewer approves or rejects each
change, and Marketing and Sales see approved changes and alerts.

This app holds no secrets and makes no AI calls. Everything goes through the
backend API, which also enforces every permission.

| | |
| --- | --- |
| Live app | https://project-change-desk-frontend.vercel.app |
| Backend repository | https://github.com/Chennakiran2004/project-change-desk-backend |

Architecture, data model, tests, AI usage, costs and known limitations are
documented in the backend repository's README.

## Setup

Built and tested with Node.js 22. The backend must be running on `http://127.0.0.1:8000`.

```bash
npm install
npm run dev
```

Open http://localhost:5173 and log in with one of the seeded accounts
(`alpha_designer`, `alpha_reviewer`, `alpha_marketing`, `alpha_sales`,
`beta_reviewer`). The password is the one given to the backend's `seed_demo`
command.

## How the app reaches the backend

| Mode | Where API calls go |
| --- | --- |
| `npm run dev` | `/api` on the dev server, which forwards to `http://127.0.0.1:8000` (see `vite.config.js`) |
| `npm run build` | The address in `VITE_API_URL`, built into the app |

### Environment variable

| Name | Purpose |
| --- | --- |
| `VITE_API_URL` | Address of the deployed backend, with `https://` and no trailing slash. Used by production builds only. |

`VITE_` variables are visible in the browser, so only the backend's public
address belongs here. Never put an API key in this app.

## Commands

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the dev server with hot reload |
| `npm run build` | Build for production into `dist/` |
| `npm run preview` | Serve the production build locally |
| `npm run lint` | Run ESLint |

## Structure

```
src/
  api/client.js        fetch wrapper: token header, error messages, 401 handling
  api/api.js           one function per backend endpoint
  auth/AuthContext.jsx login, logout and the stored session
  alerts/              unread-alert count shared with the sidebar
  components/          layout (sidebar), change card, shared UI pieces
  pages/               Login, Projects, Project detail, Pending review, Approved changes, Alerts
  theme/               colours and global styles (one theme for every organisation)
```

## Screens and who sees them

| Screen | Designer | Reviewer | Marketing, Sales |
| --- | --- | --- | --- |
| Projects and version history | Yes | Yes | Yes |
| Add a project | Yes | No | No |
| Upload and run comparison | Yes | No | No |
| Pending review | View only | Approve or reject | No |
| Approved changes | Yes | Yes | Own department |
| Alerts | No | No | Own department |

Hiding a screen here is for convenience only. The backend checks the role and
the organisation on every request, so calling the API directly gives the same
result.

## Deployment (Vercel)

1. Import this repository into Vercel with the Vite preset.
2. Add `VITE_API_URL` under Settings, Environment Variables, set to the backend's address.
3. Deploy. Changing the variable needs a redeploy, because it is built into the app.

`vercel.json` sends every path to `index.html`, so direct links and page
refreshes such as `/projects/1` load the app.

The backend must list this site's address in its `CORS_ALLOWED_ORIGINS`.
