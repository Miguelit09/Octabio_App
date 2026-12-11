# Schema editorial de contenido (JSON)

Contrato del issue [#3](https://github.com/Miguelit09/Octabio_App/issues/3): la IA y el equipo editan JSON estructurado; la app valida al cargar. El formato de autoría **no** es HTML libre de lección (ni WebView de HTML generado): solo este schema + motores de la app.

Los campos de texto editorial (`title`, `description`, `focus`, `coverLabel`, `durationLabel`, `principleCard.*`) se validan como **texto plano**: si contienen etiquetas HTML, la carga falla con path de campo accionable.

## Convención de carpetas

```text
content/programs/<program-id>/
  program.json
  missions/
    <mission-id>.json
```

- `<program-id>` debe coincidir con `program.json` → `id`.
- Cada `<mission-id>.json` debe coincidir con el campo `id` de la misión.
- Media estática → ver [Assets estáticos](#assets-estaticos-publiccontent) (issue #11).

## Assets estáticos (`public/content/`)

Los pasos con `engineId: "media_player"` referencian media así:

| Forma de `payload.src` | Origen en disco / red |
| --- | --- |
| `/content/<programa-o-tema>/<archivo>` | Archivo en `public/content/<programa-o-tema>/<archivo>` (Vite lo sirve en la raíz `/content/...`) |
| `https://…` | URL HTTPS externa (demo, CDN, etc.) |

Reglas:

- Preferir mirror la carpeta del programa: p. ej. `public/content/prog-algo-sec/` ↔ pasos de `content/programs/prog-algo-sec/`.
- Extensiones habituales: imágenes (`.svg`, `.png`, `.webp`, `.jpg`), vídeo (`.mp4`, `.webm`), PDF (`.pdf`).
- **No** usar `http://`, `data:`, `javascript:`, rutas fuera de `/content/`, ni HTML de lección embebido.
- El motor valida el allowlist en runtime (`resolveAllowedMediaSrc`); el seed MVP incluye imagen local, PDF local y un vídeo HTTPS de demo.

## Jerarquía

```text
Programa
  └── Misión
        └── Micro-lección
              └── Paso (type + engineId + payload + conceptIds)
```

## Campos principales

### `program.json`

| Campo | Tipo | Notas |
| --- | --- | --- |
| `id` | string | Igual que el nombre de carpeta |
| `title`, `description` | string | Copy en español |
| `level` | `"primaria"` \| `"secundaria"` | Solo en programa |
| `focus` | string | p. ej. `algoritmia` |
| `active` | boolean | Visible en catálogo si true |
| `coverLabel` | string | Etiqueta corta de portada |

El contenido editorial **no** se ata a usuarios: aprendizaje libre. Los docentes ven progreso vía grupos (`Group.teacherId`), no vía el programa.

### `missions/<id>.json`

| Campo | Tipo | Notas |
| --- | --- | --- |
| `id`, `title`, `description` | string | |
| `order` | int > 0 | Orden en el programa |
| `microLessons` | array | Al menos una |

Cada micro-lección:

| Campo | Tipo | Notas |
| --- | --- | --- |
| `id`, `title`, `description` | string | |
| `durationLabel` | string? | p. ej. `"5 min"` |
| `order` | int > 0 | |
| `steps` | array | Al menos un paso |

Cada paso:

| Campo | Tipo | Notas |
| --- | --- | --- |
| `id`, `title` | string | |
| `type` | `observe` \| `predict` \| `challenge` \| `debug` \| `optimize` \| `synthesize` \| `media` | |
| `engineId` | `quiz` \| `param_sandbox` \| `block_workspace` \| `spot_error` \| `media_player` | |
| `payload` | objeto | Forma por motor: [docs/engines.md](./engines.md) (issue #4) |
| `conceptIds` | string[] | Preparación SRS |
| `order` | int > 0 | |
| `optional` | boolean? | p. ej. `optimize` no bloquea |
| `principleCard` | `{ title, body }`? | **Solo** si `type` es `synthesize` |

## Ejemplo de paso

```json
{
  "id": "step-predict-1",
  "type": "predict",
  "engineId": "quiz",
  "conceptIds": ["orbital-velocity"],
  "payload": {},
  "title": "Predice la salida",
  "order": 1
}
```

## Carga y validación

- Código: `src/data/content-schema.ts` (Zod; literales compartidos con `src/state/types.ts`) + `src/data/content-loader.ts` (+ `content-errors.ts`, `content-paths.ts`).
- El seed (`createSeed`) arma `programs` / `missions` / `microLessons` / `steps` desde el loader.
- Errores: `ContentValidationError` con lista `{ file, path, message }` (accionables: archivo JSON + path de campo; ids duplicados incluyen archivo y path).

## Fuera de este documento

- Contrato fino de `payload` por motor → [docs/engines.md](./engines.md) (issue #4).
- Pipeline editorial IA → revisión → repo → issue #13.
