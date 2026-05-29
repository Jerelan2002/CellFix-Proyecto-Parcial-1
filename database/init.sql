-- ============================================================
--  CellFix – Modelo Físico de Base de Datos
--  Motor: MySQL / MariaDB (convertido desde PostgreSQL)
--  Fecha: 2026
-- ============================================================

-- Nota: este archivo fue convertido desde PostgreSQL. Algunas
-- funcionalidades (extensiones, tipos y sintaxis) se adaptaron
-- para ser compatibles con MySQL/MariaDB.

-- ─── TABLA: usuarios ────────────────────────────────────────
CREATE TABLE IF NOT EXISTS usuarios (
    id              INT AUTO_INCREMENT PRIMARY KEY,
    nombre          VARCHAR(100)  NOT NULL,
    apellido        VARCHAR(100)  NOT NULL,
    email           VARCHAR(150)  NOT NULL UNIQUE,
    password        VARCHAR(255)  NOT NULL,
    telefono        VARCHAR(20),
    rol             VARCHAR(20)   NOT NULL DEFAULT 'cliente',
    activo          TINYINT(1)    NOT NULL DEFAULT 1,
    reset_token     VARCHAR(255),
    reset_token_expiry DATETIME,
    createdAt       DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updatedAt       DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ─── TABLA: clientes ────────────────────────────────────────
CREATE TABLE IF NOT EXISTS clientes (
    id              INT AUTO_INCREMENT PRIMARY KEY,
    usuario_id      INT            NOT NULL,
    cedula          VARCHAR(20)    UNIQUE,
    direccion       TEXT,
    createdAt       DATETIME       NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updatedAt       DATETIME       NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ─── TABLA: equipos ─────────────────────────────────────────
CREATE TABLE IF NOT EXISTS equipos (
    id                      INT AUTO_INCREMENT PRIMARY KEY,
    cliente_id              INT            NOT NULL,
    marca                   VARCHAR(50)    NOT NULL,
    modelo                  VARCHAR(100)   NOT NULL,
    imei                    VARCHAR(20)    UNIQUE,
    color                   VARCHAR(30),
    descripcion_problema    TEXT           NOT NULL,
    observaciones_ingreso   TEXT,
    createdAt               DATETIME       NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updatedAt               DATETIME       NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (cliente_id) REFERENCES clientes(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ─── TABLA: reparaciones ────────────────────────────────────
CREATE TABLE IF NOT EXISTS reparaciones (
    id                      INT AUTO_INCREMENT PRIMARY KEY,
    codigo                  VARCHAR(20)     NOT NULL UNIQUE,
    equipo_id               INT             NOT NULL,
    tecnico_id              INT,
    estado                  VARCHAR(30)     NOT NULL DEFAULT 'recibido',
    diagnostico             TEXT,
    solucion                TEXT,
    costo_repuestos         DECIMAL(10,2)   NOT NULL DEFAULT 0,
    costo_mano_obra         DECIMAL(10,2)   NOT NULL DEFAULT 0,
    costo_total             DECIMAL(10,2)   NOT NULL DEFAULT 0,
    fecha_ingreso           DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP,
    fecha_entrega_estimada  DATE,
    fecha_entrega_real      DATE,
    notas_internas          TEXT,
    createdAt               DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updatedAt               DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (equipo_id) REFERENCES equipos(id) ON DELETE RESTRICT,
    FOREIGN KEY (tecnico_id) REFERENCES usuarios(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ─── TABLA: repuestos ───────────────────────────────────────
CREATE TABLE IF NOT EXISTS repuestos (
    id                  INT AUTO_INCREMENT PRIMARY KEY,
    nombre              VARCHAR(150)   NOT NULL,
    descripcion         TEXT,
    precio_unitario     DECIMAL(10,2)  NOT NULL,
    stock               INT            NOT NULL DEFAULT 0,
    marca_compatible    VARCHAR(100),
    createdAt           DATETIME       NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updatedAt           DATETIME       NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ─── TABLA: reparacion_repuestos (relación N:M) ──────────────
CREATE TABLE IF NOT EXISTS reparacion_repuestos (
    id              INT AUTO_INCREMENT PRIMARY KEY,
    reparacion_id   INT            NOT NULL,
    repuesto_id     INT            NOT NULL,
    cantidad        INT            NOT NULL DEFAULT 1,
    precio_usado    DECIMAL(10,2)  NOT NULL,
    FOREIGN KEY (reparacion_id) REFERENCES reparaciones(id) ON DELETE CASCADE,
    FOREIGN KEY (repuesto_id) REFERENCES repuestos(id) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ─── ÍNDICES ─────────────────────────────────────────────────
CREATE INDEX idx_reparaciones_estado    ON reparaciones(estado);
CREATE INDEX idx_reparaciones_codigo    ON reparaciones(codigo);
CREATE INDEX idx_reparaciones_tecnico   ON reparaciones(tecnico_id);
CREATE INDEX idx_equipos_cliente        ON equipos(cliente_id);
CREATE INDEX idx_clientes_usuario       ON clientes(usuario_id);
CREATE INDEX idx_usuarios_email         ON usuarios(email);
CREATE INDEX idx_usuarios_rol           ON usuarios(rol);

-- ─── DATOS SEMILLA ───────────────────────────────────────────
-- Contraseña de todos los usuarios de prueba: Admin123*

-- Admin
INSERT IGNORE INTO usuarios (nombre, apellido, email, password, rol) VALUES
('Juan',    'Pérez',    'admin@cellfix.com',    '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lHuu', 'admin');

-- Técnicos
INSERT IGNORE INTO usuarios (nombre, apellido, email, password, telefono, rol) VALUES
('Carlos',  'Mendoza',  'carlos@cellfix.com',   '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lHuu', '0991234567', 'tecnico'),
('Andrea',  'Torres',   'andrea@cellfix.com',   '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lHuu', '0987654321', 'tecnico');

-- Cliente de prueba
INSERT IGNORE INTO usuarios (nombre, apellido, email, password, telefono, rol) VALUES
('María',   'González', 'maria@gmail.com',      '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lHuu', '0999887766', 'cliente');

-- Perfil de cliente
INSERT IGNORE INTO clientes (usuario_id, cedula, direccion)
SELECT id, '0923456789', 'Av. Principal 123, Guayaquil'
FROM usuarios WHERE email = 'maria@gmail.com';

-- Equipos de ejemplo (asociados al cliente de prueba)
INSERT IGNORE INTO equipos (cliente_id, marca, modelo, descripcion_problema) SELECT c.id, 'Samsung',  'Galaxy A52',        'Pantalla rota'             FROM clientes c JOIN usuarios u ON c.usuario_id = u.id WHERE u.email = 'maria@gmail.com';
INSERT IGNORE INTO equipos (cliente_id, marca, modelo, descripcion_problema) SELECT c.id, 'Samsung',  'Galaxy S21',        'No enciende'               FROM clientes c JOIN usuarios u ON c.usuario_id = u.id WHERE u.email = 'maria@gmail.com';
INSERT IGNORE INTO equipos (cliente_id, marca, modelo, descripcion_problema) SELECT c.id, 'Samsung',  'Galaxy A32',        'Batería se agota rápido'   FROM clientes c JOIN usuarios u ON c.usuario_id = u.id WHERE u.email = 'maria@gmail.com';
INSERT IGNORE INTO equipos (cliente_id, marca, modelo, descripcion_problema) SELECT c.id, 'Samsung',  'Galaxy Note 20',    'Cámara no funciona'        FROM clientes c JOIN usuarios u ON c.usuario_id = u.id WHERE u.email = 'maria@gmail.com';
INSERT IGNORE INTO equipos (cliente_id, marca, modelo, descripcion_problema) SELECT c.id, 'Apple',    'iPhone 11',         'Pantalla no responde'      FROM clientes c JOIN usuarios u ON c.usuario_id = u.id WHERE u.email = 'maria@gmail.com';
INSERT IGNORE INTO equipos (cliente_id, marca, modelo, descripcion_problema) SELECT c.id, 'Apple',    'iPhone 12',         'No carga'                  FROM clientes c JOIN usuarios u ON c.usuario_id = u.id WHERE u.email = 'maria@gmail.com';
INSERT IGNORE INTO equipos (cliente_id, marca, modelo, descripcion_problema) SELECT c.id, 'Apple',    'iPhone 13',         'Micrófono dañado'          FROM clientes c JOIN usuarios u ON c.usuario_id = u.id WHERE u.email = 'maria@gmail.com';
INSERT IGNORE INTO equipos (cliente_id, marca, modelo, descripcion_problema) SELECT c.id, 'Apple',    'iPhone SE 2020',    'Pantalla quebrada'         FROM clientes c JOIN usuarios u ON c.usuario_id = u.id WHERE u.email = 'maria@gmail.com';
INSERT IGNORE INTO equipos (cliente_id, marca, modelo, descripcion_problema) SELECT c.id, 'Xiaomi',   'Redmi Note 10',     'Altavoz sin sonido'        FROM clientes c JOIN usuarios u ON c.usuario_id = u.id WHERE u.email = 'maria@gmail.com';
INSERT IGNORE INTO equipos (cliente_id, marca, modelo, descripcion_problema) SELECT c.id, 'Xiaomi',   'Redmi 9',           'Botón de inicio roto'      FROM clientes c JOIN usuarios u ON c.usuario_id = u.id WHERE u.email = 'maria@gmail.com';
INSERT IGNORE INTO equipos (cliente_id, marca, modelo, descripcion_problema) SELECT c.id, 'Xiaomi',   'Mi 11',             'No conecta a WiFi'         FROM clientes c JOIN usuarios u ON c.usuario_id = u.id WHERE u.email = 'maria@gmail.com';
INSERT IGNORE INTO equipos (cliente_id, marca, modelo, descripcion_problema) SELECT c.id, 'Huawei',   'P30',               'Cámara trasera dañada'     FROM clientes c JOIN usuarios u ON c.usuario_id = u.id WHERE u.email = 'maria@gmail.com';
INSERT IGNORE INTO equipos (cliente_id, marca, modelo, descripcion_problema) SELECT c.id, 'Huawei',   'Y7p',               'Pantalla con líneas'       FROM clientes c JOIN usuarios u ON c.usuario_id = u.id WHERE u.email = 'maria@gmail.com';
INSERT IGNORE INTO equipos (cliente_id, marca, modelo, descripcion_problema) SELECT c.id, 'Motorola', 'Moto G9',           'Se apaga solo'             FROM clientes c JOIN usuarios u ON c.usuario_id = u.id WHERE u.email = 'maria@gmail.com';
INSERT IGNORE INTO equipos (cliente_id, marca, modelo, descripcion_problema) SELECT c.id, 'Motorola', 'Moto E7',           'Puerto de carga roto'      FROM clientes c JOIN usuarios u ON c.usuario_id = u.id WHERE u.email = 'maria@gmail.com';
INSERT IGNORE INTO equipos (cliente_id, marca, modelo, descripcion_problema) SELECT c.id, 'LG',       'K52',               'Pantalla oscura'           FROM clientes c JOIN usuarios u ON c.usuario_id = u.id WHERE u.email = 'maria@gmail.com';
INSERT IGNORE INTO equipos (cliente_id, marca, modelo, descripcion_problema) SELECT c.id, 'LG',       'Stylo 6',           'Táctil no responde'        FROM clientes c JOIN usuarios u ON c.usuario_id = u.id WHERE u.email = 'maria@gmail.com';
INSERT IGNORE INTO equipos (cliente_id, marca, modelo, descripcion_problema) SELECT c.id, 'OnePlus',  '9',                 'Sin señal de red'          FROM clientes c JOIN usuarios u ON c.usuario_id = u.id WHERE u.email = 'maria@gmail.com';
INSERT IGNORE INTO equipos (cliente_id, marca, modelo, descripcion_problema) SELECT c.id, 'Oppo',     'A54',               'Vibrador no funciona'      FROM clientes c JOIN usuarios u ON c.usuario_id = u.id WHERE u.email = 'maria@gmail.com';
INSERT IGNORE INTO equipos (cliente_id, marca, modelo, descripcion_problema) SELECT c.id, 'Realme',   '8',                 'Cámara frontal dañada'     FROM clientes c JOIN usuarios u ON c.usuario_id = u.id WHERE u.email = 'maria@gmail.com';
INSERT IGNORE INTO equipos (cliente_id, marca, modelo, descripcion_problema) SELECT c.id, 'Sony',     'Xperia 1 III',      'No reconoce SIM'           FROM clientes c JOIN usuarios u ON c.usuario_id = u.id WHERE u.email = 'maria@gmail.com';
INSERT IGNORE INTO equipos (cliente_id, marca, modelo, descripcion_problema) SELECT c.id, 'Nokia',    '5.4',               'Altavoz distorsionado'     FROM clientes c JOIN usuarios u ON c.usuario_id = u.id WHERE u.email = 'maria@gmail.com';

-- Repuestos de ejemplo
INSERT IGNORE INTO repuestos (nombre, descripcion, precio_unitario, stock, marca_compatible) VALUES
('Pantalla LCD Samsung A52',      'Pantalla original con marco',          45.00, 8,  'Samsung'),
('Batería iPhone 11',             'Batería de 3110 mAh original',         25.00, 12, 'Apple'),
('Conector de carga USB-C',       'Puerto de carga tipo C universal',      8.50, 20, 'Universal'),
('Cámara trasera Xiaomi Redmi 9', 'Módulo de cámara 48MP',                35.00, 5,  'Xiaomi'),
('Pantalla OLED Samsung S21',     'Pantalla OLED con digitalizador',      120.00, 3, 'Samsung'),
('Altavoz interno iPhone 12',     'Altavoz auricular delantero',           15.00, 7,  'Apple'),
('Flex de volumen Huawei P30',    'Cable flex de botones de volumen',      6.00, 15, 'Huawei'),
('Tapa trasera Xiaomi Mi 10',     'Cubierta posterior de vidrio',          18.00, 6,  'Xiaomi');
