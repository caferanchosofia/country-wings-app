import React, { useMemo, useState } from 'react';
import {
  ClipboardList,
  ShoppingCart,
  BarChart3,
  Users,
  Package,
  Send,
  CalendarDays,
  Lock,
  Unlock,
  CheckCircle2,
  Settings,
  Palette,
  Bell,
  Cloud,
  QrCode,
  FileSpreadsheet,
  Printer,
  Sparkles,
  ChevronDown,
  ChevronUp,
  EyeOff,
  UserCircle2,
} from 'lucide-react';
import { DAYS, isNum } from '../utils/inventoryMath';
import { COLOR_THEMES } from '../utils/themePresets';

export default function SimpleHomeView({
  userProfile,
  isAdmin,
  activeWeek,
  todayKey,
  setActiveDay,
  stats,
  products = [],
  records = {},
  blindCountMode = false,
  themeId = 'cw_rojo',
  isWeekClosed = false,
  onCopyPreviousToDay,
  setViewMode,
  onOpenDailyCloseModal,
  onOpenWeeksModal,
  onOpenCloseWeekModal,
  onToggleWeekLock,
  onOpenBrandModal,
  onOpenNotifThemeModal,
  onOpenCloudModal,
  onOpenInstallModal,
  onExportExcel,
  onPrint,
}) {
  const [showAjustes, setShowAjustes] = useState(false);
  const [showGuide, setShowGuide] = useState(() => {
    try {
      return !localStorage.getItem('country_wings_onboarded_v1');
    } catch {
      return true;
    }
  });
  const dismissGuide = () => {
    try {
      localStorage.setItem('country_wings_onboarded_v1', '1');
    } catch {
      // ignore
    }
    setShowGuide(false);
  };
  const theme = COLOR_THEMES[themeId] || COLOR_THEMES.cw_rojo;

  const todayLabel =
    DAYS.find((d) => d.key === todayKey)?.full || 'Hoy';

  const { counted, total } = useMemo(() => {
    const active = products.filter((p) => p.active !== false);
    const c = active.filter((p) => isNum(records[p.id]?.[todayKey])).length;
    return { counted: c, total: active.length };
  }, [products, records, todayKey]);

  // Progreso por día: lunes a domingo siempre visible
  const weekProgress = useMemo(() => {
    const active = products.filter((p) => p.active !== false);
    const out = {};
    for (const d of DAYS) {
      const countedDay = active.filter((p) =>
        isNum(records[p.id]?.[d.key])
      ).length;
      out[d.key] = { counted: countedDay, total: active.length };
    }
    return out;
  }, [products, records]);

  const pct = total ? Math.round((counted / total) * 100) : 0;
  const alertCount = (stats?.outCount || 0) + (stats?.lowCount || 0);
  const goCount = () =>
    setViewMode(typeof window !== 'undefined' && window.innerWidth < 768 ? 'mobile' : 'table');

  const goCountDay = (dayKey) => {
    if (setActiveDay) setActiveDay(dayKey);
    setViewMode(typeof window !== 'undefined' && window.innerWidth < 768 ? 'mobile' : 'table');
  };

  const fechaBonita = new Date().toLocaleDateString('es-HN', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  });

  const adminCards = [
    {
      icon: BarChart3,
      title: 'Ganancias y Fugas',
      sub: 'Cuánto se usa y se pierde',
      color: 'bg-emerald-600',
      onClick: () => setViewMode('analytics'),
    },
    {
      icon: Users,
      title: 'Empleados',
      sub: 'Exactitud y correcciones',
      color: 'bg-sky-600',
      onClick: () => setViewMode('staff'),
    },
    {
      icon: Package,
      title: 'Productos y proveedores',
      sub: 'Catálogo, costos y pedidos',
      color: 'bg-stone-700',
      onClick: () => setViewMode('catalog'),
    },
    {
      icon: Send,
      title: 'Reporte del día',
      sub: 'Enviar por WhatsApp',
      color: 'bg-[#25D366]',
      onClick: onOpenDailyCloseModal,
    },
    {
      icon: CalendarDays,
      title: 'Cerrar semana',
      sub: activeWeek?.status === 'closed'
        ? 'La semana está cerrada'
        : 'Pasar inventario final a la nueva',
      color: 'bg-amber-600',
      onClick:
        activeWeek?.status === 'closed'
          ? onToggleWeekLock
          : onOpenCloseWeekModal,
    },
  ];

  const ajustesItems = [
    { icon: Sparkles, label: 'Personalizar marca, logo y Conteo Ciego', onClick: onOpenBrandModal, show: isAdmin },
    { icon: Bell, label: 'Notificaciones y colores de la app', onClick: onOpenNotifThemeModal, show: true },
    { icon: Cloud, label: 'Equipo en vivo, invitar y cambiar tu nombre', onClick: onOpenCloudModal, show: true },
    { icon: QrCode, label: 'Instalar como app en el teléfono', onClick: onOpenInstallModal, show: true },
    { icon: CalendarDays, label: 'Historial de semanas', onClick: onOpenWeeksModal, show: isAdmin },
    { icon: FileSpreadsheet, label: 'Descargar Excel de la semana', onClick: onExportExcel, show: true },
    { icon: Printer, label: 'Imprimir formato / PDF', onClick: onPrint, show: true },
  ];

  return (
    <div className="max-w-[1100px] mx-auto px-3 sm:px-5 py-4 sm:py-6 space-y-4">
      {/* Saludo */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-xl sm:text-2xl font-extrabold text-stone-900">
            Hola{userProfile?.name ? `, ${userProfile.name}` : ''} 👋
          </h2>
          <p className="text-xs sm:text-sm text-stone-500 capitalize">
            {fechaBonita} · {activeWeek?.dateLabel || 'Semana activa'}
          </p>
        </div>
        <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-extrabold ${isAdmin ? 'bg-amber-100 text-amber-800 border border-amber-300' : 'bg-sky-100 text-sky-800 border border-sky-300'}`}>
          {isAdmin ? '👑 Administrador' : '👤 Empleado'}
        </span>
      </div>

      {/* Guía de primera vez (3 pasos) */}
      {showGuide && (
        <div className="bg-gradient-to-br from-red-50 to-amber-50 border-2 border-[#B01018]/30 rounded-2xl p-4 sm:p-5 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <p className="font-extrabold text-stone-900 text-base sm:text-lg">
              👋 ¿Cómo se usa? Solo 3 pasos
            </p>
            <button
              type="button"
              onClick={dismissGuide}
              className="text-stone-400 hover:text-stone-700 text-xs font-bold cursor-pointer shrink-0"
            >
              Cerrar ✕
            </button>
          </div>
          <div className="grid sm:grid-cols-3 gap-2.5">
            {[
              {
                n: '1',
                title: 'Pon tu nombre',
                desc: 'Para saber quién contó qué',
              },
              {
                n: '2',
                title: 'Toca un día',
                desc: 'Lunes a Domingo, abajo de aquí',
              },
              {
                n: '3',
                title: 'Cuenta lo que hay',
                desc: 'Escribe el número o usa los botones − y +',
              },
            ].map((s) => (
              <div
                key={s.n}
                className="bg-white/80 border border-stone-200 rounded-xl p-3 flex items-start gap-2.5"
              >
                <span className="w-7 h-7 rounded-full bg-[#B01018] text-white font-extrabold text-sm flex items-center justify-center shrink-0">
                  {s.n}
                </span>
                <div className="min-w-0">
                  <p className="font-extrabold text-stone-900 text-sm leading-tight">
                    {s.title}
                  </p>
                  <p className="text-[11px] text-stone-500">{s.desc}</p>
                </div>
              </div>
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-2 pt-0.5">
            {!userProfile?.name && (
              <button
                type="button"
                onClick={() => {
                  dismissGuide();
                  onOpenCloudModal();
                }}
                className="px-4 py-2 rounded-xl bg-[#B01018] hover:bg-red-600 text-white text-xs sm:text-sm font-extrabold transition cursor-pointer"
              >
                👤 Poner mi nombre ahora
              </button>
            )}
            <button
              type="button"
              onClick={dismissGuide}
              className="px-4 py-2 rounded-xl bg-white border border-stone-300 hover:bg-stone-100 text-stone-700 text-xs sm:text-sm font-bold transition cursor-pointer"
            >
              ¡Entendido, empezar!
            </button>
          </div>
        </div>
      )}

      {/* Aviso de conteo ciego para empleados */}
      {!isAdmin && blindCountMode && (
        <div className="bg-rose-50 border border-rose-200 text-rose-900 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm flex items-center gap-2">
          <EyeOff className="w-4 h-4 shrink-0" />
          <span>
            <strong>Conteo ciego activo:</strong> no verás los números
            anteriores. Cuenta con confianza lo que ves en bodega.
          </span>
        </div>
      )}

      {/* Acciones principales (todos) */}
      <div className={isAdmin ? 'grid sm:grid-cols-2 gap-3' : 'grid gap-3'}>
        <button
          type="button"
          onClick={() => goCountDay(todayKey)}
          className="text-left bg-white border-2 border-stone-200 hover:border-[#B01018] rounded-2xl p-4 sm:p-5 transition shadow-sm hover:shadow-md cursor-pointer group"
        >
          <div className="flex items-center gap-3">
            <div className={`w-12 h-12 rounded-xl ${theme.primaryBtn} flex items-center justify-center shrink-0`}>
              <ClipboardList className="w-6 h-6" />
            </div>
            <div className="min-w-0">
              <p className="font-extrabold text-stone-900 text-base sm:text-lg leading-tight">
                Contar inventario de hoy
              </p>
              <p className="text-xs sm:text-sm text-stone-500">
                {todayLabel} · {counted} de {total} productos listos
              </p>
            </div>
          </div>
          <div className="mt-3">
            <div className="h-2.5 bg-stone-100 rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full transition-all ${theme.primaryBtn}`}
                style={{ width: `${pct}%` }}
              />
            </div>
            <p className="mt-1 text-[11px] font-bold text-stone-400">
              {pct}% contado {pct >= 100 ? '· ¡Completo! 🎉' : ''}
            </p>
          </div>
        </button>

        {isAdmin && (
        <button
          type="button"
          onClick={() => setViewMode('alerts')}
          className="text-left bg-white border-2 border-stone-200 hover:border-[#B01018] rounded-2xl p-4 sm:p-5 transition shadow-sm hover:shadow-md cursor-pointer"
        >
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-stone-800 flex items-center justify-center shrink-0 relative">
              <ShoppingCart className="w-6 h-6 text-white" />
              {alertCount > 0 && (
                <span className="absolute -top-1.5 -right-1.5 min-w-[22px] h-[22px] px-1 rounded-full bg-red-600 text-white text-[11px] font-extrabold flex items-center justify-center">
                  {alertCount}
                </span>
              )}
            </div>
            <div className="min-w-0">
              <p className="font-extrabold text-stone-900 text-base sm:text-lg leading-tight">
                Alertas y compras
              </p>
              {alertCount > 0 ? (
                <p className="text-xs sm:text-sm text-stone-500">
                  <span className="text-rose-600 font-bold">🔴 {stats?.outCount || 0} agotados</span>
                  {' · '}
                  <span className="text-amber-600 font-bold">🟠 {stats?.lowCount || 0} quedan pocos</span>
                </p>
              ) : (
                <p className="text-xs sm:text-sm text-stone-500">
                  🟢 Todo en orden por ahora
                </p>
              )}
            </div>
          </div>
        </button>
        )}
      </div>

      {/* Lista de Lunes a Domingo — siempre visible */}
      <div className="bg-white border border-stone-200 rounded-2xl p-3.5 sm:p-4">
        <div className="flex items-center justify-between gap-2 mb-2.5">
          <p className="text-[11px] font-extrabold uppercase tracking-wider text-stone-400">
            Semana · Lunes a Domingo
          </p>
          {!isWeekClosed && onCopyPreviousToDay && (!isAdmin || !blindCountMode) ? (
            <button
              type="button"
              onClick={() => onCopyPreviousToDay(todayKey, todayLabel)}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-bold bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 transition cursor-pointer shrink-0"
              title="Llena los espacios vacíos de hoy con el conteo anterior"
            >
              📋 Copiar conteo anterior
            </button>
          ) : (
            <span className="text-[11px] text-stone-400">Toca un día para contar</span>
          )}
        </div>
        <div className="grid grid-cols-7 gap-1.5 sm:gap-2">
          {DAYS.map((d) => {
            const c = weekProgress[d.key] || { counted: 0, total: 0 };
            const dayPct = c.total
              ? Math.round((c.counted / c.total) * 100)
              : 0;
            const isToday = d.key === todayKey;
            const done = dayPct >= 100;
            return (
              <button
                key={d.key}
                type="button"
                onClick={() => goCountDay(d.key)}
                className={`flex flex-col items-center gap-1 py-2 sm:py-2.5 rounded-xl border transition cursor-pointer hover:shadow-sm ${
                  isToday
                    ? 'border-[#B01018] bg-red-50 ring-2 ring-[#B01018]/20'
                    : 'border-stone-200 bg-stone-50 hover:bg-white'
                }`}
                title={`${d.full}: ${c.counted} de ${c.total} contados`}
              >
                <span
                  className={`text-[11px] sm:text-xs font-extrabold ${
                    isToday ? 'text-[#B01018]' : 'text-stone-600'
                  }`}
                >
                  {d.short}
                </span>
                <span className="text-[10px] font-bold text-stone-500 leading-none">
                  {done ? '✓' : `${c.counted}/${c.total}`}
                </span>
                <div className="w-full px-1.5">
                  <div className="h-1.5 bg-stone-200 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all ${
                        done ? 'bg-emerald-500' : 'bg-[#B01018]'
                      }`}
                      style={{ width: `${dayPct}%` }}
                    />
                  </div>
                </div>
                {isToday && (
                  <span className="text-[9px] font-extrabold text-[#B01018] leading-none">
                    HOY
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Zona Admin */}
      {isAdmin && (
        <>
          <p className="text-[11px] font-extrabold uppercase tracking-wider text-stone-400 pt-1">
            Para ti (Admin)
          </p>
          <div className="grid grid-cols-2 lg:grid-cols-3 gap-3">
            {adminCards.map((c) => (
              <button
                key={c.title}
                type="button"
                onClick={c.onClick}
                className="text-left bg-white border border-stone-200 hover:border-stone-400 rounded-xl p-3.5 transition shadow-xs hover:shadow-sm cursor-pointer flex items-center gap-3"
              >
                <div className={`w-10 h-10 rounded-lg ${c.color} text-white flex items-center justify-center shrink-0`}>
                  <c.icon className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <p className="font-extrabold text-stone-900 text-sm leading-tight truncate">
                    {c.title}
                  </p>
                  <p className="text-[11px] text-stone-500 truncate">{c.sub}</p>
                </div>
              </button>
            ))}
          </div>

          {/* Ajustes (colapsable) */}
          <div className="bg-white border border-stone-200 rounded-xl overflow-hidden">
            <button
              type="button"
              onClick={() => setShowAjustes((v) => !v)}
              className="w-full flex items-center gap-2 px-4 py-3 text-left hover:bg-stone-50 cursor-pointer"
            >
              <Settings className="w-4 h-4 text-stone-500" />
              <span className="font-extrabold text-stone-700 text-sm">
                Ajustes y herramientas
              </span>
              <span className="ml-auto text-stone-400">
                {showAjustes ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
              </span>
            </button>
            {showAjustes && (
              <div className="px-3 pb-3 grid sm:grid-cols-2 gap-2">
                {ajustesItems
                  .filter((i) => i.show)
                  .map((i) => (
                    <button
                      key={i.label}
                      type="button"
                      onClick={i.onClick}
                      className="flex items-center gap-2.5 px-3 py-2.5 rounded-lg bg-stone-50 hover:bg-stone-100 border border-stone-200 text-left text-xs sm:text-sm font-semibold text-stone-700 transition cursor-pointer"
                    >
                      <i.icon className="w-4 h-4 text-[#B01018] shrink-0" />
                      <span>{i.label}</span>
                    </button>
                  ))}
              </div>
            )}
          </div>
        </>
      )}

      {/* Pie empleado: cambiar nombre */}
      {!isAdmin && (
        <button
          type="button"
          onClick={onOpenCloudModal}
          className="w-full flex items-center gap-2.5 px-4 py-3 rounded-xl bg-white border border-stone-200 hover:bg-stone-50 text-left transition cursor-pointer"
        >
          <UserCircle2 className="w-5 h-5 text-[#B01018] shrink-0" />
          <span className="text-xs sm:text-sm font-semibold text-stone-600">
            Estás como <strong className="text-stone-900">{userProfile?.name || 'sin nombre'}</strong> · Toca para cambiar tu nombre
          </span>
        </button>
      )}
    </div>
  );
}
