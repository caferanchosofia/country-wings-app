import React, { useState } from 'react';
import {
  ShoppingCart,
  CalendarDays,
  CheckCircle2,
  Plus,
  FileSpreadsheet,
  Printer,
  Lock,
  Unlock,
  QrCode,
  Users,
  Activity,
  UserCircle2,
  Package,
  Shield,
  Bell,
  BellRing,
  Palette,
  Send,
  BarChart3,
  EyeOff,
  Sparkles,
  Home,
  MoreHorizontal,
  ClipboardList,
} from 'lucide-react';
import logoRound from '../assets/logo-round.png';
import { COLOR_THEMES } from '../utils/themePresets';

export default function HeaderBar({
  activeWeek,
  viewMode,
  setViewMode,
  alertCount,
  savingStatus,
  userProfile,
  cloudConnected,
  cloudConfigured,
  onlineCount,
  unreadActivity,
  themeId = 'cw_rojo',
  notifActive = false,
  brandConfig,
  blindCountMode = false,
  onOpenBrandModal,
  onOpenNotifThemeModal,
  onOpenDailyCloseModal,
  onOpenCloudModal,
  onQuickSwitchAdmin,
  onOpenActivityDrawer,
  onOpenWeeksModal,
  onOpenCloseWeekModal,
  onOpenNewProduct,
  onOpenInstallModal,
  onExportExcel,
  onPrint,
  onToggleWeekLock,
}) {
  const isClosed = activeWeek?.status === 'closed';
  const isAdmin = userProfile?.role !== 'staff';
  const theme = COLOR_THEMES[themeId] || COLOR_THEMES.cw_rojo;
  const activeLogo = brandConfig?.customLogoDataUrl || logoRound;
  const displayTitle = brandConfig?.businessName || 'Country Wings · Cocina';
  const [menuOpen, setMenuOpen] = useState(false);

  const moreItems = [
    { icon: Send, label: 'Reporte del día (WhatsApp)', onClick: onOpenDailyCloseModal, show: true },
    { icon: Plus, label: 'Nuevo producto', onClick: onOpenNewProduct, show: isAdmin },
    {
      icon: isClosed ? Unlock : CheckCircle2,
      label: isClosed ? 'Reabrir semana' : 'Cerrar semana',
      onClick: isClosed ? onToggleWeekLock : onOpenCloseWeekModal,
      show: isAdmin,
    },
    { icon: CalendarDays, label: 'Historial de semanas', onClick: onOpenWeeksModal, show: isAdmin },
    { icon: FileSpreadsheet, label: 'Descargar Excel', onClick: onExportExcel, show: true },
    { icon: Printer, label: 'Imprimir / PDF', onClick: onPrint, show: true },
    { icon: Sparkles, label: 'Personalizar marca y Conteo Ciego', onClick: onOpenBrandModal, show: isAdmin && onOpenBrandModal },
    { icon: BellRing, label: 'Notificaciones y colores', onClick: onOpenNotifThemeModal, show: true },
    { icon: QrCode, label: 'Instalar en iPhone', onClick: onOpenInstallModal, show: true },
  ].filter((i) => i.show);

  return (
    <header
      className={`no-print ios-safe-header ${theme.headerBg} text-stone-100 shadow-lg sticky top-0 z-30 transition-colors`}
    >
      <div className="max-w-[1600px] mx-auto px-3 sm:px-5 py-2.5">
        {/* Top Row: Brand + Week selector + Actions */}
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          {/* Brand & Active Week */}
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => isAdmin && onOpenBrandModal?.()}
              className={`w-12 h-12 sm:w-13 sm:h-13 rounded-full bg-black ring-2 ring-amber-400/75 shadow-lg overflow-hidden flex items-center justify-center shrink-0 ${
                isAdmin ? 'cursor-pointer hover:ring-amber-300' : 'cursor-default'
              }`}
              title={
                isAdmin
                  ? 'Clic para personalizar Logo, Nombre, Moneda o Conteo Ciego'
                  : displayTitle
              }
            >
              <img
                src={activeLogo}
                alt={displayTitle}
                className="w-full h-full object-cover rounded-full"
              />
            </button>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 flex-wrap">
                <h1
                  onClick={() => isAdmin && onOpenBrandModal?.()}
                  className={`text-base sm:text-lg font-extrabold tracking-tight ${theme.brandTitle} leading-none ${
                    isAdmin ? 'cursor-pointer hover:opacity-90' : ''
                  }`}
                >
                  {displayTitle}
                </h1>

                {blindCountMode && (
                  <span
                    onClick={() => isAdmin && onOpenBrandModal?.()}
                    className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-rose-500/25 text-rose-200 border border-rose-400/40 ${
                      isAdmin ? 'cursor-pointer' : ''
                    }`}
                    title="Modo Conteo Ciego activo para empleados"
                  >
                    <EyeOff className="w-2.5 h-2.5" />
                    <span>Ciego ON</span>
                  </span>
                )}

                <button
                  type="button"
                  onClick={onOpenCloudModal}
                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-white/10 hover:bg-white/15 text-amber-200 border border-white/15 cursor-pointer"
                  title="Cambiar tu nombre o permisos"
                >
                  <UserCircle2 className="w-3 h-3 text-amber-400" />
                  <span className="max-w-[100px] truncate">
                    {userProfile?.name || 'Tu nombre'}
                  </span>
                </button>

                {isAdmin ? (
                  <button
                    type="button"
                    onClick={onOpenCloudModal}
                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-amber-500/20 text-amber-300 border border-amber-400/35 cursor-pointer"
                    title="Estás en Modo Administrador (puedes editar productos y ventas)"
                  >
                    <span>👑 Admin</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={onQuickSwitchAdmin}
                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-500/25 hover:bg-amber-500 text-blue-200 hover:text-stone-950 border border-blue-400/30 transition cursor-pointer"
                    title="Toca para pasar a Modo Administrador y editar productos o ventas"
                  >
                    <Shield className="w-2.5 h-2.5" />
                    <span>Empleado · Pasar a Admin</span>
                  </button>
                )}

                {savingStatus === 'saving' && (
                  <span className="text-[11px] px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 animate-pulse">
                    Sincronizando...
                  </span>
                )}
                {savingStatus === 'saved' && (
                  <span className="text-[11px] px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300">
                    Sincronizado
                  </span>
                )}
              </div>

              <button
                onClick={() => isAdmin && onOpenWeeksModal()}
                className={`mt-1 inline-flex items-center gap-1.5 text-xs sm:text-sm ${theme.brandSub} transition group ${
                  isAdmin ? 'hover:text-white cursor-pointer' : 'cursor-default'
                }`}
                title={isAdmin ? 'Cambiar de semana o ver historial' : 'Semana activa'}
              >
                <CalendarDays className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                <span className="truncate font-medium underline decoration-amber-500/50 underline-offset-2">
                  {activeWeek?.dateLabel || 'Seleccionar semana'}
                </span>
                <span
                  className={`ml-1 px-1.5 py-0.5 text-[10px] font-semibold uppercase rounded ${
                    isClosed
                      ? 'bg-rose-500/25 text-rose-200 border border-rose-400/30'
                      : 'bg-emerald-500/25 text-emerald-200 border border-emerald-400/30'
                  }`}
                >
                  {isClosed ? 'Cerrada' : 'En curso'}
                </span>
              </button>
            </div>
          </div>

          {/* Right Action Toolbar - simplificada */}
          <div className="flex items-center gap-1.5 sm:gap-2">
            {/* Equipo en vivo */}
            <button
              onClick={onOpenCloudModal}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer shadow-xs ${
                cloudConnected
                  ? 'bg-emerald-600 hover:bg-emerald-500 text-white'
                  : 'bg-amber-500 hover:bg-amber-400 text-stone-950'
              }`}
              title="Ver personas conectadas en tiempo real e invitar empleados"
            >
              <span
                className={`w-2 h-2 rounded-full ${
                  cloudConnected ? 'bg-emerald-200 animate-ping' : 'bg-stone-900/50'
                }`}
              />
              <Users className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">
                {cloudConnected
                  ? `En Vivo (${Math.max(1, onlineCount)})`
                  : 'Equipo'}
              </span>
            </button>

            {/* Actividad en vivo */}
            <button
              onClick={onOpenActivityDrawer}
              className="relative inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-white/10 hover:bg-white/15 text-stone-100 border border-white/15 transition cursor-pointer"
              title="Ver quién está conectado y qué datos han ingresado"
            >
              <Activity className="w-3.5 h-3.5 text-emerald-400" />
              <span className="hidden md:inline">Actividad</span>
              {unreadActivity > 0 && (
                <span className="px-1.5 py-0.2 text-[10px] font-extrabold rounded-full bg-amber-400 text-stone-950">
                  {unreadActivity}
                </span>
              )}
            </button>

            {/* Mas herramientas (menu ...) */}
            <div className="relative">
              <button
                onClick={() => setMenuOpen((v) => !v)}
                className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-bold border transition cursor-pointer ${
                  menuOpen
                    ? 'bg-white text-stone-900 border-white'
                    : 'bg-white/10 hover:bg-white/20 text-stone-100 border-white/15'
                }`}
                title="Mas herramientas"
              >
                <MoreHorizontal className="w-4 h-4" />
                <span className="hidden sm:inline">Mas</span>
              </button>
              {menuOpen && (
                <>
                  <div
                    className="fixed inset-0 z-40"
                    onClick={() => setMenuOpen(false)}
                  />
                  <div className="absolute right-0 top-full mt-2 w-72 max-w-[86vw] z-50 bg-white rounded-2xl shadow-2xl border border-stone-200 p-2 text-stone-800">
                    {moreItems.map((item) => (
                      <button
                        key={item.label}
                        onClick={() => {
                          setMenuOpen(false);
                          item.onClick?.();
                        }}
                        className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg hover:bg-stone-100 text-left text-xs sm:text-sm font-semibold text-stone-700 transition cursor-pointer"
                      >
                        <item.icon className="w-4 h-4 text-[#B01018] shrink-0" />
                        <span>{item.label}</span>
                      </button>
                    ))}
                  </div>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Bottom Navigation Tabs - simplificada */}
        <div className="mt-2.5 pt-2 border-t border-white/10 flex items-center justify-between gap-2 overflow-x-auto no-scrollbar">
          <div className="inline-flex bg-black/50 p-1 rounded-xl border border-white/10 gap-1 shrink-0">
            <button
              onClick={() => setViewMode('inicio')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs sm:text-sm font-semibold transition cursor-pointer ${
                viewMode === 'inicio'
                  ? theme.activeTab
                  : 'text-stone-300 hover:text-white hover:bg-white/10'
              }`}
            >
              <Home className="w-4 h-4" />
              <span>Inicio</span>
            </button>

            <button
              onClick={() =>
                setViewMode(
                  typeof window !== 'undefined' && window.innerWidth < 768
                    ? 'mobile'
                    : 'table'
                )
              }
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs sm:text-sm font-semibold transition cursor-pointer ${
                viewMode === 'table' || viewMode === 'mobile'
                  ? theme.activeTab
                  : 'text-stone-300 hover:text-white hover:bg-white/10'
              }`}
            >
              <ClipboardList className="w-4 h-4" />
              <span>Contar</span>
            </button>

            {isAdmin && (
              <button
                onClick={() => setViewMode('alerts')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs sm:text-sm font-semibold transition cursor-pointer ${
                  viewMode === 'alerts'
                    ? theme.activeTab
                    : 'text-stone-300 hover:text-white hover:bg-white/10'
                }`}
              >
                <ShoppingCart className="w-4 h-4" />
                <span>Alertas</span>
                {alertCount > 0 && (
                  <span
                    className={`ml-0.5 px-1.5 py-0.2 text-[11px] font-bold rounded-full ${
                      viewMode === 'alerts'
                        ? 'bg-stone-950 text-amber-400'
                        : 'bg-rose-600 text-white'
                    }`}
                  >
                    {alertCount}
                  </span>
                )}
              </button>
            )}

            {isAdmin && (
              <button
                onClick={() => setViewMode('analytics')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs sm:text-sm font-semibold transition cursor-pointer ${
                  viewMode === 'analytics'
                    ? theme.activeTab
                    : 'text-emerald-300 hover:text-white hover:bg-white/10'
                }`}
              >
                <BarChart3 className="w-4 h-4" />
                <span>Ganancias y Fugas</span>
              </button>
            )}

            {isAdmin && (
              <button
                onClick={() => setViewMode('staff')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs sm:text-sm font-semibold transition cursor-pointer ${
                  viewMode === 'staff'
                    ? theme.activeTab
                    : 'text-sky-300 hover:text-white hover:bg-white/10'
                }`}
              >
                <Users className="w-4 h-4" />
                <span>Empleados</span>
              </button>
            )}

            {isAdmin && (
              <button
                onClick={() => setViewMode('catalog')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs sm:text-sm font-semibold transition cursor-pointer ${
                  viewMode === 'catalog'
                    ? theme.activeTab
                    : 'text-amber-300/90 hover:text-white hover:bg-white/10'
                }`}
              >
                <Package className="w-4 h-4" />
                <span>Productos</span>
              </button>
            )}
          </div>

        </div>
      </div>
    </header>
  );
}
