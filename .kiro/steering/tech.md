---
inclusion: always
---

# Stack y restricciones

## Versiones reales instaladas — respetalas, no asumas otras
- React 19 + TypeScript 6 + Vite 8
- Tailwind CSS v4 (plugin @tailwindcss/vite)
- Recharts 3
- date-fns 4

## Tailwind v4, no v3
NO existe tailwind.config.js y no hay que crearlo. La configuracion es
CSS-first: src/index.css contiene unicamente `@import "tailwindcss";`. Si
necesitas tokens propios, usa @theme dentro de ese CSS. Nunca generes
postcss.config.js ni content globs.

## React 19
No hace falta React.FC. No importes React salvo que uses un tipo. Nada de
forwardRef para pasar refs: en React 19 ref es una prop normal.

## Restricciones duras
- SIN backend. SIN base de datos. SIN AWS. SIN autenticacion. SIN API externa.
- Persistencia: localStorage, encapsulada detras de UN modulo,
  src/lib/storage.ts. Ningun componente toca localStorage directamente.
- Toda la logica de calculo (dias sin respuesta, estado del semaforo, orden de
  urgencia) vive en src/lib/calculos.ts como funciones PURAS: reciben datos y
  la fecha actual como parametro, devuelven datos. Nunca llaman a Date.now()
  adentro, nunca leen storage, nunca tienen efectos secundarios.
- Sin librerias de UI (nada de MUI, Chakra, shadcn, Radix). Solo Tailwind.
- Sin librerias de estado (nada de Redux, Zustand, Jotai). useState y props.
- Fechas: date-fns con locale es. Formato visible dd/MM/yyyy. Formato
  almacenado: ISO 8601.
- La app corre con `npm run dev` sin ninguna variable de entorno.
- `npm run build` debe pasar sin errores de TypeScript en todo momento.
