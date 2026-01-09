# Inicio Rápido - Gemini IA AutoBuilder

## Pasos para Poner en Marcha

### 1. Instalar Dependencias

```bash
npm install
```

### 2. Configurar MongoDB Atlas

1. Crea una cuenta en [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
2. Crea un cluster gratuito
3. Configura un usuario de base de datos
4. Agrega tu IP a la whitelist (o permite acceso desde cualquier IP: 0.0.0.0/0)
5. Obtén tu connection string (URI)

### 3. Configurar Variables de Entorno

Crea `.env.local` en la raíz del proyecto:

```bash
cp .env.example .env.local
```

Edita `.env.local` con tus valores:

```env
MONGODB_URI=mongodb+srv://TU_USUARIO:TU_PASSWORD@TU_CLUSTER.mongodb.net/gemini-autobuilder?retryWrites=true&w=majority
APP_URL=http://localhost:3000
JWT_ACCESS_SECRET=un-secreto-muy-largo-de-al-menos-32-caracteres-para-access-token
JWT_REFRESH_SECRET=otro-secreto-muy-largo-de-al-menos-32-caracteres-para-refresh-token
SEED_SUPERADMIN_EMAIL=admin@tuempresa.com
SEED_SUPERADMIN_PASSWORD=TuPasswordSegura123!
```

**IMPORTANTE**: Los secretos JWT deben tener al menos 32 caracteres.

### 4. Crear Super Admin

```bash
npm run seed
```

Verás un mensaje como:
```
✅ Super Admin created successfully!
   Email: admin@tuempresa.com
   Role: SUPER_ADMIN
```

### 5. Iniciar Servidor de Desarrollo

```bash
npm run dev
```

La aplicación estará disponible en: http://localhost:3000

### 6. Probar la Aplicación

1. **Abre el navegador**: http://localhost:3000
2. **Inicia sesión** con las credenciales del Super Admin
3. **Verás el dashboard** con la información del usuario

### 7. Probar los Endpoints

**Health Check:**
```bash
curl http://localhost:3000/api/health
```

Respuesta esperada:
```json
{
  "status": "ok",
  "db": "connected",
  "timestamp": "2026-01-08T..."
}
```

**Login:**
```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@tuempresa.com","password":"TuPasswordSegura123!"}' \
  -c cookies.txt -v
```

**Usuario Actual:**
```bash
curl http://localhost:3000/api/auth/me -b cookies.txt
```

## Generar Secretos Seguros

Para producción, genera secretos aleatorios:

**En Node.js:**
```javascript
require('crypto').randomBytes(32).toString('hex')
```

**En terminal Linux/Mac:**
```bash
openssl rand -hex 32
```

## Compilar para Producción

```bash
npm run build
npm run start
```

## Estructura del Proyecto

```
project/
├── src/
│   ├── app/              # Next.js App Router
│   │   ├── api/         # API Routes
│   │   ├── login/       # Página de login
│   │   └── app/         # Páginas protegidas
│   ├── lib/             # Utilidades
│   │   ├── env.ts       # Validación de env
│   │   ├── db.ts        # Conexión MongoDB
│   │   └── auth/        # JWT, bcrypt, sesiones
│   └── models/          # Modelos Mongoose
├── scripts/
│   └── seed.ts          # Script de inicialización
└── .env.example         # Template de variables
```

## Solución de Problemas

**Error: "Invalid environment variables"**
- Verifica que todos los valores en `.env.local` estén configurados
- Los secretos JWT deben tener mínimo 32 caracteres

**Error: "MongoDB connection failed"**
- Verifica tu connection string MONGODB_URI
- Asegúrate de que tu IP esté en la whitelist de MongoDB Atlas
- Verifica usuario y contraseña

**Error: "User not found" después del login**
- Ejecuta `npm run seed` para crear el Super Admin

## Próximos Pasos

Ahora que la infraestructura está funcionando, puedes:

1. Implementar CRUD de Agencias y Vehículos
2. Agregar el sitio público por slug
3. Integrar sistema de pagos
4. Migrar el resto de la UI del mockApi
5. Deploy a producción (Vercel, Railway, etc.)

## Seguridad en Producción

Antes de hacer deploy:

- [ ] Cambiar TODOS los secretos por valores aleatorios largos
- [ ] Usar HTTPS (requerido para cookies seguras)
- [ ] Configurar whitelist de IPs en MongoDB Atlas
- [ ] Configurar rate limiting con Redis
- [ ] Habilitar backups automáticos en MongoDB
- [ ] No commitear archivos `.env*` al repositorio
