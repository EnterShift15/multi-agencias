# Gemini IA AutoBuilder - Full Stack Next.js

Una plataforma SaaS completa para agencias de vehículos con arquitectura full-stack, autenticación JWT segura y MongoDB Atlas.

## Características

- Next.js 15 con App Router
- TypeScript estricto
- MongoDB Atlas con Mongoose
- Autenticación JWT (Access + Refresh tokens con rotación)
- Cookies httpOnly seguras
- Validación con Zod
- Rate limiting integrado
- Multi-tenant con RBAC (SUPER_ADMIN y AGENCY_USER)
- Bcrypt para hashing de contraseñas

## Requisitos

- Node.js 18+
- Cuenta de MongoDB Atlas (o MongoDB local)
- npm o yarn

## Instalación

### 1. Clonar e instalar dependencias

```bash
npm install
```

### 2. Configurar variables de entorno

Copia el archivo `.env.example` a `.env.local`:

```bash
cp .env.example .env.local
```

Edita `.env.local` con tus credenciales:

```env
# MongoDB Connection (requerido)
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/gemini-autobuilder?retryWrites=true&w=majority

# Application URL (requerido)
APP_URL=http://localhost:3000

# JWT Secrets (CAMBIAR EN PRODUCCIÓN - mínimo 32 caracteres)
JWT_ACCESS_SECRET=tu-super-secreto-access-key-cambiar-en-produccion-min-32-chars
JWT_REFRESH_SECRET=tu-super-secreto-refresh-key-cambiar-en-produccion-min-32-chars

# Seed Super Admin (para script de inicialización)
SEED_SUPERADMIN_EMAIL=admin@gemini.com
SEED_SUPERADMIN_PASSWORD=Admin123!Secure
```

### 3. Crear Super Admin inicial

Ejecuta el script de seed para crear el primer usuario administrador:

```bash
npm run seed
```

Este comando:
- Valida las variables de entorno
- Conecta a MongoDB
- Crea el usuario SUPER_ADMIN con las credenciales configuradas
- Crea índices únicos en `users.email` y `agencies.slug`

### 4. Iniciar servidor de desarrollo

```bash
npm run dev
```

La aplicación estará disponible en `http://localhost:3000`

## Scripts Disponibles

```bash
npm run dev      # Iniciar servidor de desarrollo
npm run build    # Compilar para producción
npm run start    # Iniciar servidor de producción
npm run seed     # Crear Super Admin inicial
```

## Estructura del Proyecto

```
src/
├── app/                          # Next.js App Router
│   ├── api/                      # API Routes
│   │   ├── health/              # Health check endpoint
│   │   └── auth/                # Auth endpoints
│   │       ├── login/           # POST /api/auth/login
│   │       ├── me/              # GET /api/auth/me
│   │       ├── logout/          # POST /api/auth/logout
│   │       └── refresh/         # POST /api/auth/refresh
│   ├── login/                   # Página de login
│   └── app/                     # Páginas autenticadas
│       └── dashboard/           # Dashboard principal
├── lib/                         # Librerías y utilidades
│   ├── env.ts                   # Validación de variables de entorno
│   ├── db.ts                    # Conexión MongoDB singleton
│   ├── rateLimit.ts             # Rate limiting en memoria
│   └── auth/                    # Utilidades de autenticación
│       ├── jwt.ts               # Firma y verificación JWT
│       ├── password.ts          # Bcrypt hash/verify
│       ├── session.ts           # Manejo de sesiones con rotación
│       └── middleware.ts        # Middleware de autenticación
└── models/                      # Modelos Mongoose
    ├── User.ts                  # Usuario (email único, roles)
    ├── Agency.ts                # Agencia (slug único, billing)
    ├── Car.ts                   # Vehículo
    ├── Payment.ts               # Pago
    ├── AuditLog.ts              # Logs de auditoría
    └── Session.ts               # Sesión (refresh tokens)

scripts/
└── seed.ts                      # Script de inicialización
```

## API Endpoints

### Health Check

```http
GET /api/health
```

Respuesta exitosa:
```json
{
  "status": "ok",
  "db": "connected",
  "timestamp": "2026-01-08T12:00:00.000Z"
}
```

### Autenticación

#### Login

```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "admin@gemini.com",
  "password": "Admin123!Secure"
}
```

Respuesta exitosa:
```json
{
  "user": {
    "_id": "...",
    "email": "admin@gemini.com",
    "name": "Super Admin",
    "role": "SUPER_ADMIN"
  }
}
```

Cookies seteadas:
- `accessToken` (httpOnly, 15 minutos)
- `refreshToken` (httpOnly, 7 días)

#### Obtener Usuario Actual

```http
GET /api/auth/me
Cookie: accessToken=...
```

Respuesta:
```json
{
  "user": {
    "_id": "...",
    "email": "admin@gemini.com",
    "name": "Super Admin",
    "role": "SUPER_ADMIN"
  }
}
```

#### Refresh Token

```http
POST /api/auth/refresh
Cookie: refreshToken=...
```

Rota el refresh token y genera nuevo access token.

#### Logout

```http
POST /api/auth/logout
Cookie: refreshToken=...
```

Elimina la sesión y borra las cookies.

## Seguridad

### Características Implementadas

- **JWT Access Token**: 15 minutos de vida, en cookie httpOnly
- **Refresh Token con Rotación**: 7 días, rotación automática para prevenir replay attacks
- **Detección de Token Reuse**: Si se detecta reutilización, se eliminan todas las sesiones de la familia
- **Bcrypt**: 12 rounds para hashing de contraseñas
- **Rate Limiting**:
  - Login: 5 intentos por minuto por IP
  - Health: 30 requests por minuto por IP
- **Validación Server-Side**: Zod en todos los endpoints
- **Multi-tenant**: Filtrado automático por `agencyId`
- **RBAC**: Roles SUPER_ADMIN y AGENCY_USER
- **Cookies Seguras**: httpOnly, secure (en producción), sameSite=lax

### Consideraciones de Producción

1. **Variables de Entorno**:
   - NUNCA commitear `.env.local`
   - Usar secretos de al menos 32 caracteres generados aleatoriamente
   - Cambiar `SEED_SUPERADMIN_PASSWORD` después del primer deploy

2. **MongoDB**:
   - Usar MongoDB Atlas con IP whitelist
   - Habilitar autenticación y TLS
   - Backups automáticos configurados

3. **Rate Limiting**:
   - En producción, usar Redis en lugar de in-memory
   - Configurar límites más estrictos según tu caso de uso

4. **HTTPS**:
   - Obligatorio en producción para cookies seguras
   - Configurar certificados SSL/TLS

## Testing

### Probar Conexión a DB

```bash
curl http://localhost:3000/api/health
```

### Probar Login

```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@gemini.com","password":"Admin123!Secure"}' \
  -c cookies.txt
```

### Probar Autenticación

```bash
curl http://localhost:3000/api/auth/me \
  -b cookies.txt
```

## Modelos de Datos

### User

```typescript
{
  email: string (unique, lowercase)
  password: string (bcrypt hash)
  name: string
  role: 'SUPER_ADMIN' | 'AGENCY_USER'
  agencyId?: ObjectId (ref Agency)
  createdAt: Date
  updatedAt: Date
}
```

### Agency

```typescript
{
  name: string
  slug: string (unique, lowercase)
  location: { address, city, province }
  contacts: { phone, email, whatsapp }
  isActive: boolean
  plan: { type: 'MONTHLY' | 'ANNUAL', amount, currency }
  billing: { status: 'ACTIVE' | 'PAST_DUE' | 'SUSPENDED', paidUntil: Date }
  serviceApiKey?: string
  createdAt: Date
  updatedAt: Date
}
```

### Session

```typescript
{
  userId: ObjectId (ref User)
  refreshToken: string (unique)
  familyId: string (UUID)
  expiresAt: Date (TTL index)
  createdAt: Date
  updatedAt: Date
}
```

## Próximos Pasos

Esta infraestructura base está lista para producción. Para completar la aplicación:

1. **CRUD de Agencias**: Crear endpoints para gestión completa
2. **CRUD de Vehículos**: Con validaciones multi-tenant
3. **Sistema de Pagos**: Integración con Mercado Pago
4. **Dashboard Completo**: Migrar toda la UI del mockApi
5. **Sitio Público**: Por slug de agencia `/a/[slug]`
6. **Logs de Auditoría**: Implementar middleware de auditoría
7. **Tests**: Unit tests y E2E con Jest/Vitest

## Troubleshooting

### Error: "Invalid environment variables"

Verifica que todas las variables en `.env.local` estén correctamente configuradas y que los secretos JWT tengan al menos 32 caracteres.

### Error: "MongoDB connection failed"

- Verifica la URL de conexión `MONGODB_URI`
- Asegúrate de que tu IP esté en la whitelist de MongoDB Atlas
- Verifica usuario y contraseña

### Error: "User not found" después del login

Ejecuta `npm run seed` para crear el usuario administrador inicial.

## Licencia

Propietario - Gemini IA AutoBuilder

## Contacto

Para soporte o consultas sobre la implementación, contactar al equipo de desarrollo.
