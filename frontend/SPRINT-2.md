# Sprint 2 - Arquitectura Frontend y Autenticacion

## Objetivo

Este sprint tuvo como objetivo construir la base de autenticacion del frontend en Angular 15, conectandolo con la API real del backend en `http://localhost:3000/v1`, siguiendo la estructura pedida en la guia tecnica.

Se implementaron los siguientes puntos:

- Arquitectura modular del frontend.
- Flujo de `login` y `register` contra la API.
- Manejo de sesion con `BehaviorSubject<User | null>`.
- Persistencia de tokens y usuario en `localStorage`.
- `AuthInterceptor` para adjuntar token Bearer y manejar errores `401`.
- `AuthGuard` y `AdminGuard` para proteger rutas privadas.
- Formularios reactivos con validaciones visuales y mensajes de error.

## Arquitectura de carpetas

La estructura del proyecto respeta lo solicitado por el Sprint 2:

- `src/app/core/`
  Servicios singleton, guards, interceptores y modelos.
- `src/app/shared/`
  Modulo reservado para componentes y recursos reutilizables.
- `src/app/modules/auth/`
  Modulo de autenticacion con paginas de login y registro.
- `src/app/modules/users/`
  Modulo para gestion de usuarios.
- `src/app/modules/products/`
  Modulo para gestion de productos.

## Configuracion de API

Configuracion actual:

```ts
apiUrl: 'http://localhost:3000/v1'
```

Con esto, las llamadas de autenticacion apuntan a:

- `POST /auth/register`
- `POST /auth/login`

### Responsabilidades

- Consumir los endpoints de autenticacion.
- Mantener el usuario actual en memoria con `BehaviorSubject<User | null>`.
- Guardar y recuperar sesion desde `localStorage`.
- Exponer utilidades para saber si hay sesion activa.

### Flujo implementado

#### Register

El metodo `register(data)`:

1. Envia un `POST` a `http://localhost:3000/v1/auth/register`.
2. Espera una respuesta con:
   - `user`
   - `tokens.access.token`
   - `tokens.refresh.token`
3. Guarda los tokens y el usuario.
4. Actualiza el `BehaviorSubject`.

#### Login

El metodo `login(data)`:

1. Envia un `POST` a `http://localhost:3000/v1/auth/login`.
2. Guarda la sesion recibida.
3. Actualiza el usuario actual en memoria.

#### Logout

El metodo `logout()`:

1. Limpia `localStorage`.
2. Reinicia el `BehaviorSubject` a `null`.


### Funciones principales

- `getAccessToken()`
- `getRefreshToken()`
- `setTokens(accessToken, refreshToken)`
- `setUser(user)`
- `getUser()`
- `clear()`


### Formulario reactivo

Se implemento un formulario con los campos:

- `name`
- `email`
- `password`
- `confirmPassword`

### Validaciones

- `name`: obligatorio, minimo 3 caracteres.
- `email`: obligatorio y con formato valido.
- `password`: obligatoria, minimo 8 caracteres.
- `confirmPassword`: obligatoria.

### Custom validator

Se implemento un validador personalizado a nivel de `FormGroup` para verificar que:

- `password === confirmPassword`

Si no coinciden:

- el formulario queda invalido
- se marca error en `confirmPassword`
- se muestra el mensaje visual correspondiente

### UX y feedback

- Se usa `MatSnackBar` para mostrar errores devueltos por la API.
- El boton de envio se deshabilita mientras se procesa el registro.
- Al registrarse correctamente, el usuario queda autenticado y se intenta redirigir a `/users`.

## Pantalla de Login Funcionalidad

- Formulario reactivo para `email` y `password`.
- Validaciones visuales.
- Envio a `POST /auth/login`.
- Persistencia de sesion.
- Mensajes de exito y error con `MatSnackBar`.


#### Inyeccion del token

Si existe token de acceso:

- clona la request
- agrega el header:

```http
Authorization: Bearer <token>
```

#### Manejo de 401

Si el backend responde con `401 Unauthorized`:

1. Se ejecuta `logout()`.
2. Se limpia la sesion local.
3. Se redirige a `/auth/login`.

### AuthGuard Funcion

Protege rutas privadas para usuarios autenticados.

#### Logica

- Si existe sesion activa, permite acceso.
- Si no existe sesion, redirige a `/auth/login`.
- Ademas conserva `returnUrl` como query param.

### AdminGuard Funcion

Protege rutas reservadas a usuarios con rol `admin`.

#### Logica

- Si no hay sesion, redirige al login.
- Si hay sesion pero el rol no es `admin`, bloquea el acceso.
- Si el usuario es admin, permite la navegacion.

## Rutas protegidas Configuracion aplicada

- `/auth`
  modulo publico de autenticacion
- `/users`
  protegido con `AuthGuard`
- `/products`
  protegido con `AdminGuard`

Esto cubre  que un usuario no autenticado no debe poder entrar a `/users`.

## Restauracion de sesion

Al iniciar la aplicacion:

1. Se lee el usuario guardado en `localStorage`.
2. Se vuelve a cargar en el `BehaviorSubject`.
3. La app conserva el contexto de sesion al recargar la pagina.

## Flujo completo de register

1. El usuario abre `/auth/register`.
2. Completa nombre, email, password y confirmacion.
3. El formulario valida los datos localmente.
4. El custom validator confirma que ambas contrasenas coincidan.
5. Se envia el payload a `POST /auth/register`.
6. Si la API responde correctamente:
   - se guardan tokens
   - se guarda el usuario
   - se actualiza el `BehaviorSubject`
   - se muestra mensaje de exito
7. Si la API devuelve error:
   - se muestra el mensaje en `MatSnackBar`
