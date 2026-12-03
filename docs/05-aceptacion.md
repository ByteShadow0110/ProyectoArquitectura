# 05 · Aceptación (T12 – Sprint 4)

Documento para que el cliente valide el sistema. Cada historia de usuario (HU) de `01-requisitos.md` tiene sus criterios de aceptación y el resultado de la prueba.

## 1. Cómo se probó
- **Automática (32 criterios):** `scripts/aceptacion.js` recorre las HU-01 a HU-10 contra la aplicación real y su base de datos, con los tres roles. Resultado de la última ejecución: **32/32 aprobados** (2026-12-03). Para repetirla:
  ```bash
  docker compose up -d && npm run dev          # en otra terminal:
  node scripts/aceptacion.js                   # BASE_URL=http://localhost:3000 por omisión
  ```
- **Unitarias e integración:** `npm test` → 100 pruebas aprobadas y ~96 % de cobertura en la lógica de negocio (meta: ≥ 70 %).
- **Con el cliente (pendiente):** la sesión de aceptación de la sección 4, donde el cliente repite los pasos él mismo.

## 2. Resultado por historia de usuario
| HU | Criterios de aceptación | Resultado automático | Validado por el cliente |
|----|-------------------------|:--------------------:|:-----------------------:|
| HU-01 Iniciar sesión | Válidas → dashboard · inválidas → mensaje genérico (no revela cuál falló) · sin sesión → login · acceso según rol | ✔ 4/4 | ☐ |
| HU-02 Usuarios y roles | Correo único · rol obligatorio · contraseña ≥ 8 caracteres · el usuario aparece al guardar | ✔ 4/4 | ☐ |
| HU-03 Registrar empleado | Obligatorios validados · aparece en la lista al guardar · el operativo no puede registrar | ✔ 3/3 | ☐ |
| HU-04 Buscar empleado | La búsqueda devuelve resultados · el expediente muestra los activos asignados | ✔ 2/2 | ☐ |
| HU-05 Registrar refacción | SKU único · stock ≥ 0 · modelos compatibles opcionales | ✔ 3/3 | ☐ |
| HU-06 Asignar herramienta | Solo activos disponibles · queda en bitácora · estado → asignado · el operativo no puede asignar | ✔ 4/4 | ☐ |
| HU-07 Solicitar herramienta | Queda *pendiente* · sin duplicados pendientes | ✔ 2/2 | ☐ |
| HU-08 Aprobar o rechazar | Aprobar crea la asignación · rechazar exige motivo · el operativo no puede aprobar | ✔ 4/4 | ☐ |
| HU-09 Alertas de stock bajo | El dashboard lista refacciones con stock ≤ mínimo · el operativo ve la versión básica | ✔ 2/2 | ☐ |
| HU-10 Reportes exportables | CSV con filtros por fecha · reporte por persona en pantalla · fechas inválidas rechazadas · solo admin/supervisor | ✔ 4/4 | ☐ |

La columna "Validado por el cliente" se marca durante la sesión de aceptación.

## 3. Objetivos del proyecto
| Objetivo | Estado | Evidencia |
|----------|--------|-----------|
| O1 Requisitos documentados y validados por escrito | Documentados; **falta la firma del cliente** | `01-requisitos.md` + sección 5 de este documento |
| O2 Sistema web con 4 módulos | Cumplido | Usuarios y roles, personas, activos (con asignaciones y solicitudes) y reportes |
| O3 Registrar o consultar en ≤ 2 min (antes ≥ 15) | **Por medir con el cliente** | Cronometrar los pasos de la sección 4 con una persona real |
| O4 ≥ 90 % de casos aprobados y ≥ 70 % de cobertura | Cumplido | 32/32 casos de aceptación (100 %) · 100 pruebas · ~96 % de cobertura en servicios |

## 4. Guion de la sesión de aceptación (≈ 40 min)
Usuarios de prueba, contraseña `Refacciones2026!`: `admin@tienda.com`, `ana.torres@tienda.com` (supervisora), `luis.ramos@tienda.com` (operativo).

1. **Supervisora:** registrar una persona nueva *(cronometrar para O3)* → registrar una refacción con SKU y stock *(cronometrar)* → asignar una herramienta.
2. **Operativo:** buscar a una persona y abrir su expediente *(cronometrar)* → solicitar una herramienta.
3. **Supervisora:** aprobar una solicitud y rechazar otra con motivo.
4. **Administrador:** crear un usuario → revisar el dashboard → generar el reporte de movimientos y exportarlo a CSV.
5. El cliente anota observaciones y cambios pedidos.

| Paso | Tiempo medido | Meta |
|------|---------------|------|
| Registrar una persona | ___ min | ≤ 2 |
| Registrar un activo | ___ min | ≤ 2 |
| Consultar un expediente | ___ min | ≤ 2 |

## 5. Acta de aceptación
Se confirma que el sistema RefaccionesMX cumple las historias de usuario HU-01 a HU-10 descritas arriba y que el cliente validó por escrito la lista de requisitos, áreas, categorías y reportes (sección 9 de `01-requisitos.md`).

Observaciones: ______________________________________________________________

| Cliente | Equipo de desarrollo |
|---------|----------------------|
| Nombre: ____________________ | Oscar Uriel Montañez Cuevas |
| Firma: ______________________ | Christian Alexander Hernández Palacios |
| Fecha: ______________________ | Jorge Guzmán Ayala |
