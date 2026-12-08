import { z } from "zod";
import { ENGINE_IDS, PROGRAM_LEVELS, STEP_TYPES } from "../state/types";

/** Schema editorial JSON (issue #3). Payloads por motor: validación profunda en #4. */

/** Texto editorial: plano, sin etiquetas HTML (autoría = JSON + motores). */
const HTML_TAG = /<[a-zA-Z!/?]/;
export const plainTextSchema = z
  .string()
  .min(1)
  .refine((value) => !HTML_TAG.test(value), {
    message: "no se acepta HTML; usa texto plano (JSON + motores de la app)",
  });

export const programLevelSchema = z.enum(PROGRAM_LEVELS);
export const stepTypeSchema = z.enum(STEP_TYPES);
export const engineIdSchema = z.enum(ENGINE_IDS);

export const principleCardSchema = z.object({
  title: plainTextSchema,
  body: plainTextSchema,
});

export const stepFileSchema = z
  .object({
    id: z.string().min(1),
    title: plainTextSchema,
    type: stepTypeSchema,
    engineId: engineIdSchema,
    payload: z.record(z.string(), z.unknown()),
    conceptIds: z.array(z.string().min(1)),
    order: z.number().int().positive(),
    optional: z.boolean().optional(),
    principleCard: principleCardSchema.optional(),
  })
  .superRefine((step, ctx) => {
    if (step.principleCard !== undefined && step.type !== "synthesize") {
      ctx.addIssue({
        code: "custom",
        path: ["principleCard"],
        message: 'principleCard solo está permitido cuando type es "synthesize"',
      });
    }
    if ("principleCard" in step.payload) {
      ctx.addIssue({
        code: "custom",
        path: ["payload", "principleCard"],
        message:
          "principleCard debe ir a nivel de paso (no dentro de payload); solo en type synthesize",
      });
    }
  });

export const microLessonFileSchema = z.object({
  id: z.string().min(1),
  title: plainTextSchema,
  description: plainTextSchema,
  durationLabel: plainTextSchema.optional(),
  order: z.number().int().positive(),
  steps: z.array(stepFileSchema).min(1),
});

export const missionFileSchema = z.object({
  id: z.string().min(1),
  title: plainTextSchema,
  description: plainTextSchema,
  order: z.number().int().positive(),
  microLessons: z.array(microLessonFileSchema).min(1),
});

export const programFileSchema = z.object({
  id: z.string().min(1),
  title: plainTextSchema,
  description: plainTextSchema,
  level: programLevelSchema,
  focus: plainTextSchema,
  active: z.boolean(),
  coverLabel: plainTextSchema,
});

export type ProgramFile = z.infer<typeof programFileSchema>;
export type MissionFile = z.infer<typeof missionFileSchema>;
export type MicroLessonFile = z.infer<typeof microLessonFileSchema>;
export type StepFile = z.infer<typeof stepFileSchema>;
