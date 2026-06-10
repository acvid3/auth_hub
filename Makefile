.PHONY: help docker-up docker-down docker-logs test test-backend test-frontend clean lint format

help:
	@echo "Available commands:"
	@echo "  make docker-up        - Start project via Docker Compose"
	@echo "  make docker-down      - Stop Docker containers"
	@echo "  make docker-logs      - View Docker logs"
	@echo "  make test             - Run all tests"
	@echo "  make test-backend     - Run backend tests"
	@echo "  make test-frontend    - Run frontend tests"
	@echo "  make clean            - Clean up generated files"
	@echo "  make lint             - Run linters"
	@echo "  make format           - Format code"

docker-up:
	cd infrastructure && docker compose --env-file ../.env up --build -d

docker-down:
	cd infrastructure && docker compose down

docker-logs:
	cd infrastructure && docker compose logs -f

test: test-backend test-frontend

test-backend:
	cd backend && . venv/bin/activate && pytest -v

test-frontend:
	cd frontend && npm test

clean:
	rm -rf backend/__pycache__ backend/venv backend/.pytest_cache
	rm -rf frontend/.next frontend/node_modules frontend/out
	rm -rf .terraform *.tfstate

lint:
	cd backend && . venv/bin/activate && flake8 .
	cd frontend && npm run lint

format:
	cd backend && . venv/bin/activate && black .
	cd frontend && npm run format
