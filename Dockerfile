FROM python:3.11-slim

WORKDIR /app

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY app.py index.html script.js style.css ./

RUN mkdir -p instance

EXPOSE 5000

CMD python -c "from app import app, db; \
    app.app_context().__enter__(); \
    db.create_all()" && \
    gunicorn --bind 0.0.0.0:5000 --workers 2 app:app
