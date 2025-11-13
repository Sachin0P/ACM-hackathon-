PYTHON ?= python3
DJANGO_MANAGE := $(PYTHON) backend/manage.py
VENVDIR ?= .venv

.PHONY: install migrate createdb runserver seed test lint celery worker beat frontend-dev docker-up docker-down docker-prod-up docker-prod-down collectstatic

install:
	$(PYTHON) -m venv $(VENVDIR)
	$(VENVDIR)/bin/pip install --upgrade pip
	$(VENVDIR)/bin/pip install -r backend/requirements.txt

migrate:
	$(DJANGO_MANAGE) migrate

createsuperuser:
	$(DJANGO_MANAGE) createsuperuser

seed:
	$(DJANGO_MANAGE) seed_demo

runserver:
	$(DJANGO_MANAGE) runserver 0.0.0.0:8000

celery:
	cd backend && $(VENVDIR)/bin/celery -A jobtinder_backend worker -l info

beat:
	cd backend && $(VENVDIR)/bin/celery -A jobtinder_backend beat -l info

test:
	$(DJANGO_MANAGE) test

collectstatic:
	$(DJANGO_MANAGE) collectstatic --no-input

frontend-dev:
	cd frontend && python3 -m http.server 3000

docker-up:
	docker compose up --build

docker-down:
	docker compose down

docker-prod-up:
	docker compose -f docker-compose.prod.yml up --build -d

docker-prod-down:
	docker compose -f docker-compose.prod.yml down

