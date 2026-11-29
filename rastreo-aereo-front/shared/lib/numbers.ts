export const formatInt = (value: number) => Math.round(value).toLocaleString("es-MX");

export const pickNumber = (value: unknown, fallback = 0) => (typeof value === "number" && Number.isFinite(value) ? value : fallback);
