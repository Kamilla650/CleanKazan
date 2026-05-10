from flask import Flask, request, jsonify, send_from_directory, send_file
from flask_sqlalchemy import SQLAlchemy
from flask_login import LoginManager, UserMixin, login_user, logout_user, login_required, current_user
from werkzeug.security import generate_password_hash, check_password_hash
from datetime import datetime
import os

app = Flask(__name__, static_folder='.', static_url_path='')
app.config['SECRET_KEY'] = 'секретный-ключ-любой-текст-12345'
app.config['SQLALCHEMY_DATABASE_URI'] = 'sqlite:///site.db'
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False

db = SQLAlchemy(app)
login_manager = LoginManager(app)
login_manager.login_view = 'login'

# ========== МОДЕЛИ ==========
class User(UserMixin, db.Model):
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

    def set_password(self, password):
        self.password_hash = generate_password_hash(password)

    def check_password(self, password):
        return check_password_hash(self.password_hash, password)
    
    def to_dict(self):
        return {
            'id': self.id,
            'username': self.username,
            'name': self.name or self.username,
            'email': self.email,
            'avatar': self.avatar,
            'reports_count': self.reports_count,
            'cleanups_count': self.cleanups_count,
            'rating': self.rating,
            'created_at': self.created_at.isoformat()
        }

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
    
    author = db.relationship('User', foreign_keys=[user_id], backref='complaints')
    cleaner = db.relationship('User', foreign_keys=[cleaner_id])

@login_manager.user_loader
def load_user(user_id):
    return User.query.get(int(user_id))

# ========== ГЛАВНАЯ СТРАНИЦА ==========
@app.route('/')
def index():
    # Пытаемся найти index.html в текущей папке
    if os.path.exists('index.html'):
        return send_file('index.html')
    elif os.path.exists('templates/index.html'):
        return send_file('templates/index.html')
    else:
        return "Файл index.html не найден! Убедитесь, что он в той же папке, что и app.py", 404

# Раздаём CSS и JS файлы
@app.route('/<path:filename>')
def serve_static(filename):
    if os.path.exists(filename):
        return send_file(filename)
    return jsonify({'error': 'File not found'}), 404

# ========== API МАРШРУТЫ ==========
@app.route('/api/register', methods=['POST'])
def register():
    data = request.get_json()
    username = data.get('username', '').strip().lower()
    email = data.get('email', '').strip()
    password = data.get('password', '')
    name = data.get('name', '').strip()
    avatar = data.get('avatar')
    
    if not username or not password:
        return jsonify({'error': 'Заполните логин и пароль'}), 400
    if len(password) < 4:
        return jsonify({'error': 'Пароль минимум 4 символа'}), 400
    
    if User.query.filter_by(username=username).first():
        return jsonify({'error': 'Такой логин уже занят'}), 400
    
    user = User(username=username, email=email or username+'@temp.ru', name=name or username, avatar=avatar)
    user.set_password(password)
    db.session.add(user)
    db.session.commit()
    
    return jsonify({'message': 'Регистрация успешна!'}), 201

@app.route('/api/login', methods=['POST'])
def login():
    data = request.get_json()
    username = data.get('username', '').strip().lower()
    password = data.get('password', '')
    
    user = User.query.filter_by(username=username).first()
    if not user or not user.check_password(password):
        return jsonify({'error': 'Неверный логин или пароль'}), 401
    
    login_user(user)
    return jsonify({
        'message': 'Вход выполнен!',
        'user': user.to_dict()
        
    })

@app.route('/api/logout', methods=['POST'])
@login_required
def logout():
    logout_user()
    return jsonify({'message': 'Вы вышли'})

@app.route('/api/me', methods=['GET', 'PUT'])
@login_required
def me():
    if request.method == 'PUT':
        data = request.get_json()
        if 'name' in data:
            current_user.name = data['name']
        if 'avatar' in data:
            current_user.avatar = data['avatar']
        db.session.commit()
        return jsonify({'message': 'Профиль обновлён'})
    return jsonify(current_user.to_dict())

@app.route('/api/users/<username>', methods=['GET'])
def get_user(username):
    user = User.query.filter_by(username=username).first_or_404()
    
    # Получаем уборки пользователя
    cleanups = Complaint.query.filter_by(cleaner_id=user.id, status='cleaned').all()
    cleanup_list = []
    for c in cleanups:
        place = None
        # Получаем название места из localStorage не получится, нужно из БД
        # Пока просто сохраняем place_id
        cleanup_list.append({
            'placeId': c.place_id,
            'type': c.type,
            'beforePhoto': c.photo,
            'afterPhoto': c.cleanup_photo,
            'created_at': c.created_at.isoformat()
        })
    
    user_dict = user.to_dict()
    user_dict['cleanupList'] = cleanup_list
    return jsonify(user_dict)
@app.route('/api/leaderboard', methods=['GET'])
def leaderboard():
    users = User.query.order_by(User.rating.desc()).all()
    return jsonify([u.to_dict() for u in users])

@app.route('/api/complaints', methods=['GET', 'POST'])
def complaints():
    if request.method == 'POST':
        if not current_user.is_authenticated:
            return jsonify({'error': 'Требуется авторизация'}), 401
        
        data = request.get_json()
        complaint = Complaint(
            user_id=current_user.id,
            place_id=data.get('place_id'),
            type=data.get('type'),
            description=data.get('description', ''),
            photo=data.get('photo')
        )
        db.session.add(complaint)
        current_user.reports_count += 1
        current_user.rating += 5
        db.session.commit()
        return jsonify({'message': 'Жалоба отправлена!', 'id': complaint.id}), 201
    
    # GET
    all_complaints = Complaint.query.all()
    result = []
    for c in all_complaints:
        result.append({
            'id': c.id,
            'place_id': c.place_id,
            'type': c.type,
            'description': c.description,
            'photo': c.photo,
            'status': c.status,
            'cleanup_photo': c.cleanup_photo,
            'author': c.author.to_dict() if c.author else None,
            'cleaner': c.cleaner.to_dict() if c.cleaner else None,
            'created_at': c.created_at.isoformat()
        })
    return jsonify(result)

@app.route('/api/complaints/<int:id>/cleanup', methods=['POST'])
@login_required
def cleanup_complaint(id):
    complaint = Complaint.query.get_or_404(id)
    data = request.get_json()
    
    complaint.status = 'cleaned'
    complaint.cleanup_photo = data.get('cleanup_photo')
    complaint.cleaner_id = current_user.id
    
    current_user.cleanups_count += 1
    current_user.rating += 10
    
    db.session.commit()
    return jsonify({'message': 'Уборка подтверждена! +10 рейтинга'})

# ========== ЗАПУСК ==========
if __name__ == '__main__':
    app.run(debug=True, port=5000)