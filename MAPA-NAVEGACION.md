# Mapa de navegación — Octabio

Mapa conceptual del flujo en **terminología del sitio**. Las rutas técnicas (`#/...`) van solo como dato secundario.

Alineado al épico [#1](https://github.com/Miguelit09/Octabio_App/issues/1) (Programa → Misión → Micro-lección → Paso). El legado **Curso** / **ContentItem** (`video|pdf|image|richtext|steam`) quedó **reemplazado**: ya no es el eje de progreso ni el glosario canónico (ver §1 y `PENDING.md`).

**Leyenda de estado**

| Tag | Significado |
| --- | --- |
| `[listo]` | Pantalla navegable con happy path del prototipo |
| `[parcial]` | Pantalla existe; comportamiento simulado o placeholder |
| `[pendiente]` | Pantalla de borde aún no implementada (sí sería destino de navegación) |

---

## 1. Glosario de conceptos

| Concepto | Qué es en Octabio |
| --- | --- |
| **Rol** | Estudiante, Docente o Admin; define el panel y la navegación inferior |
| **Programa** | Unidad de catálogo STEAM con `level` (primaria/secundaria) y `focus` temático; se publica activa/inactiva |
| **Misión** | Bloque pedagógico dentro de un programa (orden editorial) |
| **Micro-lección** | Unidad corta (~4–6 min) dentro de una misión; contiene la secuencia de pasos |
| **Paso** | Unidad de progreso: tipología pedagógica (`observe`, `predict`, `challenge`, `debug`, `optimize`, `synthesize`, `media`) + motor (`engineId`) |
| **Motor** | Componente de la app que renderiza el paso (`quiz`, `param_sandbox`, `media_player`; stubs: `block_workspace`, `spot_error`) |
| **Nivel** | Solo en el **Programa** (`primaria` \| `secundaria`); no hay nivel en el perfil de usuario |
| **Inscripción** | Vínculo estudiante ↔ programa; habilita Aula, Visor por pasos y Progreso |
| **Aula** | Vista del estudiante sobre misiones / micro-lecciones / pasos de un programa inscrito |
| **Visor** | Wizard lineal de un **paso** (atrás sí, saltar adelante no); progreso se marca por paso |
| **Progreso** | Avance derivado de pasos completados (micro-lección / misión / programa) |
| **Grupo** | Cohorte a cargo de un docente, ligada a un **programa** y a una lista de estudiantes |
| **Usuario** | Cuenta con nombre, correo, rol y estado activo/inactivo |
| **Perfil** | Datos de la sesión actual (cualquier rol autenticado) |
| **Categoría STEAM** | Etiqueta de filtro/navegación en catálogo (no sustituye `level`/`focus` del programa) |

### Legado (no canónico)

| Antes | Ahora |
| --- | --- |
| **Curso** + **Contenido** (`ContentItem`) | **Programa** → **Misión** → **Micro-lección** → **Paso** |
| Eje de progreso `video\|pdf\|image\|richtext\|steam` | Progreso por **paso**; media vía motor `media_player` (`kind` + `src`), no como tipo de ítem de curso |

---

## 2. Acceso (pre-login)

### Outline

- **Bienvenida** `[listo]` (`#/`)
  - → **Iniciar sesión** `[listo]` (`#/login`)
  - → **Crear cuenta** `[listo]` (`#/registro`) — solo estudiantes
    - → **Revisa tu correo** `[listo]` (`#/registro/exito`)
    - → **Correo duplicado** `[pendiente]` (borde auth)
  - → **Recuperar contraseña** `[parcial]` (`#/recuperar`) — envío simulado
    - → **Revisa tu bandeja** `[parcial]` (`#/recuperar/enviado`)
      - → **Nueva contraseña** `[parcial]` (`#/nueva-contrasena`) — no persiste clave
      - → **Enlace de recuperación expirado** `[pendiente]`
- Tras login exitoso → home según **Rol** (Inicio estudiante / Inicio docente / Panel admin)

### Mermaid

```mermaid
flowchart TD
  B[Bienvenida] --> L[Iniciar sesión]
  B --> R[Crear cuenta]
  B --> F[Recuperar contraseña]
  R --> RS[Revisa tu correo]
  R -.-> RD[Correo duplicado · pendiente]
  F --> FB[Revisa tu bandeja]
  FB --> NP[Nueva contraseña]
  FB -.-> EX[Enlace expirado · pendiente]
  L --> HE[Inicio · Estudiante]
  L --> HD[Inicio · Docente]
  L --> HA[Panel admin]
  RS --> L
  NP --> L
```

---

## 3. Estudiante

**Navegación inferior:** Inicio · Catálogo · Progreso · Perfil

### Mini-journeys

#### Aprender (flujo principal)

- **Inicio** `[listo]` (`#/app/inicio`) — continúa aprendizaje; atajo al Aula / siguiente paso
  - → **Aula** `[listo]` (`#/app/aula/:programId`) — outline **Misión** → **Micro-lección** → **Paso**
    - → **Visor de paso** `[listo]` (`#/app/paso/:programId/:stepId`) — wizard lineal; motores prioritarios + stubs
    - → **Acceso denegado** `[listo]` (sin **Inscripción**)

#### Descubrir e inscribirse

- **Catálogo de programas** `[listo]` (`#/app/catalogo`) — filtros por búsqueda / categoría / nivel
  - → **Detalle del programa** `[listo]` (`#/app/programa/:id`) — misiones y micro-lecciones (vista previa)
    - → inscripción → Aula / primer paso pendiente
    - ← vuelve a Catálogo

#### Seguir avance

- **Progreso** / **Mi progreso** `[listo]` (`#/app/progreso`) — avance por **Programa** inscrito (pasos completados)
  - vacío → Catálogo

### Mermaid

```mermaid
flowchart TD
  I[Inicio] --> A[Aula]
  I --> C[Catálogo de programas]
  C --> D[Detalle del programa]
  D --> A
  A --> V[Visor de paso]
  A --> X[Acceso denegado]
  P[Mi progreso] --> C
  I --- P
```

### Conceptos en juego

`Programa` · `Misión` · `Micro-lección` · `Paso` · `Inscripción` · `Aula` · `Visor` · `Progreso`

---

## 4. Docente

**Navegación inferior:** Inicio · Grupos · Perfil

### Mini-journeys

#### Revisar cohortes

- **Inicio** `[listo]` (`#/doc/inicio`) — resumen de **Grupos**
  - → **Detalle de grupo** `[listo]` (`#/doc/grupo/:id`)
- **Mis grupos** / **Grupos** `[listo]` (`#/doc/grupos`)
  - → **Detalle de grupo** — nombre del grupo + **Programa** asociado
    - → **Ficha de estudiante** `[listo]` (`#/doc/estudiante/:id?grupo=…`) — progreso del alumno en el grupo

### Mermaid

```mermaid
flowchart TD
  TI[Inicio docente] --> TG[Detalle de grupo]
  MG[Mis grupos] --> TG
  TG --> FE[Ficha de estudiante]
```

### Conceptos en juego

`Grupo` · `Programa` · `Usuario` (estudiante) · `Progreso` / `Inscripción`

---

## 5. Admin

**Navegación inferior:** Panel · Programas · Usuarios · Perfil  
*(Categorías y Reportes salen del Panel, no del bottom nav)*

CRUD ligero de **metadatos** (issue [#12](https://github.com/Miguelit09/Octabio_App/issues/12)). Los **pasos** y el contenido pedagógico se versionan en JSON del repo (schema [#3](https://github.com/Miguelit09/Octabio_App/issues/3), pipeline [#13](https://github.com/Miguelit09/Octabio_App/issues/13)); no hay editor admin de pasos.

### Mini-journeys

#### Panel

- **Panel admin** `[listo]` (`#/admin`) — métricas: Programas, Usuarios, Categorías, Inscripciones
  - → Gestionar programas
  - → Gestionar usuarios
  - → **Categorías STEAM** `[listo]` (`#/admin/categorias`)
  - → **Reportes** `[parcial]` (`#/admin/reportes`) — export CSV/PDF simulado

#### Gestionar programas (metadatos)

- **Lista de programas** `[listo]` (`#/admin/programas`)
  - → **Crear programa** `[listo]` (`#/admin/programas/nuevo`)
  - → **Editar programa** `[listo]` (`#/admin/programas/:id`)
  - → **Misiones del programa** `[listo]` (`#/admin/programas/:programId/misiones`) — metadatos / orden de misiones
  - → **Estructura del programa** `[listo]` (`#/admin/estructura/:programId`) — solo lectura del árbol Misión → Micro-lección → Paso (origen JSON)

#### Gestionar usuarios

- **Lista de usuarios** `[listo]` (`#/admin/usuarios`)
  - → **Crear usuario** `[listo]` (`#/admin/usuarios/nuevo`)
  - → **Editar usuario** `[listo]` (`#/admin/usuarios/:id`)

### Mermaid

```mermaid
flowchart TD
  PA[Panel admin] --> LP[Lista de programas]
  PA --> LU[Lista de usuarios]
  PA --> CAT[Categorías STEAM]
  PA --> REP[Reportes · parcial]
  LP --> CP[Crear programa]
  LP --> EP[Editar programa]
  LP --> MM[Misiones del programa]
  LP --> EST[Estructura · solo lectura]
  LU --> CU[Crear usuario]
  LU --> EU[Editar usuario]
```

### Conceptos en juego

`Programa` · `Misión` · `Micro-lección` · `Paso` (lectura) · `Categoría STEAM` · `Usuario` · `Rol` · `Inscripción` (en reportes/métricas)

---

## 6. Perfil (todos los roles autenticados)

- **Mi perfil** `[listo]` (`#/perfil`)
  - → **Cambiar contraseña** `[listo]` (`#/perfil/contrasena`)
  - → cerrar sesión → Bienvenida / Iniciar sesión

```mermaid
flowchart LR
  MP[Mi perfil] --> CP[Cambiar contraseña]
  MP --> OUT[Salir · Acceso]
```

---

## 7. Cruces entre roles (mismo concepto, distintos paneles)

```mermaid
flowchart LR
  subgraph Admin
    AP[Metadatos de Programa / Misión]
    AES[Estructura JSON · lectura]
    AU[Usuarios y Roles]
    ACAT[Categorías STEAM]
  end
  subgraph Estudiante
    EC[Catálogo / Detalle del programa]
    EA[Aula + Visor por pasos]
    EP[Mi progreso]
  end
  subgraph Docente
    DG[Grupos]
    DF[Ficha de estudiante]
  end
  AP --> EC
  AES --> EA
  ACAT --> EC
  AU --> DF
  AP --> DG
  EA --> EP
  EP --> DF
```

| Quién produce | Concepto | Quién consume |
| --- | --- | --- |
| Editorial JSON + admin publica **Programa** | Programa | Estudiante lo ve en **Catálogo** / **Detalle** |
| JSON define **Pasos** (motores) | Paso | Estudiante lo abre en **Aula** → **Visor** |
| Estudiante se **inscribe** | Inscripción | Habilita Aula; alimenta **Mi progreso** y métricas del Panel |
| Admin / sistema asigna **Grupo** + docentes | Grupo | Docente lo ve en **Inicio** / **Mis grupos** |
| Progreso del estudiante en el programa | Progreso | Docente lo consulta en **Ficha de estudiante** |

---

## 8. Anexo — Pendiente que no es nodo del mapa

Fuera del árbol de pantallas (detalle en `PENDING.md`):

**UI / estados**

- Loading skeletons (login, home, grupos, listas admin)
- Bottom sheets (descartar edición con cambios sin guardar)
- Confirms de borrado ricos (programa, usuario, categoría)
- Resto de vacíos/errores del set Stitch (~60 vistas)
- Más variantes de recuperar contraseña (además de las pantallas `[pendiente]` ya colgadas en Acceso)

**Funcionalidad / legado diferido (épico #1)**

- Runtime de cola SRS / «Entrenamiento de vuelo» = V1.1
- Implementación real de `block_workspace` (hoy stub)
- Colección `KnowledgeCard` (hoy solo `principleCard` en pasos `synthesize`)
- Export CSV/PDF **real** de Reportes (hoy `[parcial]`)
- Backend, autenticación real, envío de correo
- Roles provisionados solo desde servidor

**Diseño / plataforma**

- Pixel-perfect vs Stitch
- Layout desktop
- Posible migración de stack UI

---

## 9. Resumen rápido por shell

| Rol | Tabs | Homes |
| --- | --- | --- |
| Estudiante | Inicio · Catálogo · Progreso · Perfil | Inicio (`#/app/inicio`) |
| Docente | Inicio · Grupos · Perfil | Inicio (`#/doc/inicio`) |
| Admin | Panel · Programas · Usuarios · Perfil | Panel admin (`#/admin`) |
| Acceso | Sin tabs | Bienvenida (`#/`) |
