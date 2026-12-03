#!/usr/bin/env node
// Pruebas de aceptación (T12): recorre las historias HU-01…HU-10 contra la app en ejecución.
// Requiere la base con los datos de prueba (db/seeds/01_seed.sql) y la app arriba.
// Uso:  BASE_URL=http://localhost:3000 node scripts/aceptacion.js
// Crea registros con sufijo único; se puede ejecutar varias veces.
const BASE = process.env.BASE_URL || 'http://localhost:3000';
const PASS = process.env.SEED_PASSWORD || 'Refacciones2026!';
const sfx = Date.now().toString().slice(-6);

class Client {
  constructor() { this.cookies = {}; }
  async req(method, path, form) {
    const headers = { cookie: Object.entries(this.cookies).map(([k, v]) => `${k}=${v}`).join('; ') };
    let body;
    if (form) { headers['content-type'] = 'application/x-www-form-urlencoded'; body = new URLSearchParams(form).toString(); }
    const res = await fetch(BASE + path, { method, headers, body, redirect: 'manual' });
    for (const c of res.headers.getSetCookie()) { const [kv] = c.split(';'); const i = kv.indexOf('='); this.cookies[kv.slice(0, i)] = kv.slice(i + 1); }
    return { status: res.status, location: res.headers.get('location'), type: res.headers.get('content-type') || '', text: await res.text() };
  }
  get(path) { return this.req('GET', path); }
  async post(path, form, from = path) {
    const page = await this.get(from);
    const m = page.text.match(/name="_csrf" value="([a-f0-9]+)"/);
    return this.req('POST', path, { _csrf: m && m[1], ...form });
  }
  async login(correo, password = PASS) {
    const page = await this.get('/login');
    const csrf = page.text.match(/name="_csrf" value="([a-f0-9]+)"/)[1];
    return this.req('POST', '/login', { _csrf: csrf, correo, password });
  }
}

const results = [];
function check(hu, desc, ok, detail = '') {
  results.push({ hu, desc, ok: !!ok });
  console.log(`${ok ? '✔' : '✘'} ${hu}  ${desc}${ok ? '' : `  ← ${detail}`}`);
}
const idFrom = (html, base, re) => { const m = html.match(new RegExp(`href="/${base}/(\\d+)"${re || ''}`)); return m && m[1]; };

(async () => {
  const admin = new Client(); const sup = new Client(); const op = new Client(); const anon = new Client();

  // HU-01 · Iniciar sesión según rol
  let r = await anon.login('ana.torres@tienda.com', 'mala');
  const msgBadPass = /Credenciales incorrectas\./.test(r.text);
  r = await anon.login('noexiste@tienda.com', 'mala');
  check('HU-01', 'Credenciales inválidas → mensaje genérico (igual si falla el correo o la contraseña)', r.status === 401 && msgBadPass && /Credenciales incorrectas\./.test(r.text), `status ${r.status}`);
  r = await admin.login('admin@tienda.com');
  check('HU-01', 'Credenciales válidas → dashboard', r.status === 302 && r.location === '/dashboard', `${r.status} ${r.location}`);
  await sup.login('ana.torres@tienda.com'); await op.login('luis.ramos@tienda.com');
  check('HU-01', 'Sin sesión se redirige al login', (await new Client().get('/activos')).location === '/login');
  check('HU-01', 'Rol operativo no ve Usuarios (403) y admin sí (200)', (await op.get('/usuarios')).status === 403 && (await admin.get('/usuarios')).status === 200);

  // HU-02 · Admin crea usuarios con rol
  const form = await admin.get('/usuarios/nuevo');
  const rolOp = (form.text.match(/<option value="(\d+)"[^>]*>\s*Operativo/i) || [])[1];
  const correoNuevo = `prueba${sfx}@tienda.com`;
  r = await admin.post('/usuarios', { correo: correoNuevo, password: 'corta', rol_id: rolOp || '' }, '/usuarios/nuevo');
  check('HU-02', 'Contraseña < 8 caracteres es rechazada', r.status === 400 && /al menos 8/.test(r.text), `status ${r.status}`);
  r = await admin.post('/usuarios', { correo: correoNuevo, password: 'ClaveSegura1', rol_id: '' }, '/usuarios/nuevo');
  check('HU-02', 'El rol es obligatorio', r.status === 400 && /Selecciona un rol/.test(r.text), `status ${r.status}`);
  r = await admin.post('/usuarios', { correo: 'admin@tienda.com', password: 'ClaveSegura1', rol_id: rolOp }, '/usuarios/nuevo');
  check('HU-02', 'El correo debe ser único', r.status === 400 && /Ya existe/.test(r.text), `status ${r.status}`);
  r = await admin.post('/usuarios', { correo: correoNuevo, password: 'ClaveSegura1', rol_id: rolOp, activo: 'on' }, '/usuarios/nuevo');
  check('HU-02', 'Usuario válido se crea y aparece en el listado', r.status === 302 && (await admin.get(`/usuarios?q=${sfx}`)).text.includes(correoNuevo), `status ${r.status}`);

  // HU-03 · Supervisor registra un empleado
  const nombre = `Prueba${sfx}`;
  const taller = (await sup.get('/personas/nueva')).text.match(/<option value="(\d+)"[^>]*selected/);
  const area = taller && taller[1];
  r = await sup.post('/personas', { nombre: '', apellidos: '', area_id: '', fecha_ingreso: '' }, '/personas/nueva');
  check('HU-03', 'Campos obligatorios validados antes de guardar', r.status === 400 && /obligatorio/.test(r.text), `status ${r.status}`);
  r = await sup.post('/personas', { nombre, apellidos: 'Aceptación', correo: `p${sfx}@tienda.com`, telefono: '55 1234 5678', puesto: 'Técnico', area_id: area, fecha_ingreso: '2026-01-15' }, '/personas/nueva');
  check('HU-03', 'Empleado válido se guarda y aparece en la lista', r.status === 302 && (await sup.get(`/personas?q=${nombre}`)).text.includes(nombre), `status ${r.status}`);
  check('HU-03', 'El operativo no puede registrar empleados (403)', (await op.get('/personas/nueva')).status === 403);

  // HU-04 · Operativo busca empleado y ve sus activos
  const busq = await op.get('/personas?q=Ana');
  const anaId = idFrom(busq.text, 'personas');
  check('HU-04', 'La búsqueda por nombre devuelve resultados', busq.status === 200 && !!anaId && /Ana/.test(busq.text));
  const exp = await op.get(`/personas/${anaId}`);
  check('HU-04', 'El expediente muestra las asignaciones', exp.status === 200 && /Activos asignados/.test(exp.text) && /HER-014/.test(exp.text));

  // HU-05 · Supervisor registra refacción con SKU y stock
  const sku = `ACP-${sfx}`;
  const cats = (await sup.get('/activos/nuevo')).text;
  const catRef = (cats.match(/<option value="(\d+)"[^>]*>Pantallas/) || [])[1];
  r = await sup.post('/activos', { codigo: 'PAN-IP11', nombre: 'Dup', categoria_id: catRef }, '/activos/nuevo');
  check('HU-05', 'El SKU debe ser único', r.status === 400 && /Ya existe/.test(r.text), `status ${r.status}`);
  r = await sup.post('/activos', { codigo: sku, nombre: 'X', categoria_id: catRef, stock: '-3' }, '/activos/nuevo');
  check('HU-05', 'El stock debe ser ≥ 0', r.status === 400 && /stock/i.test(r.text), `status ${r.status}`);
  r = await sup.post('/activos', { codigo: sku, nombre: `Pantalla prueba ${sfx}`, categoria_id: catRef, stock: '3', stock_minimo: '5', modelos_compatibles: 'Modelo X', costo: '500' }, '/activos/nuevo');
  const refId = r.location && r.location.split('/').pop();
  check('HU-05', 'Refacción válida se registra (con modelos compatibles opcionales)', r.status === 302 && /^\d+$/.test(refId), `status ${r.status}`);

  // HU-06 · Asignar una herramienta
  const catHer = (cats.match(/<option value="(\d+)"[^>]*>Herramienta de taller/) || [])[1];
  r = await sup.post('/activos', { codigo: `HER-${sfx}`, nombre: `Herramienta prueba ${sfx}`, categoria_id: catHer, costo: '100' }, '/activos/nuevo');
  const herId = r.location.split('/').pop();
  const personaPrueba = idFrom((await sup.get(`/personas?q=${nombre}`)).text, 'personas');
  r = await sup.post(`/activos/${herId}/asignar`, { persona_id: personaPrueba, nota: 'aceptación' }, `/activos/${herId}`);
  const det = await sup.get(`/activos/${herId}`);
  check('HU-06', 'Se asigna un activo disponible: estado → Asignado', r.status === 302 && />Asignado</.test(det.text));
  check('HU-06', 'Queda registrado en la bitácora', /Asignación/.test(det.text) && /aceptación/.test(det.text));
  await sup.post(`/activos/${herId}/asignar`, { persona_id: personaPrueba }, `/activos/${herId}`);
  check('HU-06', 'No se puede asignar un activo que ya está asignado', /no está disponible/.test((await sup.get(`/activos/${herId}`)).text));
  check('HU-06', 'El operativo no puede asignar (403)', (await op.post(`/activos/${herId}/asignar`, { persona_id: personaPrueba }, '/activos')).status === 403);
  await sup.post(`/activos/${herId}/devolver`, {}, `/activos/${herId}`);

  // HU-07 · Operativo solicita una herramienta
  r = await op.post('/solicitudes', { activo_id: herId, motivo: 'Reparación de prueba' }, '/solicitudes/nueva');
  const lista = await op.get('/solicitudes?estado=pendiente');
  check('HU-07', 'La solicitud queda en estado Pendiente', r.status === 302 && />Pendiente</.test(lista.text) && /Reparación de prueba/.test(lista.text), `status ${r.status}`);
  r = await op.post('/solicitudes', { activo_id: herId, motivo: 'Otra' }, '/solicitudes/nueva');
  check('HU-07', 'No se permite duplicar una solicitud pendiente', r.status === 400 && /pendiente/.test(r.text), `status ${r.status}`);

  // HU-08 · Supervisor aprueba / rechaza
  const pend = await sup.get('/solicitudes?estado=pendiente');
  const solId = (pend.text.match(new RegExp(`/solicitudes/(\\d+)/aprobar`)) || [])[1];
  const filas = pend.text.split('<tr>').find((f) => f.includes('Reparación de prueba')) || '';
  const miSol = (filas.match(/\/solicitudes\/(\d+)\/aprobar/) || [])[1] || solId;
  r = await sup.post(`/solicitudes/${miSol}/rechazar`, { motivo: '' }, '/solicitudes');
  check('HU-08', 'Al rechazar se exige el motivo', /motivo del rechazo es obligatorio/.test((await sup.get('/solicitudes')).text));
  check('HU-08', 'El operativo no puede aprobar (403)', (await op.post(`/solicitudes/${miSol}/aprobar`, {}, '/solicitudes')).status === 403);
  await sup.post(`/solicitudes/${miSol}/aprobar`, {}, '/solicitudes');
  const det2 = await sup.get(`/activos/${herId}`);
  check('HU-08', 'Al aprobar se crea la asignación (activo → Asignado)', />Asignado</.test(det2.text) && /Solicitud #\d+ aprobada/.test(det2.text));
  await sup.post(`/activos/${herId}/devolver`, {}, `/activos/${herId}`);
  await op.post('/solicitudes', { activo_id: herId, motivo: 'Para rechazar' }, '/solicitudes/nueva');
  const p2 = await sup.get('/solicitudes?estado=pendiente');
  const rej = ((p2.text.split('<tr>').find((f) => f.includes('Para rechazar')) || '').match(/\/solicitudes\/(\d+)\/aprobar/) || [])[1];
  await sup.post(`/solicitudes/${rej}/rechazar`, { motivo: 'No hay disponibilidad' }, '/solicitudes');
  check('HU-08', 'Al rechazar con motivo, queda Rechazada y se muestra el motivo', /No hay disponibilidad/.test((await sup.get('/solicitudes?estado=rechazada')).text));

  // HU-09 · Alertas de stock bajo
  const dash = await admin.get('/dashboard');
  check('HU-09', 'El dashboard lista las refacciones con stock ≤ mínimo', /Stock bajo/.test(dash.text) && dash.text.includes(`Pantalla prueba ${sfx}`));
  check('HU-09', 'El operativo ve el dashboard básico (sin lista de stock bajo)', !/Stock bajo/.test((await op.get('/dashboard')).text));

  // HU-10 · Reportes exportables
  const hoy = new Date().toISOString().slice(0, 10);
  const csv = await admin.get(`/reportes/csv?tipo=movimientos&desde=${hoy}&hasta=${hoy}`);
  check('HU-10', 'Descarga CSV con filtros por fecha', csv.status === 200 && /text\/csv/.test(csv.type) && csv.text.includes('Fecha,Código') && csv.text.includes(sku));
  const rep = await sup.get('/reportes?tipo=asignaciones');
  check('HU-10', 'Reporte de asignaciones por persona en pantalla', rep.status === 200 && /Asignaciones por persona/.test(rep.text));
  check('HU-10', 'Filtro de fechas inválido es rechazado', (await admin.get('/reportes?tipo=movimientos&desde=2026-12-01&hasta=2026-11-01')).status === 400);
  check('HU-10', 'El operativo no puede ver reportes (403)', (await op.get('/reportes')).status === 403);

  const fallos = results.filter((x) => !x.ok).length;
  console.log(`\n${results.length - fallos}/${results.length} criterios aprobados${fallos ? ` · ${fallos} con fallo` : ''}`);
  process.exit(fallos ? 1 : 0);
})().catch((e) => { console.error('Error al ejecutar:', e.message); process.exit(2); });
