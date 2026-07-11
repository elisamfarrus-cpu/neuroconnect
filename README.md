# NeuroConnect

> Red social para conectar personas neurodivergentes en Espana.

NeuroConnect es una aplicacion web fullstack que permite a personas neurodivergentes registrarse, crear su perfil, explorar otros usuarios por ubicacion (comunidad, provincia, ciudad) y comunicarse mediante chat y dibujos.

## Caracteristicas

- Registro y autenticacion de usuarios con perfil de neurodivergencia
- Exploracion de usuarios con filtros por ubicacion usando mapas Leaflet
- Sistema de conexiones entre usuarios
- Chat en tiempo real
- Envio de dibujos
- Gestion de perfil con imagen de perfil

## Stack tecnico

| Componente | Tecnologia |
|------------|------------|
| Backend | Node.js + Express 5 |
| Base de datos | SQLite (better-sqlite3) |
| Frontend | HTML/CSS/JavaScript vanilla |
| Mapas | Leaflet |
| Autenticacion | JWT + bcryptjs |
| Uploads | Multer + Sharp |

## Estructura del proyecto

`
neuroconnect/
  server/
    index.js          # Punto de entrada del servidor
    middleware/        # Middleware de autenticacion
    models/           # Modelos de datos
    routes/           # Rutas de la API
      auth.js         # Registro y login
      profile.js      # Gestion de perfil
      explore.js      # Explorar usuarios
      connections.js  # Conexiones entre usuarios
      messages.js     # Mensajeria
  public/
    index.html        # Pagina principal
    app.js            # Logica del frontend
    api.js            # Cliente API
    drawing.js        # Modulo de dibujo
    styles.css        # Estilos
    uploads/          # Archivos subidos por usuarios
`

## Instalacion y ejecucion

`ash
# Clonar el repositorio
git clone https://github.com/elisamfarrus-cpu/neuroconnect.git
cd neuroconnect

# Instalar dependencias
npm install

# Iniciar en modo desarrollo
npm run dev

# Iniciar en produccion
npm start
`

El servidor se ejecutara en http://localhost:3000 por defecto.

## Licencia

ISC