# clipvault

[English](README.md) · [Українська](README.uk.md)

[![CI](https://github.com/txltedxgod/clipvault/actions/workflows/ci.yml/badge.svg)](https://github.com/txltedxgod/clipvault/actions/workflows/ci.yml)
![License: MIT](https://img.shields.io/badge/License-MIT-3DA639.svg)

- **Snippet Management:** Save and organize code snippets with a manual language selector (Plain Text, Python, JavaScript, HTML, CSS, SQL, Bash, JSON).

## Highlights

- **Focused Python codebase** — structured around `.ruff_cache/ (0.17.5, CACHEDIR.TAG)`.
- **Automated verification** — includes local checks and GitHub Actions CI.
- **HTTP API** — exposes `8` documented route(s) including `GET /`.

---

## Architecture

```mermaid
flowchart LR
    CLI[Client / HTTP] --> API[FastAPI / App Entrypoint]
    API --> SVC[Core Logic & Storage]
```

## Project layout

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

## Quick start

```bash
pip install -r requirements.txt
uvicorn main:app --host 0.0.0.0 --port 8000
```

### Docker Compose

```bash
docker compose up --build
```

## API endpoints

- `GET /`
- `GET /health`
- `POST /api/snippets`
- `GET /api/snippets`
- `GET /api/snippets/{snippet_id}`
- `PUT /api/snippets/{snippet_id}`
- `DELETE /api/snippets/{snippet_id}`
- `GET /api/tags`

## Testing

```bash
ruff check .
pytest -v tests/
```

## License

[MIT](LICENSE)
