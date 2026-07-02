CREATE DATABASE sports_booking_db
CHARACTER SET utf8mb4
COLLATE utf8mb4_unicode_ci;

USE sports_booking_db;

-- =====================================================
-- MODELO GENERAL DE LA APLICACIÓN
-- =====================================================
-- Esta base de datos gestiona un sistema de reservas de canchas deportivas.
-- La lógica principal es:
-- 1. Un usuario puede ser dueño de un complejo, empleado de un complejo o cliente que reserva canchas.
-- 2. Cada complejo tiene canchas, horarios de atención, excepciones y comodidades.
-- 3. Una reserva se crea sobre una cancha específica y puede tener pagos parciales o totales.
-- 4. El sistema permite controlar disponibilidad, precios por horario y estados de reserva.
-- =====================================================

-- =====================================================
-- ROLES (Globales del sistema: ej. SuperAdmin, UsuarioApp)
-- =====================================================

CREATE TABLE roles (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(50) NOT NULL UNIQUE
);

-- =====================================================
-- USERS
-- =====================================================

CREATE TABLE users (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    role_id BIGINT NOT NULL,
    
    name VARCHAR(100) NOT NULL,
    lastname VARCHAR(100) NOT NULL,
    email VARCHAR(150) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    phone VARCHAR(30),
    
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    deleted_at DATETIME NULL DEFAULT NULL, -- [NUEVO] Soft Delete para no perder historial

    CONSTRAINT fk_users_role
        FOREIGN KEY (role_id)
        REFERENCES roles(id)
);

-- =====================================================
-- SPORTS
-- =====================================================

CREATE TABLE sports (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL UNIQUE
);

-- =====================================================
-- FIELD TYPES (Fútbol 5, Tenis Polvo de Ladrillo, etc.)
-- =====================================================

CREATE TABLE field_types (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    sport_id BIGINT NOT NULL,
    name VARCHAR(100) NOT NULL,

    CONSTRAINT fk_field_types_sport
        FOREIGN KEY (sport_id)
        REFERENCES sports(id)
);

-- =====================================================
-- SPORTS COMPLEXES
-- =====================================================
-- Representa un complejo deportivo completo. Aquí se registran los datos del negocio,
-- sus horarios, ubicación y la configuración de pago requerida para reservar.

CREATE TABLE sports_complexes (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    owner_id BIGINT NOT NULL,
    
    name VARCHAR(150) NOT NULL,
    description TEXT,
    address VARCHAR(255),
    phone VARCHAR(30),
    email VARCHAR(150),
    
    latitude DECIMAL(10,8),
    longitude DECIMAL(11,8),
    
    -- [NUEVO] Configuración de pagos movida al complejo individualmente
    reservation_percentage_required DECIMAL(5,2) NOT NULL DEFAULT 0.00,
    
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    deleted_at DATETIME NULL DEFAULT NULL, -- [NUEVO] Soft Delete

    CONSTRAINT fk_complex_owner
        FOREIGN KEY (owner_id)
        REFERENCES users(id),
        
    CONSTRAINT chk_complex_percentage
        CHECK(reservation_percentage_required >= 0 AND reservation_percentage_required <= 100)
);

-- =====================================================
-- COMPLEX IMAGES
-- =====================================================

CREATE TABLE complex_images (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    complex_id BIGINT NOT NULL,
    image_url VARCHAR(500) NOT NULL,
    is_cover BOOLEAN DEFAULT FALSE,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_complex_images_complex
        FOREIGN KEY (complex_id)
        REFERENCES sports_complexes(id)
        ON DELETE CASCADE
);

-- =====================================================
-- BUSINESS HOURS (Horarios de apertura y cierre regulares)
-- =====================================================

CREATE TABLE business_hours (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    complex_id BIGINT NOT NULL,
    day_of_week TINYINT NOT NULL,
    open_time TIME NOT NULL,
    close_time TIME NOT NULL,

    CONSTRAINT fk_business_hours_complex
        FOREIGN KEY (complex_id)
        REFERENCES sports_complexes(id)
        ON DELETE CASCADE,

    CONSTRAINT chk_day_of_week
        CHECK(day_of_week BETWEEN 1 AND 7)
);

-- =====================================================
-- SCHEDULE EXCEPTIONS [NUEVO] (Feriados, mantenimiento, torneos)
-- =====================================================

CREATE TABLE schedule_exceptions (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    complex_id BIGINT NOT NULL,
    
    -- Si es NULL, afecta a TODO el complejo. Si tiene ID, es solo para esa cancha.
    field_id BIGINT NULL, 
    
    start_datetime DATETIME NOT NULL,
    end_datetime DATETIME NOT NULL,
    reason VARCHAR(255), -- Ej: "Reparación de red", "Feriado Nacional"
    
    CONSTRAINT fk_exceptions_complex
        FOREIGN KEY (complex_id)
        REFERENCES sports_complexes(id)
        ON DELETE CASCADE,
        
    CONSTRAINT chk_exceptions_dates
        CHECK(end_datetime > start_datetime)
);

-- =====================================================
-- AMENITIES (Estacionamiento, Vestuarios, Buffet, etc.)
-- =====================================================

CREATE TABLE amenities (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL UNIQUE
);

-- =====================================================
-- COMPLEX AMENITIES
-- =====================================================

CREATE TABLE complex_amenities (
    complex_id BIGINT NOT NULL,
    amenity_id BIGINT NOT NULL,

    PRIMARY KEY (complex_id, amenity_id),

    CONSTRAINT fk_complex_amenities_complex
        FOREIGN KEY (complex_id)
        REFERENCES sports_complexes(id)
        ON DELETE CASCADE,

    CONSTRAINT fk_complex_amenities_amenity
        FOREIGN KEY (amenity_id)
        REFERENCES amenities(id)
        ON DELETE CASCADE
);

-- =====================================================
-- COMPLEX EMPLOYEES (Personal administrativo del complejo)
-- =====================================================

CREATE TABLE complex_employees (
    complex_id BIGINT NOT NULL,
    user_id BIGINT NOT NULL,
    
    -- [NUEVO] Roles específicos para el control de permisos del complejo
    complex_role ENUM('OWNER', 'ADMIN', 'STAFF') NOT NULL DEFAULT 'STAFF',

    PRIMARY KEY (complex_id, user_id),

    CONSTRAINT fk_complex_employee_complex
        FOREIGN KEY (complex_id)
        REFERENCES sports_complexes(id)
        ON DELETE CASCADE,

    CONSTRAINT fk_complex_employee_user
        FOREIGN KEY (user_id)
        REFERENCES users(id)
        ON DELETE CASCADE
);

-- =====================================================
-- FIELDS (Canchas)
-- =====================================================

CREATE TABLE fields (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    complex_id BIGINT NOT NULL,
    field_type_id BIGINT NOT NULL,
    
    name VARCHAR(100) NOT NULL,
    description VARCHAR(255),
    
    -- Precio base/default. Se usa si no hay reglas dinámicas en ese horario.
    price_per_hour DECIMAL(10,2) NOT NULL, 
    
    status ENUM('AVAILABLE', 'MAINTENANCE', 'DISABLED') NOT NULL DEFAULT 'AVAILABLE',
    
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    deleted_at DATETIME NULL DEFAULT NULL, -- [NUEVO] Soft Delete

    CONSTRAINT fk_fields_complex
        FOREIGN KEY (complex_id)
        REFERENCES sports_complexes(id),

    CONSTRAINT fk_fields_type
        FOREIGN KEY (field_type_id)
        REFERENCES field_types(id),

    CONSTRAINT chk_field_price
        CHECK(price_per_hour >= 0)
);

-- =====================================================
-- FIELD PRICING RULES [NUEVO] (Precios por horario pico/fin de semana)
-- =====================================================

CREATE TABLE field_pricing_rules (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    field_id BIGINT NOT NULL,
    
    -- Si es NULL, aplica todos los días en el rango de horas especificado.
    day_of_week TINYINT NULL, 
    
    start_time TIME NOT NULL,
    end_time TIME NOT NULL,
    price_per_hour DECIMAL(10,2) NOT NULL,
    
    CONSTRAINT fk_pricing_rules_field
        FOREIGN KEY (field_id)
        REFERENCES fields(id)
        ON DELETE CASCADE,
        
    CONSTRAINT chk_pricing_day
        CHECK(day_of_week BETWEEN 1 AND 7),
        
    CONSTRAINT chk_pricing_time
        CHECK(end_time > start_time),
        
    CONSTRAINT chk_pricing_amount
        CHECK(price_per_hour >= 0)
);

-- =====================================================
-- FIELD IMAGES
-- =====================================================

CREATE TABLE field_images (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    field_id BIGINT NOT NULL,
    image_url VARCHAR(500) NOT NULL,
    is_cover BOOLEAN DEFAULT FALSE,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_field_images_field
        FOREIGN KEY (field_id)
        REFERENCES fields(id)
        ON DELETE CASCADE
);

-- =====================================================
-- RESERVATION STATUS (Pendiente, Confirmada, Cancelada, etc.)
-- =====================================================
-- Define los estados posibles de una reserva en el ciclo de vida de la misma.

CREATE TABLE reservation_status (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(50) NOT NULL UNIQUE
);

-- =====================================================
-- RESERVATIONS
-- =====================================================
-- Tabla central del negocio: representa la reserva real de una cancha por parte de un usuario.
-- Cada reserva tiene un inicio, fin, monto total y un estado que puede cambiar según el flujo del negocio.

CREATE TABLE reservations (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    field_id BIGINT NOT NULL,
    status_id BIGINT NOT NULL,
    
    start_datetime DATETIME NOT NULL,
    end_datetime DATETIME NOT NULL,
    
    total_amount DECIMAL(10,2) NOT NULL,
    paid_amount DECIMAL(10,2) NOT NULL DEFAULT 0,
    remaining_amount DECIMAL(10,2) NOT NULL,
    
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_reservations_user
        FOREIGN KEY (user_id)
        REFERENCES users(id),

    CONSTRAINT fk_reservations_field
        FOREIGN KEY (field_id)
        REFERENCES fields(id),

    CONSTRAINT fk_reservations_status
        FOREIGN KEY (status_id)
        REFERENCES reservation_status(id),

    CONSTRAINT chk_reservation_dates
        CHECK(end_datetime > start_datetime)
);

-- =====================================================
-- PAYMENT METHODS (Efectivo, Tarjeta, Transferencia, MercadoPago)
-- =====================================================

CREATE TABLE payment_methods (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(50) NOT NULL UNIQUE
);

-- =====================================================
-- PAYMENTS
-- =====================================================
-- Registra los pagos asociados a una reserva. Puede haber pagos parciales o uno único que cubra el total.

CREATE TABLE payments (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    reservation_id BIGINT NOT NULL,
    payment_method_id BIGINT NOT NULL,
    
    amount DECIMAL(10,2) NOT NULL,
    payment_type ENUM('PARTIAL', 'FULL') NOT NULL,
    payment_date DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_payments_reservation
        FOREIGN KEY (reservation_id)
        REFERENCES reservations(id),

    CONSTRAINT fk_payments_method
        FOREIGN KEY (payment_method_id)
        REFERENCES payment_methods(id),

    CONSTRAINT chk_payment_amount
        CHECK(amount > 0)
);

-- =====================================================
-- ÍNDICES (Para optimizar búsquedas frecuentes)
-- =====================================================

CREATE INDEX idx_reservation_availability ON reservations(field_id, start_datetime, end_datetime);
CREATE INDEX idx_reservation_user ON reservations(user_id);
CREATE INDEX idx_reservation_status ON reservations(status_id);
CREATE INDEX idx_field_complex ON fields(complex_id);
CREATE INDEX idx_payment_reservation ON payments(reservation_id);
CREATE INDEX idx_complex_location ON sports_complexes(latitude, longitude);
CREATE INDEX idx_complex_owner ON sports_complexes(owner_id);
CREATE INDEX idx_complex_employee_user ON complex_employees(user_id);
-- [NUEVO] Índices para reglas y excepciones (mejoran la velocidad al consultar disponibilidad)
CREATE INDEX idx_exceptions_dates ON schedule_exceptions(start_datetime, end_datetime);
CREATE INDEX idx_pricing_rules ON field_pricing_rules(field_id, day_of_week);