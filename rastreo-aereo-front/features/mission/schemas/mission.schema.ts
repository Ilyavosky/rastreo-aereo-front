import { number, object, string } from "yup";

const atLeast = (min: number) =>
  number()
    .transform((value, original) => (String(original).trim() === "" ? undefined : value))
    .typeError("Número no válido")
    .required("Obligatorio")
    .min(min, `Mínimo ${min}`);

const numeric = (min: number, max: number) => atLeast(min).max(max, `Máximo ${max}`);

export const missionSchema = object({
  personId: string().required("Elige una persona"),
  droneTypes: number().required().min(1, "Elige al menos un tipo de dron"),
  cameraTypes: number().required().min(1, "Elige al menos un tipo de cámara"),
  drones: atLeast(1).integer("Debe ser entero"),
  points: atLeast(1).integer("Debe ser entero"),
  population: atLeast(4).integer("Debe ser entero"),
  generations: atLeast(1).integer("Debe ser entero"),
  crossover: numeric(0.01, 1),
  eta: numeric(1, 100),
  sigma: numeric(0.001, 0.99),
  reserve: numeric(0, 90),
  separation: numeric(0, 1000),
  seed: numeric(0, 999999999).integer("Debe ser entero"),
  randomFactor: numeric(0, 10),
});
