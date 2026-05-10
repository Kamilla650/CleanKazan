import sqlite3

conn = sqlite3.connect('site.db')
cursor = conn.cursor()

# Удаляем всех пользователей
cursor.execute("DELETE FROM user")
# Сбрасываем счётчик ID (чтобы новые пользователи были с ID=1)
cursor.execute("DELETE FROM sqlite_sequence WHERE name='user'")

conn.commit()
print(f"✅ Удалено пользователей: {cursor.rowcount}")
conn.close()