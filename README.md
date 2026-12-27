# Runway

Task management for dev teams: Kanban board, list view, Markdown tasks, instant search and per-workspace roles.

- `client/` is the Angular 22 app
- `server/` is the REST API (Express 5, TypeScript, Mongoose)
- `brand-kit/` holds the design reference (read-only)

Built for Windows with Node.js 26.15.1, npm 12.2.3 and Angular CLI 22.3.2. The commands below are for PowerShell and also work in Command Prompt, except where noted.

## 1. Install

```powershell
cd C:\Users\Sathi\sathiruidas\projects\runway\server
npm install
cd ..\client
npm install
```

npm may warn that install scripts for `lmdb` and `msgpackr-extract` were skipped. Both are optional; the build works without them.

## 2. Configure the server

If `server\.env` does not exist yet, create it (PowerShell):

```powershell
cd C:\Users\Sathi\sathiruidas\projects\runway\server
Copy-Item .env.example .env
node -e "console.log(require('node:crypto').randomBytes(48).toString('hex'))"
notepad .env
```

| Variable | Value |
| --- | --- |
| `MONGODB_URI` | Atlas > **Connect** > **Drivers**. Put your username and password in, and keep `/runway` before the `?` as the database name. |
| `JWT_SECRET` | The random string printed by the `node -e` command (at least 32 characters). |
| `PORT` | `4000`. If you change it, update `client\proxy.conf.json` too. |
| `CLIENT_URL` | `http://localhost:4200` |
| `SEED_PASSWORD` | Password for the demo accounts. |

In Atlas, also add your IP address under **Network Access**. `.env` is git-ignored; never commit it.

## 3. Add demo data (optional)

```powershell
cd C:\Users\Sathi\sathiruidas\projects\runway\server
npm run seed
```

This adds five accounts, two workspaces (`RWY` and `API`) and tasks `RWY-101` to `RWY-110`. Running it again only adds what is missing and never overwrites your edits. It refuses to run when `NODE_ENV=production`.

Every demo account uses the `SEED_PASSWORD` from `server\.env`:

| Email | Role in RWY | Role in API |
| --- | --- | --- |
| `sathi@runway.dev` | Admin | Member |
| `maya@runway.dev` | Admin | – |
| `arjun@runway.dev` | Member | Viewer |
| `liam@runway.dev` | Member | Admin |
| `elena@runway.dev` | Viewer | – |

## 4. Run

Use two terminals.

```powershell
cd C:\Users\Sathi\sathiruidas\projects\runway\server
npm run dev
```

```powershell
cd C:\Users\Sathi\sathiruidas\projects\runway\client
npm start
```

Open <http://localhost:4200>. The Angular dev server forwards `/api` to port 4000. API status: <http://localhost:4000/api/v1/health>.

## Build and test

```powershell
cd C:\Users\Sathi\sathiruidas\projects\runway\server
npm run build
npm start
```

```powershell
cd C:\Users\Sathi\sathiruidas\projects\runway\client
npm run build
npm test -- --watch=false
```

When the client has been built, the server also serves it, so after both builds `npm start` runs the whole app at <http://localhost:4000>. That is how it runs in production.

## Deploy to Render

The whole project is one GitHub repository and one Render **Web Service**.

1. Push this repository to GitHub.
2. In MongoDB Atlas, reset the database user's password if it was ever shared. Under **Network Access**, allow your Render service's outbound IP addresses (listed under **Connect** in Render), or `0.0.0.0/0` to allow all addresses.
3. In Render, choose **New > Web Service**, select the repository, and set:

   | Setting | Value |
   | --- | --- |
   | Language | Node |
   | Root Directory | leave empty |
   | Build Command | `npm ci --include=dev --prefix server && npm ci --include=dev --prefix client && npm run build --prefix server && npm run build --prefix client` |
   | Start Command | `npm start --prefix server` |
   | Health Check Path | `/api/v1/health` |

4. Add these environment variables:

   | Variable | Value |
   | --- | --- |
   | `NODE_ENV` | `production` |
   | `NODE_VERSION` | `26.15.1` |
   | `MONGODB_URI` | Your Atlas address, with `/runway_prod` as the database name |
   | `JWT_SECRET` | A new random string, not the one from your local `.env` |

   Leave `PORT` out; Render sets it. Set `CLIENT_URL` (such as `https://runway.example.com`) only if you add a custom domain.

5. Deploy, open the `onrender.com` address, and register the first account.

Do not run `npm run seed` against the live database: the demo accounts share a password that is published in `.env.example`.

Sign-in is limited to 10 failed attempts per account every 15 minutes, and sign-up to 30 new accounts per IP address every hour. The counts are kept in memory, so they reset when the service restarts and are not shared between instances.

## Roles

| | Admin | Member | Viewer |
| --- | :-: | :-: | :-: |
| View boards, tasks and members | ✓ | ✓ | ✓ |
| Create, edit and move tasks | ✓ | ✓ | |
| Delete tasks | ✓ | | |
| Invite or remove members, change roles | ✓ | | |

Roles are per workspace and enforced by the API (`403`); people outside a workspace get a `404`. Anyone can create a workspace and becomes its Admin. A workspace always keeps at least one Admin. Invites need an existing Runway account, because the app sends no email.

## Shortcuts

| Key | Action |
| --- | --- |
| `Ctrl+K` / `Cmd+K` | Search issues (arrow keys, `Enter` to open) |
| `T` | Toggle light and dark mode |
| `Esc` | Close the top dialog or drawer |

## Troubleshooting

- **`querySrv ECONNREFUSED`**: your DNS resolver blocks SRV lookups. Switch to another DNS server (such as 1.1.1.1), or use the non-SRV `mongodb://` connection string from Atlas.
- **Connection timed out**: your current IP is probably missing from Atlas **Network Access**.
- **`bad auth`**: check the username and password, and URL-encode special characters in the password.
- **"Could not reach the Runway API" in the app**: the server is not running, or `PORT` and `proxy.conf.json` differ.
- **Port 4200 is in use**: run `npm start -- --port 4300`.
