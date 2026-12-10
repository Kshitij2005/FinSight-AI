import {
  LayoutDashboard,
  Receipt,
  Wallet,
  Sparkles,
  X,
} from "lucide-react";
import { NavLink } from "react-router-dom";

interface SidebarProps {
  mobileOpen?: boolean;
  onClose?: () => void;
}

const menus = [
  { name: "Dashboard", path: "/dashboard", icon: LayoutDashboard },
  { name: "Transactions", path: "/transactions", icon: Receipt },
  { name: "Budgets", path: "/budget", icon: Wallet },
];

export default function Sidebar({ mobileOpen = false, onClose }: SidebarProps) {
  const sidebarContent = (
    <aside className="flex h-full w-72 flex-col border-r border-slate-200 bg-white">
      <div className="flex items-center justify-between border-b border-slate-100 px-6 py-6 lg:px-8 lg:py-8">
        <div>
          <h1 className="text-2xl font-bold text-blue-600 lg:text-3xl">
            FinSight AI
          </h1>
          <p className="mt-1 text-xs text-slate-500 lg:text-sm">
            Personal Finance Intelligence
          </p>
        </div>

        {onClose && (
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl p-2 text-slate-500 hover:bg-slate-100 lg:hidden"
            aria-label="Close navigation"
          >
            <X size={20} />
          </button>
        )}
      </div>

      <nav className="flex-1 space-y-2 px-5 py-6">
        {menus.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.name}
              to={item.path}
              onClick={onClose}
              className={({ isActive }) =>
                `flex items-center gap-4 rounded-xl px-5 py-3.5 font-medium transition ${
                  isActive
                    ? "bg-blue-600 text-white shadow-sm"
                    : "text-slate-600 hover:bg-slate-100"
                }`
              }
            >
              <Icon size={20} />
              {item.name}
            </NavLink>
          );
        })}
      </nav>

      <div className="m-5 rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-700 p-5 text-white">
        <Sparkles className="mb-2.5" size={20} />
        <h3 className="font-semibold">Quant Engine Active</h3>
        <p className="mt-1.5 text-xs text-blue-100 leading-relaxed">
          Hybrid Gemini 3.5 + Z-score anomaly detection &amp; cash-flow forecasting.
        </p>
      </div>
    </aside>
  );

  return (
    <>
      {/* Desktop Sticky Sidebar */}
      <div className="hidden lg:sticky lg:top-0 lg:flex lg:h-screen lg:shrink-0">
        {sidebarContent}
      </div>

      {/* Mobile & Tablet Slide-Over Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs"
            onClick={onClose}
          />
          <div className="relative z-10 flex h-full">{sidebarContent}</div>
        </div>
      )}
    </>
  );
}
