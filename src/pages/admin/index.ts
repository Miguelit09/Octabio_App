import { actionChip, button } from "../../components/buttons";
import { listRow } from "../../components/cards";
import { checkboxField, field, selectField } from "../../components/forms";
import { shell, topBar } from "../../components/shell";
import { showToast } from "../../components/toast";
import { emptyState, pageTitle } from "../../components/ui";
import { clear, el, stepTypeLabel } from "../../lib/dom";
import { navigate } from "../../router";
import { store } from "../../state/store";
import type { ProgramLevel, Role } from "../../state/types";

function requireAdmin() {
  const session = store.getSession();
  if (!session || session.role !== "admin") {
    if (!session) navigate("#/login");
    else if (session.role === "estudiante") navigate("#/app/inicio");
    else navigate("#/doc/inicio");
    return null;
  }
  return session;
}

export function renderAdminDashboard(root: HTMLElement): void {
  clear(root);
  if (!requireAdmin()) return;
  const { data } = store.getState();

  const stats = [
    { label: "Programas", value: String(data.programs.length) },
    { label: "Usuarios", value: String(data.users.length) },
    { label: "Categorías", value: String(data.categories.length) },
    { label: "Inscripciones", value: String(data.enrollments.length) },
  ];

  const grid = el(
    "div",
    { className: "grid grid-cols-2 gap-3" },
    stats.map((s) =>
      el("div", { className: "card-surface" }, [
        el("p", { className: "label-caps" }, [s.label]),
        el("p", { className: "mt-2 text-3xl font-extrabold text-navy" }, [s.value]),
      ]),
    ),
  );

  const links = el("div", { className: "mt-6 flex flex-col gap-3" }, [
    button({
      variant: "secondary",
      label: "Gestionar programas",
      onClick: () => navigate("#/admin/programas"),
    }),
    button({
      variant: "secondary",
      label: "Gestionar usuarios",
      onClick: () => navigate("#/admin/usuarios"),
    }),
    button({
      variant: "secondary",
      label: "Categorías STEAM",
      onClick: () => navigate("#/admin/categorias"),
    }),
    button({
      variant: "secondary",
      label: "Reportes",
      onClick: () => navigate("#/admin/reportes"),
    }),
  ]);

  root.append(
    shell({
      role: "admin",
      activeHref: "#/admin",
      children: [pageTitle("Panel admin", "Gestión de la plataforma Octabio."), grid, links],
    }),
  );
}

export function renderAdminPrograms(root: HTMLElement): void {
  clear(root);
  if (!requireAdmin()) return;
  const programs = store.getState().data.programs;

  const create = button({
    variant: "primary",
    label: "Crear programa",
    className: "mb-4",
    onClick: () => navigate("#/admin/programas/nuevo"),
  });

  const children: HTMLElement[] = [
    pageTitle(
      "Lista de programas",
      "Metadatos de catálogo en el prototipo. El contenido pedagógico (pasos) se versiona en JSON del repo.",
    ),
    create,
  ];

  if (programs.length === 0) {
    children.push(
      emptyState({
        title: "No hay programas",
        body: "Crea el primer programa para poblar el catálogo.",
        actionLabel: "Crear programa",
        onAction: () => navigate("#/admin/programas/nuevo"),
      }),
    );
  } else {
    const list = el("div", { className: "flex flex-col gap-3" });
    for (const p of programs) {
      list.append(
        listRow({
          title: p.title,
          subtitle: `${p.level} · ${p.focus} · ${p.active ? "Activo" : "Inactivo"}`,
          actions: [
            actionChip({ label: "Editar", onClick: () => navigate(`#/admin/programas/${p.id}`) }),
            actionChip({
              label: "Misiones",
              onClick: () => navigate(`#/admin/programas/${p.id}/misiones`),
            }),
            actionChip({
              label: "Estructura",
              onClick: () => navigate(`#/admin/estructura/${p.id}`),
            }),
            actionChip({
              label: "Eliminar",
              danger: true,
              onClick: () => {
                store.deleteProgram(p.id);
                showToast("Programa eliminado.", "success");
                renderAdminPrograms(root);
              },
            }),
          ],
        }),
      );
    }
    children.push(list);
  }

  root.append(shell({ role: "admin", activeHref: "#/admin/programas", children }));
}

export function renderAdminProgramForm(root: HTMLElement, programId?: string): void {
  clear(root);
  if (!requireAdmin()) return;

  const { data } = store.getState();
  const existing = programId ? data.programs.find((p) => p.id === programId) : undefined;

  const form = el("form", { className: "flex flex-col gap-4" });
  form.append(
    field({ id: "title", label: "Título", value: existing?.title ?? "" }),
    field({
      id: "description",
      label: "Descripción",
      value: existing?.description ?? "",
    }),
    field({
      id: "coverLabel",
      label: "Etiqueta de portada",
      value: existing?.coverLabel ?? "",
    }),
    selectField({
      id: "level",
      label: "Nivel",
      value: existing?.level ?? "secundaria",
      options: [
        { value: "primaria", label: "Primaria" },
        { value: "secundaria", label: "Secundaria" },
      ],
    }),
    field({
      id: "focus",
      label: "Enfoque",
      value: existing?.focus ?? "",
    }),
    checkboxField({
      id: "active",
      label: "Programa activo en catálogo",
      checked: existing?.active !== false,
    }),
    button({
      variant: "primary",
      type: "submit",
      label: existing ? "Guardar cambios" : "Crear programa",
    }),
  );

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const title = (form.querySelector("#title") as HTMLInputElement).value.trim();
    const description = (form.querySelector("#description") as HTMLInputElement).value.trim();
    const coverLabel = (form.querySelector("#coverLabel") as HTMLInputElement).value.trim();
    const level = (form.querySelector("#level") as HTMLSelectElement).value as ProgramLevel;
    const focus = (form.querySelector("#focus") as HTMLInputElement).value.trim();
    if (!title || !description || !focus) {
      showToast("Título, descripción y enfoque son obligatorios.", "error");
      return;
    }
    store.saveProgram({
      id: existing?.id,
      title,
      description,
      coverLabel: coverLabel || title.slice(0, 12),
      level,
      focus,
      active: (form.querySelector("#active") as HTMLInputElement).checked,
    });
    showToast(existing ? "Programa actualizado." : "Programa creado.", "success");
    navigate("#/admin/programas");
  });

  const note = el("p", { className: "mt-4 text-sm text-on-surface-variant" }, [
    "Solo metadatos de catálogo. Micro-lecciones y pasos se editan en content/programs (JSON versionado), no en esta UI.",
  ]);

  root.append(
    shell({
      role: "admin",
      activeHref: "#/admin/programas",
      top: topBar({
        title: existing ? "Editar programa" : "Crear programa",
        backHref: "#/admin/programas",
      }),
      children: [form, note],
    }),
  );
}

export function renderAdminMissions(root: HTMLElement, programId: string): void {
  clear(root);
  if (!requireAdmin()) return;

  const { data } = store.getState();
  const program = data.programs.find((p) => p.id === programId);
  if (!program) {
    navigate("#/admin/programas");
    return;
  }

  const missions = data.missions
    .filter((m) => m.programId === programId)
    .slice()
    .sort((a, b) => a.order - b.order);

  const children: HTMLElement[] = [
    pageTitle(
      `Misiones · ${program.title}`,
      "Edita título, descripción y orden. Los pasos siguen en JSON del repositorio.",
    ),
  ];

  if (missions.length === 0) {
    children.push(
      emptyState({
        title: "Sin misiones",
        body: "Las misiones llegan del seed/JSON; este admin no crea estructura pedagógica.",
      }),
    );
  } else {
    const list = el("div", { className: "flex flex-col gap-3" });
    for (const m of missions) {
      list.append(
        listRow({
          title: m.title,
          subtitle: `Orden ${m.order} · ${m.description}`,
          actions: [
            actionChip({
              label: "Editar metadatos",
              onClick: () => navigate(`#/admin/programas/${programId}/misiones/${m.id}`),
            }),
          ],
        }),
      );
    }
    children.push(list);
  }

  children.push(
    el("p", { className: "mt-4 text-sm text-on-surface-variant" }, [
      "No hay editor de pasos ni subida de HTML de lección en el prototipo.",
    ]),
  );

  root.append(
    shell({
      role: "admin",
      activeHref: "#/admin/programas",
      top: topBar({ title: "Misiones del programa", backHref: "#/admin/programas" }),
      children,
    }),
  );
}

export function renderAdminMissionForm(
  root: HTMLElement,
  programId: string,
  missionId: string,
): void {
  clear(root);
  if (!requireAdmin()) return;

  const { data } = store.getState();
  const program = data.programs.find((p) => p.id === programId);
  const mission = data.missions.find((m) => m.id === missionId && m.programId === programId);
  if (!program || !mission) {
    navigate(`#/admin/programas/${programId}/misiones`);
    return;
  }

  const form = el("form", { className: "flex flex-col gap-4" });
  form.append(
    field({ id: "title", label: "Título", value: mission.title }),
    field({ id: "description", label: "Descripción", value: mission.description }),
    field({
      id: "order",
      label: "Orden en el programa",
      type: "number",
      value: String(mission.order),
    }),
    button({
      variant: "primary",
      type: "submit",
      label: "Guardar metadatos",
    }),
  );

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const title = (form.querySelector("#title") as HTMLInputElement).value.trim();
    const description = (form.querySelector("#description") as HTMLInputElement).value.trim();
    const orderRaw = (form.querySelector("#order") as HTMLInputElement).value;
    const order = Number(orderRaw);
    if (!title || !description) {
      showToast("Título y descripción son obligatorios.", "error");
      return;
    }
    if (!Number.isFinite(order) || order < 1) {
      showToast("El orden debe ser un entero ≥ 1.", "error");
      return;
    }
    const result = store.saveMission({
      id: mission.id,
      title,
      description,
      order,
    });
    if (!result.ok) {
      showToast(result.error, "error");
      return;
    }
    showToast("Misión actualizada.", "success");
    navigate(`#/admin/programas/${programId}/misiones`);
  });

  const note = el("p", { className: "mt-4 text-sm text-on-surface-variant" }, [
    "Solo metadatos. Micro-lecciones y pasos se versionan en content/programs; no se editan aquí.",
  ]);

  root.append(
    shell({
      role: "admin",
      activeHref: "#/admin/programas",
      top: topBar({
        title: "Editar misión",
        backHref: `#/admin/programas/${programId}/misiones`,
      }),
      children: [form, note],
    }),
  );
}

export function renderAdminStructure(root: HTMLElement, programId: string): void {
  clear(root);
  if (!requireAdmin()) return;

  const { data } = store.getState();
  const program = data.programs.find((p) => p.id === programId);
  if (!program) {
    navigate("#/admin/programas");
    return;
  }

  const outline = store.programOutline(programId);
  const blocks: HTMLElement[] = [];
  for (const { mission, microLessons } of outline) {
    const microBlocks = microLessons.map(({ microLesson, steps }) =>
      el("div", { className: "mt-3 rounded-lg border border-card-border p-3" }, [
        el("p", { className: "font-semibold text-navy" }, [microLesson.title]),
        el("p", { className: "text-sm text-on-surface-variant" }, [
          microLesson.durationLabel ?? "Micro-lección",
        ]),
        el(
          "ul",
          { className: "mt-2 flex flex-col gap-1" },
          steps.map((s) =>
            el("li", { className: "text-sm text-on-surface-variant" }, [
              `${s.order}. ${s.title} · ${stepTypeLabel(s.type)}${s.optional ? " (opcional)" : ""}`,
            ]),
          ),
        ),
      ]),
    );

    blocks.push(
      el("div", { className: "card-white" }, [
        el("h3", { className: "font-bold text-navy" }, [mission.title]),
        el("p", { className: "mt-1 text-sm text-on-surface-variant" }, [mission.description]),
        ...microBlocks,
      ]),
    );
  }

  root.append(
    shell({
      role: "admin",
      activeHref: "#/admin/programas",
      top: topBar({ title: "Estructura del programa", backHref: "#/admin/programas" }),
      children: [
        pageTitle(
          program.title,
          "Vista solo lectura: el contenido pedagógico se versiona en JSON (content/programs).",
        ),
        blocks.length === 0
          ? emptyState({
              title: "Sin estructura",
              body: "La jerarquía se define en el seed/JSON; no hay editor de pasos ni subida de HTML en este prototipo.",
            })
          : el("div", { className: "flex flex-col gap-3" }, blocks),
        el("p", { className: "mt-4 text-sm text-on-surface-variant" }, [
          "Para cambiar título u orden de misiones usa Metadatos; aquí no se editan pasos individuales.",
        ]),
        button({
          variant: "secondary",
          label: "Editar metadatos de misiones",
          className: "mt-3",
          onClick: () => navigate(`#/admin/programas/${programId}/misiones`),
        }),
      ],
    }),
  );
}

export function renderAdminUsers(root: HTMLElement): void {
  clear(root);
  if (!requireAdmin()) return;
  const users = store.getState().data.users;

  const create = button({
    variant: "primary",
    label: "Crear usuario",
    className: "mb-4",
    onClick: () => navigate("#/admin/usuarios/nuevo"),
  });

  const list = el("div", { className: "flex flex-col gap-3" });
  for (const u of users) {
    list.append(
      listRow({
        title: u.name,
        subtitle: `${u.email} · ${u.role} · ${u.active ? "Activo" : "Inactivo"}`,
        actions: [
          actionChip({ label: "Editar", onClick: () => navigate(`#/admin/usuarios/${u.id}`) }),
          actionChip({
            label: u.active ? "Desactivar" : "Activar",
            onClick: () => {
              store.saveUser({
                id: u.id,
                name: u.name,
                email: u.email,
                role: u.role,
                active: !u.active,
              });
              showToast(u.active ? "Usuario desactivado." : "Usuario activado.", "success");
              renderAdminUsers(root);
            },
          }),
          actionChip({
            label: "Eliminar",
            danger: true,
            onClick: () => {
              store.deleteUser(u.id);
              showToast("Usuario eliminado.", "info");
              renderAdminUsers(root);
            },
          }),
        ],
      }),
    );
  }

  root.append(
    shell({
      role: "admin",
      activeHref: "#/admin/usuarios",
      children: [pageTitle("Lista de usuarios"), create, list],
    }),
  );
}

export function renderAdminUserForm(root: HTMLElement, userId?: string): void {
  clear(root);
  if (!requireAdmin()) return;

  const existing =
    userId && userId !== "nuevo"
      ? store.getState().data.users.find((u) => u.id === userId)
      : undefined;

  const form = el("form", { className: "flex flex-col gap-4" });
  form.append(
    field({ id: "name", label: "Nombre", value: existing?.name ?? "" }),
    field({ id: "email", label: "Correo", type: "email", value: existing?.email ?? "" }),
  );

  if (!existing) {
    form.append(
      field({ id: "password", label: "Contraseña inicial", type: "password", value: "octabio" }),
    );
  }

  form.append(
    selectField({
      id: "role",
      label: "Rol",
      value: existing?.role ?? "estudiante",
      options: (["estudiante", "docente", "admin"] as Role[]).map((r) => ({
        value: r,
        label: r,
      })),
    }),
    checkboxField({
      id: "active",
      label: "Cuenta activa",
      checked: existing?.active !== false,
    }),
    button({
      variant: "primary",
      type: "submit",
      label: existing ? "Guardar" : "Crear usuario",
    }),
  );
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const name = (form.querySelector("#name") as HTMLInputElement).value.trim();
    const email = (form.querySelector("#email") as HTMLInputElement).value.trim();
    const password = (form.querySelector("#password") as HTMLInputElement | null)?.value;
    const role = (form.querySelector("#role") as HTMLSelectElement).value as Role;
    const result = store.saveUser({
      id: existing?.id,
      name,
      email,
      role,
      active: (form.querySelector("#active") as HTMLInputElement).checked,
      password: password || undefined,
    });
    if (!result.ok) {
      showToast(result.error, "error");
      return;
    }
    showToast(existing ? "Usuario actualizado." : "Usuario creado.", "success");
    navigate("#/admin/usuarios");
  });

  root.append(
    shell({
      role: "admin",
      activeHref: "#/admin/usuarios",
      top: topBar({
        title: existing ? "Editar usuario" : "Crear usuario",
        backHref: "#/admin/usuarios",
      }),
      children: [form],
    }),
  );
}

export function renderAdminCategories(root: HTMLElement): void {
  clear(root);
  if (!requireAdmin()) return;

  const cats = store.getState().data.categories;
  const form = el("form", { className: "card-surface mb-4 flex flex-col gap-3" });
  form.append(
    el("p", { className: "font-bold text-navy" }, ["Nueva categoría"]),
    field({ id: "name", label: "Nombre" }),
    field({ id: "description", label: "Descripción" }),
    button({ variant: "primary", type: "submit", label: "Agregar" }),
  );
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const name = (form.querySelector("#name") as HTMLInputElement).value.trim();
    const description = (form.querySelector("#description") as HTMLInputElement).value.trim();
    if (!name) {
      showToast("El nombre es obligatorio.", "error");
      return;
    }
    store.saveCategory({ name, description: description || "Sin descripción" });
    showToast("Categoría creada.", "success");
    renderAdminCategories(root);
  });

  const list = el("div", { className: "flex flex-col gap-3" });
  for (const c of cats) {
    list.append(
      listRow({
        title: c.name,
        subtitle: c.description,
        actions: actionChip({
          label: "Eliminar",
          danger: true,
          onClick: () => {
            store.deleteCategory(c.id);
            showToast("Categoría eliminada.", "info");
            renderAdminCategories(root);
          },
        }),
      }),
    );
  }

  root.append(
    shell({
      role: "admin",
      activeHref: "#/admin/categorias",
      children: [pageTitle("Categorías"), form, list],
    }),
  );
}

export function renderAdminReports(root: HTMLElement): void {
  clear(root);
  if (!requireAdmin()) return;
  const { data } = store.getState();

  const programRows = data.programs.map((p) => {
    const enrollCount = data.enrollments.filter((e) => e.programId === p.id).length;
    return listRow({
      title: p.title,
      subtitle: `${enrollCount} inscripciones · ${p.level} · ${p.active ? "Activo" : "Inactivo"}`,
    });
  });

  const exportCsv = button({
    variant: "primary",
    label: "Exportar CSV (simulado)",
    onClick: () => showToast("Exportación CSV simulada.", "success"),
  });
  const exportPdf = button({
    variant: "secondary",
    label: "Exportar PDF (simulado)",
    onClick: () => showToast("Exportación PDF simulada.", "success"),
  });

  root.append(
    shell({
      role: "admin",
      activeHref: "#/admin/reportes",
      children: [
        pageTitle("Reportes", "Vista previa de programas e inscripciones."),
        el("div", { className: "mb-4 flex flex-col gap-3" }, [exportCsv, exportPdf]),
        el("p", { className: "label-caps mb-2" }, ["Vista previa de programas"]),
        el("div", { className: "flex flex-col gap-3" }, programRows),
      ],
    }),
  );
}
