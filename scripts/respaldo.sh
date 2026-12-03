#!/usr/bin/env bash
# Respaldo de la base de datos (RNF-07). Genera respaldos/refaccionesmx-AAAA-MM-DD.sql.gz y conserva los últimos 14.
# Uso (desde la carpeta del proyecto):  ./scripts/respaldo.sh
# Programarlo a diario (cron):          0 2 * * * cd /ruta/al/proyecto && ./scripts/respaldo.sh
set -euo pipefail
cd "$(dirname "$0")/.."
mkdir -p respaldos
ARCHIVO="respaldos/refaccionesmx-$(date +%F).sql.gz"
docker compose -f docker-compose.prod.yml exec -T db sh -c 'pg_dump -U "$POSTGRES_USER" "$POSTGRES_DB"' | gzip > "$ARCHIVO"
ls -1t respaldos/refaccionesmx-*.sql.gz | tail -n +15 | xargs -r rm --
echo "Respaldo guardado en $ARCHIVO"
echo "Restaurar:  gunzip -c $ARCHIVO | docker compose -f docker-compose.prod.yml exec -T db sh -c 'psql -U \"\$POSTGRES_USER\" \"\$POSTGRES_DB\"'"
