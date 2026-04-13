#!/usr/bin/env bash
set -e

# ─── Colours ───────────────────────────────────────────────────
GREEN='\033[0;32m'
CYAN='\033[0;36m'
YELLOW='\033[1;33m'
RESET='\033[0m'

print() { echo -e "${CYAN}[nexus-edge]${RESET} $1"; }
ok()    { echo -e "${GREEN}  ✓${RESET} $1"; }
warn()  { echo -e "${YELLOW}  ⚠${RESET} $1"; }

# ─── Checks ────────────────────────────────────────────────────
command -v docker  >/dev/null 2>&1 || { echo "Docker is required but not installed."; exit 1; }
command -v java    >/dev/null 2>&1 || { echo "Java 21+ is required but not installed."; exit 1; }
command -v node    >/dev/null 2>&1 || { echo "Node.js 20+ is required but not installed."; exit 1; }

JAVA_VERSION=$(java -version 2>&1 | awk -F '"' '/version/ {print $2}' | cut -d'.' -f1)
if [ "$JAVA_VERSION" -lt 21 ] 2>/dev/null; then
  warn "Java 21+ recommended. Found Java $JAVA_VERSION"
fi

print "Starting Nexus Edge infrastructure..."

# ─── Start DB & Monitoring ─────────────────────────────────────
docker-compose up -d postgres pgadmin prometheus grafana
ok "PostgreSQL  → localhost:5432"
ok "pgAdmin     → http://localhost:5050"
ok "Prometheus  → http://localhost:9090"
ok "Grafana     → http://localhost:3001  (admin/admin123)"

print "Waiting for PostgreSQL to be ready..."
until docker-compose exec -T postgres pg_isready -U nexus_user -d nexus_edge >/dev/null 2>&1; do
  sleep 1
done
ok "PostgreSQL is ready"

# ─── Install Frontend Dependencies ─────────────────────────────
if [ ! -d "frontend/node_modules" ]; then
  print "Installing frontend dependencies..."
  (cd frontend && npm install --silent)
  ok "Frontend dependencies installed"
fi

# ─── Start Backend ─────────────────────────────────────────────
print "Starting Spring Boot backend..."
(cd backend && ./mvnw spring-boot:run -q) &
BACKEND_PID=$!
ok "Backend starting (PID $BACKEND_PID) → http://localhost:8080"

# ─── Wait for Backend ──────────────────────────────────────────
print "Waiting for backend to be ready..."
for i in $(seq 1 60); do
  if curl -sf http://localhost:8080/actuator/health >/dev/null 2>&1; then
    break
  fi
  sleep 2
done
ok "Backend is ready → http://localhost:8080"

# ─── Start Frontend ────────────────────────────────────────────
print "Starting React frontend..."
(cd frontend && npm run dev) &
FRONTEND_PID=$!
ok "Frontend starting (PID $FRONTEND_PID) → http://localhost:5173"

echo ""
echo -e "${GREEN}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${RESET}"
echo -e "${GREEN}  ⚡ Nexus Edge is running!${RESET}"
echo -e "${GREEN}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${RESET}"
echo ""
echo -e "  Dashboard   → ${CYAN}http://localhost:5173${RESET}"
echo -e "  API         → ${CYAN}http://localhost:8080${RESET}"
echo -e "  Grafana     → ${CYAN}http://localhost:3001${RESET}"
echo -e "  Prometheus  → ${CYAN}http://localhost:9090${RESET}"
echo -e "  pgAdmin     → ${CYAN}http://localhost:5050${RESET}"
echo ""
echo -e "  Login: ${YELLOW}admin${RESET} / ${YELLOW}admin123${RESET}"
echo ""
echo "  Press Ctrl+C to stop all services"
echo ""

# ─── Cleanup on Exit ───────────────────────────────────────────
trap "
  echo '';
  print 'Stopping services...';
  kill $BACKEND_PID $FRONTEND_PID 2>/dev/null;
  docker-compose down;
  ok 'All services stopped';
" EXIT INT TERM

wait
