# 06 · Manual de usuario y capacitación (T12 – Sprint 4)

Sistema **RefaccionesMX**: personal, inventario, asignaciones, solicitudes y reportes de la tienda. Se usa desde el navegador (Chrome, Edge o Firefox), en computadora o celular.

## 1. Lo básico (todos los roles)
- **Entrar:** abre la dirección del sistema, escribe tu correo y contraseña. Si fallan, el mensaje no dice cuál dato estaba mal (por seguridad).
- **Menú:** a la izquierda (☰ lo oculta o muestra). Cada rol ve solo lo que le corresponde.
- **Salir:** ícono de salida arriba a la derecha. La sesión se cierra sola tras 8 horas.
- **Buscar:** en Personas y Activos escribe en el buscador y pulsa *Filtrar*.

| Qué puedes hacer | Administrador | Supervisor | Operativo |
|------------------|:---:|:---:|:---:|
| Consultar personas y activos | ✔ | ✔ (personas: solo su área) | ✔ |
| Alta y edición de personas y activos | ✔ | ✔ | ✘ |
| Asignar y devolver activos | ✔ | ✔ | ✘ |
| Pedir una herramienta o equipo | ✔ | ✔ | ✔ |
| Aprobar o rechazar solicitudes | ✔ | ✔ | ✘ |
| Dashboard | Completo | Completo | Básico |
| Reportes y exportar | ✔ | ✔ | ✘ |
| Usuarios y roles | ✔ | ✘ | ✘ |

## 2. Operativo (vendedor o técnico)
**Pedir una herramienta o equipo**
1. Menú **Solicitudes** → **Nueva solicitud**.
2. Elige el activo (solo aparecen los disponibles) y escribe el motivo → **Enviar solicitud**.
3. En **Solicitudes** ves el estado: *Pendiente*, *Aprobada* o *Rechazada* (con la razón).

**Consultar**
- **Activos:** busca por SKU, nombre o modelo y abre la ficha para ver stock, estado y movimientos.
- **Personas:** abre un expediente para ver qué activos tiene a su cargo.
- **Dashboard:** muestra los activos disponibles, los que tienes a tu cargo y tus solicitudes.

*Las refacciones (pantallas, baterías…) no se piden por solicitud: el supervisor registra su salida de stock.*

## 3. Supervisor
**Aprobar o rechazar solicitudes**
1. **Solicitudes** (abre en *Pendientes*).
2. **Aprobar** crea la asignación y marca el activo como *Asignado*.
3. **Rechazar**: escribe el motivo (obligatorio) y pulsa *Rechazar*; el solicitante lo verá.

**Registrar un empleado:** **Personas → Nueva persona** → nombre, apellidos, área, fecha de ingreso (obligatorios) → **Guardar**. Solo puedes gestionar personas de tu área. **Dar de baja** conserva el historial; no se puede si la persona tiene activos asignados.

**Registrar o actualizar inventario**
- **Activos → Nuevo activo:** SKU único, nombre, categoría; en refacciones, stock inicial, stock mínimo y modelos compatibles.
- **Entradas y salidas:** en la ficha del activo, *Movimiento de stock* (entrada, salida o ajuste con motivo). El stock nunca queda negativo.
- **Alerta:** cuando el stock es menor o igual al mínimo aparece en rojo y en el dashboard.

**Asignar y devolver:** en la ficha de una herramienta o equipo *Disponible*, elige la persona → **Asignar**. Para devolverlo, **Registrar devolución**. Todo queda en la bitácora.

**Reportes:** menú **Reportes** → tipo (activos por estado, asignaciones por persona, movimientos por fecha, stock bajo), filtros → **Generar**. **CSV** abre en Excel; **Imprimir / PDF** permite guardar como PDF.

## 4. Administrador
Todo lo del supervisor (sin límite de área), más **Usuarios y roles**:
1. **Usuarios y roles → Nuevo usuario:** persona, correo único, contraseña (mínimo 8 caracteres) y rol.
2. Para suspender el acceso de alguien, desactiva su usuario; no se borra.
3. Un supervisor debe estar ligado a una persona con área; un operativo necesita estar ligado a una persona para poder solicitar.

## 5. Preguntas frecuentes
- **No puedo dar de baja un activo o una persona.** Tiene asignaciones vigentes: registra primero la devolución.
- **No aparece un activo al solicitar.** Solo se piden herramientas y equipos *disponibles*.
- **"Tu usuario no está asociado a una persona".** Pide al administrador que ligue tu usuario a tu ficha de persona.
- **Olvidé mi contraseña.** El administrador la restablece al editar tu usuario.

## 6. Plan de capacitación (2 sesiones de ≈ 1 hora)
| Sesión | Para quién | Contenido | Práctica |
|--------|-----------|-----------|----------|
| 1 · Operación diaria | Operativos y supervisores | Entrar, buscar, solicitar, aprobar/rechazar, movimientos de stock, asignar/devolver | Cada asistente pide y devuelve una herramienta |
| 2 · Administración y reportes | Administrador y supervisores | Usuarios y roles, dashboard, reportes y exportación, respaldos | Crear un usuario y exportar un reporte |

Al cierre: entregar este manual, resolver dudas y registrar asistentes. Soporte inicial: ver el plan en `07-despliegue.md`.
