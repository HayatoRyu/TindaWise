import { peso } from "../data/products";

export default function TransactionsPage({ user, sales }) {
  const isOwner = user.role === "owner";
  const rows = isOwner ? sales : sales.filter((s) => s.cashier === user.name);
  const th = "py-3 pr-4 font-semibold";

  return (
    <>
      <div>
        <h1 className="text-3xl font-bold text-berry">Transaction History</h1>
        <p className="mt-1 text-sm text-[#6b4a52]">
          {isOwner ? "All recorded sales, newest first." : "Your recorded sales, newest first."}
        </p>
      </div>

      <section className="overflow-x-auto rounded-2xl border border-[#ebddd0] bg-white p-6">
        {rows.length === 0 ? (
          <p className="text-sm text-[#6b4a52]">No sales yet.</p>
        ) : (
          <table className="w-full min-w-[560px] text-left text-sm">
            <thead>
              <tr className="border-b border-[#f0e4d8] text-[#6b4a52]">
                <th className={th}>Date and time</th>
                <th className={th}>Items</th>
                <th className={th}>Cashier</th>
                <th className="py-3 text-right font-semibold">Total</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((s) => (
                <tr key={s.id} className="border-b border-[#f0e4d8] align-top last:border-0">
                  <td className="whitespace-nowrap py-3 pr-4">
                    {new Date(s.createdAt).toLocaleString("en-PH", { dateStyle: "medium", timeStyle: "short" })}
                  </td>
                  <td className="py-3 pr-4">{s.items.map((i) => `${i.name} × ${i.qty}`).join(", ")}</td>
                  <td className="py-3 pr-4">{s.cashier}</td>
                  <td className="py-3 text-right font-bold tabular-nums">{peso(s.total)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </>
  );
}