"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from "recharts";

const COLORS = ["#d71920", "#14171f", "#0f766e", "#f59e0b", "#2563eb", "#7c3aed"];

export function DonutChartPanel({
  title,
  data
}: {
  title: string;
  data: Array<{ name: string; value: number }>;
}) {
  const total = data.reduce((sum, item) => sum + item.value, 0);

  return (
    <section className="rounded-md border border-brand-line bg-white p-5 shadow-panel">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-sm font-semibold text-brand-ink">{title}</h2>
        <span className="rounded bg-slate-100 px-2 py-1 text-xs font-semibold text-slate-600">
          {total}
        </span>
      </div>
      {data.length > 0 ? (
        <div className="mt-4 h-64">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={data}
                dataKey="value"
                nameKey="name"
                innerRadius={60}
                outerRadius={88}
                paddingAngle={3}
                stroke="#ffffff"
                strokeWidth={3}
              >
                {data.map((entry, index) => (
                  <Cell key={entry.name} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>
      ) : (
        <EmptyChartState />
      )}
      <div className="mt-2 grid gap-2">
        {data.map((entry, index) => (
          <div key={entry.name} className="flex items-center justify-between text-sm">
            <span className="flex items-center gap-2 text-slate-600">
              <span
                className="h-2.5 w-2.5 rounded-sm"
                style={{ background: COLORS[index % COLORS.length] }}
              />
              {entry.name}
            </span>
            <span className="font-semibold text-brand-ink">{entry.value}</span>
          </div>
        ))}
      </div>
    </section>
  );
}

export function BarChartPanel({
  title,
  data
}: {
  title: string;
  data: Array<{ name: string; value: number }>;
}) {
  return (
    <section className="rounded-md border border-brand-line bg-white p-5 shadow-panel">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-sm font-semibold text-brand-ink">{title}</h2>
        <span className="rounded bg-slate-100 px-2 py-1 text-xs font-semibold text-slate-600">
          {data.length}
        </span>
      </div>
      {data.length > 0 ? (
        <div className="mt-4 h-72">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} margin={{ top: 8, right: 8, bottom: 36, left: 0 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis
                dataKey="name"
                tick={{ fontSize: 11 }}
                interval={0}
                angle={-20}
                textAnchor="end"
                height={58}
              />
              <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
              <Tooltip />
              <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                {data.map((entry, index) => (
                  <Cell key={entry.name} fill={COLORS[index % COLORS.length]} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      ) : (
        <EmptyChartState />
      )}
    </section>
  );
}

function EmptyChartState() {
  return (
    <div className="mt-4 flex h-64 items-center justify-center rounded-md border border-dashed border-slate-200 bg-slate-50 text-sm font-medium text-slate-500">
      No data imported yet
    </div>
  );
}
