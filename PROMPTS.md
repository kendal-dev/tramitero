# Cadena de prompts — Tramitero en Kiro

Los steering ya estan escritos en `.kiro/steering/` y cuestan 0 creditos.
Pega estos prompts EN ORDEN. No improvises entre medio: cada mensaje suelto
gasta un credito de los ~50 del mes.

---

## 1 — Spec mode. Crear el spec

```
Crea un spec para Tramitero, un dashboard local de seguimiento de tramites
institucionales. Lee los archivos de steering antes de empezar y respetalos.

Alcance exacto de la V1. No agregues nada fuera de esto:

1. ALTA DE TRAMITE. Campos: titulo, institucion, tipo (inscripcion,
   homologacion, beca, titulacion, otro), que se pidio exactamente, a quien se
   le pidio (nombre y cargo), canal (presencial, email, WhatsApp, plataforma),
   fecha de solicitud, plazo prometido en dias (opcional).

2. REGISTRO DE RESPUESTAS. Cada tramite acumula respuestas. Una respuesta
   tiene: texto de lo que dijeron, nombre de quien respondio, cargo, fecha, y
   si resuelve o no el tramite. El formulario debe RECHAZAR el guardado si
   falta el nombre o la fecha. Ese rechazo es un requisito verificable.

3. SEMAFORO. Cada tramite calcula dias desde la ultima respuesta, o desde la
   solicitud si nunca hubo respuesta, y cae en un estado:
   verde = menos de 7 dias, o resuelto
   amarillo = 7 a 20 dias sin respuesta
   rojo = mas de 20 dias sin respuesta, o plazo prometido vencido

4. DASHBOARD. Arriba cuatro contadores: activos, en rojo, resueltos, y dias
   del tramite mas viejo sin respuesta. Un grafico de barras de tramites por
   estado con Recharts. Debajo, la lista ordenada por urgencia, rojos primero.

5. LA SIGUIENTE ACCION. Un panel destacado que muestra UN solo tramite: el mas
   estancado, con el nombre de la ultima persona que respondio y cuantos dias
   pasaron. Titulo: "Empuja esto hoy". Uno solo, nunca una lista.

6. TIMELINE. Al abrir un tramite, la cronologia vertical de la solicitud y sus
   respuestas, cada una con autor y fecha.

7. EXPORTAR. Un boton que baja todo a JSON, y otro que copia al portapapeles
   el resumen de un tramite en texto plano, listo para pegar en un correo de
   reclamo.

Usa notacion EARS para los criterios de aceptacion. No incluyas login,
multiusuario, notificaciones, adjuntos, backend, ni nada de nube.
```

---

## 2 — Antes de aprobar requirements.md

```
Revisa requirements.md contra estas tres preguntas y corrigelo:
1. Hay algun criterio de aceptacion que no se pueda verificar mirando la
   pantalla? Reescribilo o borralo.
2. Se colo algo fuera del alcance que te di? Sacalo.
3. El requisito de que no se pueda guardar una respuesta sin nombre y sin
   fecha, esta escrito como criterio verificable? Si no, escribilo.
No agregues features nuevas.
```

---

## 3 — Pasar a design

```
Aprobado. Genera el design.
Restricciones duras: sin backend, persistencia solo en localStorage detras de
src/lib/storage.ts, y toda la logica de estados y dias en funciones puras en
src/lib/calculos.ts que reciben `ahora: Date` por parametro.
Incluye el modelo de datos en TypeScript y un diagrama de la relacion entre
Tramite y Respuesta. Define que pasa cuando localStorage esta vacio o cuando
el JSON guardado esta corrupto.
```

---

## 4 — Pasar a tasks

```
Genera tasks.md. Techo de 14 tareas, ni una mas.
Ordenalas para que despues de la tarea 6 ya haya algo que se pueda abrir en el
navegador y demostrar, aunque falten features. Marca cuales son independientes
entre si.
Primero tipos.ts y calculos.ts, despues storage.ts, despues UI.
```

---

## 5 — Ejecucion

Ejecuta las tareas desde la interfaz de `tasks.md`, DE A UNA.
Abri el navegador despues de la tarea 6 con `npm run dev`.

No lances las 14 juntas: si algo sale torcido en la 3, el error se arrastra
hasta la 14 y ahi si quemas creditos en serio.

Cuando algo salga mal, corregi DIRIGIDO, nunca en general. Plantilla:

```
En src/lib/calculos.ts, la funcion X hace Y pero deberia hacer Z.
Arregla solo esa funcion y no toques nada mas.
```

---

## 6 — Datos de demo

```
Crea src/lib/datosDemo.ts con 6 tramites de ejemplo realistas de una
universidad boliviana: uno resuelto, dos en verde, uno en amarillo y dos en
rojo (uno de ellos con mas de 60 dias sin respuesta). Cada uno con al menos
una respuesta con nombre y cargo reales de ficcion.
Agrega un boton discreto "Cargar datos de ejemplo" que solo aparece cuando no
hay ningun tramite guardado.
```

---

## 7 — Agent hook

```
Crea un agent hook que se dispare cuando guardo cualquier archivo en src/lib/.
El hook debe verificar que las funciones de calculos.ts sigan siendo puras:
sin acceso a localStorage, sin new Date() ni Date.now() adentro, sin efectos
secundarios. Si encuentra una violacion, que la reporte.
```

---

## 8 — README

```
Escribi el README.md. Estructura:
1. El problema, en tres frases, con el costo real de no resolverlo.
2. Que hace la app, en cinco bullets.
3. Como correrla.
4. Una seccion "Construido con Kiro" que muestre el flujo real: los archivos
   de steering que definieron las restricciones antes del primer prompt, el
   spec de tres fases con sus decisiones, y el hook que protege la pureza de
   calculos.ts.
Sin emojis. Sin exagerar. Que se lea como ingenieria, no como marketing.
```

---

## Antes de mostrarlo

- Carga los datos de ejemplo. Un dashboard vacio no demuestra nada.
- Que se vea al menos un tramite en ROJO en la captura.
- `npm run build` tiene que pasar limpio.
