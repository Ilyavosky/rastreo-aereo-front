export type CatalogKind = "drones" | "camaras" | "personas";

export type CatalogItem = { id: string; name: string; [key: string]: string | number | boolean | undefined };

export type FieldDef = {
  key: string;
  label: string;
  placeholder?: string;
  numeric?: boolean;
  allowZero?: boolean;
  optional?: boolean;
  options?: { id: string; label: string }[];
};

type CatalogDef = {
  tab: string;
  addLabel: string;
  editLabel: string;
  rule: string;
  columns: { label: string; value: (item: CatalogItem) => string }[];
  hasActive: boolean;
  fields: FieldDef[];
};

type Option = { id: string; label: string };

export const MODALITY: Option[] = [
  { id: "optical", label: "Óptica" },
  { id: "thermal", label: "Térmica" },
];

export const POSTURE: Option[] = [
  { id: "standing", label: "De pie" },
  { id: "sitting", label: "Sentado" },
  { id: "lying", label: "Tendido" },
];

export const SIZE_CLASS: Option[] = [
  { id: "small", label: "Pequeño" },
  { id: "medium", label: "Mediano" },
  { id: "large", label: "Grande" },
];

const AGE_GROUP: Option[] = [
  { id: "child", label: "Niño" },
  { id: "teen", label: "Adolescente" },
  { id: "adult", label: "Adulto" },
  { id: "senior", label: "Adulto mayor" },
];

const BUILD: Option[] = [
  { id: "slim", label: "Delgada" },
  { id: "average", label: "Media" },
  { id: "heavy", label: "Robusta" },
];

export const labelOf = (options: Option[], id: unknown) => options.find((option) => option.id === id)?.label ?? "";

const fixed = (value: unknown, digits = 1) => (typeof value === "number" ? value.toFixed(digits) : "");

export const CATALOGS: Record<CatalogKind, CatalogDef> = {
  drones: {
    tab: "Drones",
    addLabel: "Nuevo dron",
    editLabel: "Editar dron",
    rule: "La velocidad y la altura máximas deben ser mayores que las mínimas. El alcance se calcula con la batería y el consumo.",
    hasActive: true,
    columns: [
      { label: "Nombre", value: (i) => i.name },
      { label: "Fabricante", value: (i) => `${i.manufacturer}` },
      { label: "Clase", value: (i) => labelOf(SIZE_CLASS, i.sizeClass) },
      { label: "Masa (kg)", value: (i) => `${i.massKg}` },
      { label: "Batería (Wh)", value: (i) => `${i.batteryWh}` },
      { label: "Velocidad (m/s)", value: (i) => `${i.vMin} a ${i.vMax}` },
      { label: "Altura (m)", value: (i) => `${i.hMin} a ${i.hMax}` },
      { label: "Alcance (km)", value: (i) => fixed(i.displacementRangeKm) },
    ],
    fields: [
      { key: "name", label: "Nombre", placeholder: "Ej. DJI Mavic 3 Pro" },
      { key: "manufacturer", label: "Fabricante", placeholder: "DJI" },
      { key: "model", label: "Modelo", placeholder: "Mavic 3 Pro" },
      { key: "sizeClass", label: "Clase de tamaño", options: SIZE_CLASS },
      { key: "massKg", label: "Masa (kg)", placeholder: "0.9", numeric: true },
      { key: "batteryWh", label: "Batería (Wh)", placeholder: "77", numeric: true },
      { key: "vMin", label: "Velocidad mínima (m/s)", placeholder: "3", numeric: true },
      { key: "vMax", label: "Velocidad máxima (m/s)", placeholder: "21", numeric: true },
      { key: "hMin", label: "Altura mínima (m)", placeholder: "10", numeric: true },
      { key: "hMax", label: "Altura máxima (m)", placeholder: "120", numeric: true },
      { key: "vVertical", label: "Velocidad vertical (m/s)", placeholder: "8", numeric: true },
      { key: "pBaseW", label: "Potencia base (W)", placeholder: "80", numeric: true },
      { key: "cDrag", label: "Coef. de arrastre (J·s²/m³)", placeholder: "0.017", numeric: true, allowZero: true },
      { key: "cAltitude", label: "Energía por metro de ascenso (J/m)", placeholder: "18", numeric: true, allowZero: true },
      { key: "aMaxMs2", label: "Aceleración máxima (m/s²)", placeholder: "3.4", numeric: true },
      { key: "accelEfficiency", label: "Eficiencia de aceleración (0 a 1)", placeholder: "0.7", numeric: true },
      { key: "datasheetUrl", label: "Ficha técnica (URL)", placeholder: "https://", optional: true },
    ],
  },
  camaras: {
    tab: "Cámaras",
    addLabel: "Nueva cámara",
    editLabel: "Editar cámara",
    rule: "El FOV se calcula con la distancia focal y el ancho del sensor.",
    hasActive: true,
    columns: [
      { label: "Nombre", value: (i) => i.name },
      { label: "Modalidad", value: (i) => labelOf(MODALITY, i.modality) },
      { label: "Distancia focal (mm)", value: (i) => fixed(i.focalLengthMm, 2) },
      { label: "FOV (°)", value: (i) => fixed(i.fovDeg) },
      { label: "Píxeles a lo ancho", value: (i) => `${i.widthPx}` },
    ],
    fields: [
      { key: "name", label: "Nombre", placeholder: "Ej. Térmica 1280" },
      { key: "modality", label: "Modalidad", options: MODALITY },
      { key: "focalLengthMm", label: "Distancia focal (mm)", placeholder: "9.3", numeric: true },
      { key: "sensorWidthMm", label: "Ancho del sensor (mm)", placeholder: "7.7", numeric: true },
      { key: "widthPx", label: "Píxeles a lo ancho", placeholder: "4000", numeric: true },
      { key: "powerW", label: "Potencia (W)", placeholder: "5", numeric: true, allowZero: true },
      { key: "batteryWh", label: "Batería de cámara (Wh)", placeholder: "15", numeric: true },
      { key: "maxRangeM", label: "Alcance máximo (m)", placeholder: "120", numeric: true },
    ],
  },
  personas: {
    tab: "Personas",
    addLabel: "Nueva persona",
    editLabel: "Editar persona",
    rule: "La dimensión crítica y los píxeles mínimos definen a qué altura se puede detectar a la persona.",
    hasActive: false,
    columns: [
      { label: "Nombre", value: (i) => i.name },
      { label: "Postura", value: (i) => labelOf(POSTURE, i.posture) },
      { label: "Edad", value: (i) => labelOf(AGE_GROUP, i.ageGroup) },
      { label: "Corpulencia", value: (i) => labelOf(BUILD, i.build) },
      { label: "Estatura (m)", value: (i) => `${i.heightM}` },
      { label: "Dim. crítica (m)", value: (i) => `${i.criticalDimM}` },
      { label: "Mín. px óptica", value: (i) => `${i.pxMinOptical}` },
      { label: "Mín. px térmica", value: (i) => `${i.pxMinThermal}` },
    ],
    fields: [
      { key: "name", label: "Nombre", placeholder: "Ej. Adulto sentado" },
      { key: "posture", label: "Postura", options: POSTURE },
      { key: "ageGroup", label: "Grupo de edad", options: AGE_GROUP },
      { key: "build", label: "Corpulencia", options: BUILD },
      { key: "heightM", label: "Estatura (m)", placeholder: "1.7", numeric: true },
      { key: "bodyWidthM", label: "Ancho del cuerpo (m)", placeholder: "0.5", numeric: true },
      { key: "criticalDimM", label: "Dimensión crítica (m)", placeholder: "0.5", numeric: true },
      { key: "pxMinOptical", label: "Píxeles mínimos en óptica", placeholder: "20", numeric: true },
      { key: "pxMinThermal", label: "Píxeles mínimos en térmica", placeholder: "8", numeric: true },
    ],
  },
};

export const CATALOG_KINDS = Object.keys(CATALOGS) as CatalogKind[];
