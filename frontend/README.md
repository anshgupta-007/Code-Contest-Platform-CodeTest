# CodeTest frontend

The React and TypeScript frontend renders contests, problems, submissions, and leaderboards. It also contains the authenticated Vercel judge function in [`api/judge.js`](api/judge.js).

```sh
npm ci
npm run dev
npm run build
```

The local API defaults to `http://localhost:8080/api`. Set `VITE_API_URL` to use a different API and `VITE_PUBLIC_DEMO=true` to show the guest entry point. See the [project README](../README.md) for hosting configuration.
