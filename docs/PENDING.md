# Pendiente (producto)

La lista operativa vive en [`PENDING.md`](../PENDING.md) en la raíz del repo.

Parte del épico [#1](https://github.com/Miguelit09/Octabio_App/issues/1). Documentación de producto alineada: issue [#14](https://github.com/Miguelit09/Octabio_App/issues/14).

## Legado Curso / ContentItem

Reemplazado (no canónico): el eje `video|pdf|image|richtext|steam` ya no describe el progreso. Ver glosario en `MAPA-NAVEGACION.md` y dominio en `src/state/types.ts`.

## SRS / Entrenamiento de vuelo

- **Runtime de cola SRS = V1.1** — fuera del prototipo actual.
- En V1.0 ya están: `conceptIds` en el schema de `Step` y telemetría de intentos (`Enrollment.stepAttempts`) para no rediseñar el JSON cuando llegue la cola.

## Motores y conocimiento diferidos

- **`block_workspace` (y endurecer `spot_error`)** — stub en V1.0; implementación real fuera de alcance del épico.
- **Colección `KnowledgeCard`** — no existe; solo `principleCard` en pasos `synthesize`.
