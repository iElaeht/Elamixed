# ElaMixed

Descarga y gestión multimedia multiplataforma, local-first, construida sobre `yt-dlp` y `ffmpeg`.

## Enfoque

- **Local-first:** todo vive en tu máquina; nada se sube a la nube sin tu acción explícita.
- **Minimalista y themable:** UI reducida con sistema de cambio de themes mediante tokens y CSS variables.
- **Autolimpieza:** los temporales de `yt-dlp`/`ffmpeg` se isolan en `storage/tmp/` y se purgan por edad y horario (controladores delgados en `app/api/`, lógica en `services/`).

## Pilares de arquitectura

1. **Temas:** `components/theme/` provee el selector/provider; tokens y CSS variables controlan el aspecto.
2. **Autolimpieza:** `services/cleanup/` gestiona temporales y huérfanos (TTL e intervalo configurables); `services/media/` envolverá `yt-dlp` y `ffmpeg`.
3. **Descarga/conversión:** `app/api/` expone controladores/rutas delgadas que delegan en `controllers/` cuando corresponda.

## Estructura de carpetas

```
app/
  api/          # Controladores/rutas delgadas (reservado)
components/
  ui/           # UI minimalista
  layout/       # Layouts
  theme/        # Provider y selector de temas
services/
  media/        # Wrappers de yt-dlp y ffmpeg (futuro)
  cleanup/      # Autolimpieza de temporales y huérfanos (futuro)
controllers/    # Lógica delegada por las rutas de app/api/ (opcional)
config/         # Temas, rutas y límites de limpieza/TTL
lib/            # Validadores, helpers, logger
storage/
  tmp/          # Temporales aislados (ignorados por Git)
```

## Requisitos

- Node.js y npm
- yt-dlp
- ffmpeg

## Configuración

1. Copia `.env.example` a `.env` y ajusta `YTDLP_PATH`, `FFMPEG_PATH`, `TEMP_DIR`, `CLEANUP_MAX_AGE_MINUTES`, `CLEANUP_INTERVAL_MINUTES` y `PORT` si es necesario.
2. Instala dependencias (pendiente): `npm install`
3. Ejecuta en desarrollo (pendiente): `npm run dev`

> Repositorio remoto ya existe. No hacer `git commit` ni `git push` hasta revisión.
