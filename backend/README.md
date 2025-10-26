# CodeTest backend

This Java 17 Spring Boot service owns contests, test cases, scoring, and guest sessions. It initializes an in-memory H2 database at startup.

From the repository root, build the local executor image and start the API.

```sh
docker build -t codetest-executor backend/docker/executor
cd backend/contest
./mvnw spring-boot:run
```

Run the Spring Boot tests with `./mvnw test`. The hosted setup runs the API on Render and sends judging requests to the authenticated Vercel function. See the [project README](../README.md) for configuration.
