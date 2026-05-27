# Сервис подбора обрудования для СКУД "СКУД-ЭКСПЕРТ"
# ACS equipment selection service

Разработка веб-сервиса персонализированного подбора СКУД на основе анализа рынка производителей

Карачарский Роман Вадимович СДП-УИР-221

## Требования / Prerequisites
*  Node.js ver.24
*  npm ver.11
*  MySQL server ver.8

---

## Установка / Project Setup
Проект состоит из трех частей: 
* серверная: Node + Express
* клиенстская: React + Material UI
* база данных: MySQL

### Структура проекта / project structure
```
 acs-equipment-selection-service/
├── server/             # СЕРВЕРНАЯ ЧАСТЬ (Node + Express)
│  ├── .env             # Файл конфигурации сервера
│  ├── db.js            # Модуль инициализации соединения с MySQL
│  ├── server.js        # Точка входа: настройка Middleware, CORS, маршрутов
│  ├── middleware/
│  │  └── auth.js       # Модуль безопасности для админ-панели
│  ├── controllers/     # СЛОЙ БИЗНЕС-ЛОГИКИ
│  │  ├── apiController.js   # Логика для пользователей, модуль ПРПП 
│  │  └── adminController.js # CRUD-интерфейс для управления базой данных
│  └── routes/          # МАРШРУТИЗАЦИЯ API
│     ├── api.js        # Публичные маршруты
│     ├── admin.js      # Защищенные маршруты управления контентом
│     └── production.js # Маршрут для режима эксплуатации
│
├── client/             # КЛИЕНТСКАЯ ЧАСТЬ (React + Vite + MUI)
│  ├── .env             # Файл конфигурации клиента
│  ├── vite.config.js   # Настройки проксирования запросов к API
│  ├── index.html       # Базовый HTML5 шаблон приложения
│  ├── src/
│  │  ├── main.jsx      # Инициализация React, подключение стилей
│  │  ├── App.jsx       # Клиентская маршрутизация, настройка темы 
│  │  ├── index.css     # Стили: адаптация UI и правила для печати/PDF
│  │  ├── context/
│  │  │  └── FavoritesContext.jsx # State Manager: управление проектами
│  │  ├── services/
│  │  │  └── api.js     # Методы Axios для взаимодействия с сервером
│  │  ├── components/   # ПЕРЕИСПОЛЬЗУЕМЫЕ МОДУЛИ
│  │  │  ├── Navbar.jsx # Адаптивная навигация (Desktop / Mobile)
│  │  │  ├── Wizard.jsx # Многостраничный компонент «Мастер подбора»
│  │  │  └── SmartCalculator.jsx # Компонент «Инженерный калькулятор»
│  │  └── pages/                 # ЭКРАННЫЕ ФОРМЫ (СТРАНИЦЫ)
│  │     ├── SmartSelection.jsx  # Главная страница
│  │     ├── Catalog.jsx         # Каталог оборудования с фильтрами и поиском 
│  │     ├── Favorites.jsx       # Менеджер спецификаций, экспорт в PDF
│  │     ├── Manufacturers.jsx   # Список производителей
│  │     ├── Categories.jsx      # Список категорий
│  │     ├── Product.jsx         # Страница товара детальной информацией
│  │     ├── Login.jsx           # Форма входа в административный раздел
│  │     └── admin/                    # АДМИНИСТРАТИВНЫЙ РАЗДЕЛ
│  │        ├── AdminDashboard.jsx     # Страница со вкладками
│  │        └── tabs/                  # Вкладки
│  │           ├─ CategoriesTab.jsx    # Категории 
│  │           ├─ EquipmentTab.jsx     # Оборудование 
│  │           ├─ ManufacturersTab.jsx # Бренды 
│  │           ├─ ProfilesTab.jsx      # Профили поиска 
│  │           └─ ScoresTab.jsx        # Баллы характеристик
│  └── public/           # СТАТИЧЕСКИЕ РЕСУРСЫ
│     └── assets/
│        ├── logos/      # Логотипы производителей
│        ├── categories/ # Иконки для категорий
│        └── products/   # Изображения конкретных единиц оборудования
│
└── db/                  # БАЗА ДАННЫХ
   └── acs.sql           # Начальный дамп базы данных
```

### Установка серверной части / Server install 
``` bash
cd server
npm install
```
Для настройки подключения к базе данных, скопируйте `.env.src` в `.env` и отредактируйте соответсвующие параметеры.
По умолчанию серверная часть настроена на работу с портом `5000`.

### Установка клиентской части / Client install 
``` bash
cd client
npm install
```
Для настройки скопируйте `.env.src` в `.env` и отредактируйте необходимые параметеры.
По умолчанию клиентская часть настроена на работу на хосте `localhost`, порт `5173`, подлючение к серверной части `http://localhost:5000`.

### Развертывание базы данных / Database deploy 
``` bash
cd db
mysql -u <myql_user> -p
<enter prompted mysql_password>
```

``` sql
CREATE database <mysql_db_name>;
USE <mysql_db_name>;
SOURCE acs.sql;
\q
``` 

---

## Запуск приложения / Running the Application
### Режим разработки / Development mode
В режиме разработки, серверная и клиентская части запускаются раздельно, для каждой из частей нужна своя консооль.

#### Запуск серверной части / Server run
``` bash
cd server
npm install --save-dev nodemon
npm run dev
```

#### Запуск клиентской части / Client run
``` bash
cd client
npm run dev
```

### Эксплуатационный режим / Production mode
Для работы в эксплутационном режиме, необходимо скомпилировать клиенскую часть, после чего запустить серверную часть..

#### Компиляция клиентской части / Client code compilation
``` bash
cd client
npm run build
```

#### Запуск сервереой части / Server run:
``` bash
cd server
npm run start
```

---

## Работа с сервисом
Для того, чтобы начать работу с сервисом, нужно перейти по адресу `http://localhost:5173/`.
В сети Интернет веб-сервис доступен по адресу `http://acs.quasitex.com/`.

---

## Описание API / API documentation
[Документация API веб-сервиса подбора СКУД / ACS equipment selection service API documentation](API.md)

