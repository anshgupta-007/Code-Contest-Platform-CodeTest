# Shodh-a-Code Contest Platform

Shodh-a-Code is a full-stack competitive programming platform that enables users to participate in coding contests, submit solutions in multiple languages, and compete on live leaderboards. Built with Spring Boot and React, it features secure Docker-based code execution with real-time feedback.

## ✨ Key Highlights

🏆 Live Contests - Active and ended contests with time-based access control
💻 Multi-Language Support - Java, Python3, C++, and JavaScript execution
🔒 Secure Execution - Isolated Docker containers with resource limits
📊 Real-time Leaderboard - Auto-refreshing rankings every 15 seconds
⚡ Async Processing - Non-blocking submission handling with 2-second polling
🎯 Smart Testing - Run code against samples before final submission

---

## 🎯 Features

### Contest Management
- **Active Contests**: Join and participate in live coding challenges
- **Contest History**: View ended contests with read-only access
- **Time Controls**: Automatic contest state management based on start/end times
- **Participant Tracking**: Real-time count of joined users

### Code Editor & Execution
- **4 Programming Languages**: Java, Python3, C++, JavaScript
- **Pre-loaded Templates**: Language-specific boilerplate code
- **Dual Submission Modes**:
  - **Run Code**: Test against sample cases only (no scoring)
  - **Submit**: Test against all cases (sample + hidden) with scoring
- **Real-time Feedback**: Live status updates every 2 seconds

### Scoring & Rankings
- **Live Leaderboard**: Auto-refreshing when viewing (15s intervals)
- **Contest-specific Scores**: Separate rankings per contest
- **Global Statistics**: Total score and problems solved across all contests
- **Detailed Metrics**: Execution time, test cases passed, error messages

### Submission Status Types
- ✅ **ACCEPTED** - All test cases passed
- ⚠️ **PARTIALLY_ACCEPTED** - Some cases passed
- ❌ **WRONG_ANSWER** - Output mismatch
- ⏱️ **TIME_LIMIT_EXCEEDED** - Execution timeout
- 🔨 **COMPILATION_ERROR** - Syntax issues
- 💥 **RUNTIME_ERROR** - Execution crash

---

## 🏗️ Architecture

### Tech Stack

**Backend**
- Spring Boot 3.2
- Java 17
- H2 Database (In-memory)
- JPA/Hibernate
- Docker Java API

**Frontend**
- React 18
- TypeScript 5.0
- Vite
- Zustand (State Management)
- TailwindCSS
- React Router

**Infrastructure**
- Docker for code execution
- Multi-runtime container (Java, Python, C++, Node.js)

### System Design
```
┌─────────────┐     REST API      ┌──────────────┐
│   React     │ ◄────────────────► │ Spring Boot  │
│  Frontend   │   JSON Responses   │   Backend    │
└─────────────┘                    └──────────────┘
                                          │
                                          ▼
                                   ┌──────────────┐
                                   │  Submission  │
                                   │    Queue     │
                                   └──────────────┘
                                          │
                                          ▼
                                   ┌──────────────┐
                                   │    Docker    │
                                   │  Containers  │
                                   └──────────────┘
```

### Code Execution Flow
1. User submits code through React frontend
2. Backend validates and queues submission
3. Async executor creates isolated Docker container
4. Code runs with resource limits (CPU, memory, time)
5. Output compared against test cases
6. Results stored and sent back to frontend
7. Frontend polls for status updates

---

## 🚀 Installation

### Prerequisites
Ensure you have the following installed:
- **Java 17+** - [Download](https://adoptium.net/)
- **Node.js 18+** - [Download](https://nodejs.org/)
- **Docker Desktop** - [Download](https://www.docker.com/products/docker-desktop)
- **Maven 3.6+** - [Download](https://maven.apache.org/download.cgi)

### Step 1: Clone Repository
```bash
git clone https://github.com/anshgupta-007/Shodh-Code-Platform
cd shodh-a-code
```

### Step 2: Build Docker Executor Image
```bash
cd backend/docker/executor
docker build -t shodhacode-executor .
```
This creates a container with all language runtimes (Java, Python3, C++, Node.js).

### Step 3: Start Backend Server
```bash
cd backend/contest
mvn clean install
mvn spring-boot:run
```
Backend runs on `http://localhost:8080`

### Step 4: Start Frontend Application
```bash
cd frontend
npm install
npm run dev
```
Frontend runs on `http://localhost:5177`

### Step 5: Access Application
1. Open browser to `http://localhost:5177`
2. Enter any username to login (e.g., "ansh", "ojasvi", or create your own)
3. Start solving problems! 🎉

---

## 📁 Project Structure
```
shodh-a-code/
├── backend/
│   ├── contest/              # Spring Boot application
│   │   ├── src/
│   │   │   ├── main/
│   │   │   │   ├── java/
│   │   │   │   │   └── com/shodhacode/
│   │   │   │   │       ├── controller/
│   │   │   │   │       ├── service/
│   │   │   │   │       ├── repository/
│   │   │   │   │       ├── entity/
│   │   │   │   │       └── dto/
│   │   │   │   └── resources/
│   │   │   └── test/
│   │   └── pom.xml
│   └── docker/
│       └── executor/
│           └── Dockerfile    # Multi-language runtime
├── frontend/
│   ├── src/
│   │   ├── components/       # React components
│   │   ├── pages/            # Page components
│   │   ├── store/            # Zustand state
│   │   ├── types/            # TypeScript types
│   │   └── App.tsx
│   ├── package.json
│   └── tailwind.config.js
└── README.md
```

---

