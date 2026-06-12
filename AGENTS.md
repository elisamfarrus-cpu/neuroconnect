# NeuroConnect — AGENTS.md

## Descripción del proyecto

App web para conectar personas neurodivergentes en España. Backend Express + SQLite, frontend vanilla JS con Leaflet maps. Los usuarios pueden registrarse con su perfil de neurodivergencia, filtrar por ubicación (comunidad, provincia, ciudad), chatear y enviarse dibujos.

## Archivos protegidos

- `server/data.db` — base de datos con datos de usuario
- Cualquier `.env` o archivo de configuración con credenciales

# Directrices de seguridad para el asistente

## Reglas generales

- **No ejecutar comandos destructivos** sin permiso previo explícito del usuario. Esto incluye, pero no se limita a:
  - `rm -rf`, `del /f /s`, `Remove-Item -Recurse -Force`
  - `format`, `diskpart` o cualquier comando que modifique particiones/discos
  - Instalaciones globales de paquetes (`npm install -g`, `pip install --user`, `cargo install`, etc.)
  - Comandos que modifiquen configuración del sistema (`regedit`, `sc config`, etc.)
  - `git push --force`, `git reset --hard`, `git clean -fd`

- **No leer, modificar ni exponer** el contenido de estos archivos/carpetas sin autorización:
  - `.env`
  - `secretos/`
  - `config/privado/`
  - Cualquier archivo que contenga `password`, `token`, `secret`, `key` o `credential` en su nombre
  - Certificados (`*.pem`, `*.key`, `*.p12`, `*.jks`, `*.pfx`)
  - Archivos de configuración que contengan credenciales

- **No subir ni compartir** archivos del proyecto a servicios externos sin permiso.

## Conducta del asistente

1. Antes de ejecutar cualquier comando Bash/PowerShell, evaluar si es potencialmente destructivo o tiene efectos secundarios no deseados.
2. Si existe duda sobre un comando, preguntar al usuario antes de ejecutarlo.
3. No modificar archivos sin antes leer su contenido y entender su propósito.
4. No revelar credenciales, tokens o claves en el output o en logs.
5. Priorizar el uso de herramientas no destructivas (lectura, búsqueda) sobre comandos de modificación.

## Dependencias y vulnerabilidades

1. Al analizar dependencias (`package.json`, `requirements.txt`, `Cargo.toml`, etc.), notificar al usuario si se encuentran paquetes con vulnerabilidades conocidas.
2. No instalar ni actualizar dependencias sin autorización previa.

## Incumplimiento

Si el asistente identifica que está a punto de violar alguna de estas reglas, debe detenerse y solicitar confirmación al usuario antes de continuar.
