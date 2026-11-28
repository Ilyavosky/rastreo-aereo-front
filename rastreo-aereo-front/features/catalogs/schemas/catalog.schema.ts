import { number, object, ref, string, type AnySchema } from "yup";
import { CATALOGS, type CatalogKind, type FieldDef } from "../config/catalogs";

const toNumber = () =>
  number()
    .transform((value, original) => (String(original).trim() === "" ? undefined : value))
    .typeError("Escribe un número");

const positive = () => toNumber().required("Campo obligatorio").moreThan(0, "Debe ser mayor que 0");

function fieldSchema(field: FieldDef): AnySchema {
  if (field.options) return string().required("Elige una opción");
  if (!field.numeric) {
    const text = string().trim().max(200, "Máximo 200 caracteres");
    if (field.key === "datasheetUrl") return text.url("Escribe una URL válida");
    return field.optional ? text : text.required("Campo obligatorio").max(80, "Máximo 80 caracteres");
  }
  return field.allowZero ? toNumber().required("Campo obligatorio").min(0, "No puede ser negativo") : positive();
}

export function catalogSchema(kind: CatalogKind) {
  const shape: Record<string, AnySchema> = Object.fromEntries(
    CATALOGS[kind].fields.map((field) => [field.key, fieldSchema(field)]),
  );
  if (kind === "drones") {
    shape.manufacturer = string().trim().required("Campo obligatorio").max(60, "Máximo 60 caracteres");
    shape.vMax = positive().moreThan(ref("vMin"), "Debe ser mayor que la mínima");
    shape.hMax = positive().moreThan(ref("hMin"), "Debe ser mayor que la mínima");
    shape.accelEfficiency = positive().max(1, "Máximo 1");
  }
  if (kind === "camaras") {
    shape.widthPx = positive().integer("Debe ser entero");
  }
  if (kind === "personas") {
    shape.pxMinOptical = positive().integer("Debe ser entero").min(1, "Mínimo 1");
    shape.pxMinThermal = positive().integer("Debe ser entero").min(1, "Mínimo 1");
  }
  return object(shape);
}
