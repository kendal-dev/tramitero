# Tramitero V1 — Tareas de implementación

Las tareas están ordenadas para que el proyecto compile después de cada una.
La condición de salida de la V1 es: `npm run build` pasa, se abre en el
navegador, se carga un trámite con dos respuestas, y el panel "Empujá esto hoy"
señala el más estancado.

---

## Tarea 1 — Tipos e interfaces del dominio

- [ ] Crear `src/lib/tipos.ts` con:
  - `TipoTramite`, `CanalContacto`, `EstadoSemaforo` como union types
  - Interfaces `Respuesta` y `Tramite` exactamente como están en el diseño
  - Mapas de etiquetas en español para `TipoTramite`, `CanalContacto`, `EstadoSemaforo`
- [ ] Eliminar cualquier `src/types.ts` que exista (los tipos viven únicamente en `lib/tipos.ts`)

## Tarea 2 — Storage

- [ ] Crear `src/lib/storage.ts` con `cargarTramites`, `guardarTramites`, `generarId`
- [ ] `cargarTramites` devuelve `[]` tanto si localStorage está vacío como si el JSON está corrupto
- [ ] Sin `console.log`

## Tarea 3 — Cálculos puros

- [ ] Crear `src/lib/calculos.ts` con todas las funciones del diseño
- [ ] `diasDesde(fecha, ahora)`: diferencia en días, entero inferior
- [ ] `fechaUltimaActividad(tramite)`: última respuesta o fecha de solicitud
- [ ] `estaResuelto(tramite)`: verdadero si alguna `Respuesta` tiene `resuelve: true`
- [ ] `calcularSemaforo(tramite, ahora)`: implementa exactamente REQ-3.1 a REQ-3.8
- [ ] `tramiteMasEstancado(tramites, ahora)`: rojo primero, luego más días, luego más antiguo; `undefined` si vacío o todos resueltos
- [ ] `ordenarPorUrgencia(tramites, ahora)`: rojos, amarillos, verdes, resueltos; dentro de cada grupo más días primero
- [ ] `generarResumenTexto(tramite)`: texto plano para portapapeles según REQ-7.3
- [ ] Ninguna función llama a `new Date()` internamente

## Tarea 4 — Componentes base

- [ ] `src/components/BadgeSemaforo.tsx`: `{ estado: EstadoSemaforo }` → span con color según estado
- [ ] `src/components/TarjetaTramite.tsx`: recibe `tramite`, `semaforo` y `alSeleccionar`; muestra título, institución, semáforo, días sin respuesta; sin llamadas a `calcularSemaforo`

## Tarea 5 — Formulario de trámite

- [ ] `src/components/FormularioTramite.tsx`: todos los campos del REQ-1
- [ ] Campos obligatorios: `titulo`, `institucion`, `fechaSolicitud`; error visible si falta alguno
- [ ] Dropdown tipo con las 5 opciones exactas del REQ-1.3
- [ ] Dropdown canal con las 4 opciones exactas del REQ-1.4
- [ ] `plazoPrometidoDias` es número entero positivo o vacío
- [ ] Al validar, si hay errores no llama al callback `alGuardar`

## Tarea 6 — Formulario de respuesta

- [ ] `src/components/FormularioRespuesta.tsx`: campos texto, nombreAutor, cargoAutor, fecha, resuelve
- [ ] `nombreAutor` vacío → rechazar con error visible (REQ-2.2)
- [ ] `fecha` vacía → rechazar con error visible (REQ-2.3)
- [ ] Al rechazar, no llama al callback `alGuardar` ni modifica nada
- [ ] Checkbox o toggle para `resuelve`

## Tarea 7 — Timeline

- [ ] `src/components/TimelineTramite.tsx`: solicitud como primer nodo, respuestas en orden cronológico
- [ ] Cada nodo muestra fecha en `dd/MM/yyyy`, autor, cargo y texto
- [ ] Nodo de respuesta con `resuelve: true` tiene distinción visual
- [ ] Si no hay respuestas, muestra un estado vacío explícito

## Tarea 8 — Panel "Empujá esto hoy"

- [ ] `src/components/PanelEmpuja.tsx`: recibe `tramite: Tramite` y `diasSinRespuesta: number`
- [ ] Muestra título, nombre del último interlocutor, días transcurridos
- [ ] Título fijo: "Empujá esto hoy"
- [ ] Si `tramite` es `undefined` (todos resueltos o sin trámites), el componente no se renderiza

## Tarea 9 — Gráfico y contadores

- [ ] `src/components/ContadoresDashboard.tsx`: cuatro contadores del REQ-4.1; datos calculados con `calcularSemaforo`
- [ ] `src/components/GraficoEstados.tsx`: `BarChart` de Recharts con conteo por estado de semáforo; datos transformados en el componente a partir de `calcularSemaforo` aplicado a cada trámite

## Tarea 10 — App.tsx y navegación

- [ ] Estado raíz en `App.tsx`: `tramites`, `vistaActual`, `idSeleccionado`
- [ ] Inicializar `tramites` con `cargarTramites()`
- [ ] Cada mutación llama a `guardarTramites` inmediatamente después de `setTramites`
- [ ] Renderizado condicional según `vistaActual`: dashboard, nuevo-tramite, detalle-tramite
- [ ] Pasar `new Date()` como `ahora` a todos los componentes y funciones que lo necesiten, una sola vez en `App.tsx`

## Tarea 11 — Vista dashboard

- [ ] Componer `ContadoresDashboard`, `GraficoEstados`, `PanelEmpuja` y lista de `TarjetaTramite`
- [ ] Lista ordenada con `ordenarPorUrgencia`
- [ ] `PanelEmpuja` recibe el resultado de `tramiteMasEstancado`
- [ ] Estado vacío (REQ-4.4) cuando `tramites.length === 0`
- [ ] Botón "Nuevo trámite" navega a `'nuevo-tramite'`

## Tarea 12 — Vista detalle del trámite

- [ ] Mostrar datos del trámite: título, institución, tipo, canal, receptor, fecha
- [ ] `TimelineTramite` con todas las respuestas
- [ ] Botón "Registrar respuesta" muestra `FormularioRespuesta` inline
- [ ] Al guardar respuesta válida: actualizar estado, llamar `guardarTramites`, cerrar formulario
- [ ] Si la respuesta tiene `resuelve: true`, el trámite pasa a resuelto automáticamente (derivado)
- [ ] Botón "Copiar resumen": intenta `navigator.clipboard.writeText`; si falla, muestra `<textarea>` con el texto; confirmación visual 2 segundos (REQ-7.4, REQ-7.5)

## Tarea 13 — Exportar JSON

- [ ] Botón "Exportar todo" en el dashboard
- [ ] Descarga `tramitero-export-YYYY-MM-DD.json` con todos los trámites (REQ-7.1, REQ-7.2)
- [ ] Usar `Blob` + `URL.createObjectURL` + `<a>` programático

## Tarea 14 — Verificación final

- [ ] `npm run build` pasa sin errores de TypeScript
- [ ] No hay `console.log` en el código
- [ ] No hay `any` en ningún archivo de `src/`
- [ ] No hay ninguna llamada a `localStorage` fuera de `src/lib/storage.ts`
- [ ] No hay ninguna llamada a `new Date()` dentro de `src/lib/calculos.ts`
- [ ] El criterio de éxito de la V1 se cumple: se carga un trámite con dos respuestas y el panel "Empujá esto hoy" señala el más estancado con el nombre correcto
