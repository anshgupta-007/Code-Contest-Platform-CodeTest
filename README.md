# CodeTest

CodeTest is a competitive programming platform for timed contests. Join a contest, solve problems in the browser, and see how your submissions rank on the leaderboard.

[Open the live CodeTest demo](https://codetest-anshgupta.vercel.app/) · [API health](https://codetest-anshgupta-api.onrender.com/api/health)

## What you can do

- Browse active and past contests and join an active contest.
- Write solutions in Java, Python 3, C++, or JavaScript.
- Select **Run Code** to check the visible sample cases without changing your score.
- Select **Submit** to check the entire test suite. Results include a verdict, tests passed, and contest points.
- Review your submissions and follow the contest leaderboard.

## Run locally

You'll need Docker with Docker Compose. Clone the repository, then start all three services from its root.

```sh
git clone https://github.com/anshgupta-007/Code-Contest-Platform-CodeTest.git
cd Code-Contest-Platform-CodeTest
docker compose up --build
```

Open [the frontend](http://localhost:5173) and enter `ansh` to use a seeded local account. The [API health endpoint](http://localhost:8080/api/health) returns `{"status":"UP"}` once the backend starts. Stop the services with `docker compose down`.

For development without Compose, build the executor image with `docker build -t codetest-executor backend/docker/executor`, then run the backend with `./mvnw spring-boot:run` from `backend/contest` and the frontend with `npm ci` followed by `npm run dev` from `frontend`. This path requires JDK 17, Node.js 24, and a local Docker daemon.

## Architecture

| Component | Implementation |
| --- | --- |
| Frontend | React, TypeScript, Vite, Tailwind CSS |
| API and scoring | Spring Boot, Java 17, Spring Data JPA |
| Demo data | In-memory H2 with seeded contests, problems, and test cases |
| Local judge | Docker containers with network access disabled |
| Hosted judge | Vercel Sandbox with network access disabled during user code execution |

The API queues each submission. The judge runs the selected cases, and the API compares the results to the expected output and updates the submission. The frontend polls the API for the result.

## Deploy a public demo

1. Create a Render web service from [`render.yaml`](render.yaml). It builds the Spring Boot API and checks `/api/health`.
2. Create a Vercel project with `frontend` as its root. Set `VITE_API_URL` to the Render service URL followed by `/api`, and set `VITE_PUBLIC_DEMO=true`.
3. Generate a shared random secret and add it as `CODETEST_JUDGE_SECRET` on both services. Enable Vercel OIDC for the sandbox function.
4. On Render, set `CODETEST_ALLOWED_ORIGINS` to the Vercel site origin and `CODETEST_JUDGE_URL` to its full `/api/judge` URL. Use the production Vercel domain for both values.

Guests can test the app without providing an email address. Guest sessions, submissions, and scores reset when the Render service restarts. The first visit after inactivity can take longer while the free Render service starts. The hosted demo uses a bounded queue and an hourly execution limit. Java and C++ install compiler dependencies before their first command in a new sandbox. For faster startup, set `CODETEST_TOOLCHAIN_SNAPSHOT_ID` on Vercel to a sandbox snapshot containing both compilers.

See [the frontend](frontend/README.md) and [the backend](backend/README.md) for component-specific commands.
