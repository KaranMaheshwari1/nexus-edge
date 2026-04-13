# ⚡ Nexus Edge — Distributed Edge Computing Task Offloader

A production-ready full-stack dashboard for intelligent task offloading in edge computing environments, powered by **Grey Wolf Optimization (GWO)** and real-time WebSocket streaming.

---

## 🚀 Quick Start (One Command)

```bash
# Clone and start everything
git clone <repo-url> nexus-edge && cd nexus-edge
docker-compose up -d && cd backend && ./mvnw spring-boot:run & cd ../frontend && npm install && npm run dev
```

Or step by step:

```bash
# 1. Start infrastructure (DB, monitoring)
docker-compose up -d

# 2. Start backend (in /backend)
./mvnw spring-boot:run

# 3. Start frontend (in /frontend)
npm install && npm run dev
```

**Access the app:** http://localhost:5173  
**Default credentials:** `admin` / `admin123`

---

## 🏗️ Architecture

```
nexus-edge/
├── backend/                    # Spring Boot 3.3, Java 21
│   └── src/main/java/com/nexus/edge/
│       ├── auth/               # JWT authentication (AppUser, JwtService, AuthController)
│       ├── node/               # EdgeNode entity, service, REST controller
│       ├── task/               # TaskRequest entity, GWO offloading service
│       ├── websocket/          # Real-time metrics broadcaster (1s interval)
│       └── config/             # Security, WebSocket, CORS, DataInitializer
├── frontend/                   # React 19, TypeScript, Vite
│   └── src/
│       ├── api/                # Axios client + service functions
│       ├── components/
│       │   ├── dashboard/      # NodeCard, DeviceStatusGrid, OffloadTaskForm, RecentTasksTable
│       │   ├── graph/          # TaskFlowGraph (react-force-graph-2d)
│       │   ├── charts/         # PerformanceChart, OffloadRatioChart (Recharts)
│       │   ├── layout/         # Sidebar, AppLayout, ErrorBoundary, ProtectedRoute
│       │   └── ui/             # StatusBadge, ProgressBar, StatCard, Spinner
│       ├── hooks/              # useOffloadWebSocket (60fps batched), useQueries (React Query)
│       ├── pages/              # Dashboard, Nodes, Tasks, Offload, Login
│       ├── store/              # Zustand (auth, nodes, tasks)
│       └── types/              # Full TypeScript type definitions
├── monitoring/
│   ├── prometheus.yml          # Prometheus scrape config
│   └── grafana/                # Grafana datasource provisioning
├── scripts/
│   └── init.sql                # PostgreSQL initialization
└── docker-compose.yml          # Full infra stack
```

---

## 🔬 Core Algorithm: Grey Wolf Optimization (GWO)

The offloading decision uses GWO to minimize response delay:

```
T_response(n) = D_data / B_upload + Q_n + I_task / C_n
```

| Symbol    | Meaning                              |
|-----------|--------------------------------------|
| `D_data`  | Task data size (bits)                |
| `B_upload`| Upload bandwidth (Mbps)              |
| `Q_n`     | Queue delay on edge server n         |
| `I_task`  | Instruction count (MIPS)             |
| `C_n`     | Computational capacity (MIPS)        |

**Alpha wolf** = best candidate node, **Beta/Delta** = next best. Population iterates for 30 cycles narrowing on the globally optimal assignment.

---

## 🛠️ Technology Stack

### Backend
| Layer         | Technology                          |
|---------------|-------------------------------------|
| Framework     | Spring Boot 3.3, Java 21            |
| Concurrency   | Virtual Threads (Project Loom)      |
| Security      | Spring Security 6 + JWT (JJWT 0.12)|
| Persistence   | Spring Data JPA + PostgreSQL        |
| Mapping       | MapStruct (entity ↔ Record DTOs)   |
| WebSockets    | Spring STOMP + SockJS               |
| Observability | Micrometer + Prometheus + Grafana   |
| API Docs      | Spring Boot Actuator                |

### Frontend
| Layer          | Technology                          |
|----------------|-------------------------------------|
| UI Framework   | React 19, TypeScript, Vite          |
| Styling        | Tailwind CSS v3                     |
| State          | Zustand (local) + React Query (server)|
| WebSockets     | @stomp/stompjs + sockjs-client      |
| Graph          | react-force-graph-2d (WebGL/Canvas) |
| Charts         | Recharts                            |
| Icons          | Lucide React                        |
| Routing        | React Router v6                     |

### Infrastructure
| Service    | Purpose                    | Port |
|------------|----------------------------|------|
| PostgreSQL | Primary database           | 5432 |
| pgAdmin    | DB management UI           | 5050 |
| Prometheus | Metrics collection         | 9090 |
| Grafana    | Metrics visualization      | 3001 |

---

## 🔐 API Reference

### Authentication
```
POST /api/auth/login     → { accessToken, refreshToken, username, role }
POST /api/auth/register  → { accessToken, refreshToken, username, role }
```

### Edge Nodes
```
GET    /api/nodes              → List all nodes
GET    /api/nodes/online       → List ONLINE nodes only
GET    /api/nodes/{uuid}       → Get single node
POST   /api/nodes              → Register new node (ADMIN only)
PATCH  /api/nodes/{uuid}/metrics → Update live metrics
DELETE /api/nodes/{uuid}       → Remove node (ADMIN only)
```

### Tasks
```
POST /api/tasks/offload     → Submit task → returns GWO offload decision
GET  /api/tasks/latest      → Recent tasks (default: 20)
GET  /api/tasks/{id}        → Single task
GET  /api/tasks/statistics  → Aggregated stats
```

### WebSocket
```
CONNECT  ws://localhost:8080/ws      (SockJS + STOMP)
SUBSCRIBE /topic/metrics            → NodeMetricsMessage[] every 1s
SUBSCRIBE /topic/statistics         → TaskStatistics every 1s
```

---

## 🧪 Testing

```bash
# Backend unit tests
cd backend && ./mvnw test

# Frontend type check
cd frontend && npm run type-check
```

---

## 📊 Observability URLs

| Service    | URL                          | Credentials         |
|------------|------------------------------|---------------------|
| App        | http://localhost:5173         | admin / admin123    |
| Backend    | http://localhost:8080         | —                   |
| pgAdmin    | http://localhost:5050         | admin@nexus-edge.io / admin123 |
| Prometheus | http://localhost:9090         | —                   |
| Grafana    | http://localhost:3001         | admin / admin123    |

---

## 🔒 Security

- **JWT Bearer tokens** with 24h expiry + 7-day refresh
- **Zero-trust** — every endpoint requires authentication except `/api/auth/**`
- **Role-based** — `ADMIN` can create/delete nodes; `USER` can view and submit tasks
- **CORS** — configurable via `cors.allowed-origins` in `application.yml`
- **WebSocket sanitization** — messages parsed via typed DTOs, no raw eval

---

## 🌱 Environment Variables

| Variable                         | Default          | Description           |
|----------------------------------|------------------|-----------------------|
| `spring.datasource.url`          | jdbc:postgresql://localhost:5432/nexus_edge | DB URL |
| `spring.datasource.username`     | nexus_user       | DB user               |
| `spring.datasource.password`     | nexus_pass       | DB password           |
| `spring.security.jwt.secret`     | (see yml)        | JWT signing secret    |
| `nexus.edge.offloading.gwo-iterations` | 30        | GWO algorithm depth   |
| `cors.allowed-origins`           | http://localhost:5173 | CORS whitelist   |

---

## 📜 License

MIT © 2026 Nexus Edge Project
