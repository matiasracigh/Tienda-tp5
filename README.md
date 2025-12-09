# E-commerce Mobile App con React Native y Strapi

Una aplicación móvil completa de e-commerce para productos tecnológicos, construida con React Native (Expo) y Strapi como backend headless CMS.

## 📋 Características Principales

- ✅ **Autenticación completa** con roles (Admin/Customer)
- ✅ **Catálogo de productos** con filtros y búsqueda
- ✅ **Carrito de compras** con gestión de cantidades
- ✅ **Sistema de favoritos** para usuarios autenticados
- ✅ **Vista detallada de productos** con galería de imágenes
- ✅ **Gestión de pedidos** con checkout simulado
- ✅ **Panel de administración** en Strapi
- ✅ **Responsive design** optimizado para móviles

## 🏗️ Arquitectura

### Backend (Strapi v5)
- **Content Types**: Product, Category, Brand, Order, User
- **Relaciones**: Product ↔ Category, Product ↔ Brand, Order ↔ User
- **Permisos**: Role-based access control (Admin/Customer)
- **API**: REST/GraphQL con paginación y filtros

### Frontend (React Native + Expo)
- **Navegación**: Stack + Tab Navigator
- **Estado**: Context API para Auth, Cart, Favorites
- **UI**: Componentes nativos con estilos personalizados
- **API Client**: Axios con interceptores de autenticación

## 🚀 Instalación y Configuración

### Prerrequisitos

- **Node.js** 18+
- **Yarn/NPM**
- **Expo CLI**
- **Git**

### 1. Clonar el repositorio



### 2. Configurar el Backend (Strapi)

```bash
cd backend

# Instalar dependencias
npm install

# Configurar variables de entorno
cp .env.example .env
```

**⚠️ IMPORTANTE: Editar `backend/.env`**

```env
HOST=0.0.0.0
PORT=1337
APP_KEYS="tu_clave_1,tu_clave_2"
API_TOKEN_SALT=tu_api_token_salt_seguro
ADMIN_JWT_SECRET=tu_admin_jwt_secret_seguro
TRANSFER_TOKEN_SALT=tu_transfer_token_salt_seguro
JWT_SECRET=tu_jwt_secret_seguro
ENCRYPTION_KEY=tu_encryption_key_seguro
```

**Generar claves seguras:**
```bash
# Para APP_KEYS (generar 2 claves aleatorias)
openssl rand -base64 32
openssl rand -base64 32

# Para los JWT secrets (generar claves largas)
openssl rand -base64 64
```

```bash
# Construir la aplicación
npm run build

# Iniciar Strapi
npm run develop
```

**Acceder al panel de administración:**
- URL: `http://localhost:1337/admin`
- Crear usuario administrador en el primer inicio

### 3. Configurar la App Móvil (React Native)

```bash
cd ../mobile

# Instalar dependencias
npm install
```

**⚠️ IMPORTANTE: Configurar la IP del backend en `mobile/.env`**

```env
# Reemplazar con la IP de tu máquina/backend
API_BASE_URL=http://172.20.32.1:1337/api
API_BASE_URL_NO_API=http://172.20.32.1:1337/
```

