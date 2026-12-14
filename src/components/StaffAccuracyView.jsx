import React, { useMemo, useState } from 'react';
import {
  Users,
  Trophy,
  RefreshCcw,
  ClipboardList,
  CalendarCheck2,
  AlertTriangle,
  ChevronDown,
  ChevronUp,
  Info,
  Eraser,
} from 'lucide-react';
import { DAYS } from '../utils/inventoryMath';
import { accuracyPercent } from '../utils/staffStats';

const FIELD_LABELS = {
  inicial: 'Inv. Inicial',
  lun: 'Lunes',
  mar: 'Martes',
  mie: 'Miércoles',
  jue: 'Jueves',
  vie: 'Viernes',
  sab: 'Sábado',
  dom: 'Domingo',
  entradas: 'Mercancía que llegó',
  perdida: 'Pérdida',
  finalManual: 'Inv. Final',
  ventaManual: 'Venta',
};

function fmtTime(ts) {
  if (!ts) return '—';
  const d = new Date(ts);
  const hoy = new Date();
  const sameDay = d.toDateString() === hoy.toDateString();
  const hour = d.toLocaleTimeString('es-HN', { hour: '2-digit', minute: '2-digit' });
  if (sameDay) return `hoy ${hour}`;
  return `${d.toLocaleDateString('es-HN', { day: 'numeric', month: 'short' })} ${hour}`;
}

function accuracyColor(p) {
  if (p >= 95) return 'text-emerald-600 bg-emerald-50 border-emerald-200';
  if (p >= 85) return 'text-lime-700 bg-lime-50 border-lime-200';
  if (p >= 70) return 'text-amber-700 bg-amber-50 border-amber-200';
  return 'text-red-700 bg-red-50 border-red-200';
}

export default function StaffAccuracyView({
  weeks = [],
  activeWeek,
  products = [],
}) {
  const [openUser, setOpenUser] = useState(null);

  const stats = useMemo(() => activeWeek?.editStats || {}, [activeWeek]);
  const correctionsLog = useMemo(
    () => activeWeek?.correctionsLog || [],
    [activeWeek]
  );

  const users = useMemo(() => {
    const list = Object.entries(stats).map(([name, u]) => ({
      name,
      ...u,
      accuracy: accuracyPercent(u),
    }));
    list.sort((a, b) => (b.edits || 0) - (a.edits || 0));
    return list;
  }, [stats]);

  const totals = useMemo(() => {
    let edits = 0;
    let corrections = 0;
    let discrepancies = 0;
    for (const u of users) {
      edits += u.edits || 0;
      corrections += u.corrections || 0;
      discrepancies += u.discrepancies || 0;
    }
    const avgAccuracy = edits ? Math.round((1 - corrections / edits) * 100) : 100;
    return { edits, corrections, discrepancies, avgAccuracy, people: users.length };
  }, [users]);

  // Medallas: top 3 por exactitud con al menos 5 capturas
  const medalNames = useMemo(() => {
    const qualified = users
      .filter((u) => (u.edits || 0) >= 5)
      .sort((a, b) => b.accuracy - a.accuracy || (b.edits || 0) - (a.edits || 0));
    return new Map(qualified.slice(0, 3).map((u, i) => [u.name, ['🥇', '🥈', '🥉'][i]]));
  }, [users]);

  const productNameOf = (pid) =>
    products.find((p) => p.id === pid)?.name || pid;

  return (
    <div className="px-3 sm:px-6 py-4 max-w-[1400px] mx-auto space-y-5">
      {/* Encabezado */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-[#B01018] text-white flex items-center justify-center shadow-sm">
            <Users className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-lg sm:text-xl font-extrabold text-stone-900">
              Control por Empleado
            </h2>
            <p className="text-xs sm:text-sm text-stone-500">
              Quién capturó, cuántas correcciones hizo y su exactitud ·{' '}
              <strong>{activeWeek?.dateLabel || 'Semana actual'}</strong>
            </p>
          </div>
        </div>
        <div className="text-[11px] sm:text-xs text-stone-500 bg-white border border-stone-200 rounded-xl px-3 py-2 flex items-center gap-2">
          <Info className="w-3.5 h-3.5 text-[#B01018] shrink-0" />
          <span>
            <strong>Exactitud</strong> = capturas que no necesitaron re-contarse
          </span>
        </div>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="bg-white border border-stone-200 rounded-xl p-3.5">
          <div className="flex items-center gap-2 text-[11px] font-bold text-stone-500 uppercase tracking-wide">
            <Users className="w-4 h-4 text-[#B01018]" /> Empleados activos
          </div>
          <p className="mt-1 text-2xl font-extrabold text-stone-900">{totals.people}</p>
        </div>
        <div className="bg-white border border-stone-200 rounded-xl p-3.5">
          <div className="flex items-center gap-2 text-[11px] font-bold text-stone-500 uppercase tracking-wide">
            <ClipboardList className="w-4 h-4 text-[#B01018]" /> Capturas de la semana
          </div>
          <p className="mt-1 text-2xl font-extrabold text-stone-900">{totals.edits}</p>
        </div>
        <div className="bg-white border border-stone-200 rounded-xl p-3.5">
          <div className="flex items-center gap-2 text-[11px] font-bold text-stone-500 uppercase tracking-wide">
            <RefreshCcw className="w-4 h-4 text-[#B01018]" /> Correcciones
          </div>
          <p className="mt-1 text-2xl font-extrabold text-stone-900">{totals.corrections}</p>
          <p className="text-[11px] text-stone-400">
            {totals.discrepancies} cambiaron de número
          </p>
        </div>
        <div className="bg-white border border-stone-200 rounded-xl p-3.5">
          <div className="flex items-center gap-2 text-[11px] font-bold text-stone-500 uppercase tracking-wide">
            <Trophy className="w-4 h-4 text-[#B01018]" /> Exactitud del equipo
          </div>
          <p className="mt-1 text-2xl font-extrabold text-stone-900">
            {totals.avgAccuracy}%
          </p>
        </div>
      </div>

      {/* Ranking */}
      <div className="bg-white border border-stone-200 rounded-2xl overflow-hidden">
        <div className="px-4 py-3 bg-stone-50 border-b border-stone-200 flex items-center gap-2">
          <Trophy className="w-4 h-4 text-[#B01018]" />
          <h3 className="font-extrabold text-stone-800 text-sm">
            Ranking de exactitud y actividad
          </h3>
        </div>
        {users.length === 0 ? (
          <div className="p-6 text-center text-sm text-stone-500">
            Todavía no hay capturas registradas esta semana. Cuando el equipo
            empiece a contar, aparecerán aquí sus estadísticas.
          </div>
        ) : (
          <ul className="divide-y divide-stone-100">
            {users.map((u) => {
              const isOpen = openUser === u.name;
              return (
                <li key={u.name}>
                  <button
                    type="button"
                    onClick={() => setOpenUser(isOpen ? null : u.name)}
                    className="w-full text-left px-4 py-3 flex flex-wrap items-center gap-3 hover:bg-stone-50 transition cursor-pointer"
                  >
                    <span className="text-xl w-7 text-center">
                      {medalNames.get(u.name) || ''}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-extrabold text-stone-900 text-sm sm:text-base truncate">
                          {u.name}
                        </span>
                        <span
                          className={`text-[11px] font-bold px-2 py-0.5 rounded-full border ${accuracyColor(
                            u.accuracy
                          )}`}
                        >
                          {u.accuracy}% exactitud
                        </span>
                      </div>
                      <div className="text-[11px] sm:text-xs text-stone-500 mt-0.5">
                        {u.edits} capturas · {u.corrections} correcciones ·
                        última: {fmtTime(u.lastAt)}
                      </div>
                    </div>
                    <div className="hidden sm:flex items-center gap-1">
                      {DAYS.map((d) => (
                        <span
                          key={d.key}
                          title={d.full}
                          className={`w-6 h-6 rounded-md text-[10px] font-bold flex items-center justify-center ${
                            u.daysTouched?.[d.key]
                              ? 'bg-[#B01018] text-white'
                              : 'bg-stone-100 text-stone-300'
                          }`}
                        >
                          {d.short}
                        </span>
                      ))}
                    </div>
                    {isOpen ? (
                      <ChevronUp className="w-4 h-4 text-stone-400" />
                    ) : (
                      <ChevronDown className="w-4 h-4 text-stone-400" />
                    )}
                  </button>

                  {isOpen && (
                    <div className="px-4 pb-4 pt-1 bg-stone-50/60 border-t border-stone-100">
                      <div className="flex flex-wrap gap-2 mt-2">
                        <span className="text-[11px] font-bold bg-sky-50 text-sky-700 border border-sky-200 rounded-lg px-2.5 py-1">
                          Conteos: {u.counts || 0}
                        </span>
                        <span className="text-[11px] font-bold bg-stone-100 text-stone-700 border border-stone-200 rounded-lg px-2.5 py-1">
                          Inv. Inicial: {u.initialSets || 0}
                        </span>
                        <span className="text-[11px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-lg px-2.5 py-1">
                          +Entradas: {u.entradas || 0}
                        </span>
                        <span className="text-[11px] font-bold bg-orange-50 text-orange-700 border border-orange-200 rounded-lg px-2.5 py-1">
                          Pérdidas: {u.perdidas || 0}
                        </span>
                        <span className="text-[11px] font-bold bg-violet-50 text-violet-700 border border-violet-200 rounded-lg px-2.5 py-1">
                          Ventas: {u.ventas || 0}
                        </span>
                        {u.corrections > 0 && (
                          <span className="text-[11px] font-bold bg-red-50 text-red-700 border border-red-200 rounded-lg px-2.5 py-1">
                            Correcciones: {u.corrections} (
                            {u.discrepancies} cambiaron número)
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-stone-500 mt-2">
                        Último campo tocado:{' '}
                        <strong>{FIELD_LABELS[u.lastField] || u.lastField || '—'}</strong>{' '}
                        · {fmtTime(u.lastAt)}
                      </p>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </div>

      {/* Bitácora de correcciones */}
      <div className="bg-white border border-stone-200 rounded-2xl overflow-hidden">
        <div className="px-4 py-3 bg-stone-50 border-b border-stone-200 flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 text-[#B01018]" />
          <h3 className="font-extrabold text-stone-800 text-sm">
            Bitácora de correcciones (quién cambió qué número)
          </h3>
          <span className="ml-auto text-[11px] text-stone-400">
            {correctionsLog.length} registro(s)
          </span>
        </div>
        {correctionsLog.length === 0 ? (
          <div className="p-5 text-center text-sm text-stone-500">
            ✅ Sin correcciones: nadie ha cambiado un número que ya estaba
            capturado. Aquí aparecerían si alguien re-cuenta o modifica valores.
          </div>
        ) : (
          <ul className="divide-y divide-stone-100 max-h-96 overflow-y-auto">
            {correctionsLog.map((e) => (
              <li
                key={e.id}
                className="px-4 py-2.5 flex items-center gap-3 text-xs sm:text-sm"
              >
                {e.kind === 'borrado' ? (
                  <Eraser className="w-4 h-4 text-orange-500 shrink-0" />
                ) : (
                  <RefreshCcw className="w-4 h-4 text-amber-500 shrink-0" />
                )}
                <div className="min-w-0 flex-1">
                  <span className="font-bold text-stone-900">{e.by}</span>{' '}
                  {e.kind === 'borrado' ? 'borró el valor de' : 'cambió'}{' '}
                  <span className="font-bold text-stone-900">
                    {e.productName || productNameOf(e.productId)}
                  </span>{' '}
                  · {FIELD_LABELS[e.field] || e.field}:{' '}
                  <span className="font-bold text-stone-500 line-through">
                    {e.old}
                  </span>{' '}
                  → <span className="font-bold text-stone-900">{e.new}</span>
                </div>
                <span className="text-[11px] text-stone-400 shrink-0">
                  {fmtTime(e.ts)}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
