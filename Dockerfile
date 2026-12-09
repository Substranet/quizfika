FROM python:3.14-slim-trixie as builder

WORKDIR /app

COPY image_cleanup.py /app/image_cleanup.py
COPY alembic.ini /app/
COPY migrations/ /app/migrations/
COPY pyproject.toml uv.lock /app/

RUN --mount=type=cache,id=s/quizfika-uv-cache-1,target=/root/.cache/uv \
    uv sync --locked --no-install-project


COPY classquiz/ /app/classquiz/

RUN --mount=type=cache,id=s/quizfika-uv-cache-2,target=/root/.cache/uv \
    uv sync --locked


FROM python:3.14-slim-trixie

RUN apt-get update \
    && apt-get install -y --no-install-recommends \
    curl \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app

COPY --from=builder /app /app

ENV PATH="/app/.venv/bin:$PATH"

CMD ["uvicorn", "classquiz:app", "--host", "0.0.0.0", "--port", "80"]
