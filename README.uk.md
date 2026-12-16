# ClipVault

[English](README.md) · [Українська](README.uk.md)

> Автономний менеджер історії буфера обміну та фрагментів коду з повнотекстовим пошуком, тегами, світлою/темною темою й підтримкою EN/UK інтерфейсу.

## Можливості

- **Керування фрагментами:** Зберігайте та впорядковуйте фрагменти коду з ручним вибором мови (Plain Text, Python, JavaScript, HTML, CSS, SQL, Bash, JSON).
- **Миттєвий пошук:** Повнотекстовий пошук за заголовками та вмістом збережених фрагментів.
- **Система тегів:** Групування та фільтрація фрагментів за тегами.
- **Світла й темна теми + EN/UK інтерфейс:** Адаптивний інтерфейс без зовнішніх JS-залежностей зі збереженням теми та мови в `localStorage`.
- **Docker:** Швидке локальне розгортання через Docker та Docker Compose.

## Швидкий старт

### Через Docker

```bash
docker compose up --build
```

### Локальний запуск

```bash
pip install -r requirements.txt
uvicorn main:app --reload
```

Відкрийте `http://localhost:8000` у браузері.

### Запуск тестів

```bash
pip install -r requirements.txt pytest pytest-asyncio httpx
pytest -v
```

## Ліцензія

[MIT](LICENSE)
