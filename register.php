<?php
// Включаем отображение ошибок для отладки (на время разработки)
ini_set('display_errors', 1);
ini_set('display_startup_errors', 1);
error_reporting(E_ALL);

// --- 1. НАСТРОЙКИ БД (ПРОВЕРЬТЕ ЭТО!) ---
$host = 'localhost';     // Обычно localhost
$user = 'root';          // Ваш пользователь БД (НЕ ИСПОЛЬЗУЙТЕ root на реальном сайте)
$password = '';          // Ваш пароль БД
$database = 'mydb';      // Имя ВАШЕЙ базы данных
$table = 'users';        // Имя ВАШЕЙ таблицы (users)

// Создаем подключение
$conn = new mysqli($host, $user, $password, $database);

// Проверяем подключение
if ($conn->connect_error) {
    // Отправляем ошибку обратно на фронт, чтобы вы ее увидели
    die(json_encode(['success' => false, 'error' => 'DB Connection Failed: ' . $conn->connect_error]));
}

// --- 2. ПОЛУЧАЕМ ДАННЫЕ ---
// Предположим, из формы (на скриншоте) приходят поля: username, password, avatar (или подобные)
$username = $_POST['username'] ?? '';
$password = $_POST['password'] ?? '';
// $avatar = $_POST['avatar'] ?? ''; // если есть аватар

// Простейшая проверка, что поля не пустые
if (empty($username) || empty($password)) {
    echo json_encode(['success' => false, 'error' => 'Заполните все поля']);
    $conn->close();
    exit;
}

// --- 3. СОХРАНЯЕМ В БД (БЕЗОПАСНО, через подготовленные запросы)---
// Хэшируем пароль! Никогда не храните пароли в открытом виде
$hashed_password = password_hash($password, PASSWORD_DEFAULT);

// SQL запрос с плейсхолдерами (?)
$sql = "INSERT INTO $table (username, password) VALUES (?, ?)";
$stmt = $conn->prepare($sql);

// Привязываем параметры: "ss" означает string, string
$stmt->bind_param("ss", $username, $hashed_password);

// Выполняем
if ($stmt->execute()) {
    // Успех! Отправляем понятный ответ JavaScript'у
    echo json_encode(['success' => true, 'message' => 'Регистрация прошла успешно!']);
} else {
    // Если запрос не выполнился, узнаем причину
    echo json_encode(['success' => false, 'error' => 'Ошибка БД: ' . $stmt->error]);
}

// Закрываем соединения
$stmt->close();
$conn->close();
?>