# Pendiente (sprints siguientes)

Fuera del prototipo actual (sprint 1 / épico [#1](https://github.com/Miguelit09/Octabio_App/issues/1)).

## Legado reemplazado (no reabrir como modelo canónico)

El dominio **Curso** / **ContentItem** con tipos `video|pdf|image|richtext|steam` como eje de progreso quedó **reemplazado** por:

```text
Programa → Misión → Micro-lección → Paso (type + engineId)
```

No hay convivencia con el modelo viejo. Media se modela con el motor `media_player` (y assets en `public/content/` o URL HTTPS), no como ítem de curso. Detalle de producto: `MAPA-NAVEGACION.md`, schema: `docs/content-schema.md`.

## Diferido del épico #1

- **SRS runtime («Entrenamiento de vuelo» / cola de repaso) = V1.1** — en V1.0 ya hay `conceptIds` en pasos y telemetría de intentos en el store (`Enrollment.stepAttempts`); falta algoritmo de espaciado, cola y UI de mantenimiento de base (issue [#6](https://github.com/Miguelit09/Octabio_App/issues/6))
- **`block_workspace` real** — hoy contrato + stub UI (issue [#4](https://github.com/Miguelit09/Octabio_App/issues/4)); misma línea para endurecer `spot_error` más allá del placeholder
- **Colección `KnowledgeCard`** — diferida; en V1.0 solo existe `principleCard` embebido en pasos `synthesize` (sin catálogo/colección aparte)

## UI / estados

- Loading skeletons (login, home, grupos, listas admin)
- Bottom sheets: descartar edición con cambios sin guardar
- Confirms de borrado ricos (programa, usuario, categoría) con copy completo de Stitch
- Resto de vacíos/errores del set Stitch (~60 vistas)
- Auth borde: correo duplicado en registro, enlace de recuperación expirado, más variantes de recuperar

## Funcionalidad

- Export CSV/PDF real de reportes
- Reportes con agregaciones vivas más ricas
- Backend, autenticación real, envío de correo
- Roles provisionados solo desde servidor

## Diseño / plataforma

- Pixel-perfect vs screenshots de Stitch
- Versionar HTML/assets de Stitch en el repo
- Layout desktop / proyecto Stitch desktop antiguo
- Migrar a Preact (u otro) si el DOM a mano duele
