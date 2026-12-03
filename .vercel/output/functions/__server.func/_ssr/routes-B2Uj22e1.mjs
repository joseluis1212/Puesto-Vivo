import { i as __toESM } from "../_runtime.mjs";
import { K as require_react, b as require_jsx_runtime } from "../_libs/@tanstack/react-router+[...].mjs";
import { i as ClipboardCheck, n as RotateCcw, r as Printer } from "../_libs/lucide-react.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/routes-B2Uj22e1.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var CHECKS = [
	{
		id: "instruccion",
		label: "Instrucción del puesto"
	},
	{
		id: "matafuego",
		label: "Control de matafuego"
	},
	{
		id: "salida",
		label: "Salida libre"
	},
	{
		id: "corte",
		label: "Llave de corte"
	}
];
var PLANS = [{
	id: "local",
	name: "Local",
	price: 3e4,
	cap: 1,
	line: "Un local. Fichas y los cuatro controles del mes."
}, {
	id: "gestor",
	name: "Gestor",
	price: 9e4,
	cap: 8,
	line: "Hasta 8 locales. La cartera que el gestor ya visita."
}];
var KEY = "puesto-vivo-v2";
function rolesFor(rubro) {
	if (rubro === "Taller") return [{
		id: "playa",
		name: "Playa",
		steps: [
			"Cortá el trabajo y apartá el vehículo del paso.",
			"Señalá la salida a la calle, no al fondo.",
			"Dejá las herramientas. No vuelvas por una llave.",
			"Esperá en la vereda de enfrente."
		],
		never: ["Fumar cerca del combustible.", "Bloquear la salida con un auto."],
		call: "Encargado de playa"
	}];
	return [
		{
			id: "caja",
			name: "Caja",
			steps: [
				"Cortá la venta y avisá en voz alta qué pasa.",
				"Señalá la salida principal. No uses la de depósito.",
				"Llevá el cuaderno de caja. Dejá la registradora.",
				"Contá personas afuera y esperá al responsable."
			],
			never: ["Volver a buscar efectivo.", "Usar la escalera de servicio."],
			call: "Responsable de turno"
		},
		{
			id: "cocina",
			name: "Cocina",
			steps: [
				"Apagá hornalla, horno y freidora en ese orden.",
				"Tapá el aceite. No lo muevas si está caliente.",
				"Cerrá la llave de gas marcada en rojo.",
				"Salí por servicio si el salón está bloqueado."
			],
			never: ["Apagar aceite con agua.", "Dejar la freidora enchufada."],
			call: "Encargado de cocina"
		},
		{
			id: "deposito",
			name: "Depósito",
			steps: [
				"Dejá el pasillo central libre de cajas.",
				"Confirmá que la salida trasera abre hacia afuera.",
				"Si hay humo, cerrá la puerta al salir.",
				"Esperá en el punto de encuentro, no en la vereda de carga."
			],
			never: ["Bloquear la salida con mercadería.", "Entrar de nuevo por un faltante."],
			call: "Responsable de turno"
		}
	];
}
function seed() {
	const rotiseria = {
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
				note: "Ubicó la llave de gas."
			},
			{
				id: "e2",
				date: "2026-12-01",
				person: "M. López",
				roleId: "cocina",
				kind: "matafuego",
				note: "Matafuego de cocina con carga vigente."
			},
			{
				id: "e3",
				date: "2026-12-01",
				person: "R. Díaz",
				roleId: "caja",
				kind: "salida",
				note: "Salida principal despejada."
			},
			{
				id: "e4",
				date: "2026-12-01",
				person: "R. Díaz",
				roleId: "caja",
				kind: "corte",
				note: "Tablero marcado y accesible."
			}
		]
	};
	return {
		plan: "gestor",
		sites: [rotiseria, {
			id: "taller",
			name: "Taller Norte",
			rubro: "Taller",
			district: "Olavarría",
			version: "2026-11-02",
			roles: rolesFor("Taller"),
			evidence: []
		}],
		activeId: rotiseria.id
	};
}
function loadState() {
	if (typeof window === "undefined") return seed();
	try {
		const raw = localStorage.getItem(KEY);
		if (!raw) return seed();
		const parsed = JSON.parse(raw);
		if (!parsed.sites?.length || !parsed.plan) return seed();
		return parsed;
	} catch {
		return seed();
	}
}
function saveState(state) {
	localStorage.setItem(KEY, JSON.stringify(state));
}
function todayISO() {
	const d = /* @__PURE__ */ new Date();
	const m = String(d.getMonth() + 1).padStart(2, "0");
	const day = String(d.getDate()).padStart(2, "0");
	return `${d.getFullYear()}-${m}-${day}`;
}
function planOf(id) {
	return PLANS.find((p) => p.id === id) ?? PLANS[0];
}
function monthPrefix() {
	return todayISO().slice(0, 7);
}
function blankRole() {
	return {
		id: crypto.randomUUID(),
		name: "Nuevo puesto",
		steps: [
			"Qué hacer primero.",
			"Qué hacer después.",
			"Qué cerrar o dejar.",
			"Dónde esperar."
		],
		never: ["No vuelvas a entrar.", "No bloquees la salida."],
		call: "Responsable de turno"
	};
}
function roleCoverage(site, roleId) {
	const prefix = monthPrefix();
	const set = /* @__PURE__ */ new Set();
	for (const e of site.evidence) if (e.date.startsWith(prefix) && e.roleId === roleId) set.add(e.kind);
	return set;
}
function compliance(site) {
	const ready = site.roles.filter((r) => roleCoverage(site, r.id).size === CHECKS.length).length;
	const total = site.roles.length;
	return {
		done: ready,
		total,
		status: total > 0 && ready === total ? "Al día" : ready === 0 ? "Sin evidencia" : "Incompleto"
	};
}
function pesos(n) {
	return new Intl.NumberFormat("es-AR", {
		style: "currency",
		currency: "ARS",
		maximumFractionDigits: 0
	}).format(n);
}
function blankSite(name, rubro) {
	return {
		id: crypto.randomUUID(),
		name,
		rubro,
		district: "Olavarría",
		version: todayISO(),
		roles: rolesFor(rubro),
		evidence: []
	};
}
function Home() {
	const [state, setState] = (0, import_react.useState)(seed);
	const [ready, setReady] = (0, import_react.useState)(false);
	const [tab, setTab] = (0, import_react.useState)("cartera");
	const [roleId, setRoleId] = (0, import_react.useState)("caja");
	const [person, setPerson] = (0, import_react.useState)("");
	const [kind, setKind] = (0, import_react.useState)("instruccion");
	const [note, setNote] = (0, import_react.useState)("");
	const [draftName, setDraftName] = (0, import_react.useState)("");
	const [draftRubro, setDraftRubro] = (0, import_react.useState)("Gastronomía");
	(0, import_react.useEffect)(() => {
		const loaded = loadState();
		setState(loaded);
		const site = loaded.sites.find((s) => s.id === loaded.activeId) ?? loaded.sites[0];
		setRoleId(site.roles[0]?.id ?? "caja");
		setReady(true);
	}, []);
	(0, import_react.useEffect)(() => {
		if (ready) saveState(state);
	}, [state, ready]);
	const plan = planOf(state.plan);
	const operableIds = new Set(state.sites.slice(0, plan.cap).map((s) => s.id));
	const site = state.sites.find((s) => s.id === state.activeId) ?? state.sites[0];
	const locked = !operableIds.has(site.id);
	const role = site.roles.find((r) => r.id === roleId) ?? site.roles[0];
	const covered = role ? roleCoverage(site, role.id) : /* @__PURE__ */ new Set();
	const alDia = state.sites.filter((s) => operableIds.has(s.id) && compliance(s).status === "Al día").length;
	const operableCount = Math.min(state.sites.length, plan.cap);
	function openSite(id) {
		if (!operableIds.has(id)) return;
		const next = state.sites.find((s) => s.id === id);
		setState({
			...state,
			activeId: id
		});
		setRoleId(next?.roles[0]?.id ?? roleId);
		setTab("ficha");
	}
	function patchSite(partial, bump = false) {
		setState((s) => ({
			...s,
			sites: s.sites.map((x) => x.id === site.id ? {
				...x,
				...partial,
				version: bump ? todayISO() : x.version
			} : x)
		}));
	}
	function patchRole(partial) {
		if (!role || locked) return;
		patchSite({ roles: site.roles.map((r) => r.id === role.id ? {
			...r,
			...partial
		} : r) }, true);
	}
	function addEvidence() {
		if (!person.trim() || !role || locked) return;
		patchSite({ evidence: [{
			id: crypto.randomUUID(),
			date: todayISO(),
			person: person.trim(),
			roleId: role.id,
			kind,
			note: note.trim()
		}, ...site.evidence] });
		setPerson("");
		setNote("");
	}
	function addSite() {
		if (!draftName.trim() || state.sites.length >= plan.cap) return;
		const next = blankSite(draftName.trim(), draftRubro);
		setState((s) => ({
			...s,
			sites: [...s.sites, next],
			activeId: next.id
		}));
		setRoleId(next.roles[0].id);
		setDraftName("");
		setTab("ficha");
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
		className: "mx-auto min-h-screen max-w-5xl px-4 py-6 sm:px-6 sm:py-10",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
				className: "no-print mb-6 flex flex-wrap items-end justify-between gap-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs font-semibold tracking-[0.18em] text-accent uppercase",
						children: "Cumplimiento por suscripción"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
						className: "font-display text-4xl leading-none font-medium sm:text-5xl",
						children: "Puesto Vivo"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "mt-2 max-w-xl text-sm text-muted",
						children: [
							alDia,
							" de ",
							operableCount,
							" locales del plan al día. Cada puesto necesita los cuatro controles del mes."
						]
					})
				] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: () => window.print(),
						className: "inline-flex h-11 items-center gap-2 rounded-full bg-ink px-4 text-sm font-semibold text-surface",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Printer, {
							className: "size-4",
							"aria-hidden": true
						}), "Imprimir"]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: () => {
							const next = seed();
							setState(next);
							setRoleId(next.sites[0].roles[0].id);
							setTab("cartera");
						},
						className: "inline-flex h-11 items-center gap-2 rounded-full border border-line bg-surface px-4 text-sm font-semibold",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RotateCcw, {
							className: "size-4",
							"aria-hidden": true
						}), "Ejemplo"]
					})]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
				className: "no-print mb-5 grid gap-3 sm:grid-cols-2",
				children: PLANS.map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					onClick: () => setState({
						...state,
						plan: p.id
					}),
					className: `rounded-2xl border p-4 text-left ${state.plan === p.id ? "border-ink bg-ink text-surface" : "border-line bg-surface"}`,
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-baseline justify-between gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "font-display text-2xl",
							children: p.name
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "text-sm font-semibold",
							children: [pesos(p.price), " / mes"]
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: `mt-1 text-sm ${state.plan === p.id ? "text-surface" : "text-muted"}`,
						children: p.line
					})]
				}, p.id))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "no-print mb-5 text-sm text-muted",
				children: [
					"Plan ",
					plan.name,
					": ",
					pesos(plan.price),
					" por mes, tope ",
					plan.cap,
					" ",
					plan.cap === 1 ? "local" : "locales",
					". El alta queda fuera: $250.000 una vez.",
					state.sites.length > plan.cap ? " Hay locales fuera de este plan: no se abren ni suman evidencia." : ""
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("nav", {
				className: "no-print mb-5 flex gap-2",
				children: [
					["cartera", "Cartera"],
					["ficha", "Ficha"],
					["evidencia", "Evidencia"]
				].map(([id, label]) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: () => setTab(id),
					className: `h-11 rounded-full px-4 text-sm font-semibold ${tab === id ? "bg-accent text-accent-ink" : "border border-line bg-surface"}`,
					children: label
				}, id))
			}),
			tab === "cartera" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "no-print",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "divide-y divide-line overflow-hidden rounded-2xl border border-line bg-surface",
					children: state.sites.map((s) => {
						const c = compliance(s);
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
							className: "flex flex-wrap items-center justify-between gap-3 px-4 py-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "font-semibold",
								children: s.name
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-sm text-muted",
								children: [
									s.rubro,
									" · ",
									s.district,
									" · ",
									c.done,
									"/",
									c.total,
									" puestos"
								]
							})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: `text-sm font-semibold ${!operableIds.has(s.id) ? "text-muted" : c.status === "Al día" ? "text-ok" : "text-accent"}`,
									children: operableIds.has(s.id) ? c.status : "Fuera de plan"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									disabled: !operableIds.has(s.id),
									onClick: () => openSite(s.id),
									className: "h-11 rounded-full border border-line px-4 text-sm font-semibold disabled:opacity-40",
									children: operableIds.has(s.id) ? "Abrir" : "Bloqueado"
								})]
							})]
						}, s.id);
					})
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
					className: "mt-4 grid gap-3 rounded-2xl border border-line bg-surface p-4 sm:grid-cols-[1fr_10rem_auto]",
					onSubmit: (e) => {
						e.preventDefault();
						addSite();
					},
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							value: draftName,
							onChange: (e) => setDraftName(e.target.value),
							placeholder: "Nombre del local",
							className: "h-11 rounded-xl border border-line bg-bg px-3"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
							value: draftRubro,
							onChange: (e) => setDraftRubro(e.target.value),
							className: "h-11 rounded-xl border border-line bg-bg px-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { children: "Gastronomía" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { children: "Taller" })]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "submit",
							disabled: state.sites.length >= plan.cap || !draftName.trim(),
							className: "h-11 rounded-xl bg-accent px-4 text-sm font-semibold text-accent-ink disabled:opacity-40",
							children: "Sumar al plan"
						})
					]
				})]
			}),
			tab !== "cartera" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "no-print mb-4 flex flex-wrap gap-2",
					children: state.sites.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						disabled: !operableIds.has(s.id),
						onClick: () => openSite(s.id),
						className: `h-11 rounded-full px-4 text-sm font-semibold disabled:opacity-40 ${s.id === site.id ? "bg-ink text-surface" : "border border-line bg-surface"}`,
						children: [s.name, operableIds.has(s.id) ? "" : " · fuera"]
					}, s.id))
				}),
				locked && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "no-print mb-4 rounded-2xl border border-line bg-surface px-4 py-3 text-sm",
					children: [
						"Este local queda fuera del plan ",
						plan.name,
						". Pasá a Gestor para operarlo."
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
					className: "print-sheet rounded-2xl border border-line bg-surface p-5 sm:p-8",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-start justify-between gap-4 border-b border-line pb-4",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "min-w-0 flex-1",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "text-xs font-semibold tracking-[0.16em] text-muted uppercase print:block",
										children: [
											site.district,
											" · ",
											site.rubro,
											" · ",
											compliance(site).status
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
										className: "font-display text-3xl print:block",
										children: site.name
									}),
									!locked && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "no-print mt-3 grid gap-2 sm:grid-cols-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											value: site.name,
											onChange: (e) => patchSite({ name: e.target.value }, true),
											className: "h-11 rounded-xl border border-line bg-bg px-3",
											"aria-label": "Nombre del local"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											value: site.district,
											onChange: (e) => patchSite({ district: e.target.value }, true),
											className: "h-11 rounded-xl border border-line bg-bg px-3",
											"aria-label": "Distrito"
										})]
									})
								]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "text-right",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs text-muted",
									children: "Versión"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "font-semibold",
									children: site.version
								})]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "no-print mt-4 flex flex-wrap gap-2",
							children: [site.roles.map((r) => {
								const ready = roleCoverage(site, r.id).size === CHECKS.length;
								return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => setRoleId(r.id),
									className: `h-11 rounded-full px-4 text-sm font-semibold ${r.id === role.id ? "bg-accent text-accent-ink" : "border border-line"}`,
									children: [r.name, ready ? " · al día" : ""]
								}, r.id);
							}), !locked && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => {
									const next = blankRole();
									patchSite({ roles: [...site.roles, next] }, true);
									setRoleId(next.id);
								},
								className: "h-11 rounded-full border border-line px-4 text-sm font-semibold",
								children: "Sumar puesto"
							})]
						}),
						role && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h3", {
								className: "mt-5 font-display text-2xl",
								children: ["Puesto: ", role.name]
							}),
							!locked && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								value: role.name,
								onChange: (e) => patchRole({ name: e.target.value }),
								className: "no-print mt-2 h-11 w-full rounded-xl border border-line bg-bg px-3",
								"aria-label": "Nombre del puesto"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ol", {
								className: "mt-4 grid gap-2",
								children: role.steps.map((step, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
									className: "grid grid-cols-[2.25rem_1fr] gap-3",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "flex size-9 items-center justify-center rounded-full bg-ink text-sm font-semibold text-surface",
										children: i + 1
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: locked ? "pt-1.5" : "hidden pt-1.5 print:block",
										children: step
									}), !locked && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
										value: step,
										rows: 2,
										onChange: (e) => {
											const steps = [...role.steps];
											steps[i] = e.target.value;
											patchRole({ steps });
										},
										className: "no-print w-full resize-none rounded-xl border border-line bg-bg px-3 py-2 text-sm"
									})] })]
								}, i))
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "mt-5 grid gap-4 sm:grid-cols-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "rounded-xl border border-line bg-bg p-4",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs font-semibold tracking-[0.14em] text-accent uppercase",
										children: "Nunca"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
										className: "mt-2 space-y-2",
										children: role.never.map((item, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: locked ? "" : "hidden print:block",
											children: item
										}), !locked && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											value: item,
											onChange: (e) => {
												const never = [...role.never];
												never[i] = e.target.value;
												patchRole({ never });
											},
											className: "no-print h-11 w-full rounded-lg border border-line bg-surface px-3"
										})] }, i))
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "rounded-xl border border-line bg-bg p-4",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-xs font-semibold tracking-[0.14em] text-muted uppercase",
											children: "Avisar a"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: `mt-2 text-lg font-semibold ${locked ? "" : "hidden print:block"}`,
											children: role.call
										}),
										!locked && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											value: role.call,
											onChange: (e) => patchRole({ call: e.target.value }),
											className: "no-print mt-2 h-11 w-full rounded-lg border border-line bg-surface px-3"
										}),
										!locked && site.roles.length > 1 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											onClick: () => {
												const roles = site.roles.filter((r) => r.id !== role.id);
												patchSite({ roles }, true);
												setRoleId(roles[0].id);
											},
											className: "no-print mt-4 text-sm font-semibold text-accent",
											children: "Quitar este puesto"
										})
									]
								})]
							})
						] })
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					className: "no-print mt-6",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mb-3 flex items-center gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ClipboardCheck, {
								className: "size-5 text-ok",
								"aria-hidden": true
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h3", {
								className: "font-display text-2xl",
								children: ["Controles de ", role?.name ?? "puesto"]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
							className: "mb-3 grid gap-2 sm:grid-cols-2",
							children: CHECKS.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
								className: "flex items-center justify-between rounded-xl border border-line bg-surface px-4 py-3 text-sm",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: c.label }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: `font-semibold ${covered.has(c.id) ? "text-ok" : "text-accent"}`,
									children: covered.has(c.id) ? "Hecho" : "Falta"
								})]
							}, c.id))
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "grid gap-3 rounded-2xl border border-line bg-surface p-4 sm:grid-cols-4",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									value: person,
									onChange: (e) => setPerson(e.target.value),
									placeholder: "Persona",
									className: "h-11 rounded-xl border border-line bg-bg px-3"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
									value: kind,
									onChange: (e) => setKind(e.target.value),
									className: "h-11 rounded-xl border border-line bg-bg px-3",
									children: CHECKS.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: c.id,
										children: c.label
									}, c.id))
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									value: note,
									onChange: (e) => setNote(e.target.value),
									placeholder: "Nota",
									className: "h-11 rounded-xl border border-line bg-bg px-3"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									disabled: locked || !role,
									onClick: addEvidence,
									className: "h-11 rounded-xl bg-accent text-sm font-semibold text-accent-ink disabled:opacity-40",
									children: "Registrar"
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
							className: "mt-3 divide-y divide-line overflow-hidden rounded-2xl border border-line bg-surface",
							children: [site.evidence.filter((e) => e.roleId === role?.id).length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
								className: "px-4 py-6 text-sm text-muted",
								children: "Este puesto no tiene registros del mes. No cuenta como al día."
							}), site.evidence.filter((e) => e.roleId === role?.id).map((e) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
								className: "px-4 py-3 text-sm",
								children: [
									e.date,
									" · ",
									e.person,
									" · ",
									CHECKS.find((c) => c.id === e.kind)?.label,
									e.note ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "text-muted",
										children: [" — ", e.note]
									}) : null
								]
							}, e.id))]
						})
					]
				})
			] })
		]
	});
}
//#endregion
export { Home as component };
