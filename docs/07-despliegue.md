# 07 · Despliegue y mantenimiento (T12 – Sprint 4)

Se despliega con Docker: un contenedor para la aplicación (Node.js) y otro para PostgreSQL. Funciona en cualquier servidor Linux con Docker (VPS, servidor propio o una PC de la tienda).

## 1. Requisitos
- Servidor con **Docker** y **Docker Compose**.
- Un **dominio** (o IP) y **HTTPS** delante de la aplicación (ver sección 3). Sin HTTPS, las cookies de sesión seguras no funcionan.

## 2. Primera instalación
```bash
git clone https://github.com/ByteShadow0110/ProyectoArquitectura.git && cd ProyectoArquitectura
git checkout main
cp .env.prod.example .env.prod      # edita: DB_PASSWORD y SESSION_SECRET
docker compose -f docker-compose.prod.yml --env-file .env.prod up -d --build
```
Genera el `SESSION_SECRET` con:
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```
La base se crea sola con el esquema y los catálogos (roles, áreas, categorías), **sin usuarios de prueba**. Crea el primer administrador:
```bash
docker compose -f docker-compose.prod.yml --env-file .env.prod exec -e ADMIN_PASSWORD='UnaClaveLarga#2026' app \
  node scripts/crear-admin.js "Nombre" "Apellidos" correo@tienda.com
```
Entra al sistema con ese correo y cambia después las contraseñas desde **Usuarios y roles**. Comprueba que está vivo en `http://SERVIDOR:3000/health` (responde `{"status":"ok"}`).

## 3. HTTPS
Pon un proxy inverso con certificado delante del puerto 3000. Con **Caddy** (certificado automático) basta:
```
refacciones.tudominio.com {
    reverse_proxy localhost:3000
}
```
La aplicación ya confía en el proxy en producción. Si pruebas **solo por http** (sin dominio), pon `COOKIE_SECURE=false` en `.env.prod`; no lo dejes así en producción real.

## 4. Variables de entorno
| Variable | Qué es |
|----------|--------|
| `DB_USER`, `DB_PASSWORD`, `DB_NAME` | Credenciales de PostgreSQL (la contraseña es obligatoria) |
| `SESSION_SECRET` | Secreto de sesiones, largo y aleatorio (obligatorio; la app no arranca sin él) |
| `APP_PORT` | Puerto publicado (3000 por omisión) |
| `COOKIE_SECURE` | `true` con HTTPS (por omisión), `false` solo para pruebas por http |

`.env.prod` nunca se sube a Git.

## 5. Actualizar a una versión nueva
```bash
git pull origin main
docker compose -f docker-compose.prod.yml --env-file .env.prod up -d --build
```
Los datos se conservan (volumen `pgdata`). **Antes de actualizar, haz un respaldo.** Si una versión cambia el esquema, el README del sprint lo indica y se aplica con un script SQL antes de reiniciar (no uses `down -v`: borra los datos).

## 6. Respaldos (RNF-07)
```bash
./scripts/respaldo.sh
```
Guarda `respaldos/refaccionesmx-AAAA-MM-DD.sql.gz` y conserva los últimos 14. Para hacerlo cada noche a las 2:00 (cron):
```
0 2 * * * cd /ruta/al/proyecto && ./scripts/respaldo.sh
```
Copia esos archivos fuera del servidor (otro equipo o almacenamiento en la nube). El propio script imprime el comando para **restaurar**; prueba una restauración al menos una vez.

## 7. Operación
- **Ver registros:** `docker compose -f docker-compose.prod.yml logs -f app`
- **Reiniciar:** `docker compose -f docker-compose.prod.yml restart app`
- **Estado:** `docker compose -f docker-compose.prod.yml ps` (la app y la base tienen chequeo de salud y se reinician solas).

## 8. Plan de mantenimiento (opción 3 del presupuesto)
| Servicio | Frecuencia |
|----------|-----------|
| Respaldos de la base y copia externa | Diario |
| Actualizaciones de dependencias y seguridad | Mensual |
| Revisión de registros y espacio en disco | Mensual |
| Prueba de restauración de un respaldo | Trimestral |
| Soporte ante fallas | Respuesta en 48 h |
