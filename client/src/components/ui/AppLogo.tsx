import { Wallet2 } from "lucide-react";

export default function AppLogo() {
  return (
    <div className="flex items-center gap-3">
      <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-600 text-white shadow-lg">
        <Wallet2 size={24} />
      </div>

      <div>
        <h1 className="text-xl font-bold text-slate-900">
          FinSight AI
        </h1>

        <p className="text-sm text-slate-500">
          Personal Finance
        </p>
      </div>
    </div>
  );
}