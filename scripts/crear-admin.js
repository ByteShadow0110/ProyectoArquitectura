#!/usr/bin/env node
// Crea el primer administrador (y su persona) en una base recién desplegada.
// Uso:  node scripts/crear-admin.js "Nombre" "Apellidos" correo@tienda.com
//       (la contraseña se pide por ADMIN_PASSWORD; mínimo 8 caracteres)
//   Docker: docker compose -f docker-compose.prod.yml exec -e ADMIN_PASSWORD='...' app node scripts/crear-admin.js "Nombre" "Apellidos" correo@tienda.com
const bcrypt = require('bcryptjs');
const env = require('../src/config/env');
const db = require('../src/config/db');

(async () => {
  const [nombre, apellidos, correo] = process.argv.slice(2);
  const password = process.env.ADMIN_PASSWORD || '';
  if (!nombre || !apellidos || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo || '')) {
    console.error('Uso: ADMIN_PASSWORD=... node scripts/crear-admin.js "Nombre" "Apellidos" correo@tienda.com');
    process.exit(1);
  }
  if (password.length < 8) {
    console.error('Define ADMIN_PASSWORD con al menos 8 caracteres.');
    process.exit(1);
  }
  const hash = await bcrypt.hash(password, env.bcryptRounds);
  try {
    const { rows } = await db.pool.query('SELECT 1 FROM usuarios WHERE lower(correo) = lower($1)', [correo]);
    if (rows.length) throw new Error(`Ya existe un usuario con el correo ${correo}.`);
    await db.withTransaction(async (c) => {
      const area = await c.query(`SELECT id FROM areas WHERE nombre = 'Administración'`);
      const persona = await c.query(
        `INSERT INTO personas (nombre, apellidos, correo, puesto, area_id) VALUES ($1, $2, $3, 'Administrador', $4) RETURNING id`,
        [nombre, apellidos, correo, area.rows[0] && area.rows[0].id]);
      await c.query(
        `INSERT INTO usuarios (persona_id, correo, password_hash, rol_id) VALUES ($1, $2, $3, (SELECT id FROM roles WHERE nombre = 'admin'))`,
        [persona.rows[0].id, correo, hash]);
    });
    console.log(`Administrador creado: ${correo}`);
  } catch (err) {
    console.error(`No se pudo crear el administrador: ${err.message}`);
    process.exitCode = 1;
  } finally {
    await db.pool.end();
  }
})();
