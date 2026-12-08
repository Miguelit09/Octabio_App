# Contrato de motores interactivos

Issue [#4](https://github.com/Miguelit09/Octabio_App/issues/4). Cada paso declara `engineId` + `payload`; la app resuelve un renderer vía `resolveEngine` (`src/engines/`).

Los pasos **no** son HTML arbitrario de lección: solo estos motores.

## Resultado de intento

Tipo `EngineAttemptResult` (`src/engines/types.ts`):

| `status` | Uso |
| --- | --- |
| `correct` | El alumno acertó (quiz, sandbox, …) |
| `incorrect` | Fallo recuperable; se permiten reintentos |
| `completed` | Actividad cerrada sin acierto/fallo (media, exploración) |

Interfaz común `EngineRenderer`: `mount(host, { step, onResult })` — monta UI y reporta vía `onResult`.

## Registro

`engineRegistry`: mapa `engineId → renderer`. Un `engineId` desconocido en runtime produce `{ ok: false, reason: "unknown_engine" }` (fallo controlado; el visor no crashea).

## Payloads por motor

Tipos canónicos en `src/engines/payloads.ts`.

| `engineId` | Estado MVP | Payload (campos) |
| --- | --- | --- |
| `quiz` | Implementado | `prompt`, `options[{ id, label }]`, `correctOptionId`, `feedbackCorrect?`, `feedbackIncorrect?` |
| `param_sandbox` | Implementado | `label`, `min`, `max`, `target`, `step?`, `unit?` |
| `media_player` | Implementado | `kind?` (`video` \| `pdf` \| `image`), `src?` (ruta `/content/...` o HTTPS), `caption?` |
| `block_workspace` | Stub | `stub?`, `prompt?` — UI placeholder |
| `spot_error` | Stub | `stub?`, `prompt?` — UI placeholder |

Ampliaciones de comportamiento: issues #9 (`quiz`), #10 (`param_sandbox`), #11 (`media_player`).
