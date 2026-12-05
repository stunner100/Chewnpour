# Agent Instructions

## Repo Layout
- `stitch-app/`: React + Vite frontend backed by JavaScript Vercel Functions and Supabase Postgres.
- `docling-service/`: Python package plus FastAPI Docling extraction service (`render_api`).

## Global Rules
- Bugs: add a regression test when it fits.
- Keep changes scoped to the target project; avoid cross-project edits unless required.
- Do not commit secrets; use environment variables from `stitch-app/.env.example`.
- Use a hard cutover approach and never implement backward compatibility.
- Do not assume hosting, deployment targets, or runtime infrastructure from partial config or prior context. If the target is unclear, verify it from the repo, provider dashboards/CLIs, or the user before deploying or describing production state.
- Any time you make a change, create a git commit for that work and push it to GitHub unless the user explicitly says not to.

## stitch-app Workflow
- Setup: `cd stitch-app && npm install`.
- Local dev: `npm run dev`.
- Lint before handoff: `npm run lint`.
- Regression checks live in `stitch-app/scripts/*.test.mjs`; run targeted checks with `node scripts/<name>.test.mjs`.
- If you change processing navigation, topic outline/chunking, OCR extraction, or readability logic, add/update the matching regression script in `stitch-app/scripts/`.

## Backend and Hosting
- Vercel hosts `stitch-app/` and its JavaScript API functions. API entry points live in `stitch-app/api/`; most server logic lives in `stitch-app/server/`.
- Supabase hosts Postgres. The app accesses Postgres through `pg` and `@supabase/supabase-js`.
- Render hosts `docling-service/` as a Docker web service. See the root `render.yaml` and `docling-service/Dockerfile`.

## docling-service Workflow
- Setup: `cd docling-service && python -m venv .venv && source .venv/bin/activate && pip install -e ".[dev]"`.
- Test: `pytest` (or targeted `pytest tests/test_render_api_utils.py`).
- Run API locally: `uvicorn render_api.app:app --reload --port 10000`.
- System dependencies for full PDF extraction: Poppler and Tesseract (`poppler-utils`, `tesseract-ocr`).
- Prefer deterministic unit tests; mock external OCR/VLM/network dependencies where possible.
- Keep Python style compatible with Black/isort defaults (88-char line length).
