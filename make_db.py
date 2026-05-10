from app import app, db
from sqlalchemy import inspect

with app.app_context():
    db.create_all()
    inspector = inspect(db.engine)
    print("Таблицы:", inspector.get_table_names())