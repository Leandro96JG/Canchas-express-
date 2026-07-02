# Sports Booking API — Backend SaaS

API RESTful para un sistema de reserva de canchas deportivas (modelo SaaS).  
Construida con **Express.js + TypeScript + Sequelize + MySQL**.

---

## Índice

1. [¿Cómo se pensó este proyecto?](#1-cómo-se-pensó-este-proyecto)
2. [Arquitectura general](#2-arquitectura-general)
3. [Base de datos](#3-base-de-datos)
4. [Estructura de carpetas](#4-estructura-de-carpetas)
5. [Tecnologías y por qué](#5-tecnologías-y-por-qué)
6. [Flujo de autenticación](#6-flujo-de-autenticación)
7. [Patrón por módulo](#7-patrón-por-módulo)
8. [Endpoints](#8-endpoints)
9. [Cómo empezar](#9-cómo-empezar)
10. [Próximos pasos](#10-próximos-pasos)

---

## 1. ¿Cómo se pensó este proyecto?

Antes de escribir una sola línea de código, hicimos estas preguntas:

### A. ¿Qué estamos construyendo?
Un sistema donde:
- **Dueños de complejos** registran sus canchas, horarios y precios.
- **Clientes** buscan canchas disponibles y reservan turnos.
- **Empleados** administran las reservas del complejo.
- Los pagos pueden ser parciales o totales.
- Es multi-tenant (SaaS): un dueño puede tener varios complejos.

### B. ¿Qué base de datos tenemos?
Partimos de un schema SQL (`cancha_db.sql`) que ya definía todas las tablas.  
Ese schema **no se toca** — los modelos Sequelize se adaptan a él, no al revés.

### C. Stack elegido (decisiones clave)

| Decisión | Opción elegida | Por qué |
|---|---|---|
| Framework | Express.js | El más usado con Node, enorme ecosistema, fácil de aprender |
| Lenguaje | TypeScript | Tipado estático → menos bugs en producción, mejor DX |
| ORM | Sequelize | Maduro, migraciones, seeders, relaciones complejas |
| Validación | Zod | Moderno, TypeScript-first, schemas reutilizables |
| Auth | JWT + Refresh Tokens | Estándar, stateless, seguro con cookies httpOnly |
| Uploads | Cloudinary | Servicio cloud, transformaciones, CDN |
| Documentación | Swagger | Estándar OpenAPI, UI interactiva |

---

## 2. Arquitectura general

```
Cliente (Angular)  ───HTTP──▶  API (Express)  ───SQL──▶  MySQL
                                     │
                                     ├── JWT Auth (middleware)
                                     ├── Zod Validation (middleware)
                                     ├── Sequelize ORM (modelos)
                                     └── Cloudinary (imágenes)
```

### Pipeline de una petición

```
Request → Rate Limiter → CORS → Helmet → Morgan → JSON Parser → 
Routes → Auth (si aplica) → Validation → Controller → Service → 
Model (DB) → Response → Error Handler (si falla)
```

---

## 3. Base de datos

### Diagrama conceptual

```
roles ──→ users ──→ refresh_tokens
              │
              ├──→ sports_complexes ──→ complex_images
              │         │                 business_hours
              │         │                 schedule_exceptions
              │         │                 complex_amenities ──→ amenities
              │         │                 complex_employees
              │         │
              │         └──→ fields ──→ field_images
              │                        field_pricing_rules
              │                        field_types ──→ sports
              │
              ├──→ reservations ──→ payments ──→ payment_methods
              │         │
              │         └── reservation_status
              │
              └──→ complex_employees
```

### Mapeo Sequelize → Tablas

Cada modelo Sequelize apunta a su tabla con `tableName` explícito y usa `field` para mapear atributos camelCase a columnas snake_case:

```typescript
// Ejemplo: user.model.ts
class User extends Model {
  // Atributo TS      Columna en MySQL
  declare roleId: number;  // → role_id
  declare createdAt: Date; // → created_at
  declare deletedAt: Date; // → deleted_at
}

User.init({
  roleId: {
    type: DataTypes.BIGINT,
    field: 'role_id',  // ← mapeo explícito
  },
  // ...
}, {
  tableName: 'users',  // ← nombre real de la tabla
  paranoid: true,      // ← soft delete con deleted_at
});
```

Esto es clave: **los atributos en el código son camelCase**, pero Sequelize los traduce automáticamente a snake_case en las consultas SQL gracias al `field:`.

### Soft deletes (paranoid)

`users`, `sports_complexes` y `fields` usan `paranoid: true`.  
Esto significa que `destroy()` no borra el registro, sino que setea `deleted_at`.  
Las consultas automáticamente excluyen registros "borrados" a menos que uses `findByPk(id, { paranoid: false })`.

---

## 4. Estructura de carpetas

```
back/
├── src/
│   ├── config/              # Configuración del servidor
│   │   ├── environment.ts   # Variables de entorno validadas
│   │   ├── database.ts      # Conexión Sequelize    
│   │   ├── cloudinary.ts    # Config Cloudinary
│   │   ├── sequelize-cli-config.js  # Para CLI de migraciones
│   │   └── swagger.ts       # Config OpenAPI
│   │
│   ├── types/               # Augmentación de tipos
│   │   └── express.ts       # Extiende Request con `user`
│   │
│   ├── database/
│   │   ├── models/index.ts  # Asociaciones entre modelos
│   │   ├── migrations/      # Migraciones (sequelize-cli)
│   │   └── seeders/         # Datos iniciales
│   │
│   ├── middleware/           # Interceptores de Express
│   │   ├── authenticate.ts  # Verifica JWT
│   │   ├── authorize.ts     # Control de roles
│   │   ├── validate.ts      # Valida con Zod
│   │   ├── errorHandler.ts  # Manejador global de errores
│   │   └── rateLimiter.ts   # Límite de peticiones
│   │
│   ├── modules/             # Módulos funcionales
│   │   ├── auth/            # Login, register, refresh
│   │   ├── users/           # CRUD de usuarios
│   │   ├── sports/          # Deportes + tipos de cancha
│   │   ├── complexes/       # Complejos + horarios + amenities
│   │   ├── fields/          # Canchas + reglas de precio
│   │   ├── reservations/    # Reservas + disponibilidad
│   │   ├── payments/        # Pagos
│   │   └── uploads/         # Imágenes a Cloudinary
│   │
│   ├── shared/              # Código compartido
│   │   ├── constants/       # httpStatus, roles
│   │   ├── errors/          # Clases de error personalizadas
│   │   ├── helpers/         # response, jwt, pagination
│   │   └── types/           # Interfaces globales
│   │
│   ├── app.ts               # Configuración de Express
│   └── server.ts            # Punto de entrada
│
├── .env / .env.example
├── tsconfig.json
├── jest.config.ts
└── package.json
```

---

## 5. Tecnologías y por qué

### Express.js
Framework minimalista. No impone estructura, lo que permite organizar el proyecto como queramos. Ideal para APIs REST.

### TypeScript
- Detecta errores en tiempo de compilación (no en producción).
- Autocompletado en el editor.
- Interfaces y tipos que documentan el código.
- El `strict: true` encierra todas las validaciones fuertes.

### Sequelize
- **Migraciones versionadas**: cada cambio en la DB queda registrado.
- **Seeders**: datos iniciales (roles, deportes, etc.).
- **Relaciones**: `hasMany`, `belongsTo`, `belongsToMany` para las 19 tablas.
- **Paranoid**: soft delete automático.
- **Hooks**: antes/después de crear/actualizar.

### Zod
- Schemas reutilizables entre validación y TypeScript.
- Mensajes de error claros y estructurados.
- Se integra con un middleware genérico (`validate.ts`):

```typescript
// Uso típico
router.post('/', validate(createComplexSchema), complexController.create);
// Si falla la validación, devuelve 422 automáticamente
```

### JWT + Refresh Tokens
- **Access Token** (15 min): va en header `Authorization: Bearer <token>`.
- **Refresh Token** (7 días): va en cookie **httpOnly** (no accesible desde JS del frontend, seguro contra XSS).
- Los refresh tokens se almacenan en DB (`refresh_tokens`), permitiendo invalidarlos (logout, cambiar password, etc.).

### Cloudinary
- Subida directa desde el servidor.
- Transformaciones de imagen (redimensionar, recortar) vía URL.
- CDN global para servir imágenes rápido.

### Swagger
- Documentación interactiva generada desde comentarios JSDoc en las rutas.
- Accesible en `/api-docs`.
- Permite probar los endpoints desde el navegador.

---

## 6. Flujo de autenticación

```
Registro:
  POST /api/auth/register
  → Valida con Zod (name, lastname, email, password)
  → Hash de password con bcryptjs (10 rounds)
  → Crea usuario con roleId = 2 (USER)
  → Responde 201 con el usuario (sin password)

Login:
  POST /api/auth/login
  → Busca usuario por email
  → Compara password con bcrypt.compare()
  → Firma accessToken (15 min) con jwt.sign()
  → Crea refreshToken (7 días) y lo guarda en DB
  → Setea refreshToken como cookie httpOnly
  → Responde con { user, accessToken }

Refresh:
  POST /api/auth/refresh
  → Lee refreshToken de la cookie o del body
  → Verifica con jwt.verify()
  → Busca en DB que exista y no haya expirado
  → Firma nuevo accessToken
  → Responde con { accessToken }

Logout:
  POST /api/auth/logout
  → Elimina refreshToken de la DB
  → Limpia la cookie
  → Responde 200
```

### Protección de rutas

```typescript
// Requiere autenticación (cualquier usuario logueado)
router.get('/profile', authenticate, authController.profile);

// Requiere autenticación + rol específico (SuperAdmin = 1)
router.delete('/:id', authenticate, authorize(ROLES.SUPER_ADMIN), userController.remove);
```

---

## 7. Patrón por módulo

Cada módulo sigue la misma estructura:

```
module/
├── *.model.ts       # Definición del modelo Sequelize
├── *.controller.ts  # Maneja request/response (nunca lógica de negocio)
├── *.service.ts     # Lógica de negocio (operaciones DB, validaciones)
├── *.routes.ts      # Definición de rutas + middlewares + swagger
├── *.validation.ts  # Schemas Zod
└── *.test.ts        # Tests unitarios
```

### Ejemplo: flujo completo para crear un complejo

```
1. Ruta: POST /api/complexes
2. middleware authenticate → req.user tiene { userId, roleId }
3. middleware validate(createComplexSchema) → valida el body
4. complexController.create(req, res) →
   llama a complexService.createComplex(data, userId)
5. complexService.createComplex() →
   SportsComplex.create({ ...data, ownerId: userId })
6. Responde 201 con el complejo creado
```

### Responsabilidades

| Capa | Responsabilidad | NO debe hacer |
|---|---|---|
| **Controller** | Parsear request, llamar al service, responder | Lógica de negocio, acceso a DB |
| **Service** | Lógica de negocio, operaciones DB, errores | Acceder a req/res, formatear respuesta |
| **Model** | Definir tabla, atributos, relaciones | Lógica de negocio |
| **Validation** | Definir schemas Zod que validan input | Lógica de negocio |
| **Routes** | Conectar verbo + path + middlewares + controller | Lógica de negocio |

---

## 8. Endpoints

### Auth
| Método | Ruta | Auth | Descripción |
|---|---|---|---|
| POST | `/api/auth/register` | No | Registrar usuario |
| POST | `/api/auth/login` | No | Iniciar sesión |
| POST | `/api/auth/refresh` | No | Refrescar token |
| POST | `/api/auth/logout` | No | Cerrar sesión |
| GET | `/api/auth/profile` | Sí | Perfil del usuario actual |

### Users
| Método | Ruta | Auth | Rol |
|---|---|---|---|
| GET | `/api/users` | Sí | SuperAdmin |
| GET | `/api/users/:id` | Sí | Cualquiera |
| PUT | `/api/users/:id` | Sí | Cualquiera |
| PUT | `/api/users/:id/password` | Sí | Cualquiera |
| DELETE | `/api/users/:id` | Sí | SuperAdmin |

### Sports
| Método | Ruta | Auth | Rol |
|---|---|---|---|
| GET | `/api/sports` | No | - |
| GET | `/api/sports/:id` | No | - |
| POST | `/api/sports` | Sí | SuperAdmin |
| PUT | `/api/sports/:id` | Sí | SuperAdmin |
| DELETE | `/api/sports/:id` | Sí | SuperAdmin |
| POST | `/api/sports/:sportId/field-types` | Sí | SuperAdmin |

### Complexes
| Método | Ruta | Auth | Descripción |
|---|---|---|---|
| GET | `/api/complexes` | No | Listar (filtro por ?ownerId=) |
| GET | `/api/complexes/:id` | No | Detalle completo |
| POST | `/api/complexes` | Sí | Crear |
| PUT | `/api/complexes/:id` | Sí | Actualizar |
| DELETE | `/api/complexes/:id` | Sí | Soft delete |
| PUT | `/api/complexes/:id/business-hours` | Sí | Horarios |
| GET | `/api/complexes/:id/business-hours` | No | Ver horarios |
| POST | `/api/complexes/:id/exceptions` | Sí | Excepción |
| DELETE | `/api/complexes/:id/exceptions/:eid` | Sí | Eliminar excepción |
| PUT | `/api/complexes/:id/amenities` | Sí | Asignar amenities |
| POST | `/api/complexes/:id/employees` | Sí | Agregar empleado |
| DELETE | `/api/complexes/:id/employees/:uid` | Sí | Quitar empleado |

### Fields
| Método | Ruta | Auth | Descripción |
|---|---|---|---|
| GET | `/api/fields?complexId=` | No | Listar canchas |
| GET | `/api/fields/:id` | No | Detalle |
| POST | `/api/complexes/:complexId/fields` | Sí | Crear |
| PUT | `/api/fields/:id` | Sí | Actualizar |
| DELETE | `/api/fields/:id` | Sí | Soft delete |
| PUT | `/api/fields/:id/pricing` | Sí | Reglas de precio |
| GET | `/api/fields/:id/pricing` | No | Ver reglas |

### Reservations
| Método | Ruta | Auth | Descripción |
|---|---|---|---|
| POST | `/api/reservations` | Sí | Crear |
| GET | `/api/reservations/mine` | Sí | Mis reservas |
| GET | `/api/reservations/availability?fieldId=&date=` | No | Disponibilidad |
| GET | `/api/reservations/:id` | Sí | Detalle |
| POST | `/api/reservations/:id/cancel` | Sí | Cancelar |
| GET | `/api/complexes/:complexId/reservations` | Sí | Reservas del complejo |

### Payments
| Método | Ruta | Auth | Descripción |
|---|---|---|---|
| POST | `/api/payments` | Sí | Registrar pago |
| GET | `/api/reservations/:id/payments` | Sí | Ver pagos |

### Uploads
| Método | Ruta | Auth | Descripción |
|---|---|---|---|
| POST | `/api/uploads` | Sí | Subir 1 imagen |
| POST | `/api/uploads/multiple` | Sí | Subir hasta 10 |

---

## 9. Cómo empezar

```bash
# 1. Clonar y entrar
cd back

# 2. Instalar dependencias
npm install

# 3. Configurar .env (copiar .env.example y completar)
#    - DB_HOST, DB_USER, DB_PASSWORD, DB_NAME
#    - JWT secrets (cambiarlos en producción)
#    - Cloudinary credenciales (opcional para desarrollo)

# 4. Tener MySQL corriendo con la DB creada
#    (ejecutar el SQL de cancha_db.sql)

# 5. Poblar datos iniciales
npx sequelize-cli db:seed:all

# 6. Iniciar servidor
npm run dev
# → http://localhost:3000
# → http://localhost:3000/api-docs (Swagger)
```

### Comandos útiles

| Comando | Descripción |
|---|---|
| `npm run dev` | Servidor con hot-reload (nodemon) |
| `npm run build` | Compilar a JavaScript |
| `npm start` | Correr versión compilada |
| `npm run migrate` | Ejecutar migraciones |
| `npm run migrate:undo` | Deshacer última migración |
| `npm run seed` | Ejecutar seeders |
| `npm test` | Tests con Jest |
| `npm run lint` | ESLint |
| `npx sequelize-cli migration:generate --name nombre` | Crear migración |

---

## 10. Próximos pasos

### Para producción
- Migraciones reales (en lugar de sync)
- Tests unitarios e integración
- CI/CD (GitHub Actions, etc.)
- Swagger -> deshabilitar o proteger
- Logs estructurados (Winston, Pino)
- Monitoreo (Sentry, Datadog)

### Funcionalidades que se pueden agregar
- Notificaciones por email cuando se crea/cancela una reserva
- Pasarela de pagos (Mercado Pago, Stripe)
- Cupones de descuento
- Ratings y reseñas de canchas
- Dashboard con estadísticas para dueños
- WebSockets para disponibilidad en tiempo real

---

## Notas para el aprendizaje

### ¿Por qué separar Controller y Service?

**Controller**: solo sabe de HTTP (req, res, next).  
**Service**: solo sabe de negocio (validaciones, DB, cálculos).  

Esta separación permite:
- Testear el service sin necesidad de Express.
- Reutilizar el service desde otro contexto (otro controller, una tarea programada, etc.).
- Cambiar el framework sin tocar la lógica.

### ¿Por qué Zod middleware?

```typescript
// Sin Zod: tendrías que validar manualmente en cada controller
if (!req.body.name || req.body.name.length < 2) {
  return res.status(400).json({ error: 'Name required' });
}

// Con Zod: definís el schema una vez y el middleware lo aplica
export const createComplexSchema = z.object({
  name: z.string().min(2).max(150),
});

router.post('/', validate(createComplexSchema), controller.create);
// Si falla → 422 automático con errores detallados
```

### ¿Por qué cookies httpOnly para refresh tokens?

- El refresh token **nunca** es accesible desde JavaScript (`document.cookie`).
- Esto evita robos via XSS.
- La cookie se envía automáticamente en cada request.
- Se puede setear `secure: true` (solo HTTPS) y `sameSite: 'strict'`.

### ¿Por qué Sequelize y no raw SQL?

- Las 19 tablas tienen relaciones complejas (M:N, 1:N, jerarquías).
- Sequelize maneja los JOINs automáticamente con `include`.
- Las migraciones permiten versionar cambios en la DB.
- Los seeders mantienen datos iniciales consistentes.
- El tipado de TypeScript ayuda a no equivocarse con nombres de columnas.

---

## Stack técnico

```
Runtime:     Node.js + TypeScript
Framework:   Express.js 4
ORM:         Sequelize 6
DB:          MySQL 8
Auth:        JWT (jsonwebtoken) + bcryptjs
Validation:  Zod
Uploads:     Cloudinary + Multer
Docs:        Swagger (swagger-jsdoc + swagger-ui-express)
Tests:       Jest + Supertest
```

---

> Este README documenta tanto el qué como el por qué de cada decisión.
> Si algo no queda claro, abrí un issue o preguntá directamente.
