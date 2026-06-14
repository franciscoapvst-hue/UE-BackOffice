# UE BackOffice

Panel de administración web para gestionar los restaurantes de la plataforma UE. Construido con Vite + React + TypeScript.

## Requisitos

- Node.js 18+
- npm

## Instalación

```bash
npm install
```

## Configuración

Crea un archivo `.env` en la raíz del proyecto con las siguientes variables:

```env
VITE_FIREBASE_API_KEY=
VITE_FIREBASE_AUTH_DOMAIN=
VITE_FIREBASE_PROJECT_ID=
VITE_FIREBASE_STORAGE_BUCKET=
VITE_FIREBASE_MESSAGING_SENDER_ID=
VITE_FIREBASE_APP_ID=
VITE_SUPABASE_URL=
VITE_SUPABASE_PUBLISHABLE_KEY=
```

## Levantar en desarrollo

```bash
npm run dev
```

Abre [http://localhost:5173](http://localhost:5173) en el browser.

## Construir para producción

```bash
npm run build
```

## Funcionalidades

- **Restaurantes** — crear, editar y eliminar restaurantes. Las imágenes se suben a Supabase Storage (se optimizan y convierten a JPEG automáticamente) y los datos se guardan en Firebase Firestore.
- **Logs** — visualiza los logs del sistema en tiempo real. Filtra por nivel (info / warn / error), rango de fechas o búsqueda libre por evento, servicio o mensaje.

## Servicios externos requeridos

| Servicio | Uso |
|---|---|
| Firebase Firestore | Almacenamiento de restaurantes |
| Supabase Storage | Almacenamiento de imágenes (bucket: `restaurant-images`) |
| Supabase PostgreSQL | Tabla de logs |

> El microservicio `ms-ue-restaurantes` debe estar corriendo en `http://localhost:3000` para que los logs también se escriban en archivo local.
