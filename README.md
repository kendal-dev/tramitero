# Tramitero

## El problema

Estudiantes universitarios en Bolivia presentan trámites —inscripciones,
homologaciones, becas, titulaciones— y no reciben respuesta. Cuando reclaman,
no tienen evidencia: solo recuerdos de conversaciones sin fecha ni autor. El
costo de ese vacío no se mide en días sino en semestres perdidos.

## Qué hace la app

- Registra cada trámite con quién lo recibió, por qué canal y cuándo, de modo
  que el estudiante pueda reconstruir la cadena de hechos en cualquier momento.
- Acumula las respuestas institucionales con nombre, cargo y fecha de quien
  respondió. Guardar una respuesta sin esos dos campos está bloqueado a nivel
  técnico, no solo de formulario.
- Calcula un semáforo de urgencia por trámite: verde si hubo actividad en los
  últimos 7 días, amarillo hasta los 20, rojo después o si el plazo prometido
  venció.
- Muestra un panel "Empujá esto hoy" que identifica el único trámite más
  estancado, con el nombre del último interlocutor y los días transcurridos.
- Exporta todo a JSON como respaldo, y copia el resumen de cualquier trámite
  al portapapeles en texto plano listo para pegar en un correo de reclamo.

## Cómo correrla

```bash
npm install
npm run dev
```

No requiere variables de entorno. No requiere conexión a internet. Los datos
viven en `localStorage` del navegador bajo la clave `tramitero_v1`.

```bash
npm run build   # debe pasar sin errores de TypeScript
```

## Construido con Kiro

Este proyecto fue desarrollado usando el flujo de trabajo de spec de Kiro:
requisitos, diseño y tareas de implementación generados y revisados de forma
iterativa antes de escribir una línea de código de producción.

### Steering — restricciones que aplican a todo el proyecto

Tres archivos en `.kiro/steering/` se inyectan en cada sesión de trabajo:

- **`product.md`** — define el problema, el usuario único (un estudiante, sin
  admin ni roles), y la regla no negociable del dominio: toda respuesta debe
  tener autor y fecha.
- **`structure.md`** — fija la estructura de carpetas y las convenciones de
  código: todo en español, funciones de cálculo en `lib/calculos.ts` como
  funciones puras que reciben `ahora: Date` como parámetro, sin llamadas a
  `new Date()` internamente, sin `console.log` en el código final.
- **`tech.md`** — fija las versiones reales instaladas (React 19, Vite 8,
  Tailwind v4, Recharts 3, date-fns 4), prohíbe librerías de UI y de estado
  externas, y establece que `localStorage` solo se toca desde
  `src/lib/storage.ts`.

### Spec — tres fases de decisión

**`requirements.md`** — 7 requisitos en formato EARS con 25 criterios de
aceptación numerados (REQ-1.1 a REQ-7.5). Dos decisiones que quedan explícitas
en los requisitos:

- REQ-2.2 y REQ-2.3 están redactados como rechazos técnicos, no
  recomendaciones de UX. La frase "este rechazo es un requisito funcional, no
  una sugerencia" quedó en el texto para que no se pierda en la implementación.
- REQ-3.9 fija que el semáforo recibe `ahora: Date` como parámetro, derivado
  directamente de la regla de testabilidad en `structure.md`.

**`design.md`** — arquitectura, modelo de datos en TypeScript con diagrama de
relaciones, contratos de todas las funciones de `calculos.ts` con sus firmas y
lógica de precedencia, y la tabla de comportamiento de `storage.ts` ante
`localStorage` vacío o corrupto (cuatro casos: `null`, JSON inválido, JSON
válido pero no array, y fallo de `setItem` por cuota). Una decisión de diseño
explícita: el campo `resuelto` no se almacena en `Tramite`, se deriva de
`respuestas.some(r => r.resuelve)` para evitar estado redundante.

**`tasks.md`** — 14 tareas ordenadas para que `npm run build` pase en todo
momento. La tarea 14 es una checklist de invariantes: sin `any`, sin
`localStorage` fuera de `storage.ts`, sin `new Date()` dentro de
`calculos.ts`.

### Hook — guardia de pureza en calculos.ts

`.kiro/hooks/verificar-pureza-calculos.json` se dispara con `PostFileSave`
sobre cualquier archivo en `src/lib/`. Al guardarse, el agente lee
`calculos.ts` y verifica tres reglas:

1. Sin acceso a `localStorage`.
2. Sin `Date.now()` ni `new Date()` internamente.
3. Sin efectos secundarios: sin mutación de parámetros, sin `console.log`,
   sin `fetch`.

Si encuentra una violación, la reporta con función, línea y descripción. Si no
encuentra ninguna, confirma con una línea. El archivo no bloquea el guardado
pero hace visible cualquier regresión en el momento en que ocurre.
