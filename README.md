# My Money – simple finance tracker

React (Vite) front-end + Express API + MongoDB. One service serves both, so you get **one link** that works on any device.

## Run locally

```bash
cp .env.example .env        # fill MONGODB_URI (and APP_PASSWORD if you want a login)
npm install
npm run build               # builds the React app into client/dist
npm start                   # http://localhost:5000
```

For live-reload development run `npm run dev:server` and `npm run dev:client` in two terminals (UI on http://localhost:5173).

## Deploy (Render)

1. Create a free MongoDB Atlas cluster, a database user, and allow network access from `0.0.0.0/0`.
   Copy the connection string and add `/finance_tracker` before the `?`.
2. Push this folder to a GitHub repo.
3. On Render: **New → Blueprint** (or Web Service), pick the repo. `render.yaml` sets the build/start commands.
4. Set environment variables: `MONGODB_URI` and `APP_PASSWORD` (the password you will type to open the app). `AUTH_SECRET` is generated automatically.
5. Open the `https://….onrender.com` link. Free instances sleep after inactivity, so the first load can take ~30 seconds.

## Notes

- Dates are stored exactly as the day you pick (no time-zone shifts) and can be edited any time.
- Categories are either *money in* or *money out*; add as many as you like (e.g. "Borrowed", "Lent to friend").
- Without `APP_PASSWORD`, anyone with the link can see your data. Always set it when hosting.
