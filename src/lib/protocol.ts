export type CheckKind = "instruccion" | "matafuego" | "salida" | "corte";
export type PlanId = "local" | "gestor";

export type Role = {
  id: string;
  name: string;
  steps: [string, string, string, string];
  never: [string, string];
  call: string;
};

export type Evidence = {
  id: string;
  date: string;
  person: string;
  roleId: string;
  kind: CheckKind;
  note: string;
};

export type Site = {
  id: string;
  name: string;
  rubro: string;
  district: string;
  version: string;
  roles: Role[];
  evidence: Evidence[];
};

export type AppState = {
  plan: PlanId;
  sites: Site[];
  activeId: string;
};

export const CHECKS: { id: CheckKind; label: string }[] = [
  { id: "instruccion", label: "Instrucción del puesto" },
  { id: "matafuego", label: "Control de matafuego" },
  { id: "salida", label: "Salida libre" },
  { id: "corte", label: "Llave de corte" },
];

export const PLANS: {
  id: PlanId;
  name: string;
  price: number;
  cap: number;
  line: string;
}[] = [
  {
    id: "local",
    name: "Local",
    price: 30000,
    cap: 1,
    line: "Un local. Fichas y los cuatro controles del mes.",
  },
  {
    id: "gestor",
    name: "Gestor",
    price: 90000,
    cap: 8,
    line: "Hasta 8 locales. La cartera que el gestor ya visita.",
  },
];

const KEY = "puesto-vivo-v2";

function rolesFor(rubro: string): Role[] {
  if (rubro === "Taller") {
    return [
      {
        id: "playa",
        name: "Playa",
        steps: [
          "Cortá el trabajo y apartá el vehículo del paso.",
          "Señalá la salida a la calle, no al fondo.",
          "Dejá las herramientas. No vuelvas por una llave.",
          "Esperá en la vereda de enfrente.",
        ],
        never: ["Fumar cerca del combustible.", "Bloquear la salida con un auto."],
        call: "Encargado de playa",
      },
    ];
  }
  return [
    {
      id: "caja",
      name: "Caja",
      steps: [
        "Cortá la venta y avisá en voz alta qué pasa.",
        "Señalá la salida principal. No uses la de depósito.",
        "Llevá el cuaderno de caja. Dejá la registradora.",
        "Contá personas afuera y esperá al responsable.",
      ],
      never: ["Volver a buscar efectivo.", "Usar la escalera de servicio."],
      call: "Responsable de turno",
    },
    {
      id: "cocina",
      name: "Cocina",
      steps: [
        "Apagá hornalla, horno y freidora en ese orden.",
        "Tapá el aceite. No lo muevas si está caliente.",
        "Cerrá la llave de gas marcada en rojo.",
        "Salí por servicio si el salón está bloqueado.",
      ],
      never: ["Apagar aceite con agua.", "Dejar la freidora enchufada."],
      call: "Encargado de cocina",
    },
    {
      id: "deposito",
      name: "Depósito",
      steps: [
        "Dejá el pasillo central libre de cajas.",
        "Confirmá que la salida trasera abre hacia afuera.",
        "Si hay humo, cerrá la puerta al salir.",
        "Esperá en el punto de encuentro, no en la vereda de carga.",
      ],
      never: ["Bloquear la salida con mercadería.", "Entrar de nuevo por un faltante."],
      call: "Responsable de turno",
    },
  ];
}

export function seed(): AppState {
  const rotiseria: Site = {
    id: "rotiseria",
    name: "Rotisería del Paso",
    rubro: "Gastronomía",
    district: "Olavarría",
    version: "2026-12-01",
    roles: rolesFor("Gastronomía"),
    evidence: [
      {
        id: "e1",
        date: "2026-12-01",
        person: "M. López",
        roleId: "cocina",
        kind: "instruccion",
        note: "Ubicó la llave de gas.",
      },
      {
        id: "e2",
        date: "2026-12-01",
        person: "M. López",
        roleId: "cocina",
        kind: "matafuego",
        note: "Matafuego de cocina con carga vigente.",
      },
      {
        id: "e3",
        date: "2026-12-01",
        person: "R. Díaz",
        roleId: "caja",
        kind: "salida",
        note: "Salida principal despejada.",
      },
      {
        id: "e4",
        date: "2026-12-01",
        person: "R. Díaz",
        roleId: "caja",
        kind: "corte",
        note: "Tablero marcado y accesible.",
      },
    ],
  };
  const taller: Site = {
    id: "taller",
    name: "Taller Norte",
    rubro: "Taller",
    district: "Olavarría",
    version: "2026-11-02",
    roles: rolesFor("Taller"),
    evidence: [],
  };
  return { plan: "gestor", sites: [rotiseria, taller], activeId: rotiseria.id };
}

export function loadState(): AppState {
  if (typeof window === "undefined") return seed();
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return seed();
    const parsed = JSON.parse(raw) as AppState;
    if (!parsed.sites?.length || !parsed.plan) return seed();
    return parsed;
  } catch {
    return seed();
  }
}

export function saveState(state: AppState) {
  localStorage.setItem(KEY, JSON.stringify(state));
}

export function todayISO() {
  const d = new Date();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${m}-${day}`;
}

export function planOf(id: PlanId) {
  return PLANS.find((p) => p.id === id) ?? PLANS[0];
}

export function monthPrefix() {
  return todayISO().slice(0, 7);
}

export function blankRole(): Role {
  return {
    id: crypto.randomUUID(),
    name: "Nuevo puesto",
    steps: ["Qué hacer primero.", "Qué hacer después.", "Qué cerrar o dejar.", "Dónde esperar."],
    never: ["No vuelvas a entrar.", "No bloquees la salida."],
    call: "Responsable de turno",
  };
}

export function roleCoverage(site: Site, roleId: string) {
  const prefix = monthPrefix();
  const set = new Set<CheckKind>();
  for (const e of site.evidence) {
    if (e.date.startsWith(prefix) && e.roleId === roleId) set.add(e.kind);
  }
  return set;
}

export type SiteStatus = "Al día" | "Incompleto" | "Sin evidencia";

export function roleStatus(site: Site, roleId: string): SiteStatus {
  const n = roleCoverage(site, roleId).size;
  if (n === CHECKS.length) return "Al día";
  if (n === 0) return "Sin evidencia";
  return "Incompleto";
}

export function compliance(site: Site) {
  const ready = site.roles.filter((r) => roleStatus(site, r.id) === "Al día").length;
  const any = site.roles.some((r) => roleCoverage(site, r.id).size > 0);
  const total = site.roles.length;
  const status: SiteStatus =
    total > 0 && ready === total ? "Al día" : any ? "Incompleto" : "Sin evidencia";
  return { done: ready, total, status };
}

export const STATUS_RULES: { status: SiteStatus | "Fuera de plan"; rule: string }[] = [
  { status: "Al día", rule: "Cada puesto tiene los cuatro controles de este mes." },
  { status: "Incompleto", rule: "Hay registros, pero a algún puesto le falta un control." },
  { status: "Sin evidencia", rule: "Ningún puesto tiene un control cargado este mes." },
  { status: "Fuera de plan", rule: "El plan no lo cubre: no se abre ni se le carga evidencia." },
];

export function cleanName(value: string, label: string, max: number) {
  const text = value.trim().replace(/\s+/g, " ");
  if (text.length < 2) return { text, error: `${label} necesita al menos 2 caracteres.` };
  if (text.length > max) return { text: text.slice(0, max), error: `${label} se cortó en ${max} caracteres.` };
  return { text, error: "" };
}

export function fichaErrors(site: Site, role: Role) {
  const errors: string[] = [];
  if (cleanName(site.name, "El local", 60).error && cleanName(site.name, "El local", 60).text.length < 2) {
    errors.push("El local necesita al menos 2 caracteres.");
  }
  if (site.district.trim().length < 2) errors.push("El distrito necesita al menos 2 caracteres.");
  if (role.name.trim().length < 2) errors.push("El puesto necesita al menos 2 caracteres.");
  const dup = site.roles.some(
    (r) => r.id !== role.id && r.name.trim().toLowerCase() === role.name.trim().toLowerCase(),
  );
  if (dup) errors.push("Ya hay un puesto con ese nombre.");
  if (role.steps.some((s) => s.trim().length < 2)) errors.push("Cada paso necesita texto.");
  if (role.never.some((s) => s.trim().length < 2)) errors.push("Cada “nunca” necesita texto.");
  if (role.call.trim().length < 2) errors.push("Falta a quién avisar.");
  return errors;
}

export function pesos(n: number) {
  return new Intl.NumberFormat("es-AR", {
    style: "currency",
    currency: "ARS",
    maximumFractionDigits: 0,
  }).format(n);
}

export function blankSite(name: string, rubro: string): Site {
  return {
    id: crypto.randomUUID(),
    name,
    rubro,
    district: "Olavarría",
    version: todayISO(),
    roles: rolesFor(rubro),
    evidence: [],
  };
}
