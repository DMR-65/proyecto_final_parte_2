# Verificación del entorno de desarrollo

Antes de ejecutar el proyecto, verifica que tu entorno cumpla con los siguientes requisitos.

## 1. Verificar Node.js

Comprueba que tengas instalada la versión 20 o superior:

```bash
node --version
```

**Resultado esperado:**

```text
v20.x.x
```

---

## 2. Verificar el gestor de paquetes

Este proyecto recomienda utilizar **pnpm**.

### Verificar pnpm

```bash
pnpm --version
```

Si utilizas npm:

```bash
npm --version
```

---

## 3. Verificar PostgreSQL

Comprueba que PostgreSQL esté instalado:

```bash
psql --version
```

Para verificar que el servidor está en ejecución y que puedes conectarte:

```bash
psql -U postgres -h localhost -p 5432
```

Si la conexión es exitosa, verás el prompt de PostgreSQL.

---

# Instalación (Windows)

## Instalar Node.js

1. Descarga la versión LTS desde:
   https://nodejs.org/

2. Ejecuta el instalador.

3. Verifica la instalación:

```bash
node --version
npm --version
```

---

## Instalar pnpm (Recomendado)

### Opción 1: Corepack (Recomendada)

```bash
corepack enable
corepack prepare pnpm@latest --activate
```

Verifica:

```bash
pnpm --version
```

### Opción 2: Instalación global

```bash
npm install -g pnpm
```

---

## Instalar PostgreSQL

1. Descarga PostgreSQL desde:

https://www.postgresql.org/download/windows/

2. Durante la instalación:

* Instala PostgreSQL Server.
* Instala pgAdmin (opcional).
* Configura la contraseña del usuario `postgres`.
* Mantén el puerto por defecto `5432`.

Verifica la instalación:

```bash
psql --version
```

Conéctate al servidor:

```bash
psql -U postgres
```

---

## Alternativa: PostgreSQL con Docker

Si tienes Docker instalado, puedes iniciar una instancia de PostgreSQL con el siguiente comando:

```bash
docker run --name postgres \
  -e POSTGRES_PASSWORD=postgres \
  -e POSTGRES_DB=mydb \
  -p 5432:5432 \
  -d postgres:17
```

Parámetros de conexión:

| Parámetro  | Valor     |
| ---------- | --------- |
| Host       | localhost |
| Puerto     | 5432      |
| Usuario    | postgres  |
| Contraseña | postgres  |

---

# Verificación final

Ejecuta los siguientes comandos para confirmar que tu entorno está listo:

```bash
node --version
pnpm --version
psql --version
psql -U postgres -h localhost -p 5432 -c "SELECT version();"
```
---

# PASO 0 — Inicializar el proyecto

## 1. Crear el proyecto Node.js

Crear la carpeta del proyecto e inicializarlo:

```bash
mkdir proyecto-final-parte2
cd proyecto-final-parte2

pnpm init
```

Configurar el proyecto como **ES Modules** agregando en `package.json`:

```json
{
  "type": "module"
}
```

Esto permite utilizar:

```javascript
import express from 'express';
```

en lugar de:

```javascript
const express = require('express');
```

---

# 2. Instalar dependencias principales

Instalar las dependencias necesarias para la aplicación:

```bash
pnpm add express@5 \
@prisma/client \
@prisma/adapter-pg \
pg \
bcrypt \
jose \
cookie-parser \
cors \
helmet \
express-rate-limit
```

Dependencias instaladas:

| Paquete            | Uso                                  |
| ------------------ | ------------------------------------ |
| express            | Framework HTTP para Node.js          |
| @prisma/client     | Cliente ORM para acceder a la BD     |
| @prisma/adapter-pg | Adaptador PostgreSQL para Prisma     |
| pg                 | Driver PostgreSQL                    |
| bcrypt             | Hash de contraseñas                  |
| jose               | Firma y validación de JWT            |
| cookie-parser      | Lectura de cookies                   |
| cors               | Configuración CORS                   |
| helmet             | Headers de seguridad HTTP            |
| express-rate-limit | Protección contra abuso de endpoints |

---

# 3. Instalar dependencias de desarrollo

Instalar herramientas necesarias para desarrollo:

```bash
pnpm add -D prisma @faker-js/faker
```

Dependencias:

| Paquete         | Uso                                           |
| --------------- | --------------------------------------------- |
| prisma          | CLI para migraciones y generación del cliente |
| @faker-js/faker | Generación de datos falsos para pruebas       |

---

# 4. Aprobar y reconstruir bcrypt

Debido a las políticas de seguridad de pnpm, algunos paquetes con scripts de compilación pueden quedar bloqueados.

Si aparece:

```text
ERR_PNPM_IGNORED_BUILDS
Ignored build scripts: bcrypt
```

Ejecutar:

```bash
pnpm approve-builds
```

Seleccionar:

```
bcrypt
```

Luego reconstruir:

```bash
pnpm rebuild bcrypt
```

Verificar que funciona:

```bash
node
```

Dentro del intérprete:

```javascript
import bcrypt from 'bcrypt';

await bcrypt.hash('password123', 10);
```

Debe retornar un hash:

```
$2b$10$...
```

---

# 5. Crear estructura de carpetas

Crear la estructura base del proyecto:

```bash
mkdir -p src/{config,controllers,models,routes,middlewares,utils,public}
```

Resultado esperado:

```
src/
├── config/
├── controllers/
├── models/
├── routes/
├── middlewares/
├── utils/
└── public/
```

---

# 6. Crear archivo `.gitignore`

Crear un archivo:

```
.gitignore
```

Con el siguiente contenido:

```gitignore
node_modules/
.env
```

Esto evita subir:

* Dependencias instaladas.
* Variables de entorno con información sensible.

---

# 7. Crear archivo `.env.example`

Crear:

```
.env.example
```

Contenido:

```dotenv
# Puerto donde ejecuta la aplicación
PORT=3000

# Conexión PostgreSQL
# Ejemplo:
# postgresql://usuario:password@localhost:5432/database
DATABASE_URL=

# Ambiente de ejecución
# development | production
NODE_ENV=development

# Secreto para firmar JWT
# Debe ser largo y aleatorio
JWT_SECRET=

# Orígenes permitidos para CORS
# Separados por coma
# Ejemplo:
# http://localhost:3000,http://localhost:5173
CORS_ORIGINS=http://localhost:3000
```

---

# 8. Inicializar Prisma

Inicializar Prisma:

```bash
pnpm exec prisma init
```

Esto crea:

```
prisma/
└── schema.prisma

.env
```

Verificar instalación:

```bash
pnpm exec prisma --version
```

Resultado esperado:

```
prisma                  : 7.x.x
@prisma/client          : 7.x.x
```

---

# Verificación final

Ejecutar:

```bash
node --version
pnpm --version
pnpm exec prisma --version
```
---

# PASO 1 — Base de datos con Prisma

# Verificación del estado de migraciones Prisma

Ejecutar el siguiente comando para comprobar el estado de las migraciones:

```bash
npx prisma migrate status
```
## Ejecución

![alt text](image.png)

## Resultado esperado

![alt text](image-2.png)

## Evidencia BD

![alt text](image-1.png)

---

# PASO 2 — Capa de modelos (acceso a datos)

## Confirmación

Se revisó la implementación de la capa de modelos y se confirma el comportamiento esperado:

* ✅ `getAllUsers()` **NO selecciona nunca el campo `password`**.
* ✅ `getUserById(id)` **NO selecciona nunca el campo `password`**.
* ✅ `getUserByEmail(email)` **SÍ incluye el campo `password`**.

---

# `getAllUsers()`

La función utiliza un `select` explícito:

```javascript
const userPublicSelect = {
  id: true,
  name: true,
  email: true,
  role: true,
  createdAt: true,
};

export async function getAllUsers() {
  return prisma.user.findMany({
    select: userPublicSelect,
    orderBy: {
      createdAt: 'desc',
    },
  });
}
```

El campo `password` no está incluido dentro del `select`, por lo tanto Prisma nunca lo retorna.

Resultado esperado:

```json
[
  {
    "id": 1,
    "name": "Daniel",
    "email": "daniel@example.com",
    "role": "user",
    "createdAt": "2026-07-14T10:00:00.000Z"
  }
]
```

El password nunca forma parte de la respuesta.

---

# `getUserById(id)`

Esta función utiliza el mismo selector público:

```javascript
export async function getUserById(id) {
  return prisma.user.findUnique({
    where: {
      id: parseInt(id, 10),
    },
    select: userPublicSelect,
  });
}
```

Por diseño, cualquier consulta de usuario por identificación pública devuelve solamente información segura.

Ejemplo:

```javascript
await getUserById(1);
```

Retorna:

```json
{
  "id": 1,
  "name": "Daniel",
  "email": "daniel@example.com",
  "role": "user",
  "createdAt": "2026-07-14T10:00:00.000Z"
}
```

No incluye:

```json
{
  "password": "..."
}
```

---

# `getUserByEmail(email)`

Esta función tiene un comportamiento diferente:

```javascript
const userWithPasswordSelect = {
  id: true,
  name: true,
  email: true,
  role: true,
  password: true,
  createdAt: true,
};

export async function getUserByEmail(email) {
  return prisma.user.findUnique({
    where: {
      email,
    },
    select: userWithPasswordSelect,
  });
}
```

Aquí el campo `password` sí se selecciona intencionalmente.

Ejemplo:

```javascript
await getUserByEmail("daniel@example.com");
```

Resultado:

```json
{
  "id": 1,
  "name": "Daniel",
  "email": "daniel@example.com",
  "role": "user",
  "password": "$2b$10$...",
  "createdAt": "2026-07-14T10:00:00.000Z"
}
```

---

# ¿Por qué existe esta diferencia?

El campo `password` contiene información sensible y **nunca debe exponerse en respuestas normales de la aplicación**.

---

# Conclusión

La diferencia existe por seguridad:

| Función            | Incluye `password` | Motivo                                  |
| ------------------ | ------------------ | --------------------------------------- |
| `getAllUsers()`    | ❌ No               | Evita exponer hashes de contraseñas     |
| `getUserById()`    | ❌ No               | Consulta pública segura                 |
| `getUserByEmail()` | ✅ Sí               | Necesario únicamente para validar login |

---

# PASO 3  — Utilidades de validación y sanitización

# `sanitizeString(str)`

## Descripción

La función:

* Acepta únicamente valores de tipo `string`.
* Elimina espacios al inicio y al final (`trim`).
* Limita la longitud máxima a 255 caracteres.
* No elimina etiquetas HTML ni caracteres especiales.

## Ejemplos

| Entrada                           | Resultado esperado                       |
| --------------------------------- | ---------------------------------------- |
| `"  Hola Mundo  "`                | `"Hola Mundo"`                           |
| `"Texto sin espacios"`            | `"Texto sin espacios"`                   |
| `12345`                           | `""`                                     |
| `"<script>alert('xss')</script>"` | `"<script>alert('xss')</script>"`        |
| `"a".repeat(300)`                 | Cadena de 255 caracteres `"aaaa...aaaa"` |

---

# `sanitizeEmail(email)`

## Descripción

La función:

* Acepta únicamente valores de tipo `string`.
* Elimina espacios al inicio y al final.
* Convierte el correo a minúsculas.
* Limita la longitud máxima a 254 caracteres.

## Ejemplos

| Entrada                         | Resultado esperado                             |
| ------------------------------- | ---------------------------------------------- |
| `" USER@EXAMPLE.COM "`          | `"user@example.com"`                           |
| `"Daniel.Molina@MAIL.COM"`      | `"daniel.molina@mail.com"`                     |
| `null`                          | `""`                                           |
| `" correo@test.com "`           | `"correo@test.com"`                            |
| `"A".repeat(260) + "@MAIL.COM"` | Cadena en minúsculas truncada a 254 caracteres |

---

# `hasControlChars(str)`

## Descripción

La función detecta caracteres de control ASCII:

* Del rango `0-31`.
* Código `127` (`DEL`).

Estos caracteres pueden utilizarse en ataques como inyección de cabeceras o manipulación de datos.

## Ejemplos

| Entrada                              | Resultado esperado |
| ------------------------------------ | ------------------ |
| `"Texto normal"`                     | `false`            |
| `"Hola\u0000Mundo"` (carácter nulo)  | `true`             |
| `"Linea1\nLinea2"` (salto de línea)  | `true`             |
| `"Texto\u007FFinal"` (DEL ASCII 127) | `true`             |
| `"<script>alert(1)</script>"`        | `false`            |

---

# `hasHtmlTags(str)`

## Descripción

La función detecta cadenas que tienen apariencia de etiquetas HTML.

Ejemplos detectados:

* `<script>`
* `<div>`
* `<img src="">`

No elimina contenido, solamente indica si existe una posible etiqueta.

## Ejemplos

| Entrada                           | Resultado esperado |
| --------------------------------- | ------------------ |
| `"Texto normal"`                  | `false`            |
| `"<script>alert('xss')</script>"` | `true`             |
| `"<b>Texto en negrita</b>"`       | `true`             |
| `"<img src=x onerror=alert(1)>"`  | `true`             |
| `"2 < 3 y 5 > 4"`                 | `false`            |

---

# Resumen de validaciones

| Función           | Validación principal                     |
| ----------------- | ---------------------------------------- |
| `sanitizeString`  | Limpieza y límite de longitud de textos  |
| `sanitizeEmail`   | Normalización segura de correos          |
| `hasControlChars` | Detección de caracteres de control ASCII |
| `hasHtmlTags`     | Detección de posibles etiquetas HTML     |

Estos casos cubren entradas normales, valores inválidos y posibles vectores maliciosos como XSS mediante `<script>` y caracteres nulos.

---

# PASO 4  — Configuración de JWT

## Confirmación de `COOKIE_OPTIONS`

Se confirma que la configuración de cookies de autenticación incluye:

```javascript
export const COOKIE_OPTIONS = {
  httpOnly: true,
  secure: isProduction,
  sameSite: 'lax',
  maxAge: 7 * 24 * 60 * 60 * 1000,
};
```

Por lo tanto:

* ✅ `httpOnly: true`
* ✅ `secure: true` únicamente cuando `NODE_ENV=production`
* ✅ `sameSite: 'lax'`
* ✅ `maxAge` configurado a 7 días

---

# Confirmación de `JWT_SECRET` obligatorio en producción

La configuración valida que exista un secreto JWT cuando la aplicación está en producción:

```javascript
const isProduction = process.env.NODE_ENV === 'production';

if (isProduction && !process.env.JWT_SECRET) {
  throw new Error(
    'JWT_SECRET is required when NODE_ENV=production'
  );
}
```

Esto significa:

* Si:

```env
NODE_ENV=production
```

y no existe:

```env
JWT_SECRET
```

la aplicación lanzará un error durante el inicio.

Ejemplo:

```text
JWT_SECRET is required when NODE_ENV=production
```

---

# Comportamiento en desarrollo

Cuando la aplicación no está en producción:

```env
NODE_ENV=development
```

y no existe:

```env
JWT_SECRET
```

el sistema:

1. Muestra un warning:

```text
[WARNING] JWT_SECRET is not defined. Using development fallback secret.
```

2. Utiliza un secreto temporal únicamente para desarrollo.

Este comportamiento permite trabajar localmente sin bloquear el inicio de la aplicación, pero **nunca debe utilizarse en producción**.

---

# Resumen

| Configuración                                    | Estado       |
| ------------------------------------------------ | ------------ |
| Cookie con `httpOnly:true`                       | ✅ Confirmado |
| Cookie segura en producción (`secure`)           | ✅ Confirmado |
| Protección `sameSite:lax`                        | ✅ Confirmado |
| Expiración de cookie 7 días                      | ✅ Confirmado |
| `JWT_SECRET` obligatorio en producción           | ✅ Confirmado |
| Fallback de secreto permitido solo en desarrollo | ✅ Confirmado |

La configuración garantiza que el token de autenticación esté protegido contra lectura desde JavaScript y evita iniciar ambientes productivos con una clave JWT insegura.

---

# PASO 5  — Middlewares de autenticación y autorización

## Confirmación

Se confirma que `isAuthenticated` **no confía únicamente en la información contenida dentro del JWT**.

El flujo implementado es:

1. Obtiene el token desde la cookie:

```javascript
const token = req.cookies?.token;
```

2. Verifica que el JWT sea válido:

```javascript
const payload = await verifyToken(token);
```

3. Utiliza el `id` del payload para consultar nuevamente la base de datos:

```javascript
const user = await getUserById(payload.id);
```

4. Guarda el usuario actualizado en:

```javascript
req.user = user;
```

Por lo tanto, `req.user` contiene información obtenida desde la base de datos y no directamente desde el payload del JWT.

---

# ¿Por qué es más seguro consultar la base de datos?

Un JWT firmado garantiza que su contenido no fue modificado, pero **no garantiza que la información almacenada dentro del token siga siendo actual**.

En este proyecto el JWT tiene una duración de 7 días, por lo que durante ese período podrían cambiar datos importantes del usuario.

Consultar la base de datos permite utilizar siempre la información vigente.

---

# Beneficios de obtener el usuario fresco desde la BD

## 1. Cambios de roles inmediatos

Ejemplo:

Un usuario inicia sesión como:

```json
{
  "id": 10,
  "role": "admin"
}
```

Se genera un JWT con ese rol.

Luego un administrador cambia su rol en la base de datos:

```json
{
  "id": 10,
  "role": "user"
}
```

Si la aplicación confiara únicamente en el JWT, el usuario podría continuar teniendo permisos de administrador hasta que el token expire.

Al consultar la base de datos:

```javascript
getUserById(payload.id)
```

se obtiene el rol actualizado:

```json
{
  "id": 10,
  "role": "user"
}
```

---

## 2. Permite bloquear o eliminar usuarios

Si un usuario es eliminado o deshabilitado:

```text
users
 └── id: 10
     status: inactive
```

el middleware puede detectar que ya no existe un usuario válido.

Resultado:

```http
401 Unauthorized
```

Sin esta consulta, un JWT válido podría seguir permitiendo acceso hasta su expiración.

---

## 3. Evita trabajar con información desactualizada

Los datos del usuario pueden cambiar:

* Nombre.
* Email.
* Rol.
* Permisos.
* Estado de la cuenta.

La base de datos siempre representa el estado actual del usuario.

---

## 4. La base de datos es la fuente de verdad

El JWT tiene como objetivo principal:

* Identificar al usuario.
* Probar que el token fue emitido por el servidor.

No debe utilizarse como única fuente para:

* Permisos.
* Roles actuales.
* Estado del usuario.

La fuente oficial para autorización debe ser la base de datos.

---

# PASO 6 — Registro y autenticación (auth + usuarios)

## 1. Confirmación: el registro fuerza `role: 'user'`

Se confirma que el registro **ignora cualquier valor de `role` enviado por el cliente**.

La creación del usuario se realiza en el servidor estableciendo explícitamente:

```javascript
role: 'user'
```

Ejemplo de una petición maliciosa:

```json
{
  "name": "Daniel",
  "email": "daniel@example.com",
  "password": "Password123",
  "role": "admin"
}
```

Aunque el cliente envíe:

```json
{
  "role": "admin"
}
```

el backend reemplaza ese valor antes de guardar:

```javascript
const user = await createUserModel({
  name: cleanName,
  email: cleanEmail,
  password: hashedPassword,
  role: 'user'
});
```

Resultado almacenado:

```json
{
  "name": "Daniel",
  "email": "daniel@example.com",
  "role": "user"
}
```

---

## ¿Por qué se fuerza el rol en el servidor?

El rol determina los permisos del usuario dentro de la aplicación.

Si el backend aceptara el valor enviado por el cliente, un atacante podría registrarse como administrador:

```json
{
  "email": "atacante@example.com",
  "password": "Password123",
  "role": "admin"
}
```

y obtener privilegios elevados.

Por seguridad:

* El cliente puede enviar datos de perfil.
* El servidor decide los permisos.

---

# 2. Confirmación: mensaje genérico en login

Se confirma que el login utiliza el mismo mensaje de error cuando:

1. El email no existe.
2. La contraseña es incorrecta.

El mensaje utilizado es:

```text
Credenciales inválidas
```

---

## Caso 1: Email inexistente

Ejemplo:

```text
Email enviado:
usuario-no-existe@example.com
```

El backend busca:

```javascript
const user = await getUserByEmail(email);
```

Si no encuentra usuario:

```javascript
return res.status(401).json({
  message: 'Credenciales inválidas'
});
```

Respuesta:

```json
{
  "message": "Credenciales inválidas"
}
```

---

## Caso 2: Contraseña incorrecta

Ejemplo:

Usuario existente:

```text
email:
daniel@example.com
```

Password enviada:

```text
PasswordIncorrecta123
```

La comparación falla:

```javascript
bcrypt.compare(
  password,
  user.password
)
```

Respuesta:

```json
{
  "message": "Credenciales inválidas"
}
```

---

# ¿Por qué usar el mismo mensaje?

Esto evita la **enumeración de usuarios**.

Una implementación insegura podría responder:

Caso email inexistente:

```text
Usuario no encontrado
```

Caso password incorrecta:

```text
Contraseña incorrecta
```

Un atacante podría probar múltiples correos y descubrir cuáles están registrados.

Ejemplo:

```text
probando:
admin@empresa.com

Respuesta:
Usuario no encontrado ❌

probando:
daniel@example.com

Respuesta:
Contraseña incorrecta ✅
```

Con esto podría construir una lista de usuarios válidos.

---

# Resultado de la validación

| Verificación                               | Estado       |
| ------------------------------------------ | ------------ |
| Registro ignora `role` enviado por cliente | ✅ Confirmado |
| Backend asigna siempre `role: 'user'`      | ✅ Confirmado |
| Usuario no puede registrarse como admin    | ✅ Confirmado |
| Email inexistente retorna error genérico   | ✅ Confirmado |
| Password incorrecta retorna error genérico | ✅ Confirmado |
| Prevención de enumeración de usuarios      | ✅ Confirmado |

La implementación mantiene la autorización bajo control del servidor y evita filtrar información sensible durante la autenticación.

---

# PASO 7 - CRUD de usuarios con autorización blindada

Este documento valida el comportamiento esperado del endpoint:

```http
PUT /api/users/:id
```

La autorización se basa en:

```javascript
req.user.id
req.user.role
```

El backend **no confía en los datos enviados por el cliente** para decidir permisos.

---

# Caso 1: Usuario normal intenta cambiar su propio rol

## Request

Usuario autenticado:

```json
{
  "id": 2,
  "role": "user"
}
```

Petición:

```http
PUT /api/users/2
```

Body:

```json
{
  "role": "admin"
}
```

---

## Validación interna

El middleware entrega:

```javascript
req.user = {
  id: 2,
  role: "user"
}
```

El controller evalúa:

```javascript
const isOwner = req.user.id === id;
// true

const isAdmin = req.user.role === 'admin';
// false
```

Como es dueño del usuario puede modificar datos propios, pero el cambio de rol tiene una restricción adicional:

```javascript
if (role !== undefined && !isAdmin) {
  return res.status(403);
}
```

---

## Respuesta esperada

Código:

```http
403 Forbidden
```

Body:

```json
{
  "message": "Solo un administrador puede cambiar roles"
}
```

Resultado:

✅ Ataque bloqueado.

---

# Caso 2: Usuario normal intenta modificar otro usuario

## Request

Usuario autenticado:

```json
{
  "id": 2,
  "role": "user"
}
```

Petición:

```http
PUT /api/users/1
```

Body:

```json
{
  "name": "x"
}
```

---

## Validación interna

El controller recibe:

```javascript
const id = parseInt(req.params.id, 10);
```

Resultado:

```javascript
id = 1
```

Comparación:

```javascript
req.user.id === id
```

Resultado:

```javascript
2 === 1
```

```text
false
```

Después:

```javascript
req.user.role === 'admin'
```

Resultado:

```text
false
```

Por lo tanto:

```javascript
!isOwner && !isAdmin
```

es verdadero.

---

## Respuesta esperada

Código:

```http
403 Forbidden
```

Body:

```json
{
  "message": "No tienes permisos para modificar este usuario"
}
```

Resultado:

✅ Ataque bloqueado.

---

# Caso 3: Usuario normal modifica sus propios datos

## Request

Usuario autenticado:

```json
{
  "id": 2,
  "role": "user"
}
```

Petición:

```http
PUT /api/users/2
```

Body:

```json
{
  "name": "Nuevo"
}
```

---

## Validación interna

Comparación:

```javascript
req.user.id === id
```

Resultado:

```text
2 === 2
```

```text
true
```

Entonces:

```javascript
isOwner = true
```

El usuario puede modificar información propia.

Se valida:

```javascript
name.length >= 2
```

Resultado:

```text
"Nuevo".length = 5
```

Validación correcta.

---

## Respuesta esperada

Código:

```http
200 OK
```

Body:

```json
{
  "id": 2,
  "name": "Nuevo",
  "email": "usuario@example.com",
  "role": "user",
  "createdAt": "2026-07-14T10:00:00.000Z"
}
```

Importante:

La respuesta **no incluye**:

```json
{
  "password": "..."
}
```

Resultado:

✅ Actualización permitida.

---

# Resumen de pruebas

| Caso | Usuario autenticado | Acción                  | Resultado esperado |
| ---- | ------------------- | ----------------------- | ------------------ |
| 1    | id 2, role user     | Cambiar su role a admin | ❌ 403              |
| 2    | id 2, role user     | Modificar usuario id 1  | ❌ 403              |
| 3    | id 2, role user     | Modificar su nombre     | ✅ 200              |

---

# Conclusión

La autorización funciona correctamente porque:

* Los permisos dependen de `req.user` obtenido desde el JWT verificado y la BD.
* El cliente no puede elevar privilegios enviando `role: "admin"`.
* Un usuario solo puede modificar su propio perfil.
* Los administradores mantienen capacidad de modificar otros usuarios.
* La contraseña nunca se devuelve en las respuestas.


---

# PASO 8 - CRUD de posts con control de propiedad

## 1. Confirmación: `createPost` usa `req.user.id` como autor

Se confirma que la creación de posts **no utiliza el `userId` enviado por el cliente**.

El controlador asigna el autor usando exclusivamente:

```javascript
userId: req.user.id
```

El usuario autenticado proviene del middleware `isAuthenticated`, donde:

1. Se verifica el JWT.
2. Se obtiene el usuario fresco desde la base de datos.
3. Se almacena en:

```javascript
req.user
```

---

## Intento de falsificación de autor

### Request malicioso

Usuario autenticado:

```json
{
  "id": 5,
  "role": "user"
}
```

El atacante envía:

```http
POST /api/posts
```

Body:

```json
{
  "title": "Post falso",
  "content": "Contenido",
  "userId": 1
}
```

---

## Comportamiento esperado

El backend ignora:

```json
"userId": 1
```

del body.

La creación utiliza:

```javascript
const post = await createPostModel({
  title,
  content,
  userId: req.user.id
});
```

Resultado guardado:

```json
{
  "title": "Post falso",
  "content": "Contenido",
  "userId": 5
}
```

---

## Resultado

✅ El usuario no puede crear posts a nombre de otro usuario.

La propiedad del recurso siempre queda asociada al usuario autenticado.

---

# 2. Confirmación: editar o borrar posts ajenos devuelve 403

Las operaciones:

```http
PUT /api/posts/:id
```

y

```http
DELETE /api/posts/:id
```

validan:

```javascript
post.userId === req.user.id
```

o:

```javascript
req.user.role === "admin"
```

---

# Caso 1: Usuario normal intenta editar un post ajeno

## Datos

Post existente:

```json
{
  "id": 10,
  "userId": 3
}
```

Usuario autenticado:

```json
{
  "id": 2,
  "role": "user"
}
```

Request:

```http
PUT /api/posts/10
```

Body:

```json
{
  "title": "Nuevo título",
  "content": "Nuevo contenido"
}
```

---

## Validación interna

Comparación:

```javascript
post.userId === req.user.id
```

Resultado:

```text
3 === 2
```

```text
false
```

Validación admin:

```javascript
req.user.role === "admin"
```

Resultado:

```text
false
```

---

## Respuesta esperada

HTTP:

```http
403 Forbidden
```

Body:

```json
{
  "message": "No tienes permisos para modificar este post"
}
```

Resultado:

✅ Edición bloqueada.

---

# Caso 2: Usuario normal intenta borrar un post ajeno

## Request

```http
DELETE /api/posts/10
```

Usuario autenticado:

```json
{
  "id": 2,
  "role": "user"
}
```

Post:

```json
{
  "id": 10,
  "userId": 3
}
```

---

## Validación

El usuario no es propietario:

```javascript
post.userId !== req.user.id
```

y no es administrador:

```javascript
req.user.role !== "admin"
```

---

## Respuesta esperada

HTTP:

```http
403 Forbidden
```

Body:

```json
{
  "message": "No tienes permisos para eliminar este post"
}
```

Resultado:

✅ Eliminación bloqueada.

---

# Caso permitido: administrador

Usuario:

```json
{
  "id": 99,
  "role": "admin"
}
```

Post:

```json
{
  "id": 10,
  "userId": 3
}
```

Aunque:

```text
99 != 3
```

el administrador puede modificar o eliminar porque:

```javascript
req.user.role === "admin"
```

Resultado:

```http
200 OK
```

---

# Resumen de controles

| Acción                             | Usuario normal | Admin       |
| ---------------------------------- | -------------- | ----------- |
| Crear post para sí mismo           | ✅ Permitido    | ✅ Permitido |
| Crear post indicando otro `userId` | ❌ Bloqueado    | ❌ Ignorado  |
| Editar post propio                 | ✅ Permitido    | ✅ Permitido |
| Editar post ajeno                  | ❌ 403          | ✅ Permitido |
| Borrar post propio                 | ✅ Permitido    | ✅ Permitido |
| Borrar post ajeno                  | ❌ 403          | ✅ Permitido |

---

## Conclusión

La implementación evita la manipulación de propiedad porque:

* El autor del post siempre viene de `req.user.id`.
* El cliente no puede definir el dueño del recurso.
* La edición y eliminación requieren ser propietario o administrador.
* Los permisos nunca dependen del body enviado por el usuario.

---

# PASO 9 - Protección CSRF

# Verificación de `csrfProtection`

Este documento confirma el comportamiento esperado del middleware:

```text
src/middlewares/csrf.middleware.js
```

El middleware implementa protección CSRF mediante **Double Submit Token**.

---

# 1. Métodos GET, HEAD y OPTIONS pasan sin validación

El middleware define métodos seguros:

```javascript
const safeMethods = [
  'GET',
  'HEAD',
  'OPTIONS',
];
```

Si la petición utiliza uno de estos métodos:

```javascript
if (safeMethods.includes(req.method)) {
  return next();
}
```

La petición continúa sin exigir:

* Cookie `csrfToken`.
* Header `x-csrf-token`.

---

## Ejemplo GET válido

Request:

```bash
curl -X GET http://localhost:3000/api/posts
```

Resultado esperado:

```http
200 OK
```

El middleware permite continuar hacia el controlador.

---

## Ejemplo OPTIONS válido

Request:

```bash
curl -X OPTIONS http://localhost:3000/api/posts
```

Resultado esperado:

```http
200 OK
```

o la respuesta configurada por CORS.

---

# 2. POST, PUT y DELETE requieren token CSRF válido

Los métodos que modifican estado:

```text
POST
PUT
PATCH
DELETE
```

no pasan directamente.

El middleware exige:

Cookie:

```http
Cookie: csrfToken=abc123
```

y header:

```http
x-csrf-token: abc123
```

Ambos valores deben coincidir.

---

# Caso 1: POST sin header CSRF

## Request

```bash
curl -X POST http://localhost:3000/api/posts \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Nuevo post",
    "content": "Contenido"
  }'
```

---

## Validación

El middleware encuentra:

```javascript
cookieToken = "abc123"
```

pero:

```javascript
headerToken = undefined
```

No existe coincidencia.

---

## Respuesta esperada

```http
403 Forbidden
```

Body:

```json
{
  "message": "CSRF token inválido"
}
```

Resultado:

✅ Bloqueado.

---

# Caso 2: PUT sin header CSRF

## Request

```bash
curl -X PUT http://localhost:3000/api/users/2 \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Nuevo"
  }'
```

---

## Resultado esperado

```http
403 Forbidden
```

Porque falta:

```http
x-csrf-token
```

Resultado:

✅ Bloqueado.

---

# Caso 3: DELETE sin header CSRF

## Request

```bash
curl -X DELETE http://localhost:3000/api/posts/10
```

---

## Resultado esperado

```http
403 Forbidden
```

Porque eliminar recursos requiere validación CSRF.

Resultado:

✅ Bloqueado.

---

# Caso 4: POST con token válido

## Request

```bash
curl -X POST http://localhost:3000/api/posts \
  -H "Content-Type: application/json" \
  -H "Cookie: csrfToken=abc123" \
  -H "x-csrf-token: abc123" \
  -d '{
    "title": "Nuevo post",
    "content": "Contenido"
  }'
```

---

## Validación interna

Comparación:

```javascript
crypto.timingSafeEqual(
  Buffer.from(cookieToken),
  Buffer.from(headerToken)
)
```

Resultado:

```text
true
```

La petición continúa.

---

## Respuesta esperada

```http
201 Created
```

Resultado:

✅ Permitido.

---

# Resumen de comportamiento

| Método  | Requiere CSRF | Sin header válido |
| ------- | ------------- | ----------------- |
| GET     | ❌ No          | ✅ Permite         |
| HEAD    | ❌ No          | ✅ Permite         |
| OPTIONS | ❌ No          | ✅ Permite         |
| POST    | ✅ Sí          | ❌ 403             |
| PUT     | ✅ Sí          | ❌ 403             |
| PATCH   | ✅ Sí          | ❌ 403             |
| DELETE  | ✅ Sí          | ❌ 403             |

---

# PASO 10 - Rate limiting

Este documento confirma el comportamiento del middleware:

```text
src/middlewares/rateLimit.middleware.js
```

El `authLimiter` está diseñado para proteger el endpoint de autenticación contra ataques de fuerza bruta.

---

## Configuración aplicada

El middleware utiliza:

```javascript
export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,

  limit: 10,

  skipSuccessfulRequests: true,

  standardHeaders: true,

  legacyHeaders: false,
});
```

---

## Confirmación: solo cuenta intentos fallidos

Se confirma que:

```javascript
skipSuccessfulRequests: true
```

hace que las solicitudes que terminan correctamente **no consuman el límite asignado**.

El límite configurado es:

```text
10 intentos por IP cada 15 minutos
```

pero únicamente se contabilizan intentos que no logran autenticarse.

---

## Ejemplo de comportamiento

## Caso 1: Intentos fallidos

Usuario realiza:

```text
Intento 1 ❌ contraseña incorrecta
Intento 2 ❌ contraseña incorrecta
Intento 3 ❌ contraseña incorrecta
Intento 4 ❌ contraseña incorrecta
```

Contador:

```text
4 / 10 intentos utilizados
```

La IP sigue permitida.

---

## Caso 2: Login exitoso

Solicitud:

```http
POST /api/auth/login
```

Credenciales:

```json
{
  "email": "usuario@example.com",
  "password": "Password123"
}
```

Respuesta:

```http
200 OK
```

El intento exitoso no consume límite.

Contador:

```text
4 / 10 intentos utilizados
```

---

## Caso 3: Exceso de intentos fallidos

Solicitudes:

```text
1 ❌
2 ❌
3 ❌
4 ❌
5 ❌
6 ❌
7 ❌
8 ❌
9 ❌
10 ❌
```

La siguiente solicitud:

```text
11 ❌
```

recibe:

```http
429 Too Many Requests
```

Respuesta:

```json
{
  "message": "Demasiados intentos de inicio de sesión. Intenta nuevamente en 15 minutos."
}
```

---

## ¿Por qué es importante `skipSuccessfulRequests`?

El objetivo del rate limit de login es proteger contra intentos maliciosos, no castigar a usuarios legítimos.

Sin esta opción:

```javascript
skipSuccessfulRequests: false
```

un usuario que inicia sesión correctamente varias veces consumiría el límite:

```text
Login correcto 1 ✅
Login correcto 2 ✅
Login correcto 3 ✅
...
```

Esto podría bloquear usuarios válidos.

---

Con:

```javascript
skipSuccessfulRequests: true
```

el sistema diferencia:

| Tipo de intento     | Consume límite |
| ------------------- | -------------- |
| Password incorrecta | ✅ Sí           |
| Usuario inexistente | ✅ Sí           |
| Login exitoso       | ❌ No           |

---

## Protección contra ataques

Esta configuración ayuda a prevenir:

* Ataques de fuerza bruta.
* Pruebas masivas de contraseñas.
* Intentos automatizados desde una misma IP.

Ejemplo:

Un atacante intenta:

```text
admin@example.com
password1
password2
password3
...
```

Después de 10 fallos:

```http
429 Too Many Requests
```

La IP debe esperar hasta que finalice la ventana de:

```text
15 minutos
```

---

# PASO 11 - Rutas y ensamblaje final (app.js)

Este documento revisa el orden de los middlewares solicitado para `src/app.js`.

---

## Orden correcto de inicialización

El archivo debe seguir este orden:

```javascript
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';

import helmet from 'helmet';
import cors from 'cors';
import cookieParser from 'cookie-parser';

import authRoutes from './routes/auth.routes.js';
import userRoutes from './routes/user.routes.js';
import postRoutes from './routes/post.routes.js';

import {
  apiLimiter,
} from './middlewares/rateLimit.middleware.js';

import {
  issueCsrfToken,
  csrfProtection,
} from './middlewares/csrf.middleware.js';

const app = express();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

/**
 * 1. Trust proxy
 */
app.set('trust proxy', 1);

/**
 * 2. Helmet (debe ir antes que el resto)
 */
app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: ["'self'"],
        styleSrc: ["'self'", "'unsafe-inline'"],
        objectSrc: ["'none'"],
        baseUri: ["'self'"],
        formAction: ["'self'"],
        frameAncestors: ["'none'"],
      },
    },
  })
);

/**
 * 3. JSON parser
 */
app.use(
  express.json({
    limit: '100kb',
  })
);

/**
 * 4. Cookie parser
 */
app
```
---

# PASO 12 - Verificación de seguridad de extremo a extremo

Este documento describe las pruebas que deben ejecutarse para verificar el correcto funcionamiento de la API.

> **Nota:** Las salidas mostradas corresponden al **resultado esperado**. Deben validarse ejecutando los comandos contra una instancia del servidor en funcionamiento.

---

## 1. GET `/` emite la cookie `csrfToken`

## Comando

```bash
curl -i -c cookies.txt http://localhost:3000/
```

## Resultado esperado

Código:

```http
HTTP/1.1 200 OK
```

Debe incluir una cabecera similar a:

```http
Set-Cookie: csrfToken=<TOKEN>; SameSite=Strict
```

## Resultado Real:

![alt text](image-3.png)

---

## 2. POST `/api/auth/login` sin `x-csrf-token`

## Comando

```bash
curl -i \
  -b cookies.txt \
  -H "Content-Type: application/json" \
  -d '{
    "email":"usuario@example.com",
    "password":"Password123"
  }' \
  http://localhost:3000/api/auth/login
```

## Resultado esperado

```http
HTTP/1.1 403 Forbidden
```

Body:

```json
{
  "message": "CSRF token inválido"
}
```

## Resultado Real:

![alt text](image-4.png)

---

## 3. POST `/api/auth/login` con CSRF válido

## Obtener el token CSRF

```bash
grep csrfToken cookies.txt
```

Supongamos:

```text
csrfToken=abc123...
```

## Login

```bash
curl -i \
  -b cookies.txt \
  -c cookies.txt \
  -H "Content-Type: application/json" \
  -H "x-csrf-token: abc123..." \
  -d '{
    "email":"usuario@example.com",
    "password":"Password123"
  }' \
  http://localhost:3000/api/auth/login
```

## Resultado esperado

```http
HTTP/1.1 200 OK
```

Debe incluir:

```http
Set-Cookie: token=<JWT>; HttpOnly
```

## Resultado Real

![alt text](image-5.png)

---

## 4. GET `/api/users` sin autenticación

## Comando

```bash
curl -i http://localhost:3000/api/users
```

## Resultado esperado

```http
HTTP/1.1 401 Unauthorized
```

Body:

```json
{
  "message": "No autenticado"
}
```

## Resultado Real

![alt text](image-6.png)

---

## 5. GET `/api/posts` (lectura pública)

## Comando

```bash
curl -i http://localhost:3000/api/posts
```

## Resultado esperado

```http
HTTP/1.1 200 OK
```

Ejemplo:

```json
[
  {
    "id": 1,
    "title": "Primer post",
    "content": "Contenido",
    "createdAt": "2026-07-14T15:30:00.000Z",
    "user": {
      "id": 2,
      "name": "Daniel",
      "email": "daniel@example.com"
    }
  }
]
```

## Resultado Real

![alt text](image-7.png)

---

## 6. Usuario normal intenta convertirse en administrador

Usuario autenticado:

```json
{
  "id": 2,
  "role": "user"
}
```

## Comando

```bash
curl -i \
  -b cookies.txt \
  -H "Content-Type: application/json" \
  -H "x-csrf-token: abc123..." \
  -X PUT \
  -d '{
    "role":"admin"
  }' \
  http://localhost:3000/api/users/2
```

## Resultado esperado

```http
HTTP/1.1 403 Forbidden
```

Body:

```json
{
  "message": "Solo un administrador puede cambiar roles"
}
```

## Resultado Real

![alt text](image-8.png)

---

## 7. Usuario normal intenta modificar otro usuario

Usuario autenticado:

```json
{
  "id": 2,
  "role": "user"
}
```

## Comando

```bash
curl -i \
  -b cookies.txt \
  -H "Content-Type: application/json" \
  -H "x-csrf-token: abc123..." \
  -X PUT \
  -d '{
    "name":"Nuevo"
  }' \
  http://localhost:3000/api/users/1
```

## Resultado esperado

```http
HTTP/1.1 403 Forbidden
```

## Resultado Real

![alt text](image-9.png)

---

## 8. Usuario normal intenta eliminar otro usuario

## Comando

```bash
curl -i \
  -b cookies.txt \
  -H "x-csrf-token: abc123..." \
  -X DELETE \
  http://localhost:3000/api/users/1
```

## Resultado esperado

```http
HTTP/1.1 403 Forbidden
```

## Resultado Real

![alt text](image-10.png)

---

## 9. Crear un post autenticado

Usuario autenticado:

```json
{
  "id": 2,
  "role": "user"
}
```

## Comando

```bash
curl -i \
  -b cookies.txt \
  -H "Content-Type: application/json" \
  -H "x-csrf-token: abc123..." \
  -d '{
    "title":"Mi primer post",
    "content":"Contenido del post"
  }' \
  http://localhost:3000/api/posts
```

## Resultado esperado

```http
HTTP/1.1 201 Created
```

Ejemplo:

```json
{
  "id": 5,
  "title": "Mi primer post",
  "content": "Contenido del post",
  "userId": 2,
  "createdAt": "2026-07-14T16:20:00.000Z"
}
```

## Resultado Real

![alt text](image-11.png)

---



