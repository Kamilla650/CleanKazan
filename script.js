let currentLang = 'ru';
let map = null;
let mapMarkers = [];

// ═══════════════════════════════════════
// API ЗАПРОСЫ К СЕРВЕРУ (НОВОЕ)
// ═══════════════════════════════════════

async function api(url, options = {}) {
    const res = await fetch(url, {
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        ...options
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Ошибка сервера');
    return data;
}

// ═══════════════════════════════════════
// СТАРЫЕ ФУНКЦИИ (ОБНОВЛЕНЫ ДЛЯ СЕРВЕРА)
// ═══════════════════════════════════════

function getUsers() {
    // Теперь асинхронная — используй await getUsers() в async функциях
    return api('/api/leaderboard').catch(() => []);
}

function saveUsers(users) {
    // Больше не нужно — сервер хранит
}

function getComplaints() {
    // Теперь асинхронная — используй await getComplaints() в async функциях
    return api('/api/complaints').catch(() => []);
}

function saveComplaints(list) {
    // Больше не нужно — сервер хранит
}

// МЕСТА ОСТАВЛЕНЫ В localStorage (статичные)
const PLACES_VERSION = '1';

function getPlaces() {
    try {
        const data = localStorage.getItem('tk_places');
        const version = localStorage.getItem('tk_places_version');
        if (data && version === PLACES_VERSION) return JSON.parse(data);
    } catch (e) {}
    const defaults = [
        { id: 1, name: 'Парк Победы', lat: 55.82958576684222, lng: 49.10726727742754 },
        { id: 2, name: 'Кремлевская набережная', lat: 55.803264883149325, lng: 49.11525958396522 },
        { id: 3, name: 'Лесопарк Дубрава', lat: 55.73345403793192, lng: 49.20909901258775 },
        { id: 4, name: 'Озеро Кабан', lat: 55.78082974873253, lng: 49.12150330053127 },
        { id: 5, name: 'Улица Баумана', lat: 55.788433216052965, lng: 49.11977339745984 },
        { id: 6, name: 'Парк им. Горького', lat: 55.79871406904111, lng: 49.14769737444903 },
        { id: 7, name: 'Набережная Нижний Кабан', lat: 55.781504979898806, lng: 49.12331426512656 },
        { id: 8, name: 'Сквер им. А.Н.Туполева', lat: 55.838233794035396, lng: 49.07961769779587 },
        { id: 9, name: 'Парк Урицкого', lat: 55.83777667363631, lng: 49.06412301585548 },
        { id: 10, name: 'Ак Барс Арена', lat: 55.82167344880847, lng: 49.160747842859614 },
    ];
    localStorage.setItem('tk_places', JSON.stringify(defaults));
    localStorage.setItem('tk_places_version', PLACES_VERSION);
    return defaults;
}

function savePlaces(list) {
    localStorage.setItem('tk_places', JSON.stringify(list));
}

// ====== UTILS ======

function showScreen(id) {
    document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
    document.getElementById(id).classList.add('active');
}

function showToast(msg) {
    const toast = document.getElementById('toast');
    toast.textContent = msg;
    toast.classList.add('show');
    setTimeout(() => toast.classList.remove('show'), 3000);
}

function showError(id, msg) {
    const el = document.getElementById(id);
    if (el) {
        el.textContent = msg;
        setTimeout(() => { el.textContent = ''; }, 4000);
    }
}

function fileToBase64(file) {
    return new Promise((resolve) => {
        if (!file) { resolve(null); return; }
        const reader = new FileReader();
        reader.onload = (e) => {
            const img = new Image();
            img.onload = () => {
                const MAX = 800;
                let w = img.width, h = img.height;
                if (w > MAX || h > MAX) {
                    if (w > h) { h = Math.round(h * MAX / w); w = MAX; }
                    else { w = Math.round(w * MAX / h); h = MAX; }
                }
                const canvas = document.createElement('canvas');
                canvas.width = w; canvas.height = h;
                canvas.getContext('2d').drawImage(img, 0, 0, w, h);
                resolve(canvas.toDataURL('image/jpeg', 0.7));
            };
            img.src = e.target.result;
        };
        reader.readAsDataURL(file);
    });
}

function generateId() {
    return Date.now().toString(36) + Math.random().toString(36).substr(2, 5);
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// ====== LANGUAGE ======

const i18n = {
    ru: {
        landingLogo: 'Таза Казан',
        landingTitle: 'Добро пожаловать!',
        landingSubtitle: 'Чистая Казань',
        landingDesc1: 'Вместе мы сделаем наш город',
        landingDesc2: 'чище, зеленее и красивее!',
        landingDesc3: 'Сообщайте о мусоре и помогайте убирать.',
        landingStart: 'Начать',
        authTitle: 'Чистая Казань',
        authSubtitle: 'Вместе сделаем город чище',
        loginTab: 'Вход',
        registerTab: 'Регистрация',
        loginUsername: 'Логин',
        loginPassword: 'Пароль',
        loginBtn: 'Войти',
        regName: 'Имя',
        regLogin: 'Логин (латиницей)',
        regPassword: 'Пароль (минимум 4 символа)',
        regAvatar: 'Загрузить аватар',
        regBtn: 'Зарегистрироваться',
        backToLanding: 'Назад на главную',
        mainTitle: 'Чистая Казань',
        navReport: 'Сообщить',
        navVolunteer: 'Помочь',
        navProfile: 'Профиль',
        navLeaderboard: 'Рейтинг',
        reportTitle: 'Сообщить о мусоре',
        placeLabel: 'Место',
        placeSelect: 'Выберите место',
        addPlace: 'Добавить своё место',
        typeLabel: 'Тип мусора',
        photoLabel: 'Фото (обязательно)',
        commentLabel: 'Комментарий',
        reportSubmit: 'Отправить заявку',
        volunteerTitle: 'Активные заявки',
        cleanupTitle: 'Подтвердить уборку',
        cleanupPhotoLabel: 'Фото после уборки (обязательно)',
        cleanupSubmit: 'Я убрал',
        addPlaceTitle: 'Добавить место',
        addPlaceName: 'Название места',
        addPlaceLat: 'Широта',
        addPlaceLng: 'Долгота',
        addPlaceSubmit: 'Добавить место',
        profileTitle: 'Мой профиль',
        saveName: 'Сохранить',
        labelReports: 'Заявок',
        labelCleanups: 'Уборок',
        labelRating: 'Рейтинг',
        galleryTitle: 'Мои уборки',
        changeAvatar: 'Изменить аватар',
        logout: 'Выйти из аккаунта',
        userProfileTitle: 'Профиль',
        userGalleryTitle: 'Уборки',
        searchPlaceholder: 'Поиск парка, сквера, набережной...',
        leaderboardTitle: '🏆 Общий рейтинг',
        prizeTitle: 'Ежемесячный конкурс!',
        prizeDesc: 'Топ-3 активных пользователя получают призы от экомаркета',
        prizeHint: 'Сообщайте о мусоре и помогайте убирать — зарабатывайте баллы и выигрывайте эко-призы!',
        vkLinkText: 'Перейти в сообщество Low Waste KZN',
        errorEmptyFields: 'Заполните все поля',
        errorLoginExists: 'Такой логин уже занят',
        errorLoginShort: 'Логин минимум 3 символа',
        errorPasswordShort: 'Пароль минимум 4 символа',
        errorWrongLogin: 'Неверный логин или пароль',
        errorSelectPlace: 'Выберите место',
        errorSelectType: 'Выберите тип мусора',
        errorAddPhoto: 'Добавьте фото',
        successRegistered: 'Регистрация успешна! Войдите',
        successLogin: 'Добро пожаловать',
        successReport: 'Заявка отправлена',
        successCleanup: 'Уборка подтверждена! +10 рейтинга',
        successPlaceAdded: 'Место добавлено'
    },
    tt: {
        landingLogo: 'Таза Казан',
        landingTitle: 'Рәхим итегез!',
        landingSubtitle: 'Чиста Казан',
        landingDesc1: 'Бергә без шәһәребезне',
        landingDesc2: 'чиста, яшел һәм матур итәчәкбез!',
        landingDesc3: 'Чүп-чар хакында хәбәр итегез һәм җыюга ярдәм итегез.',
        landingStart: 'Башлау',
        authTitle: 'Чиста Казан',
        authSubtitle: 'Бергә шәһәрне чистартырбыз',
        loginTab: 'Керү',
        registerTab: 'Теркәлү',
        loginUsername: 'Логин',
        loginPassword: 'Серсүз',
        loginBtn: 'Керү',
        regName: 'Исем',
        regLogin: 'Логин (латынча)',
        regPassword: 'Серсүз (минимум 4)',
        regAvatar: 'Аватар йөкләү',
        regBtn: 'Теркәлү',
        backToLanding: 'Артка',
        mainTitle: 'Чиста Казан',
        navReport: 'Хәбәр итү',
        navVolunteer: 'Ярдәм итү',
        navProfile: 'Профиль',
        navLeaderboard: 'Рейтинг',
        reportTitle: 'Чүп-чар хакында',
        placeLabel: 'Урын',
        placeSelect: 'Урын сайлагыз',
        addPlace: 'Урын өстәү',
        typeLabel: 'Чүп-чар төре',
        photoLabel: 'Фото (кирәк)',
        commentLabel: 'Аңлатма',
        reportSubmit: 'Җибәрү',
        volunteerTitle: 'Актив заявкалар',
        cleanupTitle: 'Җыюны раслау',
        cleanupPhotoLabel: 'Җыюдан соң фото (кирәк)',
        cleanupSubmit: 'Җыйдым',
        addPlaceTitle: 'Урын өстәү',
        addPlaceName: 'Урын исеме',
        addPlaceLat: 'Киңлек',
        addPlaceLng: 'Озынлык',
        addPlaceSubmit: 'Өстәү',
        profileTitle: 'Минем профиль',
        saveName: 'Саклау',
        labelReports: 'Заявкалар',
        labelCleanups: 'Җыюлар',
        labelRating: 'Рейтинг',
        galleryTitle: 'Минем җыюлар',
        changeAvatar: 'Аватар алыштыру',
        logout: 'Чыгу',
        userProfileTitle: 'Профиль',
        userGalleryTitle: 'Җыюлар',
        searchPlaceholder: 'Парк, сквер эзләү...',
        leaderboardTitle: '🏆 Гомуми рейтинг',
        prizeTitle: 'Айлык бәйге!',
        prizeDesc: 'Топ-3 актив кулланучы экомаркеттан бүләкләр ала',
        prizeHint: 'Чүп-чар хакында хәбәр итегез һәм җыюга ярдәм итегез — балллар туплагыз һәм эко-бүләкләр отыгыз!',
        vkLinkText: 'Low Waste KZN җәмгыятенә күчү',
        errorEmptyFields: 'Барлык кырларны тутырыгыз',
        errorLoginExists: 'Бу логин бик кулланылды',
        errorLoginShort: 'Логин минимум 3 символ',
        errorPasswordShort: 'Серсүз минимум 4 символ',
        errorWrongLogin: 'Логин яки серсүз дөрес түгел',
        errorSelectPlace: 'Урын сайлагыз',
        errorSelectType: 'Төр сайлагыз',
        errorAddPhoto: 'Фото өстәгез',
        successRegistered: 'Теркәлү уңышлы! Керегез',
        successLogin: 'Рәхим итегез',
        successReport: 'Заявка җибәрелде',
        successCleanup: 'Җыю расланды! +10 рейтинг',
        successPlaceAdded: 'Урын өстәлде'
    },
    en: {
        landingLogo: 'Taza Kazan',
        landingTitle: 'Welcome!',
        landingSubtitle: 'Clean Kazan',
        landingDesc1: 'Together we will make our city',
        landingDesc2: 'cleaner, greener and more beautiful!',
        landingDesc3: 'Report trash and help clean up.',
        landingStart: 'Start',
        authTitle: 'Clean Kazan',
        authSubtitle: "Let's make the city cleaner together",
        loginTab: 'Login',
        registerTab: 'Register',
        loginUsername: 'Username',
        loginPassword: 'Password',
        loginBtn: 'Sign In',
        regName: 'Name',
        regLogin: 'Username (latin)',
        regPassword: 'Password (min 4)',
        regAvatar: 'Upload avatar',
        regBtn: 'Register',
        backToLanding: 'Back to home',
        mainTitle: 'Clean Kazan',
        navReport: 'Report',
        navVolunteer: 'Help',
        navProfile: 'Profile',
        navLeaderboard: 'Leaderboard',
        reportTitle: 'Report trash',
        placeLabel: 'Place',
        placeSelect: 'Select place',
        addPlace: 'Add your place',
        typeLabel: 'Trash type',
        photoLabel: 'Photo (required)',
        commentLabel: 'Comment',
        reportSubmit: 'Submit report',
        volunteerTitle: 'Active reports',
        cleanupTitle: 'Confirm cleanup',
        cleanupPhotoLabel: 'Photo after cleanup (required)',
        cleanupSubmit: 'I cleaned it',
        addPlaceTitle: 'Add place',
        addPlaceName: 'Place name',
        addPlaceLat: 'Latitude',
        addPlaceLng: 'Longitude',
        addPlaceSubmit: 'Add place',
        profileTitle: 'My profile',
        saveName: 'Save',
        labelReports: 'Reports',
        labelCleanups: 'Cleanups',
        labelRating: 'Rating',
        galleryTitle: 'My cleanups',
        changeAvatar: 'Change avatar',
        logout: 'Log out',
        userProfileTitle: 'Profile',
        userGalleryTitle: 'Cleanups',
        searchPlaceholder: 'Search park, square, embankment...',
        leaderboardTitle: '🏆 Leaderboard',
        prizeTitle: 'Monthly contest!',
        prizeDesc: 'Top-3 active users get prizes from the eco-market',
        prizeHint: 'Report trash and help clean up — earn points and win eco-prizes!',
        vkLinkText: 'Go to Low Waste KZN community',
        errorEmptyFields: 'Fill in all fields',
        errorLoginExists: 'This login is already taken',
        errorLoginShort: 'Login minimum 3 characters',
        errorPasswordShort: 'Password minimum 4 characters',
        errorWrongLogin: 'Wrong login or password',
        errorSelectPlace: 'Select a place',
        errorSelectType: 'Select trash type',
        errorAddPhoto: 'Add a photo',
        successRegistered: 'Registration successful! Sign in',
        successLogin: 'Welcome',
        successReport: 'Report submitted',
        successCleanup: 'Cleanup confirmed! +10 rating',
        successPlaceAdded: 'Place added'
    }
};

const typeLabels = {
    ru: { dump: 'Свалка', overflow: 'Переполненный бак', forest: 'Мусор в лесу', shore: 'Грязный берег', plastic: 'Пластиковый мусор', construction: 'Строительный мусор', other: 'Другое' },
    tt: { dump: 'Чүплек', overflow: 'Тулган контейнер', forest: 'Урманда чүп', shore: 'Батрык яр', plastic: 'Пластик чүп', construction: 'Төзелеш чүбе', other: 'Башка' },
    en: { dump: 'Dump', overflow: 'Overflowing bin', forest: 'Forest trash', shore: 'Dirty shore', plastic: 'Plastic trash', construction: 'Construction waste', other: 'Other' }
};

function setLang(lang) {
    currentLang = lang;
    localStorage.setItem('tk_lang', lang);
    const t = i18n[lang];
    if (!t) return;

    const logoText = document.getElementById('landingLogoText');
    if (logoText) logoText.textContent = t.landingLogo;
    
    const titleWords = document.querySelectorAll('#landingTitle .word');
    if (titleWords.length >= 2) {
        const words = t.landingTitle.split(' ');
        titleWords[0].textContent = words[0] || '';
        titleWords[1].textContent = words[1] || '';
    }
    
    const subWords = document.querySelectorAll('#landingSubtitle .word');
    if (subWords.length >= 2) {
        const words = t.landingSubtitle.split(' ');
        subWords[0].textContent = words[0] || '';
        subWords[1].textContent = words[1] || '';
    }
    
    const descLines = document.querySelectorAll('#landingDesc .line');
    if (descLines.length >= 3) {
        descLines[0].textContent = t.landingDesc1;
        descLines[1].textContent = t.landingDesc2;
        descLines[2].textContent = t.landingDesc3;
    }
    
    const startBtn = document.getElementById('landingStartBtn');
    if (startBtn) startBtn.innerHTML = '<span>🚀</span> ' + t.landingStart;

    const authTitle = document.getElementById('authTitle');
    if (authTitle) authTitle.textContent = t.authTitle;
    
    const authSubtitle = document.getElementById('authSubtitle');
    if (authSubtitle) authSubtitle.textContent = t.authSubtitle;
    
    const loginTab = document.getElementById('tabLogin');
    if (loginTab) loginTab.textContent = t.loginTab;
    
    const regTab = document.getElementById('tabRegister');
    if (regTab) regTab.textContent = t.registerTab;
    
    const loginUser = document.getElementById('loginUsername');
    if (loginUser) loginUser.placeholder = t.loginUsername;
    
    const loginPass = document.getElementById('loginPassword');
    if (loginPass) loginPass.placeholder = t.loginPassword;
    
    const regName = document.getElementById('regName');
    if (regName) regName.placeholder = t.regName;
    
    const regLogin = document.getElementById('regLogin');
    if (regLogin) regLogin.placeholder = t.regLogin;
    
    const regPass = document.getElementById('regPassword');
    if (regPass) regPass.placeholder = t.regPassword;
    
    const regBtn = document.getElementById('registerBtn');
    if (regBtn) regBtn.textContent = t.regBtn;
    
    const backBtn = document.getElementById('backToLanding');
    if (backBtn) backBtn.textContent = '← ' + t.backToLanding;

    const navReport = document.getElementById('navReport');
    if (navReport) navReport.textContent = t.navReport;
    
    const navVolunteer = document.getElementById('navVolunteer');
    if (navVolunteer) navVolunteer.textContent = t.navVolunteer;
    
    const navProfile = document.getElementById('navProfile');
    if (navProfile) navProfile.textContent = t.navProfile;
    
    const navLeaderboard = document.getElementById('navLeaderboard');
    if (navLeaderboard) navLeaderboard.textContent = t.navLeaderboard;
    
    const searchInput = document.getElementById('searchInput');
    if (searchInput) searchInput.placeholder = '🔍 ' + t.searchPlaceholder;

    const leaderboardTitle = document.getElementById('leaderboardTitle');
    if (leaderboardTitle) leaderboardTitle.textContent = t.leaderboardTitle;
    
    const prizeTitle = document.getElementById('prizeTitle');
    if (prizeTitle) prizeTitle.textContent = t.prizeTitle;
    
    const prizeDesc = document.getElementById('prizeDesc');
    if (prizeDesc) prizeDesc.textContent = t.prizeDesc;
    
    const prizeHint = document.getElementById('prizeHint');
    if (prizeHint) prizeHint.textContent = t.prizeHint;
    
    const vkLinkText = document.getElementById('vkLinkText');
    if (vkLinkText) vkLinkText.textContent = t.vkLinkText;

    document.querySelectorAll('.lang-btn, .lang-mini-btn').forEach(b => {
        b.classList.toggle('active', b.dataset.lang === lang);
    });
}

// ====== AUTH ======

async function handleRegister(e) {
    e.preventDefault();
    const t = i18n[currentLang];
    const name = document.getElementById('regName').value.trim();
    const login = document.getElementById('regLogin').value.trim().toLowerCase();
    const password = document.getElementById('regPassword').value;
    const avatarFile = document.getElementById('regAvatar').files[0];
    if (!name || !login || !password) {
        showError('regError', t.errorEmptyFields);
        return;
    }
    if (login.length < 3) {
        showError('regError', t.errorLoginShort);
        return;
    }
    if (password.length < 4) {
        showError('regError', t.errorPasswordShort);
        return;
    }
    
    let avatar = null;
    if (avatarFile) {
        avatar = await fileToBase64(avatarFile);
    }
    
    try {
        await api('/api/register', {
            method: 'POST',
            body: JSON.stringify({
                username: login,
                email: login + '@temp.ru',
                password: password,
                name: name,
                avatar: avatar
            })
        });
        showToast(t.successRegistered);
        document.getElementById('registerForm').reset();
        document.getElementById('regAvatarPreview').innerHTML = '👤';
        switchTab('login');
    } catch (err) {
        showError('regError', err.message);
    }
}

async function handleLogin(e) {
    e.preventDefault();
    const t = i18n[currentLang];
    const login = document.getElementById('loginUsername').value.trim().toLowerCase();
    const password = document.getElementById('loginPassword').value;
    if (!login || !password) {
        showError('loginError', t.errorEmptyFields);
        return;
    }
    
    try {
        const data = await api('/api/login', {
            method: 'POST',
            body: JSON.stringify({ username: login, password: password })
        });
        currentUser = data.user;
        localStorage.setItem('tk_currentUser', JSON.stringify(data.user));
        showToast(t.successLogin + ', ' + data.user.name + '!');
        document.getElementById('loginForm').reset();
        enterApp();
    } catch (err) {
        showError('loginError', t.errorWrongLogin);
    }
}

function enterApp() {
    showScreen('mainScreen');
    initMap();
    requestAnimationFrame(() => { if (map) map.invalidateSize(); });
    updateHeader();
    updateBadge();
}

function updateHeader() {
    if (!currentUser) return;
    const nameEl = document.getElementById('headerUserName');
    const avatarEl = document.getElementById('headerAvatar');
    if (nameEl) nameEl.textContent = currentUser.name || currentUser.username;
    if (avatarEl) {
        if (currentUser.avatar) {
            avatarEl.style.backgroundImage = 'url(' + currentUser.avatar + ')';
        } else {
            avatarEl.style.backgroundImage = '';
            avatarEl.style.background = 'linear-gradient(135deg, #c8e6c9, #a5d6a7)';
        }
    }
}

async function logout() {
    try {
        await api('/api/logout', { method: 'POST' });
    } catch (e) {}
    currentUser = null;
    localStorage.removeItem('tk_currentUser');
    closeAllModals();
    showScreen('landingScreen');
}

// ====== MAP ======

function initMap() {
    if (map) return;
    map = L.map('map', { zoomControl: false, attributionControl: false }).setView([55.79, 49.12], 12);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© OpenStreetMap'
    }).addTo(map);
    L.control.zoom({ position: 'bottomright' }).addTo(map);
    updateMapMarkers();
}

async function updateMapMarkers() {
    if (!map) return;
    mapMarkers.forEach(m => map.removeLayer(m));
    mapMarkers = [];
    
    let complaints = [];
    try {
        complaints = await getComplaints();
    } catch (e) {}
    
    const places = getPlaces();
    places.forEach(p => {
        const hasActive = complaints.find(c => c.place_id == p.id && c.status === 'active');
        const hasCleaned = complaints.find(c => c.place_id == p.id && c.status === 'cleaned');
        
        let color = '#4caf50';
        let fill = '#4caf50';
        let radius = 10;
        
        if (hasActive) {
            color = '#ff9800';
            fill = '#ff9800';
            radius = 14;
        } else if (hasCleaned) {
            fill = '#81c784';
        }
        const circle = L.circleMarker([p.lat, p.lng], {
            radius: radius, fillColor: fill, color: color, weight: 3,
            opacity: 1, fillOpacity: 0.7
        }).addTo(map);
        
        let popup = '<b>' + p.name + '</b>';
        if (hasActive) popup += '<br>🗑️ Есть жалоба';
        else if (hasCleaned) popup += '<br>✅ Убрано';
        else popup += '<br>✨ Чисто';
        
        circle.bindPopup(popup);
        circle.on('click', () => {
            circle.setStyle({ fillColor: '#ffeb3b', color: '#ffc107' });
            setTimeout(() => circle.setStyle({ fillColor: fill, color: color }), 1500);
            
            const complaint = complaints.find(c => c.place_id == p.id);
            if (complaint) showPlaceInfo(complaint);
        });
        
        mapMarkers.push(circle);
    });
}

// ====== REPORT ======

function updatePlaceSelect() {
    const select = document.getElementById('reportPlace');
    if (!select) return;
    const places = getPlaces();
    const t = i18n[currentLang];
    let html = '<option value="">' + (t.placeSelect || 'Выберите место') + '</option>';
    places.forEach(p => {
        html += '<option value="' + p.id + '">' + p.name + '</option>';
    });
    select.innerHTML = html;
}

async function handleReport(e) {
    e.preventDefault();
    const t = i18n[currentLang];
    const placeId = document.getElementById('reportPlace').value;
    const type = document.getElementById('reportType').value;
    const comment = document.getElementById('reportComment').value.trim();
    const photoFile = document.getElementById('reportPhoto').files[0];
    if (!placeId) { showToast(t.errorSelectPlace); return; }
    if (!type) { showToast(t.errorSelectType); return; }
    if (!photoFile) { showToast(t.errorAddPhoto); return; }
    const photo = await fileToBase64(photoFile);
    
    try {
        await api('/api/complaints', {
            method: 'POST',
            body: JSON.stringify({
                place_id: placeId,
                type: type,
                description: comment,
                photo: photo
            })
        });
        showToast(t.successReport);
        closeAllModals();
        updateMapMarkers();
        updateBadge();
    } catch (err) {
        showToast(err.message);
    }
}

// ====== CLEANUP ======

async function handleCleanup(e) {
    e.preventDefault();
    const t = i18n[currentLang];
    const id = document.getElementById('cleanupId').value;
    const photoFile = document.getElementById('cleanupPhoto').files[0];
    if (!photoFile) { showToast(t.errorAddPhoto); return; }
    const photo = await fileToBase64(photoFile);
    
    try {
        await api('/api/complaints/' + id + '/cleanup', {
            method: 'POST',
            body: JSON.stringify({ cleanup_photo: photo })
        });
        showToast(t.successCleanup);
        closeAllModals();
        updateMapMarkers();
        updateBadge();
    } catch (err) {
        showToast(err.message);
    }
}

// ====== COMPLAINTS LIST ======

async function renderComplaints() {
    const list = document.getElementById('complaintsList');
    if (!list) return;
    
    let complaints = [];
    try {
        complaints = await getComplaints();
    } catch (e) {
        list.innerHTML = '<div class="gallery-empty">Ошибка загрузки</div>';
        return;
    }
    
    const active = complaints.filter(c => c.status === 'active');
    const places = getPlaces();
    const t = i18n[currentLang];
    if (active.length === 0) {
        list.innerHTML = '<div class="gallery-empty">Нет активных заявок</div>';
        return;
    }
    list.innerHTML = active.map(c => {
        const place = places.find(p => p.id == c.place_id);
        const typeName = typeLabels[currentLang][c.type] || c.type;
        const date = new Date(c.created_at).toLocaleDateString();
        const authorName = c.author ? (c.author.name || c.author.username) : 'Неизвестно';
        const authorAvatar = c.author ? c.author.avatar : null;
        return `
            <div class="complaint-card">
                <div style="display:flex;justify-content:space-between;margin-bottom:8px;">
                    <span style="font-weight:700;color:#1b5e20;">${place ? place.name : '?'}</span>
                    <span style="font-size:11px;color:#888;">${date}</span>
                </div>
                <div style="font-size:12px;color:#ff9800;font-weight:600;margin-bottom:6px;">${typeName}</div>
                ${c.description ? '<p style="font-size:13px;color:#555;margin-bottom:8px;">' + c.description + '</p>' : ''}
                ${c.photo ? '<img src="' + c.photo + '" style="width:100%;max-height:180px;object-fit:cover;border-radius:14px;margin:10px 0;">' : ''}
                <div class="complaint-author" onclick="showUserProfile('${c.author ? c.author.username : ''}')">
                    <div class="author-avatar" style="${authorAvatar ? 'background-image:url(' + authorAvatar + ')' : ''}"></div>
                    <span class="author-name">${authorName}</span>
                </div>
                <button class="cleanup-action" onclick="openCleanup('${c.id}')">✅ ${t.cleanupSubmit}</button>
            </div>
        `;
    }).join('');
}

// ====== PROFILE ======

async function openProfile() {
    if (!currentUser) return;
    async function openProfile() {
    if (!currentUser) return;
    
    // Обновляем данные с сервера
    try {
        const fresh = await api('/api/me');
        currentUser = { ...currentUser, ...fresh };
        localStorage.setItem('tk_currentUser', JSON.stringify(currentUser));
    } catch (e) {}
    
    const t = i18n[currentLang];
    const nameInput = document.getElementById('profileName');
    const loginText = document.getElementById('profileLogin');
    const avatarEl = document.getElementById('profileAvatar');
    
    if (nameInput) nameInput.value = currentUser.name || currentUser.username || '';
    if (loginText) loginText.textContent = '@' + (currentUser.username || currentUser.login);
    
    if (avatarEl) {
        avatarEl.innerHTML = '';
        if (currentUser.avatar) {
            avatarEl.innerHTML = '<img src="' + currentUser.avatar + '" style="width:100%;height:100%;object-fit:cover;">';
        } else {
            avatarEl.textContent = '👤';
        }
    }
    
    document.getElementById('statReports').textContent = currentUser.reports_count || 0;
    document.getElementById('statCleanups').textContent = currentUser.cleanups_count || 0;
    document.getElementById('statRating').textContent = currentUser.rating || 0;
    
    // ========== ГАЛЕРЕЯ УБОРОК ==========
    const gallery = document.getElementById('galleryList');
    const cleanups = currentUser.cleanupList || [];
    const places = getPlaces();
    
    if (cleanups.length === 0) {
        gallery.innerHTML = '<div class="gallery-empty">🧹 Пока нет уборок<br>Помогите убрать мусор и они появятся здесь!</div>';
    } else {
        gallery.innerHTML = cleanups.map(cu => {
            const place = places.find(p => p.id == cu.placeId);
            const typeName = typeLabels[currentLang][cu.type] || cu.type;
            const date = new Date(cu.created_at).toLocaleDateString();
            
            return `
                <div class="gallery-item">
                    <div class="gallery-place">${place ? place.name : 'Место ' + cu.placeId}</div>
                    <div class="gallery-type">${typeName}</div>
                    <div class="gallery-date" style="font-size: 11px; color: #888; margin-bottom: 10px;">📅 ${date}</div>
                    <div class="gallery-photos">
                        <div class="gallery-photo">
                            ${cu.beforePhoto ? '<img src="' + cu.beforePhoto + '" alt="до уборки">' : '<div class="no-photo">📸 Нет фото</div>'}
                            <div class="gallery-photo-label before">До</div>
                        </div>
                        <div class="gallery-photo">
                            ${cu.afterPhoto ? '<img src="' + cu.afterPhoto + '" alt="после уборки">' : '<div class="no-photo">🔄 Ожидает</div>'}
                            <div class="gallery-photo-label after">После</div>
                        </div>
                    </div>
                </div>
            `;
        }).join('');
    }
    
    openModal('profileModal');
}
    
    // Обновляем данные с сервера
    try {
        const fresh = await api('/api/me');
        currentUser = { ...currentUser, ...fresh };
        localStorage.setItem('tk_currentUser', JSON.stringify(currentUser));
    } catch (e) {}
    
    const t = i18n[currentLang];
    const nameInput = document.getElementById('profileName');
    const loginText = document.getElementById('profileLogin');
    const avatarEl = document.getElementById('profileAvatar');
    
    if (nameInput) nameInput.value = currentUser.name || currentUser.username || '';
    if (loginText) loginText.textContent = '@' + (currentUser.username || currentUser.login);
    
    if (avatarEl) {
        avatarEl.innerHTML = '';
        if (currentUser.avatar) {
            avatarEl.innerHTML = '<img src="' + currentUser.avatar + '" style="width:100%;height:100%;object-fit:cover;">';
        } else {
            avatarEl.textContent = '👤';
        }
    }
    document.getElementById('statReports').textContent = currentUser.reports || currentUser.reports_count || 0;
    document.getElementById('statCleanups').textContent = currentUser.cleanups || currentUser.cleanups_count || 0;
    document.getElementById('statRating').textContent = currentUser.rating || 0;
    const gallery = document.getElementById('galleryList');
    const cleanups = currentUser.cleanupList || [];
    const places = getPlaces();
    if (cleanups.length === 0) {
        gallery.innerHTML = '<div class="gallery-empty">Пока нет уборок</div>';
    } else {
        gallery.innerHTML = cleanups.map(cu => {
            const place = places.find(p => p.id == cu.placeId);
            const typeName = typeLabels[currentLang][cu.type] || cu.type;
            return `
                <div class="gallery-item">
                    <div class="gallery-place">${place ? place.name : '?'}</div>
                    <div class="gallery-type">${typeName}</div>
                    <div class="gallery-photos">
                        <div class="gallery-photo">
                            <img src="${cu.beforePhoto}" alt="before">
                            <div class="gallery-photo-label before">До</div>
                        </div>
                        <div class="gallery-photo">
                            <img src="${cu.afterPhoto}" alt="after">
                            <div class="gallery-photo-label after">После</div>
                        </div>
                    </div>
                </div>
            `;
        }).join('');
    }
    openModal('profileModal');
}

async function showUserProfile(login) {
    let user = null;
    try {
        user = await api('/api/users/' + login);
    } catch (e) {
        return;
    }
    if (!user) return;
    
    const nameEl = document.getElementById('userProfileName');
    const loginEl = document.getElementById('userProfileLogin');
    const avatarEl = document.getElementById('userProfileAvatar');
    
    if (nameEl) nameEl.textContent = user.name || user.username;
    if (loginEl) loginEl.textContent = '@' + user.username;
    
    if (avatarEl) {
        avatarEl.innerHTML = '';
        if (user.avatar) {
            avatarEl.innerHTML = '<img src="' + user.avatar + '" style="width:100%;height:100%;object-fit:cover;">';
        } else {
            avatarEl.textContent = '👤';
        }
    }
    document.getElementById('userStatReports').textContent = user.reports || user.reports_count || 0;
    document.getElementById('userStatCleanups').textContent = user.cleanups || user.cleanups_count || 0;
    document.getElementById('userStatRating').textContent = user.rating || 0;
    const gallery = document.getElementById('userGalleryList');
    const cleanups = user.cleanupList || [];
    const places = getPlaces();
    if (cleanups.length === 0) {
        gallery.innerHTML = '<div class="gallery-empty">Пока нет уборок</div>';
    } else {
        gallery.innerHTML = cleanups.map(cu => {
            const place = places.find(p => p.id == cu.placeId);
            const typeName = typeLabels[currentLang][cu.type] || cu.type;
            return `
                <div class="gallery-item">
                    <div class="gallery-place">${place ? place.name : '?'}</div>
                    <div class="gallery-type">${typeName}</div>
                    <div class="gallery-photos">
                        <div class="gallery-photo">
                            <img src="${cu.beforePhoto}" alt="before">
                            <div class="gallery-photo-label before">До</div>
                        </div>
                        <div class="gallery-photo">
                            <img src="${cu.afterPhoto}" alt="after">
                            <div class="gallery-photo-label after">После</div>
                        </div>
                    </div>
                </div>
            `;
        }).join('');
    }
    openModal('userProfileModal');
}

// ====== PLACES ======

function handleAddPlace(e) {
    e.preventDefault();
    const t = i18n[currentLang];
    const name = document.getElementById('newPlaceName').value.trim();
    const lat = parseFloat(document.getElementById('newPlaceLat').value);
    const lng = parseFloat(document.getElementById('newPlaceLng').value);
    if (!name || isNaN(lat) || isNaN(lng)) {
        showToast('Заполните все поля');
        return;
    }
    const newPlace = { id: generateId(), name: name, lat: lat, lng: lng };
    const places = getPlaces();
    places.push(newPlace);
    savePlaces(places);
    document.getElementById('addPlaceForm').reset();
    document.getElementById('addPlaceModal').classList.remove('active');
    updatePlaceSelect();
    const select = document.getElementById('reportPlace');
    if (select) select.value = newPlace.id;
    updateMapMarkers();
    openModal('reportModal');
    showToast(t.successPlaceAdded);
}

async function showPlaceInfo(complaint) {
    const places = getPlaces();
    const place = places.find(p => p.id == complaint.place_id);
    const t = i18n[currentLang];
    const titleEl = document.getElementById('placeInfoTitle');
    const statusEl = document.getElementById('placeInfoStatus');
    const detailsEl = document.getElementById('placeInfoDetails');
    
    if (titleEl) titleEl.textContent = place ? place.name : '?';
    if (statusEl) {
        statusEl.textContent = complaint.status === 'cleaned' ? '✅ Убрано' : '🗑️ Активно';
        statusEl.style.color = complaint.status === 'cleaned' ? '#4caf50' : '#ff9800';
    }
    const typeName = typeLabels[currentLang][complaint.type] || complaint.type;
    let html = '<p><strong>Тип:</strong> ' + typeName + '</p>';
    if (complaint.description) html += '<p><strong>Комментарий:</strong> ' + complaint.description + '</p>';
    const authorName = complaint.author ? (complaint.author.name || complaint.author.username) : 'Неизвестно';
    html += '<p><strong>Автор:</strong> ' + authorName + '</p>';
    if (complaint.photo) html += '<img src="' + complaint.photo + '" style="width:100%;border-radius:12px;margin-top:10px;">';
    if (complaint.cleanup_photo) {
        html += '<p style="margin-top:10px;color:#4caf50;font-weight:700;">✅ После уборки:</p>';
        html += '<img src="' + complaint.cleanup_photo + '" style="width:100%;border-radius:12px;">';
    }
    if (detailsEl) detailsEl.innerHTML = html;
    openModal('placeInfoModal');
}

// ====== SEARCH ======

function handleSearch() {
    const query = document.getElementById('searchInput').value.trim().toLowerCase();
    const results = document.getElementById('searchResults');
    const places = getPlaces();
    if (!query) {
        results.classList.remove('active');
        return;
    }
    const found = places.filter(p => p.name.toLowerCase().includes(query));
    if (found.length === 0) {
        results.classList.remove('active');
        return;
    }
    results.innerHTML = found.map(p =>
        '<div class="search-item" data-lat="' + p.lat + '" data-lng="' + p.lng + '">' + p.name + '</div>'
    ).join('');
    results.classList.add('active');
    results.querySelectorAll('.search-item').forEach(item => {
        item.addEventListener('click', () => {
            const lat = parseFloat(item.dataset.lat);
            const lng = parseFloat(item.dataset.lng);
            if (map) map.flyTo([lat, lng], 15);
            results.classList.remove('active');
            document.getElementById('searchInput').value = '';
        });
    });
}

// ====== MODALS ======

function openModal(id) {
    const el = document.getElementById(id);
    if (el) el.classList.add('active');
}

function closeAllModals() {
    document.querySelectorAll('.modal').forEach(m => m.classList.remove('active'));
}

// Функция для открытия модалки подтверждения уборки
function openCleanup(complaintId) {
    console.log("Открываем уборку для жалобы:", complaintId); // Для отладки
    
    // Сохраняем ID жалобы в скрытое поле
    document.getElementById('cleanupId').value = complaintId;
    
    // Очищаем предыдущее фото
    const preview = document.getElementById('cleanupPhotoPreview');
    if (preview) preview.innerHTML = '';
    
    // Очищаем поле загрузки фото
    const photoInput = document.getElementById('cleanupPhoto');
    if (photoInput) photoInput.value = '';
    
    // Открываем модальное окно
    openModal('cleanupModal');
}

function switchTab(tab) {
    document.querySelectorAll('.tab').forEach(t => t.classList.toggle('active', t.dataset.tab === tab));
    document.querySelectorAll('.auth-form').forEach(f => f.classList.toggle('active', f.id === (tab === 'login' ? 'loginForm' : 'registerForm')));
}

async function updateBadge() {
    let count = 0;
    try {
        const complaints = await getComplaints();
        count = complaints.filter(c => c.status === 'active').length;
    } catch (e) {}
    const badge = document.getElementById('badgeCount');
    if (badge) {
        badge.textContent = count;
        badge.style.display = count > 0 ? 'flex' : 'none';
    }
}

// ====== LEADERBOARD ======

async function renderLeaderboard() {
    const list = document.getElementById('leaderboardList');
    if (!list) return;
    
    let userList = [];
    try {
        userList = await getUsers();
    } catch (e) {
        list.innerHTML = '<div class="leaderboard-empty">Ошибка загрузки</div>';
        return;
    }
    
    const t = i18n[currentLang];
    
    if (userList.length === 0) {
        list.innerHTML = '<div class="leaderboard-empty">Пока нет участников<br>Будьте первым! 🌿</div>';
        return;
    }
    
    list.innerHTML = userList.map((u, idx) => {
        const rank = idx + 1;
        const isTop3 = rank <= 3;
        const medal = rank === 1 ? '👑' : rank === 2 ? '🥈' : rank === 3 ? '🥉' : '';
        const topClass = isTop3 ? 'top-' + rank : '';
        const name = u.name || u.username;
        
        return `
            <div class="leaderboard-item ${topClass}">
                ${isTop3 ? '<div class="leaderboard-crown">' + medal + '</div>' : ''}
                <div class="leaderboard-rank">${rank}</div>
                <div class="leaderboard-avatar" onclick="showUserProfile('${u.username}')">
                    ${u.avatar ? '<img src="' + u.avatar + '" alt="">' : '👤'}
                </div>
                <div class="leaderboard-info">
                    <div class="leaderboard-name">${escapeHtml(name)}</div>
                    <div class="leaderboard-login">@${u.username}</div>
                    <div class="leaderboard-stats">
                        <span>📝 ${u.reports || u.reports_count || 0}</span>
                        <span>🧹 ${u.cleanups || u.cleanups_count || 0}</span>
                    </div>
                </div>
                <div class="leaderboard-score">
                    <div class="leaderboard-score-num">${u.rating || 0}</div>
                    <div class="leaderboard-score-label">${t.labelRating || 'Рейтинг'}</div>
                </div>
            </div>
        `;
    }).join('');
}

function openLeaderboard() {
    renderLeaderboard();
    openModal('leaderboardModal');
}

// ====== AVATARS ======

function handleRegAvatar(e) {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
        const preview = document.getElementById('regAvatarPreview');
        if (preview) preview.innerHTML = '<img src="' + ev.target.result + '" style="width:100%;height:100%;object-fit:cover;">';
    };
    reader.readAsDataURL(file);
}

async function handleChangeAvatar(e) {
    const file = e.target.files[0];
    if (!file || !currentUser) return;
    const avatar = await fileToBase64(file);
    
    try {
        // Обновляем на сервере
        await api('/api/me', {
            method: 'PUT',
            body: JSON.stringify({ avatar: avatar })
        });
        currentUser.avatar = avatar;
        localStorage.setItem('tk_currentUser', JSON.stringify(currentUser));
        updateHeader();
        openProfile();
        showToast('Аватар обновлён');
    } catch (err) {
        showToast('Ошибка: ' + err.message);
    }
}

// ====== PHOTO PREVIEW ======

function handlePhotoPreview(inputId, previewId) {
    const input = document.getElementById(inputId);
    const preview = document.getElementById(previewId);
    if (!input || !preview) return;
    
    input.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (!file) { preview.innerHTML = ''; return; }
        const reader = new FileReader();
        reader.onload = (ev) => {
            preview.innerHTML = '<img src="' + ev.target.result + '" style="max-width:100%;max-height:160px;border-radius:12px;">';
        };
        reader.readAsDataURL(file);
    });
}

// ====== INIT ======

document.addEventListener('DOMContentLoaded', () => {
    // Кнопка выбора места на карте
const selectOnMapBtn = document.getElementById('selectOnMapBtn');
if (selectOnMapBtn) {
    selectOnMapBtn.addEventListener('click', () => {
        closeAllModals();
        enableAddPlaceMode();
        showToast("🌍 Кликните на карте в том месте, где хотите отметить новую локацию");
    });
}
    // Load language
    const savedLang = localStorage.getItem('tk_lang') || 'ru';
    setLang(savedLang);

    // Load user
    const savedUser = localStorage.getItem('tk_currentUser');
    if (savedUser) {
        try {
            currentUser = JSON.parse(savedUser);
            // Проверим, что сессия ещё жива
            api('/api/me').then(data => {
                currentUser = data;
                localStorage.setItem('tk_currentUser', JSON.stringify(data));
            }).catch(() => {
                currentUser = null;
                localStorage.removeItem('tk_currentUser');
            });
        } catch (e) {
            currentUser = null;
        }
    }

    // Landing buttons
    document.getElementById('landingStartBtn').addEventListener('click', () => {
        showScreen('authScreen');
        switchTab('login');
    });
    document.getElementById('landingLoginBtn').addEventListener('click', () => {
        showScreen('authScreen');
        switchTab('login');
    });
    document.getElementById('landingRegisterBtn').addEventListener('click', () => {
        showScreen('authScreen');
        switchTab('register');
    });

    // Back to landing
    document.getElementById('backToLanding').addEventListener('click', () => {
        showScreen('landingScreen');
    });

    // Tabs
    document.querySelectorAll('.tab').forEach(tab => {
        tab.addEventListener('click', () => switchTab(tab.dataset.tab));
    });

    // Lang switch
    document.querySelectorAll('.lang-btn, .lang-mini-btn').forEach(btn => {
        btn.addEventListener('click', () => setLang(btn.dataset.lang));
    });

    // Auth forms
    document.getElementById('loginForm').addEventListener('submit', handleLogin);
    document.getElementById('registerForm').addEventListener('submit', handleRegister);

    // Avatar
    document.getElementById('regAvatar').addEventListener('change', handleRegAvatar);
    document.getElementById('changeAvatarBtn').addEventListener('click', () => {
        document.getElementById('changeAvatarInput').click();
    });
    document.getElementById('changeAvatarInput').addEventListener('change', handleChangeAvatar);

    // Bottom nav
    document.querySelectorAll('.nav-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const action = btn.dataset.action;
            if (action === 'report') {
                updatePlaceSelect();
                const form = document.getElementById('reportForm');
                if (form) form.reset();
                const preview = document.getElementById('reportPhotoPreview');
                if (preview) preview.innerHTML = '';
                document.querySelectorAll('.type-btn').forEach(b => b.classList.remove('selected'));
                const typeInput = document.getElementById('reportType');
                if (typeInput) typeInput.value = '';
                openModal('reportModal');
            } else if (action === 'volunteer') {
                renderComplaints();
                openModal('volunteerModal');
            } else if (action === 'leaderboard') {
                openLeaderboard();
            } else if (action === 'profile') {
                openProfile();
            }
        });
    });

    // Close modals
    document.querySelectorAll('.closeModal').forEach(btn => {
        btn.addEventListener('click', closeAllModals);
    });
    document.querySelectorAll('.modal').forEach(m => {
        m.addEventListener('click', (e) => {
            if (e.target === m) closeAllModals();
        });
    });

    // Report
    document.getElementById('reportForm').addEventListener('submit', handleReport);
    document.querySelectorAll('.type-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.type-btn').forEach(b => b.classList.remove('selected'));
            btn.classList.add('selected');
            const typeInput = document.getElementById('reportType');
            if (typeInput) typeInput.value = btn.dataset.type;
        });
    });
    document.getElementById('openAddPlaceBtn').addEventListener('click', () => {
        closeAllModals();
        openModal('addPlaceModal');
    });

    // Cleanup
    document.getElementById('cleanupForm').addEventListener('submit', handleCleanup);

    // Add place
    document.getElementById('addPlaceForm').addEventListener('submit', handleAddPlace);

    // Search
    document.getElementById('searchInput').addEventListener('input', handleSearch);

    // Photo previews
    handlePhotoPreview('reportPhoto', 'reportPhotoPreview');
    handlePhotoPreview('cleanupPhoto', 'cleanupPhotoPreview');

    // Profile
    document.getElementById('saveProfileName').addEventListener('click', async () => {
        const newName = document.getElementById('profileName').value.trim();
        if (!newName || !currentUser) return;
        try {
            await api('/api/me', {
                method: 'PUT',
                body: JSON.stringify({ name: newName })
            });
            currentUser.name = newName;
            localStorage.setItem('tk_currentUser', JSON.stringify(currentUser));
            updateHeader();
            showToast('Имя сохранено');
        } catch (err) {
            showToast('Ошибка: ' + err.message);
        }
    });
    document.getElementById('logoutBtn').addEventListener('click', logout);

    // User chip
    document.getElementById('userChip').addEventListener('click', openProfile);

    // If already logged in, go to app
    if (currentUser) {
        enterApp();
    }
    // ========== ДОБАВЛЕНИЕ МЕСТА ПО КЛИКУ НА КАРТУ ==========
let isAddPlaceMode = false; // Режим добавления места
let tempMarker = null; // Временный маркер

function enableAddPlaceMode() {
    isAddPlaceMode = true;
    showToast("🌍 Кликните на карте, чтобы добавить место");
    
    // Меняем курсор
    document.getElementById('map').style.cursor = 'crosshair';
    
    // Добавляем временный обработчик клика
    if (map) {
        map.once('click', function(e) {
            const lat = e.latlng.lat;
            const lng = e.latlng.lng;
            
            // Показываем временный маркер
            if (tempMarker) map.removeLayer(tempMarker);
            tempMarker = L.marker([lat, lng]).addTo(map)
                .bindPopup('📍 Новое место').openPopup();
            
            // Заполняем форму координатами
            document.getElementById('newPlaceLat').value = lat.toFixed(6);
            document.getElementById('newPlaceLng').value = lng.toFixed(6);
            
            isAddPlaceMode = false;
            document.getElementById('map').style.cursor = '';
            
            showToast("✅ Координаты добавлены! Введите название места");
        });
    }
}

// Обновляем функцию добавления места
function handleAddPlace(e) {
    e.preventDefault();
    const t = i18n[currentLang];
    const name = document.getElementById('newPlaceName').value.trim();
    const lat = parseFloat(document.getElementById('newPlaceLat').value);
    const lng = parseFloat(document.getElementById('newPlaceLng').value);
    
    if (!name) {
        showToast('Введите название места!');
        return;
    }
    if (isNaN(lat) || isNaN(lng)) {
        showToast('Кликните на карте, чтобы выбрать координаты!');
        return;
    }
    
    const newPlace = { 
        id: Date.now(), 
        name: name, 
        lat: lat, 
        lng: lng 
    };
    
    const places = getPlaces();
    places.push(newPlace);
    savePlaces(places);
    
    // Обновляем всё
    updatePlaceSelect();
    updateMapMarkers();
    
    // Убираем временный маркер
    if (tempMarker) {
        map.removeLayer(tempMarker);
        tempMarker = null;
    }
    
    // Закрываем модалку
    closeAllModals();
    
    showToast(`✅ Место "${name}" добавлено!`);
    
    // Перелетаем на новое место
    if (map) map.flyTo([lat, lng], 15);
    
    // Очищаем форму
    document.getElementById('addPlaceForm').reset();
}
async function showUserProfile(login) {
    let user = null;
    try {
        user = await api('/api/users/' + login);
    } catch (e) {
        showToast('Не удалось загрузить профиль');
        return;
    }
    if (!user) return;
    
    const nameEl = document.getElementById('userProfileName');
    const loginEl = document.getElementById('userProfileLogin');
    const avatarEl = document.getElementById('userProfileAvatar');
    
    if (nameEl) nameEl.textContent = user.name || user.username;
    if (loginEl) loginEl.textContent = '@' + user.username;
    
    if (avatarEl) {
        avatarEl.innerHTML = '';
        if (user.avatar) {
            avatarEl.innerHTML = '<img src="' + user.avatar + '" style="width:100%;height:100%;object-fit:cover;">';
        } else {
            avatarEl.textContent = '👤';
        }
    }
    
    document.getElementById('userStatReports').textContent = user.reports_count || 0;
    document.getElementById('userStatCleanups').textContent = user.cleanups_count || 0;
    document.getElementById('userStatRating').textContent = user.rating || 0;
    
    // Галерея уборок другого пользователя
    const gallery = document.getElementById('userGalleryList');
    const cleanups = user.cleanupList || [];
    const places = getPlaces();
    
    if (cleanups.length === 0) {
        gallery.innerHTML = '<div class="gallery-empty">🧹 Пока нет уборок</div>';
    } else {
        gallery.innerHTML = cleanups.map(cu => {
            const place = places.find(p => p.id == cu.placeId);
            const typeName = typeLabels[currentLang][cu.type] || cu.type;
            return `
                <div class="gallery-item">
                    <div class="gallery-place">${place ? place.name : 'Место ' + cu.placeId}</div>
                    <div class="gallery-type">${typeName}</div>
                    <div class="gallery-photos">
                        <div class="gallery-photo">
                            ${cu.beforePhoto ? '<img src="' + cu.beforePhoto + '" alt="до">' : '<div class="no-photo">📸</div>'}
                            <div class="gallery-photo-label before">До</div>
                        </div>
                        <div class="gallery-photo">
                            ${cu.afterPhoto ? '<img src="' + cu.afterPhoto + '" alt="после">' : '<div class="no-photo">🔄</div>'}
                            <div class="gallery-photo-label after">После</div>
                        </div>
                    </div>
                </div>
            `;
        }).join('');
    }
    
    openModal('userProfileModal');
}
});