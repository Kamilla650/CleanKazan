from flask import Flask
from flask_sqlalchemy import SQLAlchemy
from datetime import datetime

app = Flask(__name__)
app.config['SECRET_KEY'] = 'секретный-ключ-любой-текст-12345'
app.config['SQLALCHEMY_DATABASE_URI'] = 'sqlite:///site.db'
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False

db = SQLAlchemy(app)

# ========== МОДЕЛИ (ТАБЛИЦЫ) ==========
class User(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    username = db.Column(db.String(80), unique=True, nullable=False)
    email = db.Column(db.String(120), unique=True, nullable=False)
    password_hash = db.Column(db.String(200), nullable=False)
    name = db.Column(db.String(100))
    avatar = db.Column(db.Text)
    reports_count = db.Column(db.Integer, default=0)
    cleanups_count = db.Column(db.Integer, default=0)
    rating = db.Column(db.Integer, default=0)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

class Complaint(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('user.id'), nullable=False)
    place_id = db.Column(db.String(50), nullable=False)
    type = db.Column(db.String(50), nullable=False)
    description = db.Column(db.Text)
    photo = db.Column(db.Text)
    status = db.Column(db.String(50), default='active')
    cleanup_photo = db.Column(db.Text)
    cleaner_id = db.Column(db.Integer, db.ForeignKey('user.id'))
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

if __name__ == '__main__':
    with app.app_context():
        db.drop_all()      # Удаляем старые таблицы (если есть)
        db.create_all()    # Создаём новые таблицы
        print("✅ Таблицы users и complaints успешно созданы!")
        print("📁 Файл базы данных: site.db")