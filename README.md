# CodeTest

CodeTest is a web application for running programming contests. Participants can join a contest, read problem statements, write a solution in the browser, and submit it for automated evaluation. The platform checks sample cases on request, evaluates submissions against the full test suite, records results, and ranks contest participants by score.

The repository contains the web client, REST API, code-judging components, sample contest data, and local development setup. It is suitable for practicing contest problems, demonstrating an end-to-end online judge, or extending a full-stack project with submission evaluation and scoring.

## Use cases

- **Contest practice:** solve the bundled problems, check sample inputs, and see how submissions affect your score.
- **Teaching and demos:** walk through the contest-to-judgement workflow with sample contests and test cases.
- **Project development:** study or extend a full-stack application that connects a browser client, contest API, and isolated code runner.

## Features

- Browse active and past contests, join a contest, and view its problems.
- Write solutions in Java, Python 3, C++17, or JavaScript.
- Run code against visible sample cases without changing the contest score.
- Submit code for evaluation against all configured test cases, including hidden cases.
- Review submission verdicts and scores, and compare participants on a contest leaderboard.
- Start a guest session in public demo mode; local development also includes seeded users and contest data.
- Execute code through an isolated Docker runner locally or the hosted judge function when configured. The judge disables network access while user code runs.

## How it works

The React client calls the Spring Boot API for sessions, contests, problems, submissions, and leaderboards. When code is submitted, the API queues a judging request. The configured runner executes the solution against the selected cases and returns the results; the API records the verdict and, for contest submissions, updates the participant's score. The client displays the result and refreshes contest standings.

## Repository contents

| Path | Purpose |
| --- | --- |
| `frontend/` | React, TypeScript, and Vite web application. |
| `frontend/api/judge.js` | Authenticated serverless judge function used by the hosted setup. |
| `backend/contest/` | Java 17 Spring Boot API, data model, contest services, and backend tests. |
| `backend/docker/executor/` | Docker image and scripts for local code execution. |
| `docker-compose.yml` | Local frontend, API, and executor setup. |
| `render.yaml` | Render service configuration for the API. |
| `frontend/vercel.json` | Vercel routing and function configuration for the frontend and judge. |

## Technology

- **Frontend:** React, TypeScript, Vite, Tailwind CSS, Zustand, and Axios
- **API:** Java 17, Spring Boot, Spring Data JPA, and an in-memory H2 database
- **Code execution:** Docker for local judging; Vercel Sandbox for hosted judging
- **Local orchestration:** Docker Compose

## Run locally

Install Docker with Docker Compose, clone the repository, and start the services from the repository root:

```sh
git clone https://github.com/anshgupta-007/Code-Contest-Platform-CodeTest.git
cd Code-Contest-Platform-CodeTest
docker compose up --build
```

Open the frontend at [http://localhost:5173](http://localhost:5173). The API is available at [http://localhost:8080/api](http://localhost:8080/api), with its health endpoint at [http://localhost:8080/api/health](http://localhost:8080/api/health). The local database is created in memory and populated with example users, contests, problems, and test cases on startup. To sign in to the seeded local data, use the username `ansh`.

Stop the services with:

```sh
docker compose down
```

For separate frontend or backend development commands, see [`frontend/README.md`](frontend/README.md) and [`backend/README.md`](backend/README.md).
