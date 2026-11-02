# Tramitero V1 — Requisitos

## Contexto del dominio

Estudiantes universitarios en Bolivia pierden semestres completos porque un
trámite queda sin respuesta y no existe registro de quién respondió qué, ni
cuándo. Esta aplicación es el registro personal del estudiante: evidencia
fechada, no recuerdos.

**Regla no negociable:** toda respuesta institucional registrada DEBE llevar
fecha y nombre de quien la dio. Guardar una respuesta sin esos dos campos está
prohibido técnicamente, no solo por validación de formulario.

**Alcance V1:** sin login, sin multiusuario, sin notificaciones, sin adjuntos,
sin backend, sin nada de nube. Todo vive en localStorage del navegador.

---

## Requisito 1 — Alta de trámite

### Descripción
El estudiante registra un nuevo trámite con todos los datos que permitirán
reconstruir quién recibió la solicitud, por qué canal y cuándo.

### Criterios de aceptación

**REQ-1.1** WHEN el usuario completa el formulario de alta con título,
institución, tipo, descripción de lo pedido, nombre del receptor, cargo del
receptor, canal, y fecha de solicitud, AND pulsa "Guardar",
THEN el sistema persiste el trámite en localStorage y lo muestra en el
dashboard.

**REQ-1.2** WHEN el usuario intenta guardar el formulario de alta con el
título vacío, o la institución vacía, o la fecha de solicitud vacía,
THEN el sistema muestra un mensaje de error en cada campo faltante y no
persiste nada.

**REQ-1.3** WHEN el usuario selecciona el tipo de trámite,
THEN el sistema ofrece exactamente estas opciones: inscripción, homologación,
beca, titulación, otro.

**REQ-1.4** WHEN el usuario selecciona el canal de contacto,
THEN el sistema ofrece exactamente estas opciones: presencial, email,
WhatsApp, plataforma.

**REQ-1.5** WHEN el usuario ingresa un plazo prometido en días,
THEN el sistema lo almacena como número entero positivo y lo usa para el
cálculo del semáforo. El campo es opcional; si se omite, el semáforo no
aplica la condición de plazo vencido.

**REQ-1.6** WHEN el trámite se guarda,
THEN recibe un identificador único inmutable que no cambia en ediciones
posteriores.

---

## Requisito 2 — Registro de respuestas

### Descripción
Cada trámite acumula respuestas institucionales. Cada respuesta es evidencia
datada con autor. El sistema hace técnicamente imposible guardar una respuesta
sin nombre y sin fecha.

### Criterios de aceptación

**REQ-2.1** WHEN el usuario abre un trámite y pulsa "Registrar respuesta",
THEN el sistema muestra un formulario con campos: texto de la respuesta, nombre
de quien respondió, cargo, fecha de la respuesta, y si esta respuesta resuelve
el trámite.

**REQ-2.2** WHEN el usuario intenta guardar una respuesta con el nombre de
quien respondió vacío,
THEN el sistema rechaza el guardado, muestra un error en ese campo, y no
modifica el trámite en localStorage. Este rechazo es un requisito funcional,
no una sugerencia.

**REQ-2.3** WHEN el usuario intenta guardar una respuesta con la fecha vacía,
THEN el sistema rechaza el guardado, muestra un error en ese campo, y no
modifica el trámite en localStorage. Este rechazo es un requisito funcional,
no una sugerencia.

**REQ-2.4** WHEN el usuario guarda una respuesta válida (nombre y fecha
presentes),
THEN el sistema la agrega a la lista de respuestas del trámite, actualiza la
fecha de última respuesta, y recalcula el semáforo del trámite.

**REQ-2.5** WHEN el usuario marca la respuesta como "resuelve el trámite",
THEN el sistema cambia el estado del trámite a "resuelto" automáticamente y
el semáforo pasa a verde.

**REQ-2.6** WHEN un trámite tiene al menos una respuesta registrada,
THEN el sistema muestra todas las respuestas ordenadas cronológicamente en la
vista de detalle.

---

## Requisito 3 — Semáforo de urgencia

### Descripción
Cada trámite tiene un estado de semáforo calculado automáticamente a partir
de los datos almacenados y la fecha actual. El cálculo es una función pura
en `lib/calculos.ts`.

### Criterios de aceptación

**REQ-3.1** WHEN un trámite no tiene respuestas y han pasado menos de 7 días
desde la solicitud,
THEN el semáforo es verde.

**REQ-3.2** WHEN un trámite no tiene respuestas y han pasado entre 7 y 20
días desde la solicitud,
THEN el semáforo es amarillo.

**REQ-3.3** WHEN un trámite no tiene respuestas y han pasado más de 20 días
desde la solicitud,
THEN el semáforo es rojo.

**REQ-3.4** WHEN un trámite tiene respuestas y han pasado menos de 7 días
desde la última respuesta,
THEN el semáforo es verde.

**REQ-3.5** WHEN un trámite tiene respuestas y han pasado entre 7 y 20 días
desde la última respuesta,
THEN el semáforo es amarillo.

**REQ-3.6** WHEN un trámite tiene respuestas y han pasado más de 20 días
desde la última respuesta,
THEN el semáforo es rojo.

**REQ-3.7** WHEN el plazo prometido en días está definido AND la fecha actual
supera la fecha de solicitud más ese plazo,
THEN el semáforo es rojo, independientemente de si hubo respuestas.

**REQ-3.8** WHEN el estado del trámite es "resuelto",
THEN el semáforo es verde, independientemente de los días transcurridos.

**REQ-3.9** WHEN se calcula el semáforo,
THEN el cálculo usa la fecha actual como parámetro explícito y no llama a
`Date.now()` ni `new Date()` internamente.

---

## Requisito 4 — Dashboard

### Descripción
La pantalla principal muestra el estado global de todos los trámites de un
vistazo: contadores, gráfico y lista ordenada por urgencia.

### Criterios de aceptación

**REQ-4.1** WHEN el dashboard se carga,
THEN muestra cuatro contadores en la parte superior:
  - Trámites activos (no resueltos)
  - Trámites en rojo
  - Trámites resueltos
  - Días sin respuesta del trámite más antiguo sin resolver

**REQ-4.2** WHEN hay trámites registrados,
THEN el dashboard muestra un gráfico de barras (Recharts) con la cantidad de
trámites agrupados por estado de semáforo: verde, amarillo, rojo, resuelto.

**REQ-4.3** WHEN el dashboard muestra la lista de trámites,
THEN los ordena por urgencia: primero los rojos, luego los amarillos, luego los
verdes, luego los resueltos. Dentro de cada grupo, los más antiguos sin
respuesta van primero.

**REQ-4.4** WHEN no hay ningún trámite registrado,
THEN el dashboard muestra un estado vacío con llamada a la acción para
registrar el primer trámite.

**REQ-4.5** WHEN el semáforo de un trámite cambia (por el paso del tiempo o
por una nueva respuesta),
THEN el dashboard refleja el nuevo estado en los contadores, el gráfico y el
orden de la lista sin recargar la página.

---

## Requisito 5 — Panel "Empujá esto hoy"

### Descripción
Un panel destacado que identifica automáticamente el único trámite más urgente
y guía al estudiante sobre qué acción concreta tomar.

### Criterios de aceptación

**REQ-5.1** WHEN hay al menos un trámite activo (no resuelto),
THEN el panel "Empujá esto hoy" muestra exactamente un trámite: el más
estancado según el semáforo y los días sin respuesta.

**REQ-5.2** WHEN el panel "Empujá esto hoy" muestra un trámite,
THEN incluye: título del trámite, nombre de la última persona que respondió
(o nombre del receptor original si nunca hubo respuesta), y cuántos días
pasaron desde la última actividad.

**REQ-5.3** WHEN todos los trámites están resueltos,
THEN el panel "Empujá esto hoy" no se muestra.

**REQ-5.4** WHEN no hay trámites registrados,
THEN el panel "Empujá esto hoy" no se muestra.

**REQ-5.5** WHEN hay múltiples trámites con el mismo nivel de urgencia,
THEN el panel selecciona el que tiene más días sin respuesta. Si hay empate
exacto, selecciona el registrado primero.

---

## Requisito 6 — Timeline del trámite

### Descripción
Al abrir un trámite, el estudiante ve la cronología completa: solicitud
original y cada respuesta, en orden temporal, cada una con su autor y fecha.

### Criterios de aceptación

**REQ-6.1** WHEN el usuario abre la vista de detalle de un trámite,
THEN ve una línea de tiempo vertical donde el primer elemento es la solicitud
original (con fecha, institución, receptor, cargo y canal) y los siguientes
son las respuestas en orden cronológico ascendente.

**REQ-6.2** WHEN una entrada en la timeline es una respuesta,
THEN muestra: fecha en formato dd/MM/yyyy, nombre de quien respondió, cargo, y
texto de la respuesta.

**REQ-6.3** WHEN una respuesta en la timeline marca "resuelve el trámite",
THEN la entrada se distingue visualmente del resto (ícono o color diferente).

**REQ-6.4** WHEN el trámite no tiene respuestas,
THEN la timeline muestra solo la solicitud original y un estado visual que
indica que aún no hay respuestas.

---

## Requisito 7 — Exportar

### Descripción
El estudiante puede exportar sus datos completos como respaldo, o copiar el
resumen de un trámite para pegarlo en un correo de reclamo.

### Criterios de aceptación

**REQ-7.1** WHEN el usuario pulsa "Exportar todo",
THEN el navegador descarga un archivo JSON con todos los trámites y sus
respuestas, nombrado `tramitero-export-YYYY-MM-DD.json`.

**REQ-7.2** WHEN el archivo JSON exportado se carga en un editor de texto,
THEN contiene un array de trámites con todos sus campos y respuestas anidadas,
sin truncar ni omitir datos.

**REQ-7.3** WHEN el usuario pulsa "Copiar resumen" en la vista de detalle de
un trámite,
THEN el sistema copia al portapapeles un texto plano con: título, institución,
fecha de solicitud, a quién se le pidió (nombre y cargo), y la lista de
respuestas (fecha, autor, texto), listo para pegar en un correo de reclamo.

**REQ-7.4** WHEN la copia al portapapeles es exitosa,
THEN el botón muestra confirmación visual ("¡Copiado!") por al menos 2
segundos antes de volver a su estado original.

**REQ-7.5** WHEN el navegador no soporta la API de portapapeles,
THEN el sistema muestra el texto en un `<textarea>` seleccionado para que el
usuario pueda copiarlo manualmente.
