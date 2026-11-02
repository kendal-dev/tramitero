# Tramitero V1 — Diseño técnico

## 1. Arquitectura general

Aplicación React de página única sin backend ni red. Todo el estado persiste
en `localStorage` a través de un único módulo (`src/lib/storage.ts`). Ningún
componente toca `localStorage` directamente.

```
src/
  lib/
    tipos.ts      Interfaces y tipos del dominio
    calculos.ts   Funciones puras — semáforo, orden, resumen
    storage.ts    Único punto de contacto con localStorage
  components/
    BadgeSemaforo.tsx
    ContadoresDashboard.tsx
    FormularioRespuesta.tsx
    FormularioTramite.tsx
    GraficoEstados.tsx
    PanelEmpuja.tsx
    TarjetaTramite.tsx
    TimelineTramite.tsx
  App.tsx         Estado raíz, composición, navegación
  main.tsx
  index.css
```

La navegación es un `useState<Vista>` en `App.tsx`. No hay router externo.
`App.tsx` crea `new Date()` una sola vez por render y lo pasa hacia abajo como
`ahora: Date` a todo componente o función que lo necesite.

---

## 2. Modelo de datos — `src/lib/tipos.ts`

### 2.1 Tipos primitivos

```ts
type TipoTramite =
  | 'inscripcion'
  | 'homologacion'
  | 'beca'
  | 'titulacion'
  | 'otro'

type CanalContacto =
  | 'presencial'
  | 'email'
  | 'whatsapp'
  | 'plataforma'

type EstadoSemaforo =
  | 'verde'
  | 'amarillo'
  | 'rojo'
  | 'resuelto'
```

### 2.2 Respuesta

```ts
interface Respuesta {
  id: string           // generado por generarId(), inmutable
  texto: string
  nombreAutor: string  // OBLIGATORIO — rechazo técnico si vacío (REQ-2.2)
  cargoAutor: string
  fecha: string        // ISO 8601, OBLIGATORIO — rechazo técnico si vacío (REQ-2.3)
  resuelve: boolean    // si true, el trámite queda resuelto (derivado, no almacenado en Tramite)
}
```

### 2.3 Tramite

```ts
interface Tramite {
  id: string                  // generado por generarId(), inmutable (REQ-1.6)
  titulo: string              // OBLIGATORIO
  institucion: string         // OBLIGATORIO
  tipo: TipoTramite
  descripcion: string
  nombreReceptor: string      // a quién se le pidió
  cargoReceptor: string
  canal: CanalContacto
  fechaSolicitud: string      // ISO 8601, OBLIGATORIO
  plazoPrometidoDias?: number // entero positivo; ausente = sin plazo (REQ-1.5)
  respuestas: Respuesta[]     // orden de inserción; vacío al crear
  creadoEn: string            // ISO 8601, se asigna al guardar, nunca cambia
}
```

### 2.4 Tipos auxiliares para navegación y estado UI

```ts
type Vista = 'dashboard' | 'nuevo-tramite' | 'detalle-tramite'

interface DatosNuevoTramite
  extends Omit<Tramite, 'id' | 'respuestas' | 'creadoEn'> {}

interface DatosNuevaRespuesta
  extends Omit<Respuesta, 'id'> {}
```

### 2.5 Mapas de etiquetas (para la UI)

```ts
const ETIQUETAS_TIPO: Record<TipoTramite, string> = {
  inscripcion:  'Inscripción',
  homologacion: 'Homologación',
  beca:         'Beca',
  titulacion:   'Titulación',
  otro:         'Otro',
}

const ETIQUETAS_CANAL: Record<CanalContacto, string> = {
  presencial: 'Presencial',
  email:      'Email',
  whatsapp:   'WhatsApp',
  plataforma: 'Plataforma',
}

const ETIQUETAS_SEMAFORO: Record<EstadoSemaforo, string> = {
  verde:    'Al día',
  amarillo: 'Demorado',
  rojo:     'Urgente',
  resuelto: 'Resuelto',
}
```

---

## 3. Diagrama de relaciones

```
┌─────────────────────────────────────────────────┐
│  Tramite                                        │
│─────────────────────────────────────────────────│
│  id              string   (PK, inmutable)       │
│  titulo          string                         │
│  institucion     string                         │
│  tipo            TipoTramite                    │
│  descripcion     string                         │
│  nombreReceptor  string                         │
│  cargoReceptor   string                         │
│  canal           CanalContacto                  │
│  fechaSolicitud  string  (ISO 8601)             │
│  plazoPrometidoDias?  number                    │
│  creadoEn        string  (ISO 8601, inmutable)  │
│                                                 │
│  respuestas      Respuesta[]  ──────────────┐   │
└─────────────────────────────────────────────┼───┘
                         1                   │
                         │  contiene 0..n    │
                         ▼                   │
             ┌───────────────────────────┐   │
             │  Respuesta                │◄──┘
             │───────────────────────────│
             │  id           string (PK) │
             │  texto        string      │
             │  nombreAutor  string  ★   │
             │  cargoAutor   string      │
             │  fecha        string  ★   │
             │  resuelve     boolean     │
             └───────────────────────────┘
                  ★ = campo obligatorio con rechazo técnico
```

**Cardinalidad:** un `Tramite` tiene exactamente un array `respuestas`.
Una `Respuesta` pertenece a exactamente un `Tramite` (la relación está
modelada por contención, no por foreign key).

**Estado derivado:** `estaResuelto(tramite)` es `tramite.respuestas.some(r => r.resuelve)`.
No existe un campo `resuelto: boolean` en `Tramite` para evitar estado
redundante que pueda quedar inconsistente.

---

## 4. Cálculos puros — `src/lib/calculos.ts`

Todas las funciones reciben `ahora: Date` como parámetro explícito.
Ninguna llama a `new Date()` ni a `Date.now()` internamente.
Ninguna lee ni escribe `localStorage`. Sin efectos secundarios.

### Firmas completas

```ts
/**
 * Días entre `fecha` (ISO 8601) y `ahora`, truncados al entero inferior.
 * Devuelve 0 si `ahora` es anterior a `fecha`.
 */
function diasDesde(fecha: string, ahora: Date): number

/**
 * Fecha ISO 8601 de la última respuesta del trámite,
 * o `tramite.fechaSolicitud` si no hay respuestas.
 */
function fechaUltimaActividad(tramite: Tramite): string

/**
 * Verdadero si alguna Respuesta del trámite tiene resuelve === true.
 */
function estaResuelto(tramite: Tramite): boolean

/**
 * Estado del semáforo según las siguientes reglas (en orden de precedencia):
 *  1. Si estaResuelto(tramite) → 'resuelto'
 *  2. Si plazoPrometidoDias está definido y
 *     diasDesde(fechaSolicitud, ahora) > plazoPrometidoDias → 'rojo'
 *  3. Si diasDesde(fechaUltimaActividad, ahora) > 20 → 'rojo'
 *  4. Si diasDesde(fechaUltimaActividad, ahora) >= 7 → 'amarillo'
 *  5. → 'verde'
 */
function calcularSemaforo(tramite: Tramite, ahora: Date): EstadoSemaforo

/**
 * Peso numérico de urgencia para ordenar: rojo=0, amarillo=1, verde=2, resuelto=3.
 * Menor número = más urgente.
 */
function pesoUrgencia(semaforo: EstadoSemaforo): number

/**
 * Ordena tramites por urgencia (REQ-4.3):
 *   primario: pesoUrgencia(semaforo) ascendente
 *   secundario: diasDesde(fechaUltimaActividad, ahora) descendente
 */
function ordenarPorUrgencia(tramites: Tramite[], ahora: Date): Tramite[]

/**
 * El trámite más estancado entre los no resueltos (REQ-5.1, REQ-5.5):
 *   primario: pesoUrgencia ascendente (rojo primero)
 *   secundario: diasDesde(fechaUltimaActividad, ahora) descendente
 *   terciario: creadoEn ascendente (más antiguo primero)
 * Devuelve undefined si tramites está vacío o todos están resueltos.
 */
function tramiteMasEstancado(tramites: Tramite[], ahora: Date): Tramite | undefined

/**
 * Nombre del último interlocutor:
 *   si hay respuestas → nombreAutor de la más reciente (por fecha)
 *   si no hay respuestas → tramite.nombreReceptor
 */
function ultimoInterlocutor(tramite: Tramite): string

/**
 * Texto plano para copiar al portapapeles (REQ-7.3).
 * Formato:
 *   TRÁMITE: {titulo}
 *   Institución: {institucion}
 *   Fecha de solicitud: {dd/MM/yyyy}
 *   Solicitado a: {nombreReceptor}, {cargoReceptor}
 *
 *   RESPUESTAS:
 *   [{dd/MM/yyyy}] {nombreAutor} ({cargoAutor}): {texto}
 *   ...
 *   (si no hay respuestas: "Sin respuestas registradas.")
 */
function generarResumenTexto(tramite: Tramite): string
```

### Lógica de `calcularSemaforo` en detalle

```
si estaResuelto(tramite):
    devolver 'resuelto'

diasActividad = diasDesde(fechaUltimaActividad(tramite), ahora)

si plazoPrometidoDias está definido:
    diasTotales = diasDesde(tramite.fechaSolicitud, ahora)
    si diasTotales > plazoPrometidoDias:
        devolver 'rojo'     ← plazo vencido tiene precedencia

si diasActividad > 20:
    devolver 'rojo'
si diasActividad >= 7:
    devolver 'amarillo'
devolver 'verde'
```

---

## 5. Persistencia — `src/lib/storage.ts`

### Contrato

```ts
const CLAVE_STORAGE = 'tramitero_v1'

function cargarTramites(): Tramite[]
function guardarTramites(tramites: Tramite[]): void
function generarId(): string
```

### Comportamiento ante localStorage vacío o corrupto

| Situación | Comportamiento |
|---|---|
| `localStorage.getItem(CLAVE_STORAGE)` devuelve `null` | `cargarTramites()` devuelve `[]` |
| El valor existe pero `JSON.parse` lanza una excepción | `cargarTramites()` captura el error, devuelve `[]`, **no relanza** |
| El valor es un JSON válido pero no es un array | `cargarTramites()` devuelve `[]` |
| `localStorage.setItem` lanza (cuota excedida, modo privado bloqueado) | `guardarTramites()` captura el error silenciosamente. La UI no se rompe; los datos del render actual siguen siendo correctos en memoria |

```ts
function cargarTramites(): Tramite[] {
  try {
    const crudo = localStorage.getItem(CLAVE_STORAGE)
    if (!crudo) return []
    const analizado = JSON.parse(crudo)
    if (!Array.isArray(analizado)) return []
    return analizado as Tramite[]
  } catch {
    return []
  }
}

function guardarTramites(tramites: Tramite[]): void {
  try {
    localStorage.setItem(CLAVE_STORAGE, JSON.stringify(tramites))
  } catch {
    // Cuota excedida o modo privado restrictivo.
    // El estado en memoria sigue siendo correcto para el render actual.
  }
}

function generarId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
}
```

No hay migración de esquema en V1. Si en el futuro cambia la forma de
`Tramite`, se incrementa la clave (`tramitero_v2`) y se provee una función
de migración separada.

---

## 6. Estado raíz — `App.tsx`

```ts
const [tramites, setTramites]           = useState<Tramite[]>(() => cargarTramites())
const [vistaActual, setVistaActual]     = useState<Vista>('dashboard')
const [idSeleccionado, setIdSeleccionado] = useState<string | null>(null)

// Una sola llamada a new Date() por render; se pasa hacia abajo como prop.
const ahora = new Date()
```

### Patrón de mutación

```ts
// Siempre: actualizar estado en memoria Y persistir en la misma operación.
const siguiente = tramites.map(t =>
  t.id === idSeleccionado
    ? { ...t, respuestas: [...t.respuestas, nuevaRespuesta] }
    : t
)
setTramites(siguiente)
guardarTramites(siguiente)
```

### Tabla de navegación

| Acción del usuario | Vista resultante | `idSeleccionado` |
|---|---|---|
| Pulsar "Nuevo trámite" | `nuevo-tramite` | sin cambio |
| Guardar formulario de trámite | `dashboard` | `null` |
| Cancelar formulario de trámite | `dashboard` | `null` |
| Pulsar una `TarjetaTramite` | `detalle-tramite` | `tramite.id` |
| Pulsar "← Volver" en detalle | `dashboard` | `null` |

---

## 7. Contratos de props por componente

| Componente | Props |
|---|---|
| `BadgeSemaforo` | `estado: EstadoSemaforo` |
| `TarjetaTramite` | `tramite: Tramite; semaforo: EstadoSemaforo; alSeleccionar: () => void` |
| `ContadoresDashboard` | `tramites: Tramite[]; ahora: Date` |
| `GraficoEstados` | `tramites: Tramite[]; ahora: Date` |
| `PanelEmpuja` | `tramite: Tramite; diasSinRespuesta: number` |
| `TimelineTramite` | `tramite: Tramite` |
| `FormularioTramite` | `alGuardar: (d: DatosNuevoTramite) => void; alCancelar: () => void` |
| `FormularioRespuesta` | `alGuardar: (d: DatosNuevaRespuesta) => void; alCancelar: () => void` |

`PanelEmpuja` no se renderiza si el padre no lo monta (el padre evalúa
`tramiteMasEstancado` y monta el panel solo si el resultado no es `undefined`).

---

## 8. Exportar

### JSON completo

```ts
function exportarJSON(tramites: Tramite[]): void {
  const fecha = format(new Date(), 'yyyy-MM-dd')
  const blob = new Blob(
    [JSON.stringify(tramites, null, 2)],
    { type: 'application/json' }
  )
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `tramitero-export-${fecha}.json`
  a.click()
  URL.revokeObjectURL(url)
}
```

### Copiar resumen al portapapeles

```ts
async function copiarResumen(tramite: Tramite): Promise<boolean> {
  const texto = generarResumenTexto(tramite)
  try {
    await navigator.clipboard.writeText(texto)
    return true        // mostrar "¡Copiado!" por 2 s
  } catch {
    return false       // mostrar <textarea> con `texto` ya seleccionado
  }
}
```

---

## 9. Lo que esta versión no incluye

- Editar un trámite ya guardado
- Eliminar trámites o respuestas individuales
- Filtros o búsqueda en el dashboard
- Importar JSON
- Modo oscuro
- Login, roles, multiusuario
- Notificaciones, recordatorios, adjuntos
- Cualquier llamada a red o API externa
