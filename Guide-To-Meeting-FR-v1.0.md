# Guía de cumplimiento — Requerimientos funcionales (v1.0)

Cómo la **versión 1.0** de Octabio (prototipo navegable: Vite + TypeScript, estado en `localStorage`) cubre los 15 requerimientos funcionales.

**Alcance de esta versión:** happy paths de Auth, Estudiante, Docente y Admin. No hay backend, autenticación real ni envío de correo. Ver `README.md`, `MAPA-NAVEGACION.md` y `PENDING.md`.

**Modelo de contenido (épico [#1](https://github.com/Miguelit09/Octabio_App/issues/1)):** la verdad canónica es **Programa → Misión → Micro-lección → Paso**. El legado Curso / `ContentItem` (`video|pdf|image|richtext|steam`) está **reemplazado** (no convive). Docs de producto: issue [#14](https://github.com/Miguelit09/Octabio_App/issues/14).

---

## Leyenda

| Estado | Significado |
| --- | --- |
| **Cumple** | El flujo principal del RF está navegable y persistido en el prototipo |
| **Parcial** | Hay base funcional o de dominio, pero faltan piezas clave del RF |
| **No cumple** | No existe modelo, pantallas ni flujo para ese RF en v1.0 |

---

## Resumen ejecutivo

| RF | Título corto | Estado v1.0 |
| --- | --- | --- |
| RF-01 | Registro y autenticación de estudiantes | **Cumple** (prototipo local) |
| RF-02 | Cuentas docentes (contenidos, actividades, monitoreo) | **Parcial** |
| RF-03 | Acceso a grupos por código o enlace | **No cumple** |
| RF-04 | Admin crea / edita / publica contenidos | **Cumple** (prototipo; metadatos + JSON) |
| RF-05 | Contenidos por módulos, niveles y objetivos STEAM | **Parcial** (jerarquía canónica; STEAM genérico) |
| RF-06 | Avance automático (logros, puntuaciones, niveles) | **Parcial** |
| RF-07 | Docente ve progreso de estudiantes | **Cumple** (prototipo) |
| RF-08 | Admin diseña gamificación (misiones, puntos, recompensas) | **No cumple** |
| RF-09 | Estudiante juega misiones / puntos / niveles | **Parcial** |
| RF-10 | Admin crea evaluaciones (diagnóstica, seguimiento, final) | **No cumple** |
| RF-11 | Evaluaciones interactivas | **Parcial** |
| RF-12 | Retroalimentación automática paso a paso | **Parcial** |
| RF-13 | Simulaciones del Kit Octabio | **No cumple** |
| RF-14 | Aprendizaje autónomo sin supervisión docente | **Cumple** |
| RF-15 | Administrar / ordenar / activar módulos STEAM | **Parcial** |

**Conteo:** 4 cumplen · 6 parciales · 5 no cumplen.

---

## Detalle por requerimiento

### RF-01 — Registro y autenticación básica de estudiantes

**Estado: Cumple (prototipo local)**

El estudiante puede crear cuenta, iniciar sesión y guardar progreso asociado a su usuario.

| Qué cubre v1.0 | Dónde |
| --- | --- |
| Registro de estudiante (nombre, correo, contraseña) | `#/registro` → `store.register` |
| Login con redirección al panel del rol | `#/login` → `store.login` |
| Sesión persistida | `localStorage` (clave de demo versionada en store) |
| Progreso ligado al usuario | `Enrollment` + `completedStepIds` / `stepAttempts` |
| Cambio de contraseña (sesión activa) | `#/perfil/contrasena` |

**Limitaciones:** auth solo en cliente; recuperación de contraseña simulada; sin backend ni correo real.

---

### RF-02 — Docentes crean cuentas para administrar contenidos, actividades y monitorear

**Estado: Parcial**

| Aspecto del RF | En v1.0 |
| --- | --- |
| Cuenta con rol docente e inicio de sesión | Sí (seed / alta por admin) |
| Autoregistro del docente | No — solo admin crea usuarios con rol `docente` |
| Administrar contenidos y actividades | No — autoría pedagógica en **JSON** del repo; admin solo metadatos de programa/misión (`#/admin/programas`) |
| Monitorear estudiantes | Sí — grupos, detalle de grupo y ficha de estudiante |

**Conclusión:** el monitoreo docente está listo; la creación de cuenta docente y la autoría de contenidos/actividades por el docente no.

---

### RF-03 — Registro o ingreso a grupos mediante códigos o enlaces

**Estado: No cumple**

| Qué pide el RF | Qué hay hoy |
| --- | --- |
| Código o enlace de acceso a un grupo | No existe |
| Evitar alta manual uno a uno por el docente | El estudiante se **inscribe solo** desde el catálogo; los **grupos** vienen del seed y no hay UI de invitaciones |

Rutas relacionadas que **no** sustituyen este RF: `#/app/catalogo`, `#/app/programa/:id` (inscripción libre a **programa**, no a grupo por código).

---

### RF-04 — Administradores crean, editan y publican contenidos educativos

**Estado: Cumple (prototipo; metadatos + JSON)**

| Capacidad | Ruta / API |
| --- | --- |
| Crear y editar metadatos de programa | `#/admin/programas/nuevo`, `#/admin/programas/:id` → `store.saveProgram` |
| Publicar / ocultar (activo) | Checkbox «Programa activo en catálogo» |
| Metadatos / orden de misiones | `#/admin/programas/:programId/misiones` |
| Ver estructura pedagógica | `#/admin/estructura/:programId` (solo lectura del árbol JSON) |
| Autoría de pasos | JSON en `content/programs/…` (schema [#3](https://github.com/Miguelit09/Octabio_App/issues/3)); **no** editor admin de pasos |
| Motores de paso | `quiz`, `param_sandbox`, `media_player` (+ stubs `block_workspace`, `spot_error`) |
| Categorías STEAM | `#/admin/categorias` |

**Reemplazo explícito:** ya no existen tipos de material `video|pdf|image|richtext|steam` como eje de progreso. La media vive en el motor `media_player` (`kind` + `src`).

**Limitaciones:** sin CMS completo; pasos solo vía pipeline JSON ([#13](https://github.com/Miguelit09/Octabio_App/issues/13)); hosting de media acotado a `public/content/` o HTTPS.

---

### RF-05 — Visualización estructurada por módulos, niveles y objetivos STEAM

**Estado: Parcial**

| Concepto del RF | Modelo v1.0 |
| --- | --- |
| Objetivos / ejes STEAM | `focus` del programa + **Categorías** de filtro; método STEAM **genérico** (sin kit físico ni objetivos STEAM como entidad formal) |
| Unidad de aprendizaje | **Programa** (level + focus) en catálogo y aula |
| «Módulos» operativos | **Misión** → **Micro-lección** → **Paso** (no hay entidad llamada «módulo») |
| Niveles | Solo en el **Programa** (`primaria` \| `secundaria`); no en perfil de usuario |
| Secuencia | Orden editorial en JSON; visor lineal por paso (issue [#8](https://github.com/Miguelit09/Octabio_App/issues/8)) |

Flujo estudiante: Catálogo → Detalle del programa → Aula → Visor de paso (`#/app/catalogo` … `#/app/paso/:programId/:stepId`).

**Por qué no «Cumple» del todo:** la jerarquía canónica cubre módulos/niveles en la práctica, pero el RF pide objetivos STEAM explícitos; aquí quedan como `focus` + categorías.

---

### RF-06 — Registro automático de avance (logros, puntuaciones, progreso por nivel)

**Estado: Parcial**

| Elemento | v1.0 |
| --- | --- |
| Avance automático al completar paso | Sí — `store.completeStep` (y derivados de micro-lección / misión / programa) |
| Porcentaje por programa | Sí — `store.programProgress` · `#/app/progreso` |
| Telemetría de intentos | Sí — `Enrollment.stepAttempts` (prep. SRS V1.1, [#6](https://github.com/Miguelit09/Octabio_App/issues/6)) |
| Logros / badges | No |
| Puntuaciones | No |
| Progreso por «nivel de usuario» | No (el nivel es del programa, no del perfil) |

---

### RF-07 — Docentes visualizan el progreso de sus estudiantes

**Estado: Cumple (prototipo)**

| Pantalla | Qué muestra |
| --- | --- |
| `#/doc/inicio`, `#/doc/grupos` | Grupos del docente |
| `#/doc/grupo/:id` | Lista de estudiantes con % de avance en el **programa** del grupo |
| `#/doc/estudiante/:id` | Ficha con progreso por programas inscritos |

Datos de demostración en seed (grupos e inscripciones).

---

### RF-08 — Administradores diseñan misiones, retos, puntos, recompensas y gamificación

**Estado: No cumple**

Existe la entidad pedagógica **Misión** (y tipos de paso `challenge`, etc.), pero **no** un sistema de gamificación: sin puntos, recompensas, diseño de misiones lúdicas ni economía de logros. El admin edita metadatos; la secuencia de retos vive en JSON editorial, no en un diseñador de gamificación.

---

### RF-09 — Estudiantes realizan misiones, acumulan puntos y desbloquean niveles

**Estado: Parcial**

El estudiante recorre **misiones** y **pasos** (incl. retos vía motores) y ve progreso porcentual. No hay puntos, recompensas ni desbloqueo de niveles de perfil; el «nivel» es atributo del programa.

---

### RF-10 — Administradores crean evaluaciones diagnósticas, de seguimiento y finales

**Estado: No cumple**

No existe tipo «evaluación» con fase diagnóstica / seguimiento / final, ni UI admin para crearlas. Los quizzes son pasos editoriales (`engineId: quiz`), no un ciclo evaluativo nombrado.

---

### RF-11 — Evaluaciones interactivas según temas del programa

**Estado: Parcial**

Hay interacción calificable vía motores prioritarios (`quiz`, `param_sandbox`) dentro del programa. Falta un módulo de «evaluaciones» como producto aparte y los stubs (`block_workspace`, `spot_error`) aún no evalúan de verdad.

---

### RF-12 — Retroalimentación automática (correcto / incorrecto + explicación paso a paso)

**Estado: Parcial**

Los motores implementados reportan `correct` / `incorrect` / `completed` y el visor registra intentos. No hay motor genérico de explicación pedagógica paso a paso ni feedback rico para todos los tipos de actividad.

---

### RF-13 — Simulaciones del Kit Octabio (sin hardware)

**Estado: No cumple**

Sin kit físico en esta fase (decisión del épico [#1](https://github.com/Miguelit09/Octabio_App/issues/1)). El tipo legado `steam` como placeholder de «recurso STEAM» **desapareció**; `param_sandbox` y otros motores no sustituyen un simulador del kit Octabio (sensores/motores/hardware).

---

### RF-14 — Avance autónomo sin supervisión docente

**Estado: Cumple**

| Capacidad | Evidencia |
| --- | --- |
| Inscripción libre a programas activos | Catálogo / detalle → `store.enroll` |
| Consumo de pasos sin gate del docente | Aula + Visor lineal |
| Progreso individual | `Enrollment` por `userId` + `programId` |
| El docente observa, no bloquea el avance | Solo lectura de progreso en panel docente |

Alineado con el glosario: inscripción habilita Aula, Visor y Progreso de forma individual.

---

### RF-15 — Administrar, ordenar, activar o desactivar módulos STEAM

**Estado: Parcial**

En v1.0 el «módulo» operativo del RF se reparte entre **Programa** (publicación) y la jerarquía **Misión / Micro-lección / Paso** (estructura).

| Capacidad del RF | v1.0 |
| --- | --- |
| Activar / desactivar | Sí — `Program.active` (catálogo solo muestra activos) |
| Crear / editar / eliminar programas (metadatos) | Sí — panel admin |
| Ordenar misiones (metadatos) | Sí — admin de misiones |
| Ordenar / editar pasos | Solo vía JSON del repo; admin ve estructura en solo lectura |
| Activar / desactivar pasos sueltos | No — se controla con `optional` / publicación del programa |
| Módulo como entidad distinta del programa | Sí en la práctica: **Misión** (y micro-lección) bajo el programa |

También: gestión de categorías STEAM y usuarios (activar/desactivar cuentas).

---

## Mapa RF → conceptos del sistema

| Concepto v1.0 | RFs que toca |
| --- | --- |
| Rol + Usuario + sesión | RF-01, RF-02 |
| Programa + Misión + Micro-lección + Paso + Categoría STEAM | RF-04, RF-05, RF-09, RF-11, RF-15 |
| Inscripción + Progreso (por paso) | RF-01, RF-06, RF-07, RF-14 |
| Grupo (cohorte docente) | RF-02, RF-07 — **no** RF-03 |
| Gamificación / evaluaciones formales / simulador de kit | RF-08, RF-10, RF-13 — fuera o parcial en v1.0 |

---

## Lectura para planificación

Bloques naturales hacia una v2+ según huecos de esta guía (y `PENDING.md`):

1. **Acceso a grupos** — códigos / enlaces (RF-03) sobre el modelo `Group` ya existente.
2. **Progreso enriquecido** — logros y puntuaciones (completa RF-06 / RF-09).
3. **Gamificación de producto** — puntos, recompensas, desbloqueos (RF-08, RF-09) sin confundir con la **Misión** pedagógica ya existente.
4. **Evaluaciones + feedback** — tipos diagnóstica/seguimiento/final y explicación rica (RF-10 … RF-12).
5. **Motores diferidos** — `block_workspace` real; cola SRS V1.1; colección `KnowledgeCard`.
6. **Simulador Kit Octabio** — RF-13 (fuera del alcance sin-kit del épico actual).
7. **Rol docente autor** — si el RF-02 debe incluir creación de contenidos/actividades por el docente (hoy JSON + admin metadatos).
8. **Backend real** — autentica y persiste fuera de `localStorage` lo ya cubierto en prototipo.
