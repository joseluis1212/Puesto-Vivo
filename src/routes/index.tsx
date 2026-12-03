import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { ClipboardCheck, Printer, RotateCcw } from "lucide-react";
import {
  CHECKS,
  PLANS,
  type AppState,
  type CheckKind,
  blankSite,
  compliance,
  fichaErrors,
  loadState,
  pesos,
  planOf,
  roleCoverage,
  roleStatus,
  saveState,
  seed,
  STATUS_RULES,
  todayISO,
  blankRole,
  cleanName,
} from "@/lib/protocol";

export const Route = createFileRoute("/")({ component: Home });

type Tab = "cartera" | "ficha" | "evidencia";

function Home() {
  const [state, setState] = useState<AppState>(seed);
  const [ready, setReady] = useState(false);
  const [tab, setTab] = useState<Tab>("cartera");
  const [roleId, setRoleId] = useState("caja");
  const [person, setPerson] = useState("");
  const [kind, setKind] = useState<CheckKind>("instruccion");
  const [note, setNote] = useState("");
  const [draftName, setDraftName] = useState("");
  const [draftRubro, setDraftRubro] = useState("Gastronomía");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    const loaded = loadState();
    setState(loaded);
    const site = loaded.sites.find((s) => s.id === loaded.activeId) ?? loaded.sites[0];
    setRoleId(site.roles[0]?.id ?? "caja");
    setReady(true);
  }, []);

  useEffect(() => {
    if (ready) saveState(state);
  }, [state, ready]);

  const plan = planOf(state.plan);
  const operableIds = new Set(state.sites.slice(0, plan.cap).map((s) => s.id));
  const site = state.sites.find((s) => s.id === state.activeId) ?? state.sites[0];
  const locked = !operableIds.has(site.id);
  const role = site.roles.find((r) => r.id === roleId) ?? site.roles[0];
  const covered = role ? roleCoverage(site, role.id) : new Set<CheckKind>();
  const alDia = state.sites.filter((s) => operableIds.has(s.id) && compliance(s).status === "Al día").length;
  const operableCount = Math.min(state.sites.length, plan.cap);

  function openSite(id: string) {
    if (!operableIds.has(id)) return;
    const next = state.sites.find((s) => s.id === id);
    setState({ ...state, activeId: id });
    setRoleId(next?.roles[0]?.id ?? roleId);
    setTab("ficha");
  }

  function patchSite(partial: Partial<typeof site>, bump = false) {
    setState((s) => ({
      ...s,
      sites: s.sites.map((x) =>
        x.id === site.id ? { ...x, ...partial, version: bump ? todayISO() : x.version } : x,
      ),
    }));
  }

  function patchRole(partial: Partial<NonNullable<typeof role>>) {
    if (!role || locked) return;
    patchSite(
      { roles: site.roles.map((r) => (r.id === role.id ? { ...r, ...partial } : r)) },
      true,
    );
  }

  function addEvidence() {
    if (!role || locked) return;
    const who = cleanName(person, "La persona", 40);
    if (who.error) {
      setNotice(who.error);
      return;
    }
    if (note.trim().length > 140) {
      setNotice("La nota no puede pasar de 140 caracteres.");
      return;
    }
    const before = roleStatus(site, role.id);
    const beforeSite = compliance(site).status;
    const evidence = [
      {
        id: crypto.randomUUID(),
        date: todayISO(),
        person: who.text,
        roleId: role.id,
        kind,
        note: note.trim(),
      },
      ...site.evidence,
    ];
    const nextSite = { ...site, evidence };
    const after = roleStatus(nextSite, role.id);
    const afterSite = compliance(nextSite).status;
    patchSite({ evidence });
    setPerson("");
    setNote("");
    if (beforeSite !== "Al día" && afterSite === "Al día") {
      setNotice(`${site.name} quedó al día: los cuatro controles están en cada puesto.`);
    } else if (before !== "Al día" && after === "Al día") {
      setNotice(`${role.name} quedó al día.`);
    } else if (before === after && roleCoverage(site, role.id).has(kind)) {
      setNotice(`Ese control de ${role.name} ya estaba. Quedó otro registro.`);
    } else {
      setNotice(`${role.name}: ${after}. ${roleCoverage(nextSite, role.id).size} de 4 controles.`);
    }
  }

  function addSite() {
    const name = cleanName(draftName, "El local", 60);
    if (name.error) {
      setNotice(name.error);
      return;
    }
    if (state.sites.length >= plan.cap) {
      setNotice(`El plan ${plan.name} llega hasta ${plan.cap} ${plan.cap === 1 ? "local" : "locales"}.`);
      return;
    }
    if (state.sites.some((s) => s.name.trim().toLowerCase() === name.text.toLowerCase())) {
      setNotice("Ya hay un local con ese nombre.");
      return;
    }
    const next = blankSite(name.text, draftRubro);
    setState((s) => ({ ...s, sites: [...s.sites, next], activeId: next.id }));
    setRoleId(next.roles[0].id);
    setDraftName("");
    setTab("ficha");
    setNotice(`${name.text} entró al plan. Todavía está sin evidencia.`);
  }

  return (
    <main className="mx-auto min-h-screen max-w-5xl px-4 py-6 sm:px-6 sm:py-10">
      <header className="no-print mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold tracking-[0.18em] text-accent uppercase">
            Cumplimiento por suscripción
          </p>
          <h1 className="font-display text-4xl leading-none font-medium sm:text-5xl">Puesto Vivo</h1>
          <p className="mt-2 max-w-xl text-sm text-muted">
            {alDia} de {operableCount} locales del plan al día. Cada puesto necesita los cuatro controles del mes.
          </p>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex h-11 items-center gap-2 rounded-full bg-ink px-4 text-sm font-semibold text-surface"
          >
            <Printer className="size-4" aria-hidden />
            Imprimir
          </button>
          <button
            type="button"
            onClick={() => {
              const next = seed();
              setState(next);
              setRoleId(next.sites[0].roles[0].id);
              setTab("cartera");
            }}
            className="inline-flex h-11 items-center gap-2 rounded-full border border-line bg-surface px-4 text-sm font-semibold"
          >
            <RotateCcw className="size-4" aria-hidden />
            Ejemplo
          </button>
        </div>
      </header>

      <section className="no-print mb-5 grid gap-3 sm:grid-cols-2">
        {PLANS.map((p) => (
          <button
            key={p.id}
            type="button"
            onClick={() => setState({ ...state, plan: p.id })}
            className={`rounded-2xl border p-4 text-left ${
              state.plan === p.id ? "border-ink bg-ink text-surface" : "border-line bg-surface"
            }`}
          >
            <div className="flex items-baseline justify-between gap-3">
              <span className="font-display text-2xl">{p.name}</span>
              <span className="text-sm font-semibold">{pesos(p.price)} / mes</span>
            </div>
            <p className={`mt-1 text-sm ${state.plan === p.id ? "text-surface" : "text-muted"}`}>
              {p.line}
            </p>
          </button>
        ))}
      </section>

      <p className="no-print mb-5 text-sm text-muted">
        Plan {plan.name}: {pesos(plan.price)} por mes, tope {plan.cap}{" "}
        {plan.cap === 1 ? "local" : "locales"}. El alta queda fuera: $250.000 una vez.
        {state.sites.length > plan.cap
          ? " Hay locales fuera de este plan: no se abren ni suman evidencia."
          : ""}
      </p>

      {notice && (
        <p className="no-print mb-4 rounded-2xl border border-line bg-surface px-4 py-3 text-sm" role="status">
          {notice}
        </p>
      )}

      <ul className="no-print mb-5 grid gap-2 sm:grid-cols-2">
        {STATUS_RULES.map((rule) => (
          <li key={rule.status} className="rounded-xl border border-line bg-surface px-3 py-2 text-sm">
            <span className="font-semibold">{rule.status}. </span>
            <span className="text-muted">{rule.rule}</span>
          </li>
        ))}
      </ul>

      <nav className="no-print mb-5 flex gap-2">
        {(
          [
            ["cartera", "Cartera"],
            ["ficha", "Ficha"],
            ["evidencia", "Evidencia"],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id)}
            className={`h-11 rounded-full px-4 text-sm font-semibold ${
              tab === id ? "bg-accent text-accent-ink" : "border border-line bg-surface"
            }`}
          >
            {label}
          </button>
        ))}
      </nav>

      {tab === "cartera" && (
        <section className="no-print">
          <ul className="divide-y divide-line overflow-hidden rounded-2xl border border-line bg-surface">
            {state.sites.map((s) => {
              const c = compliance(s);
              return (
                <li key={s.id} className="flex flex-wrap items-center justify-between gap-3 px-4 py-3">
                  <div>
                    <p className="font-semibold">{s.name}</p>
                    <p className="text-sm text-muted">
                      {s.rubro} · {s.district} · {c.done}/{c.total} puestos
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span
                      className={`text-sm font-semibold ${
                        !operableIds.has(s.id)
                          ? "text-muted"
                          : c.status === "Al día"
                            ? "text-ok"
                            : "text-accent"
                      }`}
                    >
                      {operableIds.has(s.id) ? c.status : "Fuera de plan"}
                    </span>
                    <button
                      type="button"
                      disabled={!operableIds.has(s.id)}
                      onClick={() => openSite(s.id)}
                      className="h-11 rounded-full border border-line px-4 text-sm font-semibold disabled:opacity-40"
                    >
                      {operableIds.has(s.id) ? "Abrir" : "Bloqueado"}
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>

          <form
            className="mt-4 grid gap-3 rounded-2xl border border-line bg-surface p-4 sm:grid-cols-[1fr_10rem_auto]"
            onSubmit={(e) => {
              e.preventDefault();
              addSite();
            }}
          >
            <input
              value={draftName}
              onChange={(e) => setDraftName(e.target.value)}
              placeholder="Nombre del local"
              className="h-11 rounded-xl border border-line bg-bg px-3"
            />
            <select
              value={draftRubro}
              onChange={(e) => setDraftRubro(e.target.value)}
              className="h-11 rounded-xl border border-line bg-bg px-3"
            >
              <option>Gastronomía</option>
              <option>Taller</option>
            </select>
            <button
              type="submit"
              className="h-11 rounded-xl bg-accent px-4 text-sm font-semibold text-accent-ink"
            >
              Sumar al plan
            </button>
          </form>
        </section>
      )}

      {tab !== "cartera" && (
        <>
          <div className="no-print mb-4 flex flex-wrap gap-2">
            {state.sites.map((s) => (
              <button
                key={s.id}
                type="button"
                disabled={!operableIds.has(s.id)}
                onClick={() => openSite(s.id)}
                className={`h-11 rounded-full px-4 text-sm font-semibold disabled:opacity-40 ${
                  s.id === site.id ? "bg-ink text-surface" : "border border-line bg-surface"
                }`}
              >
                {s.name}
                {operableIds.has(s.id) ? "" : " · fuera"}
              </button>
            ))}
          </div>

          {locked && (
            <p className="no-print mb-4 rounded-2xl border border-line bg-surface px-4 py-3 text-sm">
              Este local queda fuera del plan {plan.name}. Pasá a Gestor para operarlo.
            </p>
          )}

          <article className="print-sheet rounded-2xl border border-line bg-surface p-5 sm:p-8">
            <div className="flex items-start justify-between gap-4 border-b border-line pb-4">
              <div className="min-w-0 flex-1">
                <p className="text-xs font-semibold tracking-[0.16em] text-muted uppercase print:block">
                  {site.district} · {site.rubro} · {compliance(site).status}
                </p>
                <h2 className="font-display text-3xl print:block">{site.name}</h2>
                {!locked && (
                  <div className="no-print mt-3 grid gap-2 sm:grid-cols-2">
                    <input
                      value={site.name}
                      onChange={(e) => patchSite({ name: e.target.value }, true)}
                      className="h-11 rounded-xl border border-line bg-bg px-3"
                      aria-label="Nombre del local"
                    />
                    <input
                      value={site.district}
                      onChange={(e) => patchSite({ district: e.target.value }, true)}
                      className="h-11 rounded-xl border border-line bg-bg px-3"
                      aria-label="Distrito"
                    />
                  </div>
                )}
              </div>
              <div className="text-right">
                <p className="text-xs text-muted">Versión</p>
                <p className="font-semibold">{site.version}</p>
              </div>
            </div>

            <div className="no-print mt-4 flex flex-wrap gap-2">
              {site.roles.map((r) => {
                const st = roleStatus(site, r.id);
                return (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => setRoleId(r.id)}
                    className={`h-11 rounded-full px-4 text-sm font-semibold ${
                      r.id === role.id ? "bg-accent text-accent-ink" : "border border-line"
                    }`}
                  >
                    {r.name}
                    {st === "Al día" ? " · al día" : st === "Incompleto" ? " · incompleto" : " · sin evidencia"}
                  </button>
                );
              })}
              {!locked && (
                <button
                  type="button"
                  onClick={() => {
                    const next = blankRole();
                    patchSite({ roles: [...site.roles, next] }, true);
                    setRoleId(next.id);
                  }}
                  className="h-11 rounded-full border border-line px-4 text-sm font-semibold"
                >
                  Sumar puesto
                </button>
              )}
            </div>

            {role && fichaErrors(site, role).length > 0 && (
              <ul className="no-print mt-4 grid gap-1 text-sm text-accent">
                {fichaErrors(site, role).map((error) => (
                  <li key={error}>{error}</li>
                ))}
              </ul>
            )}
            {role && (
              <>
                <h3 className="mt-5 font-display text-2xl">Puesto: {role.name}</h3>
                {!locked && (
                  <input
                    value={role.name}
                    onChange={(e) => patchRole({ name: e.target.value })}
                    className="no-print mt-2 h-11 w-full rounded-xl border border-line bg-bg px-3"
                    aria-label="Nombre del puesto"
                  />
                )}
                <ol className="mt-4 grid gap-2">
                  {role.steps.map((step, i) => (
                    <li key={i} className="grid grid-cols-[2.25rem_1fr] gap-3">
                      <span className="flex size-9 items-center justify-center rounded-full bg-ink text-sm font-semibold text-surface">
                        {i + 1}
                      </span>
                      <div>
                        <p className={locked ? "pt-1.5" : "hidden pt-1.5 print:block"}>{step}</p>
                        {!locked && (
                          <textarea
                            value={step}
                            rows={2}
                            onChange={(e) => {
                              const steps = [...role.steps] as typeof role.steps;
                              steps[i] = e.target.value;
                              patchRole({ steps });
                            }}
                            className="no-print w-full resize-none rounded-xl border border-line bg-bg px-3 py-2 text-sm"
                          />
                        )}
                      </div>
                    </li>
                  ))}
                </ol>
                <div className="mt-5 grid gap-4 sm:grid-cols-2">
                  <div className="rounded-xl border border-line bg-bg p-4">
                    <p className="text-xs font-semibold tracking-[0.14em] text-accent uppercase">Nunca</p>
                    <ul className="mt-2 space-y-2">
                      {role.never.map((item, i) => (
                        <li key={i}>
                          <p className={locked ? "" : "hidden print:block"}>{item}</p>
                          {!locked && (
                            <input
                              value={item}
                              onChange={(e) => {
                                const never = [...role.never] as typeof role.never;
                                never[i] = e.target.value;
                                patchRole({ never });
                              }}
                              className="no-print h-11 w-full rounded-lg border border-line bg-surface px-3"
                            />
                          )}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div className="rounded-xl border border-line bg-bg p-4">
                    <p className="text-xs font-semibold tracking-[0.14em] text-muted uppercase">Avisar a</p>
                    <p className={`mt-2 text-lg font-semibold ${locked ? "" : "hidden print:block"}`}>{role.call}</p>
                    {!locked && (
                      <input
                        value={role.call}
                        onChange={(e) => patchRole({ call: e.target.value })}
                        className="no-print mt-2 h-11 w-full rounded-lg border border-line bg-surface px-3"
                      />
                    )}
                    {!locked && site.roles.length > 1 && (
                      <button
                        type="button"
                        onClick={() => {
                          const roles = site.roles.filter((r) => r.id !== role.id);
                          patchSite({ roles }, true);
                          setRoleId(roles[0].id);
                        }}
                        className="no-print mt-4 text-sm font-semibold text-accent"
                      >
                        Quitar este puesto
                      </button>
                    )}
                  </div>
                </div>
              </>
            )}
          </article>

          <section className="no-print mt-6">
            <div className="mb-3 flex items-center gap-2">
              <ClipboardCheck className="size-5 text-ok" aria-hidden />
              <h3 className="font-display text-2xl">Controles de {role?.name ?? "puesto"}</h3>
            </div>
            <ul className="mb-3 grid gap-2 sm:grid-cols-2">
              {CHECKS.map((c) => (
                <li
                  key={c.id}
                  className="flex items-center justify-between rounded-xl border border-line bg-surface px-4 py-3 text-sm"
                >
                  <span>{c.label}</span>
                  <span className={`font-semibold ${covered.has(c.id) ? "text-ok" : "text-accent"}`}>
                    {covered.has(c.id) ? "Hecho" : "Falta"}
                  </span>
                </li>
              ))}
            </ul>
            <div className="grid gap-3 rounded-2xl border border-line bg-surface p-4 sm:grid-cols-4">
              <input
                value={person}
                onChange={(e) => setPerson(e.target.value)}
                placeholder="Persona"
                className="h-11 rounded-xl border border-line bg-bg px-3"
              />
              <select
                value={kind}
                onChange={(e) => setKind(e.target.value as CheckKind)}
                className="h-11 rounded-xl border border-line bg-bg px-3"
              >
                {CHECKS.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.label}
                  </option>
                ))}
              </select>
              <input
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Nota"
                className="h-11 rounded-xl border border-line bg-bg px-3"
              />
              <button
                type="button"
                disabled={locked || !role}
                onClick={addEvidence}
                className="h-11 rounded-xl bg-accent text-sm font-semibold text-accent-ink disabled:opacity-40"
              >
                Registrar
              </button>
            </div>
            <ul className="mt-3 divide-y divide-line overflow-hidden rounded-2xl border border-line bg-surface">
              {site.evidence.filter((e) => e.roleId === role?.id).length === 0 && (
                <li className="px-4 py-6 text-sm text-muted">
                  Este puesto no tiene registros del mes. No cuenta como al día.
                </li>
              )}
              {site.evidence
                .filter((e) => e.roleId === role?.id)
                .map((e) => (
                <li key={e.id} className="px-4 py-3 text-sm">
                  {e.date} · {e.person} · {CHECKS.find((c) => c.id === e.kind)?.label}
                  {e.note ? <span className="text-muted"> — {e.note}</span> : null}
                </li>
              ))}
            </ul>
          </section>
        </>
      )}
    </main>
  );
}
