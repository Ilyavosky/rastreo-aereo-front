import { api } from "@/shared/api/client";
import {
  configToApi,
  scenarioFromApi,
  templateFromApi,
  TEMPLATE_PREFIX,
  type ApiScenario,
  type ApiTemplate,
} from "@/shared/api/mappers";
import { createStore } from "@/shared/lib/store";
import type { Scenario, ScenarioConfig } from "@/shared/types/domain";
import { TEMPLATES } from "../data/templates";

const selected = createStore<string>("ra.selectedScenario", "");

export const selectScenario = (id: string) => selected.write(id);

async function listTemplates() {
  const remote = await api<ApiTemplate[]>("/templates");
  return [...remote.map(templateFromApi), ...TEMPLATES];
}

async function listSaved() {
  const rows = await api<ApiScenario[]>("/scenarios");
  return rows.map(scenarioFromApi);
}

export async function listScenarios() {
  const [templates, saved] = await Promise.all([listTemplates(), listSaved()]);
  return [...templates, ...saved];
}

export function pickSelected(scenarios: Scenario[]) {
  return scenarios.find((item) => item.id === selected.read()) ?? scenarios.find((item) => item.isTemplate) ?? scenarios[0];
}

export async function getScenario(id: string) {
  const local = TEMPLATES.find((item) => item.id === id);
  if (local) return local;
  if (id.startsWith(TEMPLATE_PREFIX)) {
    return templateFromApi(await api<ApiTemplate>(`/templates/${id.slice(TEMPLATE_PREFIX.length)}`));
  }
  return scenarioFromApi(await api<ApiScenario>(`/scenarios/${id}`));
}

async function persist(input: { id?: string; name: string; config: ScenarioConfig }) {
  const body = { name: input.name, config: configToApi(input.config) };
  const saved = input.id
    ? await api<ApiScenario>(`/scenarios/${input.id}`, { method: "PUT", body })
    : await api<ApiScenario>("/scenarios", { method: "POST", body });
  return scenarioFromApi(saved);
}

export async function saveScenario(input: { id?: string; name: string; config: ScenarioConfig }) {
  const templates = await listTemplates();
  if (templates.some((item) => item.name.toLowerCase() === input.name.toLowerCase())) {
    throw new Error("Ya existe un escenario con ese nombre");
  }
  return persist(input);
}

export async function deleteScenario(id: string) {
  await api(`/scenarios/${id}`, { method: "DELETE" });
  if (selected.read() === id) selected.write("");
}

export async function ensureScenarioId(scenario: Scenario) {
  if (!scenario.isTemplate) return Number(scenario.id);
  const existing = (await listSaved()).find((item) => item.name === scenario.name);
  if (existing) return Number(existing.id);
  const created = await persist({ name: scenario.name, config: scenario.config });
  return Number(created.id);
}
