interface Props {
  title: string;
  value: string;
  percentage: string;
  positive?: boolean;
}

export default function SummaryCard({
  title,
  value,
  percentage,
  positive = true,
}: Props) {
  return (
    <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">

      <p className="text-slate-500 text-sm">
        {title}
      </p>

      <h2 className="mt-2 text-4xl font-bold">
        {value}
      </h2>

      <p
        className={`mt-2 text-sm font-semibold ${
          positive ? "text-green-500" : "text-red-500"
        }`}
      >
        {percentage}
      </p>

    </div>
  );
}