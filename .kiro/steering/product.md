---
inclusion: always
---

# Producto — Tramitero

## Problema
Estudiantes universitarios en Bolivia pierden semestres completos porque un
tramite (inscripcion, homologacion, beca, titulacion) queda sin respuesta y no
existe registro de quien respondio que, ni cuando. Cuando el estudiante
reclama, no tiene evidencia: solo recuerdos. El costo medido de este fallo se
cuenta en anios, no en dias.

## Usuario
Un estudiante, solo, en su celular o laptop. No es un equipo. No hay admin.
No hay roles.

## Regla no negociable del dominio
Toda respuesta institucional registrada DEBE llevar fecha y nombre de quien la
dio. Una respuesta sin autor y sin fecha no es un dato: es un recuerdo. La app
debe hacer imposible guardar una respuesta sin esos dos campos. Esto es un
requisito funcional verificable, no una recomendacion de UX.

## Que NO es
No es un gestor de tareas generico. No es un CRM. No tiene login ni usuarios.
No manda emails, ni notificaciones push, ni recordatorios. No sube archivos
adjuntos. No consume ninguna API externa.

## Criterio de exito de la V1
Se abre en el navegador, se carga un tramite con dos respuestas, y el panel
"Empuja esto hoy" senala correctamente el tramite mas estancado con el nombre
de la ultima persona que respondio.
