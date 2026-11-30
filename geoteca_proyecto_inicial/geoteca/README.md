# GeoTeca – Laboratorio de Geografía Humana

Este paquete conserva el `index.html` original como interfaz y añade una primera capa de API para Vercel + Neon + Vercel Blob.

## Antes de publicar
Este es un paquete de implementación inicial. No subas claves secretas a GitHub ni publiques hasta completar la configuración y las pruebas.

### 1. Requisitos
- Proyecto Vercel conectado al repositorio GitHub.
- Proyecto Neon PostgreSQL.
- Vercel Blob habilitado.
- Node.js 20+ y Vercel CLI para pruebas locales.

### 2. Variables de entorno en Vercel
Configura en Development, Preview y Production:
- `DATABASE_URL`: cadena de conexión pooled de Neon.
- `SESSION_SECRET`: cadena aleatoria larga (mínimo 32 bytes).
- `BOOTSTRAP_KEY`: secreto temporal aleatorio para crear el primer administrador.
- `BLOB_READ_WRITE_TOKEN`: token de Vercel Blob.

No pongas estos valores en `index.html`, GitHub ni mensajes públicos.

### 3. Crear tablas
En Neon → SQL Editor, pega y ejecuta el contenido de `sql/schema.sql`.

### 4. Crear el primer administrador
Después de desplegar, realiza una petición POST a `/api/bootstrap-admin` con JSON:
```json
{
  "setup_key": "EL_VALOR_DE_BOOTSTRAP_KEY",
  "email": "correo-institucional@ucr.ac.cr",
  "password": "una-contraseña-larga-de-12-o-más-caracteres",
  "name": "Administración LGH"
}
```
Después de crearlo, elimina `BOOTSTRAP_KEY` de Vercel y redepliega. El endpoint queda cerrado si no existe esa variable.

### 5. Estado de esta entrega
Incluye:
- SQL de usuarios, roles, recursos, solicitudes administrativas y auditoría.
- API pública para enviar recursos (quedan `pending`) y listar solo recursos `published`.
- API de inicio/cierre de sesión de administradores.
- API protegida para revisar recursos y solicitudes administrativas.
- Carga de archivos a Vercel Blob (PDF, imágenes y documentos Office permitidos, hasta 15 MB).
- Ruta de configuración inicial de administrador.

**Pendiente antes de uso real:** integrar estos endpoints al formulario y a las vistas del HTML, añadir flujo completo de invitación/activación de administradores y revisar seguridad/privacidad con el LGH. La interfaz original todavía conserva su almacenamiento local y no queda conectada automáticamente por solo copiar estos archivos.
