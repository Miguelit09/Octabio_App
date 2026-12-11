import { button } from "../../components/buttons";
import { listRow, surfaceCard } from "../../components/cards";
import { programCard } from "../../components/domain/program-card";
import { progressLabeled } from "../../components/progress";
import { shell, topBar } from "../../components/shell";
import { showToast } from "../../components/toast";
import { emptyState, pageTitle } from "../../components/ui";
import type { EngineAttemptResult } from "../../engines";
import { resolveEngine } from "../../engines";
import { clear, el, engineLabel, stepTypeLabel } from "../../lib/dom";
import { navigate } from "../../router";
import {
  canAdvanceFromStep,
  isSatisfyingEngineResult,
  isStepUnlocked,
  stepsInMicroLesson,
  wizardNeighbors,
} from "../../state/lesson-wizard";
import { store } from "../../state/store";
import type { Program, Step } from "../../state/types";

function requireStudent(): ReturnType<typeof store.getSession> {
  const session = store.getSession();
  if (!session || session.role !== "estudiante") {
    navigate(session ? homeFallback(session.role) : "#/login");
    return null;
  }
  return session;
}

function homeFallback(role: string): string {
  if (role === "docente") return "#/doc/inicio";
  if (role === "admin") return "#/admin";
  return "#/login";
}

/** Continuación: primer paso requerido pendiente, o el aula si el programa ya está al día. */
function continueProgramHref(userId: string, programId: string): string {
  const pending = store.nextPendingStep(userId, programId);
  if (pending) return `#/app/paso/${programId}/${pending.step.id}`;
  return `#/app/aula/${programId}`;
}

export function renderStudentHome(root: HTMLElement): void {
  clear(root);
  const session = requireStudent();
  if (!session) return;

  const { data } = store.getState();
  const enrolled = data.enrollments
    .filter((e) => e.userId === session.id)
    .map((e) => data.programs.find((p) => p.id === e.programId))
    .filter((p): p is Program => Boolean(p && p.active));

  const children: HTMLElement[] = [
    pageTitle(`Hola, ${session.name.split(" ")[0]}`, "Continúa tu aprendizaje STEAM."),
  ];

  if (enrolled.length === 0) {
    children.push(
      emptyState({
        title: "Aún no tienes programas",
        body: "Explora el catálogo e inscríbete en tu primer programa.",
        actionLabel: "Ir al catálogo",
        onAction: () => navigate("#/app/catalogo"),
      }),
    );
  } else {
    const continueProgram = enrolled[0];
    const pct = store.programProgress(session.id, continueProgram.id);
    const cont = el("div", { className: "mb-6" }, [
      el("p", { className: "label-caps mb-2" }, ["Continuar"]),
      programCard({
        program: continueProgram,
        percent: pct,
        onClick: () => navigate(continueProgramHref(session.id, continueProgram.id)),
      }),
    ]);
    children.push(cont);

    children.push(el("p", { className: "label-caps mb-2" }, ["Mis programas"]));
    const list = el("div", { className: "flex flex-col gap-3" });
    for (const program of enrolled) {
      list.append(
        programCard({
          program,
          percent: store.programProgress(session.id, program.id),
          onClick: () => navigate(`#/app/aula/${program.id}`),
        }),
      );
    }
    children.push(list);
  }

  root.append(shell({ role: "estudiante", activeHref: "#/app/inicio", children }));
}

export function renderCatalog(root: HTMLElement, query: Record<string, string>): void {
  clear(root);
  const session = requireStudent();
  if (!session) return;

  const { data } = store.getState();
  const q = (query.q ?? "").trim().toLowerCase();
  const level = query.level ?? "todas";

  let programs = data.programs.filter((p) => p.active);
  if (level !== "todas") {
    programs = programs.filter((p) => p.level === level);
  }
  if (q) {
    programs = programs.filter(
      (p) =>
        p.title.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.focus.toLowerCase().includes(q),
    );
  }

  const search = el("input", {
    type: "search",
    className: "field-input mb-3",
    placeholder: "Buscar programas…",
    value: query.q ?? "",
  }) as HTMLInputElement;

  const chips = el("div", { className: "mb-4 flex flex-wrap gap-2" });
  const levels = [
    { id: "todas", name: "Todas" },
    { id: "primaria", name: "Primaria" },
    { id: "secundaria", name: "Secundaria" },
  ];
  for (const lv of levels) {
    const active = level === lv.id;
    const chip = el(
      "button",
      {
        type: "button",
        className: `rounded-full border px-3 py-1.5 text-sm font-semibold ${
          active
            ? "border-primary-container bg-primary-container text-on-primary"
            : "border-card-border bg-card text-on-surface-variant"
        }`,
      },
      [lv.name],
    );
    chip.addEventListener("click", () => {
      const params = new URLSearchParams();
      if (search.value) params.set("q", search.value);
      if (lv.id !== "todas") params.set("level", lv.id);
      const qs = params.toString();
      navigate(`#/app/catalogo${qs ? `?${qs}` : ""}`);
    });
    chips.append(chip);
  }

  search.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      const params = new URLSearchParams();
      if (search.value.trim()) params.set("q", search.value.trim());
      if (level !== "todas") params.set("level", level);
      const qs = params.toString();
      navigate(`#/app/catalogo${qs ? `?${qs}` : ""}`);
    }
  });

  const children: HTMLElement[] = [
    pageTitle("Catálogo", "Programas STEAM activos."),
    search,
    chips,
  ];

  if (programs.length === 0) {
    children.push(
      emptyState({
        title: "Sin resultados",
        body: "Prueba otra búsqueda o nivel.",
        actionLabel: "Limpiar filtros",
        onAction: () => navigate("#/app/catalogo"),
      }),
    );
  } else {
    const list = el("div", { className: "flex flex-col gap-3" });
    for (const program of programs) {
      const enrolled = store.isEnrolled(session.id, program.id);
      list.append(
        programCard({
          program,
          percent: enrolled ? store.programProgress(session.id, program.id) : undefined,
          onClick: () => navigate(`#/app/programa/${program.id}`),
        }),
      );
    }
    children.push(list);
  }

  root.append(shell({ role: "estudiante", activeHref: "#/app/catalogo", children }));
}

export function renderProgramDetail(root: HTMLElement, programId: string): void {
  clear(root);
  const session = requireStudent();
  if (!session) return;

  const program = store.getState().data.programs.find((p) => p.id === programId);
  if (!program) {
    navigate("#/app/catalogo");
    return;
  }

  const enrolled = store.isEnrolled(session.id, programId);
  const outline = store.programOutline(programId);

  const actions = el("div", { className: "mt-6 flex flex-col gap-3" });
  if (enrolled) {
    actions.append(
      button({
        variant: "primary",
        label: "Ir al aula",
        onClick: () => navigate(`#/app/aula/${programId}`),
      }),
    );
  } else {
    actions.append(
      button({
        variant: "primary",
        label: "Inscribirme",
        onClick: () => {
          const result = store.enroll(programId);
          if (!result.ok) {
            showToast(result.error, "error");
            return;
          }
          showToast("Inscripción confirmada.", "success");
          navigate(continueProgramHref(session.id, programId));
        },
      }),
    );
  }

  root.append(
    shell({
      role: "estudiante",
      activeHref: "#/app/catalogo",
      top: topBar({ title: "Detalle del programa", backHref: "#/app/catalogo" }),
      children: [
        surfaceCard({
          className: "mb-4",
          children: [
            el("p", { className: "label-caps text-primary-container" }, [
              `${program.level} · ${program.focus}`,
            ]),
            el("h2", { className: "mt-2 text-2xl font-bold text-navy" }, [program.title]),
            el("p", { className: "mt-2 text-on-surface-variant" }, [program.description]),
          ],
        }),
        el("p", { className: "label-caps mb-2" }, ["Misiones"]),
        el(
          "div",
          { className: "flex flex-col gap-4" },
          outline.map(({ mission, microLessons }) =>
            el("div", { className: "card-white" }, [
              el("h3", { className: "font-bold text-navy" }, [mission.title]),
              el("p", { className: "mt-1 text-sm text-on-surface-variant" }, [
                mission.description,
              ]),
              el(
                "ul",
                { className: "mt-3 flex flex-col gap-2" },
                microLessons.map(({ microLesson }) =>
                  el("li", { className: "text-sm" }, [
                    el("span", { className: "font-semibold text-navy" }, [microLesson.title]),
                    el("span", { className: "mt-0.5 block text-on-surface-variant" }, [
                      microLesson.durationLabel ?? "Micro-lección",
                    ]),
                  ]),
                ),
              ),
            ]),
          ),
        ),
        actions,
      ],
    }),
  );
}

export function renderClassroom(root: HTMLElement, programId: string): void {
  clear(root);
  const session = requireStudent();
  if (!session) return;

  const program = store.getState().data.programs.find((p) => p.id === programId);
  if (!program) {
    navigate("#/app/inicio");
    return;
  }
  if (!store.isEnrolled(session.id, programId)) {
    navigate(`#/app/programa/${programId}`);
    return;
  }

  const outline = store.programOutline(programId);
  const enrollment = store
    .getState()
    .data.enrollments.find((e) => e.userId === session.id && e.programId === programId);
  const pct = store.programProgress(session.id, programId);
  const hasSteps = outline.some((b) => b.microLessons.some((ml) => ml.steps.length > 0));

  const pending = store.nextPendingStep(session.id, programId);
  const children: HTMLElement[] = [
    pageTitle(program.title, "Aula del programa"),
    el("div", { className: "mb-4" }, [
      progressLabeled({ label: "Avance del programa", percent: pct, success: pct === 100 }),
    ]),
  ];

  if (pending) {
    children.push(
      el("div", { className: "mb-4" }, [
        button({
          variant: "primary",
          label: "Continuar micro-lección",
          onClick: () => navigate(continueProgramHref(session.id, programId)),
        }),
      ]),
    );
  }

  if (!hasSteps) {
    children.push(
      emptyState({
        title: "Sin pasos aún",
        body: "Este programa todavía no tiene pasos publicados.",
      }),
    );
  } else {
    const list = el("div", { className: "flex flex-col gap-4" });
    for (const { mission, microLessons } of outline) {
      const missionPct = store.missionProgress(session.id, programId, mission.id);
      const missionBlock = el("div", { className: "card-white" }, [
        el("h3", { className: "font-bold text-navy" }, [mission.title]),
        el("div", { className: "mt-2 mb-3" }, [
          progressLabeled({
            label: "Misión",
            percent: missionPct,
            success: missionPct === 100,
            size: "xs",
          }),
        ]),
      ]);

      for (const { microLesson, steps } of microLessons) {
        const mlPct = store.microLessonProgress(session.id, programId, microLesson.id);
        missionBlock.append(
          el("div", { className: "mt-3 border-t border-card-border pt-3" }, [
            el("p", { className: "font-semibold text-navy" }, [microLesson.title]),
            el("div", { className: "mt-2 mb-2" }, [
              progressLabeled({
                label: "Micro-lección",
                percent: mlPct,
                success: mlPct === 100,
                size: "xs",
              }),
            ]),
            el(
              "div",
              { className: "flex flex-col gap-2" },
              steps.map((step) => {
                const done = enrollment?.completedStepIds.includes(step.id);
                const unlocked = isStepUnlocked(
                  steps,
                  enrollment?.completedStepIds ?? [],
                  step.id,
                );
                const eyebrow = step.optional
                  ? `${stepTypeLabel(step.type)} · opcional`
                  : stepTypeLabel(step.type);
                return listRow({
                  eyebrow,
                  title: step.title,
                  subtitle: !unlocked
                    ? "Completa el paso anterior para desbloquear"
                    : step.optional
                      ? "No bloquea el cierre de la micro-lección"
                      : undefined,
                  borderSuccess: Boolean(done),
                  className: unlocked ? undefined : "opacity-70",
                  trailing: el("span", {
                    className: `shrink-0 rounded-full px-2 py-1 text-xs font-bold ${
                      done
                        ? "bg-success-container text-success"
                        : unlocked
                          ? "bg-surface-high text-on-surface-variant"
                          : "bg-surface-high text-on-surface-variant/70"
                    }`,
                  }, [done ? "Hecho" : unlocked ? "Pendiente" : "Bloqueado"]),
                  // Sin onClick si está bloqueado: no es botón (a11y) y no permite salto.
                  onClick: unlocked
                    ? () => navigate(`#/app/paso/${programId}/${step.id}`)
                    : undefined,
                });
              }),
            ),
          ]),
        );
      }
      list.append(missionBlock);
    }
    children.push(list);
  }

  root.append(
    shell({
      role: "estudiante",
      activeHref: "#/app/inicio",
      top: topBar({ title: "Aula", backHref: "#/app/inicio" }),
      children,
    }),
  );
}

function continueHint(step: Step): string {
  if (step.optional) {
    return "Paso opcional: puedes continuar sin completarlo; no bloquea la micro-lección.";
  }
  if (step.type === "observe" || step.type === "media") {
    return "Para continuar, marca el material como visto.";
  }
  if (step.type === "synthesize") {
    return "Para continuar, confirma que leíste el principio.";
  }
  if (step.type === "predict" || step.type === "challenge" || step.type === "debug") {
    return "Para continuar, responde correctamente (reintentos ilimitados).";
  }
  return `Actividad: ${engineLabel(step.engineId)}`;
}

function handleEngineResult(
  programId: string,
  step: Step,
  result: EngineAttemptResult,
  onSatisfied: () => void,
): void {
  if (result.status === "correct" || result.status === "incorrect") {
    const recorded = store.recordStepAttempt(programId, step.id, result.status);
    if (!recorded.ok) {
      showToast(recorded.error, "error");
      return;
    }
  }

  if (result.status === "incorrect") {
    showToast(result.feedback ?? "Incorrecto. Puedes intentarlo de nuevo.", "error");
    return;
  }

  if (isSatisfyingEngineResult(step, result.status)) {
    const completed = store.completeStep(programId, step.id);
    if (!completed.ok) {
      showToast(completed.error, "error");
      return;
    }
    onSatisfied();
    showToast(result.feedback ?? "Paso listo. Puedes continuar.", "success");
    return;
  }

  if (result.status === "correct") {
    showToast(result.feedback ?? "¡Correcto!", "success");
    return;
  }
  showToast(result.feedback ?? "Actividad completada.", "success");
}

function mountStepEngine(
  programId: string,
  step: Step,
  onSatisfied: () => void,
): HTMLElement {
  const onResult = (result: EngineAttemptResult) =>
    handleEngineResult(programId, step, result, onSatisfied);

  const wrap = el("div", { className: "flex flex-col gap-4" });

  if (step.principleCard) {
    wrap.append(
      surfaceCard({
        children: [
          el("p", { className: "label-caps mb-2" }, ["Principio"]),
          el("h3", { className: "text-lg font-bold text-navy" }, [step.principleCard.title]),
          el("p", { className: "mt-2 text-on-surface-variant" }, [step.principleCard.body]),
          button({
            variant: "secondary",
            label: "Entendido",
            className: "mt-4",
            onClick: () => onResult({ status: "completed" }),
          }),
        ],
      }),
    );
  }

  const host = el("div");
  const resolved = resolveEngine(step.engineId);
  if (!resolved.ok) {
    host.append(
      surfaceCard({
        children: [
          el("p", { className: "font-bold text-error" }, ["Motor no disponible"]),
          el("p", { className: "mt-2 text-sm text-on-surface-variant" }, [
            `No hay un renderer registrado para «${resolved.engineId}».`,
          ]),
        ],
      }),
    );
  } else {
    resolved.renderer.mount(host, { step, onResult });
  }
  wrap.append(host);
  return wrap;
}

export function renderStepViewer(
  root: HTMLElement,
  programId: string,
  stepId: string,
): void {
  clear(root);
  const session = requireStudent();
  if (!session) return;

  const data = store.getState().data;
  const step = data.steps.find((s) => s.id === stepId);
  const program = data.programs.find((p) => p.id === programId);
  const belongs = store.stepsForProgram(programId).some((s) => s.id === stepId);

  if (!step || !program || !belongs) {
    navigate("#/app/inicio");
    return;
  }

  if (!store.isEnrolled(session.id, programId)) {
    root.append(
      shell({
        role: "estudiante",
        activeHref: "#/app/catalogo",
        top: topBar({ title: "Acceso denegado", backHref: "#/app/catalogo" }),
        children: [
          emptyState({
            title: "No tienes acceso a este paso",
            body: "Debes estar inscrito en el programa para ver el material.",
            actionLabel: "Ver programa e inscribirme",
            onAction: () => navigate(`#/app/programa/${programId}`),
          }),
        ],
      }),
    );
    return;
  }

  const microSteps = stepsInMicroLesson(data, step.microLessonId);
  const enrollment = data.enrollments.find(
    (e) => e.userId === session.id && e.programId === programId,
  );
  const completedIds = enrollment?.completedStepIds ?? [];

  if (!isStepUnlocked(microSteps, completedIds, step.id)) {
    const frontier =
      microSteps.find(
        (s) =>
          !s.optional &&
          !completedIds.includes(s.id) &&
          isStepUnlocked(microSteps, completedIds, s.id),
      ) ?? microSteps[0];
    showToast("No puedes saltar adelante sin completar el paso actual.", "error");
    if (frontier) {
      navigate(`#/app/paso/${programId}/${frontier.id}`);
    } else {
      navigate(`#/app/aula/${programId}`);
    }
    return;
  }

  const microLesson = data.microLessons.find((ml) => ml.id === step.microLessonId);
  const neighbors = wizardNeighbors(microSteps, step.id);
  const stepIndex = microSteps.findIndex((s) => s.id === step.id);
  let sessionSatisfied = completedIds.includes(step.id);

  const currentCompleted = (): boolean =>
    store
      .getState()
      .data.enrollments.find(
        (e) => e.userId === session.id && e.programId === programId,
      )
      ?.completedStepIds.includes(step.id) ?? false;

  const backBtn = button({
    variant: "ghost",
    label: "Atrás",
    onClick: () => {
      if (neighbors.previousId) {
        navigate(`#/app/paso/${programId}/${neighbors.previousId}`);
        return;
      }
      navigate(`#/app/aula/${programId}`);
    },
  });
  if (!neighbors.previousId) {
    backBtn.disabled = true;
    backBtn.setAttribute("aria-disabled", "true");
  }

  const continueBtn = button({
    variant: "primary",
    label: neighbors.nextId ? "Continuar" : "Terminar micro-lección",
    onClick: () => {
      const allowed = canAdvanceFromStep(step, {
        alreadyCompleted: currentCompleted(),
        sessionSatisfied,
      });
      if (!allowed) {
        showToast(continueHint(step), "error");
        return;
      }
      if (neighbors.nextId) {
        navigate(`#/app/paso/${programId}/${neighbors.nextId}`);
        return;
      }
      showToast("Micro-lección al día. Progreso de misión/programa actualizado.", "success");
      navigate(`#/app/aula/${programId}`);
    },
  });

  const syncContinue = (): void => {
    const allowed = canAdvanceFromStep(step, {
      alreadyCompleted: currentCompleted(),
      sessionSatisfied,
    });
    continueBtn.disabled = !allowed;
    continueBtn.setAttribute("aria-disabled", allowed ? "false" : "true");
  };

  const markSatisfied = (): void => {
    sessionSatisfied = true;
    syncContinue();
  };

  syncContinue();

  root.append(
    shell({
      role: "estudiante",
      activeHref: "#/app/inicio",
      top: topBar({
        title: microLesson?.title ?? stepTypeLabel(step.type),
        backHref: `#/app/aula/${programId}`,
      }),
      children: [
        el("p", { className: "label-caps mb-1" }, [
          `Paso ${stepIndex + 1} de ${microSteps.length} · ${stepTypeLabel(step.type)}`,
        ]),
        el("h2", { className: "mb-2 text-xl font-bold text-navy" }, [step.title]),
        el("p", { className: "mb-4 text-on-surface-variant" }, [continueHint(step)]),
        mountStepEngine(programId, step, markSatisfied),
        el("div", { className: "mt-6 flex flex-wrap gap-3" }, [backBtn, continueBtn]),
      ],
    }),
  );
}

export function renderProgress(root: HTMLElement): void {
  clear(root);
  const session = requireStudent();
  if (!session) return;

  const { data } = store.getState();
  const enrolled = data.enrollments.filter((e) => e.userId === session.id);

  const children: HTMLElement[] = [
    pageTitle("Mi progreso", "Avance por programa, misión y micro-lección."),
  ];

  if (enrolled.length === 0) {
    children.push(
      emptyState({
        title: "Sin progreso todavía",
        body: "Cuando te inscribas verás aquí tus barras de avance.",
        actionLabel: "Explorar catálogo",
        onAction: () => navigate("#/app/catalogo"),
      }),
    );
  } else {
    const list = el("div", { className: "flex flex-col gap-3" });
    for (const e of enrolled) {
      const program = data.programs.find((p) => p.id === e.programId);
      if (!program) continue;
      const pct = store.programProgress(session.id, program.id);
      const outline = store.programOutline(program.id);
      const card = el("div", { className: "card-white" }, [
        el("h3", { className: "font-bold text-navy" }, [program.title]),
        el("div", { className: "mt-3" }, [
          progressLabeled({
            label: "Programa",
            percent: pct,
            success: pct === 100,
          }),
        ]),
      ]);
      for (const { mission, microLessons } of outline) {
        const missionPct = store.missionProgress(session.id, program.id, mission.id);
        card.append(
          el("div", { className: "mt-4 border-t border-card-border pt-3" }, [
            el("p", { className: "text-sm font-semibold text-navy" }, [mission.title]),
            el("div", { className: "mt-2" }, [
              progressLabeled({
                label: "Misión",
                percent: missionPct,
                success: missionPct === 100,
                size: "xs",
              }),
            ]),
            ...microLessons.map(({ microLesson }) => {
              const mlPct = store.microLessonProgress(
                session.id,
                program.id,
                microLesson.id,
              );
              return el("div", { className: "mt-2 pl-2" }, [
                progressLabeled({
                  label: microLesson.title,
                  percent: mlPct,
                  success: mlPct === 100,
                  size: "xs",
                }),
              ]);
            }),
          ]),
        );
      }
      list.append(card);
    }
    children.push(list);
  }

  root.append(shell({ role: "estudiante", activeHref: "#/app/progreso", children }));
}
