import { z } from "zod";

/** Schema editorial JSON (issue #3). Payloads por motor: validación profunda en #4. */

export const programLevelSchema = z.enum(["primaria", "secundaria"]);

export const stepTypeSchema = z.enum([
  "observe",
  "predict",
  "challenge",
  "debug",
  "optimize",
  "synthesize",
  "media",
]);

export const engineIdSchema = z.enum([
  "quiz",
  "param_sandbox",
  "block_workspace",
  "spot_error",
  "media_player",
]);

export const principleCardSchema = z.object({
  title: z.string().min(1),
  body: z.string().min(1),
});

export const stepFileSchema = z
  .object({
    id: z.string().min(1),
    title: z.string().min(1),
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
  title: z.string().min(1),
  description: z.string().min(1),
  durationLabel: z.string().min(1).optional(),
  order: z.number().int().positive(),
  steps: z.array(stepFileSchema).min(1),
});

export const missionFileSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  description: z.string().min(1),
  order: z.number().int().positive(),
  microLessons: z.array(microLessonFileSchema).min(1),
});

export const programFileSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  description: z.string().min(1),
  level: programLevelSchema,
  focus: z.string().min(1),
  teacherId: z.string().min(1),
  active: z.boolean(),
  coverLabel: z.string().min(1),
});

export type ProgramFile = z.infer<typeof programFileSchema>;
export type MissionFile = z.infer<typeof missionFileSchema>;
export type MicroLessonFile = z.infer<typeof microLessonFileSchema>;
export type StepFile = z.infer<typeof stepFileSchema>;
