# Pendiente (sprints siguientes)

Fuera del prototipo actual (sprint 1).

## UI / estados

- Loading skeletons (login, home, grupos, listas admin)
- Bottom sheets: descartar edición con cambios sin guardar
- Confirms de borrado ricos (curso, usuario, categoría) con copy completo de Stitch
- Resto de vacíos/errores del set Stitch (~60 vistas)
- Auth borde: correo duplicado en registro, enlace de recuperación expirado, más variantes de recuperar

## Funcionalidad

- **SRS runtime (“Entrenamiento de vuelo” / cola de repaso) = V1.1** — en V1.0 ya hay `conceptIds` en pasos y telemetría de intentos en el store; falta algoritmo de espaciado, cola y UI de mantenimiento de base
- Export CSV/PDF real de reportes
- Reportes con agregaciones vivas más ricas
- Media real en visores (video/PDF hospedados)
- Deep links externos para recursos STEAM
- Backend, autenticación real, envío de correo
- Roles provisionados solo desde servidor

## Diseño / plataforma

- Pixel-perfect vs screenshots de Stitch
- Versionar HTML/assets de Stitch en el repo
- Layout desktop / proyecto Stitch desktop antiguo
- Migrar a Preact (u otro) si el DOM a mano duele
