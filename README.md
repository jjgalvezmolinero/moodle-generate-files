<div align="center">

<img src="public/favicon.svg" width="80" alt="Moodle Plugin Generator" />

# Moodle Plugin Generator

**Genera el esqueleto de cualquier plugin de Moodle en segundos**

[![Docker](https://img.shields.io/badge/Docker-ready-2496ED?logo=docker&logoColor=white)](https://www.docker.com/)
[![Node.js](https://img.shields.io/badge/Node.js-20-339933?logo=node.js&logoColor=white)](https://nodejs.org/)
[![Moodle](https://img.shields.io/badge/Moodle-3.11%2B-F98012?logo=moodle&logoColor=white)](https://moodle.org/)
[![License](https://img.shields.io/badge/License-AGPL%20v3-blue.svg)](LICENSE)
[![Vibe Coded](https://img.shields.io/badge/Vibe%20Coded-%E2%9C%A8-purple)](https://en.wikipedia.org/wiki/Vibe_coding)

</div>

---

## ¿Qué es esto?

Una aplicación web que genera automáticamente la estructura base de plugins para **Moodle LMS**. Selecciona el tipo de plugin, ponle nombre y descarga un ZIP listo para instalar.

Sin plantillas manuales. Sin copiar y pegar. Sin olvidar ficheros.

---

## ✨ Tipos de plugin soportados

| Tipo | Descripción | Archivos generados |
|------|-------------|-------------------|
| 🔌 **Plugin Local** | Funcionalidad general sin actividad de curso | `version.php`, `index.php`, `db/access.php`, `lang/` |
| 📚 **Módulo (Activity)** | Actividad dentro de un curso | `version.php`, `lib.php`, `mod_form.php`, `view.php`, `db/install.xml`, `db/access.php` |
| 🧩 **Bloque** | Bloque lateral o de dashboard | `version.php`, `block_*.php`, `db/access.php`, `lang/` |
| 🔐 **Autenticación** | Método de login personalizado | `version.php`, `auth.php`, `settings.php`, `lang/` |
| 🎨 **Tema** | Tema visual hijo de cualquier tema padre | `version.php`, `config.php`, `lib.php`, `settings.php`, `scss/` |
| 🔍 **Filtro** | Transforma contenido de texto | `version.php`, `filter.php`, `db/filterdefaulton.php`, `lang/` |

---

## 🎨 Constructor de temas avanzado

Al seleccionar el tipo **Tema**, se activa un panel visual interactivo para configurarlo al detalle:

- **Tema padre** — elige entre Boost, Classic, Moove, Adaptable u otro personalizado
- **Pestañas de configuración** — crea tantas páginas de ajustes como necesites en el panel de administración
- **Tipos de campo disponibles:**
  - 🎨 Color — selector de color con preview en tiempo real → genera variables SCSS dinámicas
  - ✏️ Texto — campo de texto simple
  - 📝 Área de texto — ideal para CSS personalizado (se inyecta automáticamente)
  - ☑️ Casilla — checkbox con valor por defecto configurable
  - 📋 Selector — dropdown con opciones personalizadas
  - 🖼️ Imagen/Logo — subida de imágenes desde el panel de Moodle
- **Vista previa en vivo** del árbol de archivos que se generará

---

## 🚀 Instalación y uso

### Con Docker (recomendado)

```bash
git clone https://github.com/tu-usuario/moodle-plugin-generator.git
cd moodle-plugin-generator
docker compose up -d
```

Abre el navegador en **http://localhost:3000**

> El contenedor tiene `restart: unless-stopped`, por lo que se levanta automáticamente con el sistema.

### Sin Docker

```bash
npm install
npm start
```

Requiere **Node.js 20+**

---

## 🛠️ Stack técnico

- **Backend** — Node.js + Express
- **Frontend** — HTML + CSS + JavaScript vanilla (sin frameworks)
- **Generación de ZIPs** — [archiver](https://www.npmjs.com/package/archiver)
- **Contenedor** — Docker + Compose

---

## 📁 Estructura del proyecto

```
moodle-plugin-generator/
├── src/
│   ├── server.js                  # API Express
│   └── generators/
│       ├── local_plugin.js        # Generador plugin local
│       ├── mod_activity.js        # Generador módulo actividad
│       ├── block.js               # Generador bloque
│       ├── auth.js                # Generador autenticación
│       ├── theme.js               # Generador tema (avanzado)
│       └── filter.js              # Generador filtro
├── public/
│   ├── index.html
│   ├── css/style.css
│   └── js/
│       ├── app.js                 # Lógica principal
│       └── theme-builder.js      # Constructor de temas interactivo
├── Dockerfile
└── compose.yml
```

---

## ⚡ Vibe Coded

Este proyecto ha sido desarrollado con **vibe coding** — una forma de programar en colaboración con IA donde la intención y la dirección creativa son del humano, y la implementación se construye de forma fluida e iterativa junto a un modelo de lenguaje.

> *"No escribir código línea a línea, sino dirigirlo como si fuera una conversación."*

---

## 📄 Licencia

Los plugins generados por esta herramienta son compatibles con la licencia **GNU AGPL v3**, tal y como requiere Moodle.

La herramienta en sí también se distribuye bajo **GNU AGPL v3**.

---

<div align="center">
  <sub>Hecho con ❤️ para la comunidad Moodle</sub>
</div>
