import type { AppData } from "../state/types";
import { loadAllPrograms } from "./content-loader";

export const DEMO_PASSWORD = "octabio";

export function createSeed(): AppData {
  const content = loadAllPrograms();

  return {
    categories: [
      { id: "cat-ciencia", name: "Ciencia", description: "Experimentos y método científico" },
      { id: "cat-tec", name: "Tecnología", description: "Herramientas digitales y programación" },
      { id: "cat-ing", name: "Ingeniería", description: "Diseño, prototipos y resolución de problemas" },
      { id: "cat-arte", name: "Arte", description: "Creatividad, diseño y expresión" },
      { id: "cat-mate", name: "Matemáticas", description: "Números, lógica y modelado" },
    ],
    users: [
      {
        id: "u-est",
        name: "Valentina Gómez",
        email: "estudiante@octabio.test",
        password: DEMO_PASSWORD,
        role: "estudiante",
        active: true,
      },
      {
        id: "u-doc",
        name: "Carlos Rivera",
        email: "docente@octabio.test",
        password: DEMO_PASSWORD,
        role: "docente",
        active: true,
      },
      {
        id: "u-admin",
        name: "Ana Torres",
        email: "admin@octabio.test",
        password: DEMO_PASSWORD,
        role: "admin",
        active: true,
      },
      {
        id: "u-est-2",
        name: "Mateo Ruiz",
        email: "mateo.ruiz@correo.com",
        password: DEMO_PASSWORD,
        role: "estudiante",
        active: true,
      },
      {
        id: "u-est-3",
        name: "Sofía Herrera",
        email: "sofia.herrera@correo.com",
        password: DEMO_PASSWORD,
        role: "estudiante",
        active: true,
      },
      {
        id: "u-est-4",
        name: "Diego Peña",
        email: "diego.pena@correo.com",
        password: DEMO_PASSWORD,
        role: "estudiante",
        active: true,
      },
      {
        id: "u-est-5",
        name: "Lucía Méndez",
        email: "lucia.mendez@correo.com",
        password: DEMO_PASSWORD,
        role: "estudiante",
        active: false,
      },
      {
        id: "u-doc-2",
        name: "María López",
        email: "maria.lopez@octabio.test",
        password: DEMO_PASSWORD,
        role: "docente",
        active: true,
      },
    ],
    programs: content.programs,
    missions: content.missions,
    microLessons: content.microLessons,
    steps: content.steps,
    enrollments: [
      {
        id: "e-1",
        userId: "u-est",
        programId: "prog-algo-sec",
        completedStepIds: ["st-1", "st-2"],
        stepAttempts: [],
      },
      {
        id: "e-2",
        userId: "u-est-2",
        programId: "prog-algo-sec",
        completedStepIds: ["st-1"],
        stepAttempts: [],
      },
      {
        id: "e-3",
        userId: "u-est-3",
        programId: "prog-algo-sec",
        completedStepIds: ["st-1", "st-2", "st-3"],
        stepAttempts: [],
      },
      {
        id: "e-4",
        userId: "u-est-4",
        programId: "prog-algo-sec",
        completedStepIds: [],
        stepAttempts: [],
      },
    ],
    groups: [
      {
        id: "g-1",
        name: "Algoritmia — Grupo A",
        programId: "prog-algo-sec",
        teacherId: "u-doc",
        studentIds: ["u-est", "u-est-2", "u-est-3"],
      },
      {
        id: "g-2",
        name: "Algoritmia — Grupo B",
        programId: "prog-algo-sec",
        teacherId: "u-doc",
        studentIds: ["u-est", "u-est-4"],
      },
    ],
  };
}
