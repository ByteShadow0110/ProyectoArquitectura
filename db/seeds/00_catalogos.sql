-- Catálogos iniciales para PRODUCCIÓN (sin personas ni usuarios de prueba).
-- El primer administrador se crea con: node scripts/crear-admin.js
INSERT INTO roles (nombre) VALUES ('admin'), ('supervisor'), ('operativo');

INSERT INTO areas (nombre) VALUES ('Ventas'), ('Taller'), ('Almacén'), ('Administración');

INSERT INTO categorias (nombre, tipo) VALUES
  ('Pantallas', 'refaccion'),
  ('Baterías', 'refaccion'),
  ('Flex y conectores', 'refaccion'),
  ('Herramienta de taller', 'herramienta'),
  ('Equipo de cómputo', 'equipo');
