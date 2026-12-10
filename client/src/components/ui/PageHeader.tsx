import { Plus } from "lucide-react";
import { useLocation, useNavigate } from "react-router-dom";

interface PageHeaderProps {
  title: string;
  subtitle: string;
}

export default function PageHeader({ title, subtitle }: PageHeaderProps) {
  const navigate = useNavigate();
  const location = useLocation();
  const isTransactionsPage = location.pathname === "/transactions";

  return (
    <div className="flex flex-wrap items-center justify-between gap-4">
      <div>
        <p className="text-sm font-medium text-blue-600">Welcome back 👋</p>
        <h1 className="mt-1 text-4xl font-bold tracking-tight text-slate-900">
          {title}
        </h1>
        <p className="mt-1 text-slate-500">{subtitle}</p>
      </div>

      {!isTransactionsPage && (
        <button
          onClick={() => navigate("/transactions")}
          className="flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700"
        >
          <Plus size={18} />
          Add Transaction
        </button>
      )}
    </div>
  );
}
