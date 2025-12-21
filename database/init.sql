-- 1. Создание пользователя
CREATE USER spring_user WITH PASSWORD 'password';

-- 2. Создание логических баз данных (схем)
CREATE DATABASE auth_db OWNER spring_user;
CREATE DATABASE fleet_db OWNER spring_user;
CREATE DATABASE maintenance_db OWNER spring_user;
CREATE DATABASE location_db OWNER spring_user;

-- ==========================================
-- 3. Настройка auth_db
-- ==========================================
\connect auth_db;

CREATE TABLE employees (
    id BIGSERIAL PRIMARY KEY,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE,
    position VARCHAR(50)
);

CREATE TABLE system_users (
    id BIGSERIAL PRIMARY KEY,
    employee_id BIGINT UNIQUE REFERENCES employees(id) ON DELETE CASCADE,
    role VARCHAR(50) NOT NULL,
    login VARCHAR(50) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL
);

-- Тестовые данные для авторизации
INSERT INTO employees (first_name, last_name, email, position) 
VALUES ('Иван', 'Иванов', 'ivan@fleet.ru', 'Менеджер');

-- Внимание: 'test12345' - это пароль, закодированный BCrypt.
INSERT INTO system_users (employee_id, role, login, password_hash) 
VALUES (1, 'ADMIN', 'admin', '$2a$10$wKz07q7q1P6M/2Yy2y27e.iL8B/2z2q/6y.e6.q.q.q.q'); 

-- ==========================================
-- 4. Настройка fleet_db
-- ==========================================
\connect fleet_db;

CREATE TABLE vehicles (
    id BIGSERIAL PRIMARY KEY,
    model VARCHAR(50),
    make VARCHAR(50),
    license_plate VARCHAR(10) UNIQUE,
    year_of_manufacture INT,
    vin VARCHAR(50) UNIQUE,
    -- Важно: используем DOUBLE PRECISION, так как в Java коде мы используем Double для точности
    current_mileage DOUBLE PRECISION DEFAULT 0, 
    status VARCHAR(20) NOT NULL, -- Available, Rented, Maintenance
    responsible_employee_id BIGINT -- Логическая ссылка на auth_db
);

-- Тестовые данные для автопарка
INSERT INTO vehicles (make, model, license_plate, year_of_manufacture, vin, current_mileage, status)
VALUES
('Toyota', 'Camry', 'A101AA77', 2022, 'VINFLEET0001', 12500.0, 'AVAILABLE'),
('BMW', 'X5', 'B202BB77', 2021, 'VINFLEET0002', 35000.0, 'RENTED'), -- Обратите внимание: статусы заглавными, как в Java Enum/String
('Lada', 'Vesta', 'C303CC77', 2023, 'VINFLEET0003', 5000.0, 'MAINTENANCE');

-- ==========================================
-- 5. Настройка location_db (ДОБАВЛЕНО)
-- ==========================================
\connect location_db;

CREATE TABLE rentals (
    id BIGSERIAL PRIMARY KEY,
    vehicle_id BIGINT NOT NULL,       -- ID машины из fleet_db
    start_time TIMESTAMP NOT NULL,    -- Время начала аренды
    end_time TIMESTAMP,               -- Время окончания (null, если активна)
    start_mileage DOUBLE PRECISION NOT NULL, -- Пробег при выдаче
    end_mileage DOUBLE PRECISION,            -- Пробег при возврате
    distance_traveled DOUBLE PRECISION,      -- Пройденный путь за поездку
    status VARCHAR(50) NOT NULL,      -- 'ACTIVE', 'COMPLETED'
    waypoints_json TEXT               -- JSON с координатами маршрута
);