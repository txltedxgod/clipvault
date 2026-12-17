# clipvault

[English](README.md) · [Українська](README.uk.md)

[![CI](https://github.com/txltedxgod/clipvault/actions/workflows/ci.yml/badge.svg)](https://github.com/txltedxgod/clipvault/actions/workflows/ci.yml)
![License: MIT](https://img.shields.io/badge/License-MIT-3DA639.svg)

- **Керування фрагментами:** Зберігайте та впорядковуйте фрагменти коду з ручним вибором мови (Plain Text, Python, JavaScript, HTML, CSS, SQL, Bash, JSON).

## Ключові особливості

- **Чітка структура на Python** — основні компоненти зосереджені в `.ruff_cache/ (0.17.5, CACHEDIR.TAG)`.
- **Автоматична перевірка** — локальні тести та GitHub Actions CI.
- **HTTP API** — надає `8` маршрутів, зокрема `GET /`.

---

## Архітектура

```mermaid
flowchart LR
    CLI[Клієнт / HTTP] --> API[FastAPI / Точка входу]
    API --> SVC[Основна логіка та сховище]
```

## Структура проєкту

```text
.ruff_cache/ (0.17.5, CACHEDIR.TAG)
Dockerfile
database.py
docker-compose.yml
main.py
models.py
pyproject.toml
requirements.txt
static/ (app.js, index.html, style.css)
tests/ (test_api.py)
```

## Швидкий старт

```bash
pip install -r requirements.txt
uvicorn main:app --host 0.0.0.0 --port 8000
```

### Docker Compose

```bash
docker compose up --build
```

## Ендпоїнти API

- `GET /`
- `GET /health`
- `POST /api/snippets`
- `GET /api/snippets`
- `GET /api/snippets/{snippet_id}`
- `PUT /api/snippets/{snippet_id}`
- `DELETE /api/snippets/{snippet_id}`
- `GET /api/tags`

## Тестування

```bash
ruff check .
pytest -v tests/
```

## Ліцензія

[MIT](LICENSE)
