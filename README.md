# Sistema de Gestión de Inventario y Pedidos para una Tienda

Este proyecto es una solución web empresarial desarrollada con **Spring Boot 3 (Java 17)** en el backend y **React 19 + Vite** en el frontend, diseñada para gestionar de forma automatizada y precisa el **catálogo de inventario** de una tienda y el **flujo completo de pedidos de compra**. Corresponde a la **Entrega Final — PROY (Semana 18)** del curso Desarrollo Web Integrado (UTP), consolidando la evolución progresiva de APF1, APF2 y APF3.

### Integrantes del Equipo
* **Davila Guerra, Duvan Isai** — Participación: **100%**
* **Farfan Reyes, Erick Jean Piere** — Participación: **100%**
* **Ticona Ayqui, Evelyn** — Participación: **100%**
* **Lozano Peres, Andres** — Participación: **100%**

---

## ¿De qué trata el Sistema de Inventario y Pedidos?

El sistema es el núcleo operativo de una tienda que comercializa productos tecnológicos. Su objetivo principal es resolver la desconexión habitual entre el **inventario físico en almacén** y las **ventas realizadas a los clientes**, garantizando que nunca se venda un producto sin disponibilidad real.

### Funcionalidades Clave del Sistema:

1. **Gestión Integral de Inventario (Catálogo de Productos):**
   * Controla los artículos disponibles, sus precios unitarios y sus niveles de stock en tiempo real.
   * Permite dar de alta nuevos productos, consultar existencias, modificar datos y retirar artículos descatalogados (CRUD completo desde la interfaz web y REST).
   * Semilla de datos inicial precargada en MySQL.

2. **Motor de Reserva y Descuento Automático de Stock:**
   * Al recibir una orden de compra, el sistema valida inmediatamente si cada producto solicitado cuenta con stock suficiente.
   * Si hay stock disponible, **se descuenta automáticamente del inventario** y se genera la orden en estado `PENDIENTE`.
   * Si no hay existencias suficientes de algún producto, la operación se cancela en su totalidad (operación atómica `@Transactional`), protegiendo la integridad del inventario y respondiendo con un error descriptivo (`400 Bad Request`).

3. **Cálculo Transparente de Totales:**
   * Congela el precio unitario del producto en el momento exacto de la compra dentro del detalle del pedido (`OrderItem`).
   * Calcula el importe total sumando los subtotales (`cantidad * precioUnitario`) de cada ítem de forma matemática y sin intervención manual.

4. **Ciclo de Vida del Pedido y Reposición de Inventario:**
   * **Actualización de estado:** Permite transicionar el pedido de `PENDIENTE` a `PAGADO`.
   * **Cancelación con retorno de stock:** Si el administrador cancela un pedido (`POST /cancel`), el sistema **devuelve automáticamente las unidades de vuelta al inventario**, recuperando el stock disponible de los productos de forma inmediata.

---

## 1. Problema y Contexto de Negocio

### ¿Quién usa el sistema?
* **Administradores de la tienda:** Gestionan el catálogo de productos (CRUD), supervisan pedidos y gestionan pagos y cancelaciones.
* **Clientes de la tienda:** Consultan el catálogo de productos disponibles en tiempo real y realizan sus compras desde el catálogo (cada compra genera un pedido y descuenta el stock).

### ¿Qué necesidad resuelve?
En una tienda pequeña o mediana, la gestión manual de pedidos suele ocasionar pérdidas por:
1. **Falta de stock inesperada:** Vender productos que no están disponibles físicamente.
2. **Errores en cálculos:** Errores al calcular los totales e importes de las órdenes de forma manual.
3. **Falta de trazabilidad:** No saber en qué estado se encuentra un pedido (*Pendiente, Pagado, Cancelado*).

Este sistema automatiza estos procesos, descontando stock de manera inmediata al ingresar un pedido, calculando totales de forma transparente y manteniendo estados legibles de cada compra.

---

## 2. Tabla del Stack Tecnológico Completo

A continuación se detalla el inventario completo de herramientas, frameworks y librerías utilizadas en la solución, junto con su versión exacta y responsabilidad:

### 2.1. Frontend (SPA — Single Page Application)

| Tecnología / Librería | Versión | Tipo | Responsabilidad en el Sistema |
| :--- | :---: | :--- | :--- |
| **React** | `19.3.1` | Biblioteca UI | Construcción declarativa y modular de interfaces mediante componentes reactivos. |
| **React DOM** | `19.3.1` | Motor Web | Montaje y renderizado optimizado de componentes en el DOM del navegador. |
| **Vite** | `8.3.5` | Bundler & Servidor Dev | Entorno de desarrollo ultrarrápido con Hot Module Replacement (HMR) y empaquetado optimizado. |
| **React Router DOM** | `7.18.5` | Enrutador SPA | Gestión de rutas (`/login`, `/products`, `/orders`, `/forbidden`) y guardias de autenticación (`PrivateRoute`). |
| **Axios** | `1.21.0` | Cliente HTTP | Peticiones asíncronas REST, inyección automática de cabecera `Authorization: Bearer <token>` y captura centralizada de errores (400, 401, 403, 404). |
| **Context API (React)** | Nativo | Gestión de Estado | Manejo global del estado de sesión (`AuthContext`), almacenamiento del JWT en `localStorage` y métodos de login/logout. |
| **Vitest & Testing Library**| `3.2.x` / `16.x` | Testing Frontend | Suite de pruebas unitarias para validación de formularios, CRUD y control de stock. |
| **Vanilla CSS Moderno** | Estándar CSS3 | Estilos y Diseño | Sistema visual completo en modo oscuro, variables globales HSL, efectos de cristal (glassmorphism), modales y alertas reactivas. |

### 2.2. Backend (API REST Empresarial)

| Tecnología / Librería | Versión | Tipo | Responsabilidad en el Sistema |
| :--- | :---: | :--- | :--- |
| **Java** | `17` (LTS) | Lenguaje Base | Plataforma de programación y compilación del backend. |
| **Spring Boot** | `3.3.0` | Framework Core | Servidor Tomcat embebido, inyección de dependencias y configuración automática. |
| **Spring Web (MVC)** | `3.3.0` | Framework Web | Controladores RESTful (`@RestController`), endpoints JSON y negociación HTTP. |
| **Spring Security** | `6.x` | Seguridad | Filtro sin estado (stateless), autorización por roles (`ADMIN`, `CLIENTE`) y configuración CORS para `localhost:5173` y `localhost:4173`. |
| **JJWT (io.jsonwebtoken)** | `0.12.6` | Seguridad JWT | Emisión, firma criptográfica HMAC-SHA256 y verificación de tokens Bearer. |
| **Jakarta Validation** | `3.0` | Validación | Restricciones de validación sobre DTOs (`@NotBlank`, `@Positive`, `@Min`). |
| **Spring Data JPA** | `3.3.0` | Persistencia / ORM | Repositorios (`JpaRepository`), transacciones atómicas (`@Transactional`) y consultas JPQL optimizadas (`LEFT JOIN FETCH`). |
| **Hibernate Core** | `6.5` | Motor ORM | Mapeo relacional de entidades (`Product`, `Order`, `OrderItem`, `User`) a tablas MySQL. |
| **Lombok** | `1.18.38` | Utilidad de Código | Generación automática de getters, setters, constructores y builders. |

### 2.3. Persistencia, Testing y Herramientas

| Herramienta | Versión | Tipo | Responsabilidad en el Sistema |
| :--- | :---: | :--- | :--- |
| **MySQL Server** | `8.0+` | SGBD Relacional | Base de datos principal (`tienda_pedidos`) para persistencia de usuarios, catálogo y órdenes. |
| **MySQL Connector/J** | `8.3.0` | Driver JDBC | Conexión de bajo nivel entre Spring Boot y MySQL. |
| **H2 Database** | `2.2.x` | BD en Memoria | Entorno aislado para pruebas automatizadas sin afectar la BD MySQL real, y base de la demo local (perfil `h2`). |
| **JUnit 5 & Mockito** | `5.10` / `5.11` | Testing Unitario | Suite de 35 pruebas automatizadas bajo metodología TDD. |
| **Spring Test / MockMvc**| `3.3.0` | Testing Integración | Verificación de contratos HTTP y respuestas JSON en controladores. |
| **Postman / Newman** | `v10+` / `v6+` | Pruebas de API | Colección automatizada de 17 casos (18 peticiones HTTP incluyendo pre-request de login) y 34 assertions (100% aprobadas). |
| **Git / GitHub** | `2.x` | Control de Versiones | Historial progresivo continuo desde APF1 hasta la Entrega Final (PROY). |

---

## 3. Evolución del Proyecto por Avances

* **APF1 (Semana 5):** API REST inicial, controladores, servicios, repositorio en memoria, arquitectura por capas y pruebas unitarias con TDD.
* **APF2 (Semana 10):** Persistencia con Spring Data JPA y MySQL, consultas JPQL, transaccionalidad atómica, seguridad Spring Security con roles (`ADMIN`, `CLIENTE`), contraseñas BCrypt, autenticación JWT y suite de Postman.
* **APF3 (Semana 15):**
  * Aplicación cliente SPA completa construida con **React + Vite**.
  * Enrutamiento con React Router DOM v7 y rutas privadas (`PrivateRoute`) con protección de acceso por rol (`ADMIN` / `CLIENTE`).
  * Consumo asíncrono con Axios e interceptores automáticos para Bearer JWT.
  * CRUD visual completo de productos (crear, listar, editar con modal y eliminar).
  * Creación y gestión de pedidos con selección dinámica de catálogo, validación de stock y cálculo de totales.
  * Manejo integral de errores HTTP visibles en pantalla: `400 Bad Request` (stock insuficiente), `401 Unauthorized` (credenciales inválidas o expiración), `403 Forbidden` (pantalla de acceso denegado) y `404 Not Found`.
  * Configuración global de CORS en el backend Spring Boot para habilitar comunicación segura con `http://localhost:5173` (desarrollo) y `http://localhost:4173` (vista previa de producción).
* **PROY (Semana 18 — Entrega Final Actual):**
  * Persistencia principal consolidada en **MySQL (`tienda_pedidos`)** manteniendo perfil `h2` de respaldo para pruebas rápidas sin motor local.
  * Flujo completo de compra directa para el rol **`CLIENTE`** desde el catálogo (`POST /api/orders`) con descuento atómico de stock en MySQL y seguimiento desde el panel `ADMIN`.
  * Manejo de `400` ante parámetros faltantes o de tipo incorrecto y `409 Conflict` al intentar reactivar un pedido cancelado.
  * Suite ampliada a **35 pruebas de backend**, **20 pruebas de frontend** y **17 casos en Postman (34 assertions)**.

### 3.1. Organización Modular del Frontend

El código de `tienda-frontend/src/` se organiza por responsabilidades:

```text
tienda-frontend/src/
├── App.jsx              # Configuración de rutas principales (React Router)
├── main.jsx             # Punto de entrada de la aplicación
├── components/          # Componentes reutilizables
│   ├── Navbar.jsx       #   Barra de navegación según el rol
│   └── PrivateRoute.jsx #   Guardia de rutas (sesión y rol ADMIN)
├── pages/               # Pantallas completas, una por ruta
│   ├── LoginPage.jsx    #   /login      (pública)
│   ├── ProductsPage.jsx #   /products   (usuario autenticado)
│   ├── OrdersPage.jsx   #   /orders     (solo ADMIN)
│   └── ForbiddenPage.jsx#   /forbidden  (acceso denegado)
├── services/            # Comunicación con la API REST
│   ├── api.js           #   Cliente Axios con interceptor de token Bearer
│   ├── authService.js
│   ├── productService.js
│   └── orderService.js
├── context/
│   └── AuthContext.jsx  # Estado global de sesión (token, usuario y rol)
└── __tests__/           # Pruebas con Vitest y Testing Library
```

**Navegación entre pantallas:**

| Ruta | Acceso | Comportamiento |
|---|---|---|
| `/login` | Pública | Formulario de inicio de sesión |
| `/products` | Usuario autenticado | Catálogo protegido; sin sesión redirige a `/login` |
| `/orders` | Solo `ADMIN` | Un `CLIENTE` es enviado a `/forbidden` |
| `/forbidden` | Cualquiera | Pantalla de acceso denegado (403) |
| Cualquier otra | — | Redirección por defecto a `/login` |

---

## 4. Modelo de Clases y Dominio

```
+---------------+ 1        1..* +-------------+
|     Order     |-------------->|  OrderItem  |
+---------------+               +-------------+
| - id: Long    |               | - productId |
| - clientName  |               | - quantity  |
| - total       |               | - unitPrice |
| - status      |               +-------------+
+---------------+                      | *
                                       |
                                       v 1
                                +-------------+
                                |   Product   |
                                +-------------+
                                | - id: Long  |
                                | - name      |
                                | - price     |
                                | - stock     |
                                +-------------+
```

---

## 5. Matriz de Endpoints (Backend REST API)

### Autenticación (`/auth`)
| Método | URI | Entrada (JSON) | Respuesta Esperada | Código HTTP |
| :--- | :--- | :--- | :--- | :---: |
| **POST** | `/auth/login` | `{"username", "password"}` | Token JWT y datos del usuario | `200 OK` |

### Módulo de Productos (`/api/products`)
| Método | URI | Permiso | Descripción | Código HTTP |
| :--- | :--- | :---: | :--- | :---: |
| **GET** | `/api/products` | `ADMIN` y `CLIENTE` | Listar catálogo completo de productos (requiere JWT; sin token responde `401`) | `200 OK` |
| **GET** | `/api/products/{id}` | `ADMIN` y `CLIENTE` | Consultar producto por su ID (inexistente: `404`) | `200 OK` |
| **POST** | `/api/products` | `ADMIN` | Crear nuevo producto con precio y stock | `201 Created` |
| **PUT** | `/api/products/{id}` | `ADMIN` | Modificar datos de producto existente | `200 OK` |
| **DELETE** | `/api/products/{id}` | `ADMIN` | Eliminar producto del inventario | `200 OK` |

### Módulo de Pedidos (`/api/orders`)
| Método | URI | Permiso | Descripción | Código HTTP |
| :--- | :--- | :---: | :--- | :---: |
| **GET** | `/api/orders` | `ADMIN` | Listar todos los pedidos con sus detalles | `200 OK` |
| **GET** | `/api/orders/{id}` | `ADMIN` | Consultar detalle de un pedido específico | `200 OK` |
| **POST** | `/api/orders` | `ADMIN` y `CLIENTE` | Crear orden, verificar stock y descontar unidades (stock insuficiente: `400`) | `201 Created` |
| **PUT** | `/api/orders/{id}/status?status=PAGADO` | `ADMIN` | Cambiar el estado del pedido. Valores permitidos: `PENDIENTE`, `PAGADO`, `CANCELADO`. Sin el parámetro o con un valor inválido responde `400`; un pedido cancelado no se puede reactivar (`409`) | `200 OK` |
| **POST** | `/api/orders/{id}/cancel` | `ADMIN` | Cancelar orden y reponer existencias en inventario | `200 OK` |

---

## 6. Instrucciones para Ejecutar y Validar

> **Requisitos:** Java 17, Maven y Node.js. La demo con H2 no necesita instalar ninguna base de datos.

**Inicio rápido (Windows):** en la raíz del proyecto hay scripts que ejecutan los comandos de abajo con doble clic:

| Script | Qué hace |
| :--- | :--- |
| `1-iniciar-backend.bat` | Backend conectado a **MySQL** (`tienda_pedidos`, configuración principal) |
| `iniciar-backend-h2.bat` | Backend con base de datos **H2** en memoria (respaldo rápido sin instalar MySQL) |
| `2-iniciar-frontend.bat` | Frontend React + Vite |
| `3-correr-pruebas.bat` | Pruebas del backend (JUnit) y del frontend (Vitest) |

### 6.1. Iniciar el Backend (Spring Boot)
1. **Opción A (Con base de datos en memoria H2 - listo para probar sin instalar nada):**
   ```powershell
   mvn spring-boot:run "-Dspring-boot.run.profiles=h2"
   ```
   Los datos se reinician en cada arranque: siempre se cargan los mismos 4 productos y los usuarios demo.
2. **Opción B (Con MySQL):**
   Asegurarse de que el servicio MySQL esté corriendo con la base de datos `tienda_pedidos` y ejecutar (usa por defecto la conexión de `application.properties`; se puede sobrescribir con las variables de entorno `DB_USER`, `DB_PASSWORD` y `JWT_SECRET`):
   ```powershell
   mvn spring-boot:run
   ```
3. El servidor iniciará en: `http://localhost:8080`.

### 6.2. Iniciar el Frontend (React + Vite)
1. Abrir una terminal en la carpeta `tienda-frontend`:
   ```powershell
   cd tienda-frontend
   npm install
   npm run dev
   ```
2. Abrir el navegador en: `http://localhost:5173`.
3. El frontend se comunica con el backend en `http://localhost:8080`, por lo que ambos deben ejecutarse en la misma máquina.

### 6.3. Credenciales Demo Preconfiguradas
| Rol | Usuario | Contraseña | Permisos |
| :--- | :---: | :---: | :--- |
| **ADMIN** | `admin` | `admin123` | Acceso total: CRUD de productos, ver pedidos, pagarlos y cancelarlos. |
| **CLIENTE** | `cliente` | `cliente123` | Acceso restringido: consultar el catálogo y comprar productos. No accede a `/orders` ni al CRUD de productos. |

---

## 7. Pruebas Automatizadas y Códigos de Error HTTP

### 7.1. Pruebas Unitarias de Backend (JUnit 5 + TDD)
Para ejecutar las 35 pruebas automatizadas del backend:
```powershell
mvn test
```
Resultado: **`BUILD SUCCESS`** (100% de pruebas aprobadas sin fallos: 35 tests passed).

### 7.2. Pruebas Unitarias de Frontend (Vitest + React Testing Library)
Para ejecutar las pruebas automatizadas del frontend:
```powershell
cd tienda-frontend
npm test
```
Resultado: **`20 passed`** (100% de pruebas aprobadas). Incluye renderizado, CRUD de administrador, flujo de compra del rol `CLIENTE`, rechazo de stock/cantidades decimales y negativas, rutas protegidas por rol (`PrivateRoute`), configuración de rutas de `App` y navegación del `Navbar` según el rol.

### 7.3. Suite Automatizada en Postman (Newman)
Con el backend en ejecución, correr la colección de 17 casos (18 peticiones HTTP) y 34 assertions:
```powershell
npx newman run postman_collection.json --delay-request 200
```
Resultado: **`34 passed, 0 failed`**.

### 7.4. Demostración de Errores HTTP Solicitados en la Rúbrica
* **`401 Unauthorized`:** Ingresar credenciales erróneas en `/login` $\rightarrow$ La interfaz muestra el aviso *"Usuario o contraseña incorrectos. Verifica tus datos e inténtalo nuevamente."*.
* **`400 Bad Request`:** Intentar crear un pedido con cantidad mayor al stock disponible o enviar parámetros faltantes/inválidos $\rightarrow$ El backend rechaza la transacción y el frontend muestra alerta roja con el mensaje *"Stock insuficiente"*.
* **`403 Forbidden`:** Iniciar sesión como `cliente` e intentar acceder manualmente a `http://localhost:5173/orders` $\rightarrow$ La guardia de rutas redirige a la pantalla `/forbidden` (Acceso Denegado).
* **`404 Not Found`:** Consultar un producto inexistente (`GET /api/products/0`) $\rightarrow$ Retorna objeto JSON estructurado con estado 404.
* **`409 Conflict`:** Intentar cambiar a `PAGADO` un pedido que ya fue `CANCELADO` (`PUT /api/orders/{id}/status?status=PAGADO`) $\rightarrow$ Retorna JSON `409 Conflict` impidiendo reactivarlo.

---

## 8. Historial de Commits APF3 (Evolución Progresiva)

| # | Commit Hash | Mensaje de Commit | Descripción |
|---|:---:|---|---|
| 1 | `62152e8` | `feat: inicializar proyecto React + Vite para APF3` | Configuración base del entorno React. |
| 2 | `9c18ac4` | `feat: instalar axios y react-router-dom` | Incorporación de dependencias clave. |
| 3 | `72ab0db` | `refactor: organizar carpetas por responsabilidad` | Estructura modular (`services`, `pages`, `components`, `context`). |
| 4 | `e858c3d` | `feat: configurar HttpClientModule y variables de entorno` | Sistema de estilos CSS global y cliente API base. |
| 5 | `acb0a45` | `feat: definir rutas raiz con React Router v6` | Configuración de rutas y redirecciones (se usa actualmente React Router v7). |
| 6 | `6e85f9b` | `feat(auth): crear pagina de login con formulario` | Formulario de autenticación con validaciones. |
| 7 | `f79e1a5` | `feat(auth): implementar guard para rutas protegidas y navbar con logout` | Guardia `PrivateRoute` y control de rol en Navbar. |
| 8 | `28f4593` | `feat(products): CRUD completo de productos con validaciones y modal` | Gestión interactiva del catálogo de productos. |
| 9 | `6756ca2` | `feat(orders): crear, listar, pagar y cancelar pedidos desde el frontend` | Flujo de pedidos end-to-end con stock atómico. |
| 10 | `95a933a` | `feat(core): configurar CORS en SecurityConfig para permitir frontend React` | Habilitación de CORS para `localhost:5173`. |

## 9. Descripción de módulos 

| Módulo / Capa | Tecnología / Herramienta | Descripción / Implementación |
| :--- | :--- | :--- |
| **Frontend** | React 19 + Vite 8 | Desarrollo de una interfaz web SPA para TiendaTech, organizada en componentes reutilizables, páginas y servicios. Permite visualizar productos, gestionar pedidos e interactuar con el sistema de forma dinámica. |
| **Rutas y navegación** | React Router DOM 7 | Implementación de rutas públicas y protegidas. La ruta `/login` permite iniciar sesión, `/products` muestra el catálogo y `/orders` permite gestionar pedidos según los permisos del usuario. |
| **Cliente HTTP** | Axios 1.21 | Integración del frontend con la API REST de Spring Boot mediante solicitudes GET, POST, PUT y DELETE. Se implementaron interceptores para enviar automáticamente el token JWT y gestionar errores HTTP. |
| **Testing Frontend** | Vitest + React Testing Library | Herramientas destinadas a comprobar el funcionamiento de componentes, formularios y validaciones. Se revisaron restricciones de campos obligatorios, precios, cantidades y operaciones del catálogo y pedidos. |
| **Backend** | Java 17 + Spring Boot 3.3 | Desarrollo de una API REST organizada en capas Controller, Service y Repository. Implementación de la lógica de negocio para administrar productos, procesar pedidos y controlar la disponibilidad del inventario. |
| **Seguridad** | Spring Security + JWT (JJWT 0.12) | Implementación de autenticación mediante tokens Bearer y autorización basada en roles ADMIN y CLIENTE. Se protegieron los endpoints y se configuraron respuestas HTTP 401 y 403 ante accesos no autorizados. |
| **Persistencia / ORM** | Spring Data JPA + Hibernate | Gestión de entidades y operaciones sobre la base de datos mediante repositorios JPA. Se implementó la persistencia de productos, usuarios y pedidos, incluyendo validaciones de stock y reglas de negocio. |
| **Base de datos** | H2 en memoria / MySQL | Utilización de H2 como base de datos temporal para las pruebas locales, con compatibilidad MySQL. Se verificaron las tablas PRODUCTS, ORDERS, ORDER_ITEMS y USERS, así como los registros creados desde el frontend. |
| **Testing Backend** | JUnit 5 + MockMvc | Herramientas para realizar pruebas unitarias y de integración del backend. Se comprobaron respuestas HTTP 400, 401, 403, 404 y 409, además del comportamiento de las operaciones y restricciones del sistema. |

## 10. Decisiones técnicas

* **Arquitectura desacoplada (React + Spring Boot):** el frontend y el backend se comunican solo por API REST con JSON, por lo que cada parte puede desarrollarse, probarse y desplegarse por separado.
* **Autenticación JWT sin sesiones (stateless):** el backend no guarda sesiones; el frontend guarda el token y el rol en `localStorage` y un interceptor de Axios lo envía como `Authorization: Bearer <token>` en cada petición. Las contraseñas se almacenan con BCrypt.
* **Autorización por roles en el backend y en el frontend:** `SecurityConfig` protege cada endpoint por rol (`ADMIN` / `CLIENTE`) y `PrivateRoute` protege las rutas de la interfaz; el backend es la barrera real y el frontend mejora la experiencia de usuario.
* **Operaciones atómicas de stock:** crear y cancelar pedidos usan `@Transactional`, de modo que el descuento o la reposición de stock se confirma por completo o no se aplica.
* **Errores HTTP centralizados:** `GlobalExceptionHandler` devuelve respuestas JSON uniformes para 400, 401, 404 y 409, que el frontend muestra en pantalla.
* **Dos bases de datos según el uso:** MySQL como base principal y H2 en memoria (perfil `h2`) para la demo reproducible; las pruebas automatizadas siempre usan H2 y nunca tocan la base real.
* **Configuración sensible por variables de entorno:** la conexión a la base de datos y el secreto JWT pueden sobrescribirse con `DB_USER`, `DB_PASSWORD` y `JWT_SECRET`.

---

## 11. Tabla de Equivalencias Técnicas (Angular vs. React)

Dado que el frontend se implementó con **React 19 + Vite** manteniendo todos los conceptos arquitectónicos y de seguridad solicitados para Angular en el curso, se detalla la equivalencia técnica aplicada:

| Área / Criterio | Enfoque Angular (Referencia) | Implementación en React (TiendaTech) |
| :--- | :--- | :--- |
| **Arquitectura SPA** | Componentes con `@Component`, Templates HTML y TypeScript modular. | Componentes funcionales en JSX (`Navbar`, `ProductsPage`, `OrdersPage`) con Vite. |
| **Enrutamiento y Navegación** | `RouterModule`, `<router-outlet>` y arreglo `Routes`. | **React Router DOM 7** (`BrowserRouter`, `<Routes>` y `<Route>`). |
| **Seguridad y Protección de Rutas** | `CanActivate` Guards (`AuthGuard`) para restringir rutas. | Componente `PrivateRoute` consumiendo `AuthContext` según sesión y rol (`ADMIN`/`CLIENTE`). |
| **Integración de APIs (Cliente HTTP)** | `HttpClient` y `HttpClientModule` (RxJS Observables). | **Axios 1.21** con promesas asíncronas (`async/await`) en `src/services/`. |
| **Manejo de Tokens e Interceptores** | `HttpInterceptor` para adjuntar `Authorization: Bearer <token>`. | **Axios Interceptor** en `src/services/api.js` que inyecta el JWT y gestiona respuestas `401`/`403`. |
| **Formularios y Validaciones** | `ReactiveFormsModule` (`FormBuilder`, `FormGroup`, `Validators`). | Formularios controlados (`useState`) con `noValidate` y validaciones explícitas en pantalla. |
| **Testing Frontend** | Jasmine + Karma. | **Vitest 3 + React Testing Library**. |

---

## 12. Despliegue (Render + Vercel)

El sistema puede publicarse en internet con el **backend en Render** (contenedor Docker) y el **frontend en Vercel**. La demo local con los `.bat` sigue funcionando igual.

| Parte | Servicio | URL |
| :--- | :--- | :--- |
| Backend (Spring Boot) | Render | https://tienda-pedidos-api.onrender.com |
| Frontend (React + Vite) | Vercel | https://tienda-pedidos-vercel.vercel.app |

Para probar la aplicación publicada se usan las mismas credenciales demo de la sección 6.3.

### 12.1. Archivos de despliegue

| Archivo | Función |
| :--- | :--- |
| `Dockerfile` y `.dockerignore` | Construyen y ejecutan el backend (Java 17) con el perfil `demo`. |
| `src/main/resources/application-demo.properties` | Perfil `demo`: base H2 en memoria y consola H2 desactivada. |
| `tienda-frontend/vercel.json` | Redirige todas las rutas a `index.html` para que `/orders` o `/products` no den 404 al recargar. |

### 12.2. Variables de entorno

| Servicio | Variable | Valor |
| :--- | :--- | :--- |
| Render | `JWT_SECRET` | Clave secreta larga (mínimo 32 caracteres), distinta a la del repositorio |
| Render | `CORS_ALLOWED_ORIGINS` | URL pública del frontend en Vercel (sin `/` final) |
| Vercel | `VITE_API_URL` | URL pública del backend en Render (sin `/` final) |

`localhost:5173` y `localhost:4173` siguen permitidos en CORS, y si `VITE_API_URL` no está definida el frontend usa `http://localhost:8080`.

### 12.3. Pasos para publicar
1. **Render:** crear un *Web Service* desde el repositorio de GitHub con entorno **Docker**; definir `JWT_SECRET`. Copiar la URL generada.
2. **Vercel:** importar el repositorio con la carpeta raíz `tienda-frontend` y definir `VITE_API_URL` con la URL de Render. Copiar la URL generada.
3. **Render:** definir `CORS_ALLOWED_ORIGINS` con la URL de Vercel y reiniciar el servicio.

### 12.4. Consideraciones
* Con el perfil `demo` los datos viven en memoria: se reinician cada vez que el servicio se reinicia, y siempre se cargan los mismos productos y usuarios demo.
* En el plan gratuito de Render el servicio puede tardar cerca de un minuto en responder la primera vez si estuvo inactivo.

**13. Consideraciones finales y cierre del proyecto**
El desarrollo del Sistema de Gestión de Inventario y Pedidos – TiendaTech representa la consolidación de los conocimientos y competencias adquiridos durante el curso de Desarrollo Web Integrado. A través de las etapas APF1, APF2, APF3 y la entrega final PROY, se logró construir una solución web integral que conecta la gestión de productos con el proceso de compra, utilizando tecnologías modernas y una arquitectura organizada.

La implementación permitió automatizar actividades fundamentales del negocio, como el control de existencias, el registro de pedidos, el cálculo de importes y la actualización de estados. Asimismo, se incorporaron mecanismos de seguridad mediante autenticación JWT y control de acceso por roles, garantizando que cada usuario pueda realizar únicamente las operaciones correspondientes a sus permisos.

Desde el punto de vista técnico, la integración de React, Spring Boot, MySQL y Spring Security permitió desarrollar una aplicación modular, mantenible y preparada para futuras ampliaciones. Los resultados de las pruebas automatizadas —35 pruebas de backend, 20 de frontend y 34 validaciones satisfactorias en Postman— respaldan el correcto funcionamiento de los componentes evaluados.

Como proyección futura, se considera conveniente incorporar una base de datos persistente en la nube, reportes estadísticos, notificaciones de stock mínimo, integración con pasarelas de pago y herramientas de auditoría, con el propósito de acercar la solución a las necesidades de un entorno comercial en producción.

En conclusión, TiendaTech cumple con el propósito de ofrecer una herramienta tecnológica para optimizar la administración de inventarios y pedidos, reducir errores operativos y mejorar el control de las actividades comerciales. El proyecto constituye una base funcional y escalable para la transformación digital de pequeños y medianos negocios, evidenciando la aplicación práctica de los conocimientos de desarrollo frontend, backend, persistencia, seguridad, integración y pruebas de software.
