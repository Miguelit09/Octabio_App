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

Interfaz común `EngineRenderer`: `mount(host, { step, onResult })`.

- **Montar** → `mount`
- **Reportar resultado / completar** → `onResult` con `correct` | `incorrect` | `completed`

El visor decide qué hacer con el progreso persistido (p. ej. botón «Marcar como completado»). Los stubs pueden montar sin emitir `onResult`.

## Registro

`engineRegistry`: mapa `engineId → renderer`.

- Contenido editorial: Zod ya restringe `engineId` al enum conocido al cargar JSON.
- Runtime: `resolveEngine(string)` ante un id desconocido (p. ej. cast o dato no validado) produce `{ ok: false, reason: "unknown_engine" }` y el visor muestra error sin crashear.

## Payloads por motor

Tipos canónicos en `src/engines/payloads.ts`.

Los `read*Payload` son **tolerantes** en el motor (defaults seguros para no romper el UI). La validación estricta de autoría pertenece al loader/schema cuando se endurezca.

| `engineId` | Estado MVP | Payload (campos) |
| --- | --- | --- |
| `quiz` | Implementado (#9) | Ver [Quiz](#quiz) |
| `param_sandbox` | Implementado (#10) | Ver [Param sandbox](#param-sandbox) |
| `media_player` | Implementado (#11) | Ver [Media player](#media-player) |
| `block_workspace` | Stub | `stub?` (marcador editorial), `prompt?` — UI placeholder |
| `spot_error` | Stub | `stub?` (marcador editorial), `prompt?` — UI placeholder |

### Media player

Issue [#11](https://github.com/Miguelit09/Octabio_App/issues/11). Muestra un recurso media y cierra el paso con «Marcar como visto» → `completed`.

| Campo | Descripción |
| --- | --- |
| `kind?` | `video` \| `pdf` \| `image` (default de presentación: `video` si falta) |
| `src?` | Solo `/content/...` (archivo en `public/content/`) **o** URL `https://…`. Otros esquemas se descartan. |
| `caption?` | Texto accesible / pie; si falta, se usa el título del paso |

Comportamiento:

| `kind` | UI |
| --- | --- |
| `image` | `<img>` responsivo |
| `video` | `<video controls playsInline>` |
| `pdf` | CTA «Abrir PDF» (mobile-first) + `<object>` embebido desde `sm:` (sin iframe de lección HTML) |

Sin `src` válido: placeholder seguro. **No** se monta HTML arbitrario ni iframes de lección generada por IA.

Convención de assets: [docs/content-schema.md](./content-schema.md#assets-estaticos-publiccontent).

### Param sandbox

Issue [#10](https://github.com/Miguelit09/Octabio_App/issues/10). Controles (sliders) + feedback 2D (trayectoria + marcador de éxito) + criterio declarable.

| Campo | Descripción |
| --- | --- |
| `prompt?` | Texto de guía |
| `parameters[]` | `id`, `label`, `min`, `max`, `initial`, `step?`, `unit?` |
| `success` | `kind: "target"` → `parameterId`, `value`, `tolerance?` · o `kind: "range"` → `parameterId`, `min`, `max` |

Shape legado `{ label, min, max, target, step?, unit? }` se normaliza a un parámetro `p0` + `success.kind: "target"`.

Comportamiento por `step.type`:

| Tipo | UI | Resultado |
| --- | --- | --- |
| `observe` | Explorar + «Continuar explorando» | `completed` sin exigir ganar |
| `challenge` / `optimize` | «Comprobar» | `correct` / `incorrect` según criterio |

### Quiz

Issue [#9](https://github.com/Miguelit09/Octabio_App/issues/9). `mode` discrimina el shape; sin `mode` (legado) → `multiple_choice`. Feedback breve opcional en todos los modos: `feedbackCorrect?`, `feedbackIncorrect?`.

| `mode` | Campos | UI |
| --- | --- | --- |
| `multiple_choice` (default) | `prompt`, `options[{ id, label }]`, `correctOptionId` | Radiogroup + Comprobar |
| `true_false` | `prompt`, `correctAnswer` (boolean) | Verdadero / Falso + Comprobar |
| `numeric` | `prompt`, `expectedValue`, `tolerance?`, `unit?` | Input numérico + Comprobar |

Reintentos: cada `incorrect` se reporta al visor/store sin cerrar el paso; el alumno puede volver a comprobar sin límite.
