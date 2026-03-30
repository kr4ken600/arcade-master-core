<p align="center">
<img src="https://res.cloudinary.com/dq3szvi4l/image/upload/v1774638336/arcade_master_api_oeimqy.png" width="120"/>
</p>

<p align="center">
<a href="https://img.shields.io/badge/NestJS-E0234E?style=for-the-badge&logo=nestjs&logoColor=white">
<img src="https://img.shields.io/badge/NestJS-E0234E?style=for-the-badge&logo=nestjs&logoColor=white" />
</a>
<a href="https://img.shields.io/badge/TypeScript-007ACC?style=for-the-badge&logo=typescript&logoColor=white">
<img src="https://img.shields.io/badge/TypeScript-007ACC?style=for-the-badge&logo=typescript&logoColor=white" />
</a>
<a href="https://img.shields.io/badge/MariaDB-003545?style=for-the-badge&logo=mariadb&logoColor=white">
<img src="https://img.shields.io/badge/MariaDB-003545?style=for-the-badge&logo=mariadb&logoColor=white" />
</a>
<a href="https://img.shields.io/badge/License-AGPL_v3-blue.svg?style=for-the-badge">
<img src="https://img.shields.io/badge/License-AGPL_v3-blue.svg?style=for-the-badge" />
</a>
</p>

# 🕹️ Arcade Master API (Core Edition)

**Arcade Master Core** es el motor Open Source definitivo para la gestión de salones de maquinitas (Arcades) modernos. Diseñado con una arquitectura multi-tenant (multi-inquilino), permite a dueños de salones administrar sus máquinas, jugadores e invitaciones de forma segura, rápida y escalable.

## ✨ Características Principales

* 🏢 **Arquitectura Multi-Tenant:** Aislamiento total de datos. Un solo servidor puede manejar múltiples salones Arcade simultáneamente.
* 🎟️ **Sistema de Invitaciones VIP:** Los jugadores solo pueden registrarse mediante "Tickets Dorados" (códigos de un solo uso o usos limitados) generados por los administradores.
* 🔐 **Autenticación y Roles:** Sistema robusto con JWT. Soporta roles de `ADMIN` (dueños de salones) y `PLAYER` (jugadores).
* 🏆 **Leaderboards y Estadísticas:** Registro de sesiones de juego, puntuaciones altas, juegos más populares y estadísticas de hardware (ej. mandos más usados).
* ⚡ **Caché en Memoria:** Consultas ultrarrápidas de *High Scores* utilizando el sistema de caché nativo de NestJS (Zero-Config).

## 🛠️ Stack Tecnológico

* **Framework:** [NestJS](https://nestjs.com/) (Node.js)
* **Lenguaje:** TypeScript
* **Base de Datos:** MariaDB / MySQL
* **ORM:** TypeORM
* **Seguridad:** JWT (Passport), Bcrypt
* **Caché:** Caché en Memoria Local (NestJS Cache Manager)

## 🚀 Instalación y Despliegue Local

1. Clona este repositorio.

    ```bash
    git clone https://github.com/kr4ken600/arcade-master-core
    ```

2. Instala las dependencias del proyecto:

   ```bash
   npm install
   ```

3. Crea un archivo .env en la raíz del proyecto basándote en la siguiente estructura:

    ```bash
    # Database
    DB_HOST=ADD_INFO
    DB_PORT=ADD_INFO
    DB_USERNAME=ADD_INFO
    DB_PASSWORD=ADD_INFO
    DB_DATABASE=ADD_INFO
    DB_SYNCHRONIZE=ADD_INFO

    # Proyect
    NODE_ENV=ADD_INFO #development|prod
    PORT=ADD_INFO

    # JWT Config
    JWT_SECRET=ADD_INFO
    ```

4. Levanta el servidor en modo desarrollo:

    ```bash
    npm run start:dev
    ```

## ⚡ Eventos WebSocket Disponibles

El servidor de WebSockets corre en el mismo puerto que la API HTTP. Puedes conectarte y escuchar los siguientes eventos:

* `newHighScore`: Se emite globalmente cuando una partida recién guardada supera el récord histórico de un juego.

* **Payload**: { message, score, gameId, controller, arcadeId, sessionId }

## 🧪 Pruebas Unitarias

Este proyecto mantiene un estándar estricto de calidad. Para correr la suite de pruebas:

```bash
# Pruebas unitarias
npm run test

# Reporte de cobertura
npm run test:cov
```

## 🗺️ Endpoints

Para un desglose detallado de cada ruta, sus métodos HTTP, requisitos de autenticación y ejemplos de payload, consulta el archivo [ENDPOINTS.md](ENDPOINTS.md).

## ⚖️ Licencia (AGPL-3.0)

Este proyecto es de código abierto bajo la licencia **GNU Affero General Public License v3.0 (AGPL-3.0)**.

Esto significa que eres libre de descargar, modificar y usar este software. Sin embargo, si **alojas este software en un servidor de red y ofreces sus servicios a terceros (Software as a Service)**, estás obligado legalmente a hacer público y accesible todo el código fuente de tu versión modificada bajo esta misma licencia.

Para uso comercial sin el requisito de hacer público tu código fuente (Licencias Duales) o para acceder a características premium (Webhooks en tiempo real, Almacenamiento en la Nube y Escalabilidad Masiva con Redis), por favor contacta al **autor**.

## 👾 Player 1 / Autor

Diseñado y desarrollado con ☕ y mucho código por [**Kr4ken600**](https://github.com/kr4ken600).<br>
*(Architect of the Arcade Master API)*

**"Insert Coin to Continue..."** 🪙
