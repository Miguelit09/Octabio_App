import { describe, expect, it } from "vitest";
import {
  assembleProgramContent,
  ContentValidationError,
  parseMissionFile,
  parseProgramFile,
} from "./content-loader";
import type { ProgramFile } from "./content-schema";

const validProgram: ProgramFile = {
  id: "prog-demo",
  title: "Demo",
  description: "Programa de prueba",
  level: "secundaria",
  focus: "algoritmia",
  active: true,
  coverLabel: "Demo",
};

const validMission = {
  id: "mis-1",
  title: "Misión 1",
  description: "Primera misión",
  order: 1,
  microLessons: [
    {
      id: "ml-1",
      title: "Lección",
      description: "Una micro-lección",
      durationLabel: "5 min",
      order: 1,
      steps: [
        {
          id: "st-1",
          title: "Predice",
          type: "predict",
          engineId: "quiz",
          payload: {},
          conceptIds: ["orbital-velocity"],
          order: 1,
        },
      ],
    },
  ],
};

const missionFile = "content/programs/prog-demo/missions/mis-1.json";

function sourced(data: unknown) {
  return {
    file: missionFile,
    data: parseMissionFile(data, missionFile, "mis-1"),
  };
}

describe("parseProgramFile", () => {
  it("acepta un program.json válido cuyo id coincide con la carpeta", () => {
    const result = parseProgramFile(
      validProgram,
      "content/programs/prog-demo/program.json",
      "prog-demo",
    );
    expect(result.id).toBe("prog-demo");
    expect(result.level).toBe("secundaria");
  });

  it("reporta archivo y campo cuando falta un campo requerido", () => {
    try {
      parseProgramFile(
        { ...validProgram, title: undefined },
        "content/programs/prog-demo/program.json",
        "prog-demo",
      );
      expect.unreachable("debía lanzar ContentValidationError");
    } catch (err) {
      expect(err).toBeInstanceOf(ContentValidationError);
      const issues = (err as ContentValidationError).issues;
      expect(issues.some((i) => i.file.includes("program.json") && i.path === "title")).toBe(
        true,
      );
    }
  });

  it("falla si el id no coincide con la carpeta", () => {
    expect(() =>
      parseProgramFile(validProgram, "content/programs/otro/program.json", "otro"),
    ).toThrow(ContentValidationError);
  });

  it("rechaza HTML en campos de texto editorial", () => {
    try {
      parseProgramFile(
        { ...validProgram, description: "<p>HTML libre</p>" },
        "content/programs/prog-demo/program.json",
        "prog-demo",
      );
      expect.unreachable("debía lanzar");
    } catch (err) {
      expect(err).toBeInstanceOf(ContentValidationError);
      const issues = (err as ContentValidationError).issues;
      expect(issues.some((i) => i.path === "description")).toBe(true);
    }
  });
});

describe("parseMissionFile", () => {
  it("acepta misión con pasos y aplanable vía assembleProgramContent", () => {
    const tables = assembleProgramContent(validProgram, [sourced(validMission)]);
    expect(tables.missions).toHaveLength(1);
    expect(tables.missions[0].programId).toBe("prog-demo");
    expect(tables.microLessons[0].missionId).toBe("mis-1");
    expect(tables.steps[0].microLessonId).toBe("ml-1");
    expect(tables.steps[0].engineId).toBe("quiz");
  });

  it("rechaza principleCard fuera de synthesize con path accionable", () => {
    const bad = {
      ...validMission,
      microLessons: [
        {
          ...validMission.microLessons[0],
          steps: [
            {
              ...validMission.microLessons[0].steps[0],
              type: "predict",
              principleCard: { title: "X", body: "Y" },
            },
          ],
        },
      ],
    };

    try {
      parseMissionFile(bad, missionFile, "mis-1");
      expect.unreachable("debía lanzar");
    } catch (err) {
      expect(err).toBeInstanceOf(ContentValidationError);
      const issues = (err as ContentValidationError).issues;
      expect(issues.some((i) => i.path.endsWith("principleCard"))).toBe(true);
    }
  });

  it("acepta principleCard en synthesize y lo preserva al aplanar", () => {
    const principleCard = {
      title: "Depurar antes de optimizar",
      body: "Primero corrige la lógica.",
    };
    const withCard = {
      ...validMission,
      microLessons: [
        {
          ...validMission.microLessons[0],
          steps: [
            {
              id: "st-syn",
              title: "Sintetiza",
              type: "synthesize",
              engineId: "media_player",
              payload: {},
              conceptIds: ["concept-debug"],
              order: 1,
              principleCard,
            },
          ],
        },
      ],
    };

    const tables = assembleProgramContent(validProgram, [sourced(withCard)]);
    expect(tables.steps[0].principleCard).toEqual(principleCard);
  });

  it("rechaza principleCard dentro de payload", () => {
    const bad = {
      ...validMission,
      microLessons: [
        {
          ...validMission.microLessons[0],
          steps: [
            {
              ...validMission.microLessons[0].steps[0],
              type: "synthesize",
              engineId: "media_player",
              payload: { principleCard: { title: "X", body: "Y" } },
            },
          ],
        },
      ],
    };

    try {
      parseMissionFile(bad, missionFile, "mis-1");
      expect.unreachable("debía lanzar");
    } catch (err) {
      expect(err).toBeInstanceOf(ContentValidationError);
      const issues = (err as ContentValidationError).issues;
      expect(
        issues.some((i) => i.path.includes("payload") && i.path.includes("principleCard")),
      ).toBe(true);
    }
  });

  it("detecta ids de paso duplicados con archivo y path de campo", () => {
    const mission = parseMissionFile(
      {
        ...validMission,
        microLessons: [
          {
            ...validMission.microLessons[0],
            steps: [
              validMission.microLessons[0].steps[0],
              {
                ...validMission.microLessons[0].steps[0],
                order: 2,
              },
            ],
          },
        ],
      },
      missionFile,
      "mis-1",
    );

    try {
      assembleProgramContent(validProgram, [{ file: missionFile, data: mission }]);
      expect.unreachable("debía lanzar");
    } catch (err) {
      expect(err).toBeInstanceOf(ContentValidationError);
      const issues = (err as ContentValidationError).issues;
      expect(
        issues.some(
          (i) =>
            i.file.includes("mis-1.json") &&
            i.path.includes("steps") &&
            i.path.endsWith(".id"),
        ),
      ).toBe(true);
    }
  });
});
