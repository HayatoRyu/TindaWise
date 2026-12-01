const buttonClass =
  "min-h-9 cursor-pointer rounded-[10px] bg-gold px-3 text-sm font-semibold text-wine " +
  "focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-berry";

export default function AlertsPage({ products, onNavigate }) {
  const alerts = products.filter((p) => p.stock <= p.min);
  const th = "pb-3 pr-4 text-xs font-bold text-[#6b4a52]";

  return (
    <>
      <div>
        <h1 className="text-3xl font-bold text-berry">Low-Stock Alerts</h1>
        <p className="mt-1 text-sm text-[#6b4a52]">Created when quantity reaches the minimum level or below</p>
      </div>

      <section className="overflow-x-auto rounded-2xl border border-[#ebddd0] bg-white p-6">
        {alerts.length === 0 ? (
          <p className="py-4 text-center text-sm text-[#6b4a52]">All products are above their minimum stock level.</p>
        ) : (
          <table className="w-full min-w-[520px] text-left text-sm">
            <thead>
              <tr>
                <th className={th}>Product</th>
                <th className={th}>In stock</th>
                <th className={th}>Minimum</th>
                <th className={th}>Status</th>
                <th className={th}></th>
              </tr>
            </thead>
            <tbody>
              {alerts.map((p) => (
                <tr key={p.id} className="border-b border-[#f0e4d8] last:border-0">
                  <td className="py-3 pr-4 font-semibold">{p.name}</td>
                  <td className="py-3 pr-4">{p.stock}</td>
                  <td className="py-3 pr-4">{p.min}</td>
                  <td className="py-3 pr-4">
                    <span className="rounded-full bg-[#ffd9dc] px-3 py-0.5 text-xs font-bold text-[#8a0012]">
                      {p.stock === 0 ? "OUT" : "LOW"}
                    </span>
                  </td>
                  <td className="py-3 text-right">
                    <button onClick={() => onNavigate("inventory", p.id)} className={buttonClass}>Restock</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </>
  );
}