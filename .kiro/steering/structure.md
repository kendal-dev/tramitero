---
inclusion: always
---

# Convenciones de codigo

## Estructura
```
src/
  components/   Componentes de presentacion. Sin logica de negocio.
  lib/
    tipos.ts      Tipos e interfaces del dominio
    calculos.ts   Funciones puras. El corazon de la app
    storage.ts    Unico punto de contacto con localStorage
  App.tsx       Composicion y estado raiz
```

## Reglas
- Todo en espaniol: nombres de variables, funciones, comentarios y textos de
  UI. Los tipos tambien (Tramite, Respuesta, EstadoSemaforo).
- Un componente por archivo. Props tipadas explicitamente. Prohibido `any`.
- Las funciones de calculos.ts reciben `ahora: Date` como parametro explicito
  para que sean testeables. Ninguna llama a `new Date()` internamente.
- storage.ts maneja el caso de localStorage vacio y el de JSON corrupto
  devolviendo una lista vacia, nunca lanzando.
- Sin comentarios que expliquen lo obvio. Comentar solo el porque, nunca el que.
- Nada de console.log en el codigo final.
