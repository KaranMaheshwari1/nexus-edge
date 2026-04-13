.PHONY: help dev prod stop clean test build logs

# ─── Default ───────────────────────────────────────────────────
help:
	@echo ""
	@echo "  ⚡ Nexus Edge - Task Offloader"
	@echo ""
	@echo "  Commands:"
	@echo "    make dev       Start infrastructure (DB + monitoring)"
	@echo "    make backend   Run Spring Boot backend (dev mode)"
	@echo "    make frontend  Run React frontend (dev mode)"
	@echo "    make prod      Build & start full stack with Docker"
	@echo "    make stop      Stop all containers"
	@echo "    make clean     Remove containers + volumes"
	@echo "    make test      Run all tests"
	@echo "    make logs      Tail all container logs"
	@echo ""

# ─── Dev Mode ─────────────────────────────────────────────────
dev:
	docker-compose up -d postgres pgadmin prometheus grafana
	@echo ""
	@echo "  ✅ Infrastructure started:"
	@echo "     PostgreSQL  → localhost:5432"
	@echo "     pgAdmin     → http://localhost:5050"
	@echo "     Prometheus  → http://localhost:9090"
	@echo "     Grafana     → http://localhost:3001"
	@echo ""
	@echo "  Now run in separate terminals:"
	@echo "     make backend   (Spring Boot on :8080)"
	@echo "     make frontend  (Vite on :5173)"
	@echo ""

backend:
	cd backend && ./mvnw spring-boot:run

frontend:
	cd frontend && npm install && npm run dev

# ─── Production Mode ──────────────────────────────────────────
prod:
	docker-compose -f docker-compose.prod.yml up --build -d
	@echo ""
	@echo "  ✅ Full stack started:"
	@echo "     App         → http://localhost"
	@echo "     API         → http://localhost:8080"
	@echo "     Grafana     → http://localhost:3001"
	@echo "     Prometheus  → http://localhost:9090"
	@echo "     pgAdmin     → http://localhost:5050"
	@echo ""
	@echo "  Default login: admin / admin123"
	@echo ""

# ─── Control ──────────────────────────────────────────────────
stop:
	docker-compose down
	docker-compose -f docker-compose.prod.yml down

clean:
	docker-compose down -v --remove-orphans
	docker-compose -f docker-compose.prod.yml down -v --remove-orphans

logs:
	docker-compose -f docker-compose.prod.yml logs -f

# ─── Testing ──────────────────────────────────────────────────
test:
	@echo "Running backend tests..."
	cd backend && ./mvnw test -q
	@echo ""
	@echo "Running frontend tests..."
	cd frontend && npm run test -- --run
	@echo ""
	@echo "  ✅ All tests passed"

test-backend:
	cd backend && ./mvnw test

test-frontend:
	cd frontend && npm run test -- --run

# ─── Build ────────────────────────────────────────────────────
build:
	@echo "Building backend JAR..."
	cd backend && ./mvnw package -DskipTests -q
	@echo "Building frontend dist..."
	cd frontend && npm ci && npm run build
	@echo "  ✅ Build complete"
