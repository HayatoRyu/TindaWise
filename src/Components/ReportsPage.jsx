import {useState} from "react";
import {peso} from "../data/products";

const TABS = [
  ["daily", "Daily"],
  ["weekly", "Weekly"],
  ["monthly", "Monthly"],
];

const CHART_TITLE = {
  daily: ["Today's Sales", "Every 2 hours"],
  weekly: ["Weekly Sales", "Mon to Sun"],
  monthly: ["Monthly Sales", "Day by day"],
};

const DAY_LABELS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

const hourLabel = (h) => {
  if (h === 0) return "12a";
  if (h < 12) return `${h}a`;
  if (h === 12) return "12p";
  return `${h - 12}p`;
};

const getRange = (tab) => {
  const now = new Date();
  const y = now.getFullYear();
  const m = now.getMonth();
  const d = now.getDate();
  if (tab === "daily") return [new Date(y, m, d), new Date(y, m, d + 1)];
  if (tab === "weekly") {
    const offset = (now.getDay() + 6) % 7;
    return [new Date(y, m, d - offset), new Date(y, m, d - offset + 7)];
  }
  return [new Date(y, m, 1), new Date(y, m + 1, 1)];
};

const inRange = (date, start, end) => date >= start && date < end;

const buildBuckets = (tab, start, end, sales) => {
  let buckets;
  if (tab === "daily") {
    buckets = Array.from({ length: 12 }, (_, i) => ({ label: hourLabel(i * 2), total: 0 }));
  } else if (tab === "weekly") {
    buckets = DAY_LABELS.map((label) => ({ label, total: 0 }));
  } else {
    const days = Math.round((end - start) / 86400000);
    buckets = Array.from({ length: days }, (_, i) => ({ label: String(i + 1), total: 0 }));
  }

  sales.forEach((s) => {
    const t = new Date(s.createdAt);
    let index;
    if (tab === "daily") index = Math.floor(t.getHours() / 2);
    else if (tab === "weekly") index = (t.getDay() + 6) % 7;
    else index = t.getDate() - 1;
    buckets[index].total += s.total;
  });

  return buckets;
};

export default function ReportsPage({ sales, products, expenses }) {
  const [tab, setTab] = useState("weekly");
  const [start, end] = getRange(tab);

  const periodSales = sales.filter((s) => inRange(new Date(s.createdAt), start, end));
  const periodExpenses = expenses.filter((x) => inRange(new Date(`${x.date}T00:00:00`), start, end));

  const salesTotal = periodSales.reduce((sum, s) => sum + s.total, 0);
  const costOfGoods = periodSales.reduce((sum, s) => sum + (s.total - s.profit), 0);
  const expenseTotal = periodExpenses.reduce((sum, x) => sum + x.amount, 0);
  const estProfit = salesTotal - costOfGoods - expenseTotal;

  const buckets = buildBuckets(tab, start, end, periodSales);
  const maxBar = Math.max(...buckets.map((b) => b.total), 0);

  const unitsById = {};
  const unitsByName = {};
  periodSales.forEach((s) => {
  s.items.forEach((i) => {
    if (i.productId != null) {
      unitsById[i.productId] = (unitsById[i.productId] || 0) + i.qty;
    } else {
      unitsByName[i.name] = (unitsByName[i.name] || 0) + i.qty;
    }
  });
});

  const best = products
  .map((p) => ({ ...p, units: unitsByName[p.name] || unitsById[p.id] || 0 }))
  .sort((a, b) => b.units - a.units)
  .slice(0, 5);

  const [chartTitle, chartSub] = CHART_TITLE[tab];
  const th = "pb-3 pr-4 text-xs font-bold text-[#6b4a52]";

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-berry">Reports</h1>
          <p className="mt-1 text-sm text-[#6b4a52]">Daily, weekly and monthly sales</p>
        </div>

        <div className="flex gap-2">
          {TABS.map(([key, text]) => (
            <button
              key={key}
              onClick={() => setTab(key)}
              aria-pressed={tab === key}
              className={
                "min-h-11 cursor-pointer rounded-[10px] px-5 font-semibold focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-gold " +
                (tab === key ? "bg-gold text-wine" : "border border-wine bg-white text-wine")
              }
            >
              {text}
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[2fr_1fr]">
        <section className="rounded-2xl border border-[#ebddd0] bg-white p-6">
          <h2 className="text-lg font-bold">{chartTitle}</h2>
          <p className="mb-4 text-sm text-[#6b4a52]">{chartSub} · Total {peso(salesTotal)}</p>

          <div className="flex h-40 items-end gap-1.5">
            {buckets.map((b) => (
              <div
                key={b.label}
                title={`${b.label}: ${peso(b.total)}`}
                className="flex h-full min-w-0 flex-1 flex-col justify-end"
              >
                <div
                  className={`rounded-t-md ${maxBar > 0 && b.total === maxBar ? "bg-gold" : "bg-berry"}`}
                  style={{ height: maxBar > 0 ? `${(b.total / maxBar) * 100}%` : "0%" }}
                />
              </div>
            ))}
          </div>
          <div className="mt-2 flex gap-1.5">
            {buckets.map((b) => (
              <span key={b.label} className="min-w-0 flex-1 truncate text-center text-xs text-[#6b4a52]">
                {b.label}
              </span>
            ))}
          </div>

          {periodSales.length === 0 && (
            <p className="mt-4 text-sm text-[#6b4a52]">No sales recorded in this period.</p>
          )}
        </section>

        <section className="rounded-2xl border border-[#ebddd0] bg-white p-6">
          <h2 className="mb-3 text-lg font-bold">Estimated Profit</h2>
          <ul className="text-sm">
            <li className="flex items-center justify-between border-b border-[#f0e4d8] py-3">
              <span>Sales</span>
              <span className="font-semibold">{peso(salesTotal)}</span>
            </li>
            <li className="flex items-center justify-between border-b border-[#f0e4d8] py-3">
              <span>− Cost of goods</span>
              <span className="font-semibold">{peso(costOfGoods)}</span>
            </li>
            <li className="flex items-center justify-between border-b border-[#f0e4d8] py-3">
              <span>− Expenses</span>
              <span className="font-semibold">{peso(expenseTotal)}</span>
            </li>
            <li className="flex items-center justify-between py-3 text-base font-bold">
              <span>Est. profit</span>
              <span className={estProfit < 0 ? "text-[#8a0012]" : "text-[#0b5a36]"}>{peso(estProfit)}</span>
            </li>
          </ul>
        </section>
      </div>

      <section className="overflow-x-auto rounded-2xl border border-[#ebddd0] bg-white p-6">
        <h2 className="mb-3 text-lg font-bold">Best-selling</h2>
        <table className="w-full min-w-105 text-left text-sm">
          <thead>
            <tr>
              <th className={th}>Product</th>
              <th className={th}>Units sold</th>
              <th className={th}>Stock left</th>
            </tr>
          </thead>
          <tbody>
            {best.map((p) => (
              <tr key={p.id} className="border-b border-[#f0e4d8] last:border-0">
                <td className="py-3 pr-4 font-semibold">{p.name}</td>
                <td className="py-3 pr-4">{p.units}</td>
                <td className="py-3">{p.stock}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </>
  );
}