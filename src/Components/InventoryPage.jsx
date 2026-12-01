import {useEffect, useState} from "react";

const inputClass =
  "w-full min-h-11 rounded-[10px] border border-[#cdb8b0] bg-white px-3.5 text-base text-wine " +
  "focus-visible:border-berry focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-gold " +
  "disabled:opacity-60";

const buttonClass =
  "min-h-11 rounded-[10px] px-5 font-semibold cursor-pointer " +
  "focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-gold " +
  "disabled:cursor-not-allowed disabled:opacity-60";

const smallButton =
  "min-h-9 cursor-pointer rounded-[10px] border border-wine px-3 text-sm font-semibold text-wine " +
  "focus-visible:outline-3 focus-visible:outline-gold";

function AdjustModal({ product, onSave, onClose }) {
  const [type, setType] = useState("add");
  const [qty, setQty] = useState("");
  const [reason, setReason] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const submit = (e) => {
    e.preventDefault();
    const n = Number(qty);
    if (!Number.isInteger(n) || n <= 0) return setError("Quantity must be a whole number above 0.");
    if (!reason.trim()) return setError("Please enter a reason.");
    if (type === "deduct" && n > product.stock) return setError(`Only ${product.stock} in stock.`);
    onSave(product.id, type === "deduct" ? -n : n, reason.trim());
  };

  const label = "mb-1.5 block text-sm font-semibold";

  return (
    <div className="fixed inset-0 z-10 flex items-center justify-center bg-wine/70 p-4">
      <form
        onSubmit={submit}
        noValidate
        role="dialog"
        aria-modal="true"
        aria-labelledby="adjust-title"
        className="flex w-full max-w-md flex-col gap-4 rounded-2xl bg-cream p-6"
      >
        <div>
          <h2 id="adjust-title" className="text-2xl font-bold text-berry">Adjust Stock</h2>
          <p className="mt-1 text-sm text-[#6b4a52]">{product.name} · {product.stock} in stock</p>
        </div>

        <div>
          <label htmlFor="a-type" className={label}>Type</label>
          <select id="a-type" value={type} onChange={(e) => setType(e.target.value)} className={inputClass}>
            <option value="add">Add</option>
            <option value="deduct">Deduct</option>
          </select>
        </div>

        <div>
          <label htmlFor="a-qty" className={label}>Quantity</label>
          <input id="a-qty" type="number" min="1" step="1" value={qty} onChange={(e) => setQty(e.target.value)} className={inputClass} />
        </div>

        <div>
          <label htmlFor="a-reason" className={label}>Reason</label>
          <input
            id="a-reason"
            placeholder="e.g. New delivery, damaged, expired"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            className={inputClass}
          />
        </div>

        {error && <p role="alert" className="text-sm text-red-600">{error}</p>}

        <div className="flex gap-3">
          <button type="submit" className={buttonClass + " flex-1 bg-gold text-wine"}>Save Adjustment</button>
          <button type="button" onClick={onClose} className={buttonClass + " border border-wine text-wine"}>Cancel</button>
        </div>
      </form>
    </div>
  );
}

export default function InventoryPage({ products, movements, initialAdjustId, onAdjust }) {
  const [adjustId, setAdjustId] = useState(initialAdjustId ?? null);
  const [showHistory, setShowHistory] = useState(false);
  const [notice, setNotice] = useState("");

  const adjusting = adjustId !== null ? products.find((p) => p.id === adjustId) : null;

  const handleSave = (id, signedQty, reason) => {
    onAdjust(id, signedQty, reason);
    setAdjustId(null);
    setNotice("Stock updated.");
    setTimeout(() => setNotice(""), 4000);
  };

  const th = "pb-3 pr-4 text-xs font-bold text-[#6b4a52]";

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-berry">Inventory</h1>
          <p className="mt-1 text-sm text-[#6b4a52]">Current stock of every product</p>
        </div>
        <button onClick={() => setShowHistory(!showHistory)} className={buttonClass + " bg-berry text-white"}>
          {showHistory ? "Hide Movement History" : "Movement History"}
        </button>
      </div>

      {notice && (
        <p role="status" className="rounded-[10px] bg-[#d3f1e2] px-4 py-3 text-sm font-semibold text-[#0b5a36]">
          {notice}
        </p>
      )}

      <section className="overflow-x-auto rounded-2xl border border-[#ebddd0] bg-white p-6">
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
            {products.map((p) => {
              const low = p.stock <= p.min;
              return (
                <tr key={p.id} className="border-b border-[#f0e4d8] last:border-0">
                  <td className="py-3 pr-4 font-semibold">{p.name}</td>
                  <td className="py-3 pr-4">{p.stock}</td>
                  <td className="py-3 pr-4">{p.min}</td>
                  <td className="py-3 pr-4">
                    <span className={`rounded-full px-3 py-0.5 text-xs font-bold ${low ? "bg-[#ffd9dc] text-[#8a0012]" : "bg-[#d3f1e2] text-[#0b5a36]"}`}>
                      {low ? "LOW" : "OK"}
                    </span>
                  </td>
                  <td className="py-3 text-right">
                    <button onClick={() => setAdjustId(p.id)} className={smallButton}>Adjust</button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </section>

      {showHistory && (
        <section className="overflow-x-auto rounded-2xl border border-[#ebddd0] bg-white p-6">
          <h2 className="mb-3 text-lg font-bold">Stock Movement History</h2>
          {movements.length === 0 ? (
            <p className="text-sm text-[#6b4a52]">No stock movements yet.</p>
          ) : (
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead>
                <tr>
                  <th className={th}>Product</th>
                  <th className={th}>Type</th>
                  <th className={th}>Qty</th>
                  <th className={th}>Reason</th>
                  <th className={th}>By</th>
                  <th className={th}>Date</th>
                </tr>
              </thead>
              <tbody>
                {movements.slice(0, 50).map((m) => (
                  <tr key={m.id} className="border-b border-[#f0e4d8] last:border-0">
                    <td className="py-3 pr-4 font-semibold">{m.productName}</td>
                    <td className="py-3 pr-4">{m.type}</td>
                    <td className={`py-3 pr-4 font-bold ${m.qty < 0 ? "text-[#8a0012]" : "text-[#0b5a36]"}`}>
                      {m.qty > 0 ? `+${m.qty}` : m.qty}
                    </td>
                    <td className="py-3 pr-4">{m.reason}</td>
                    <td className="py-3 pr-4">{m.by}</td>
                    <td className="py-3 text-[#6b4a52]">
                      {new Date(m.createdAt).toLocaleString("en-PH", { dateStyle: "medium", timeStyle: "short" })}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </section>
      )}

      {adjusting && (
        <AdjustModal product={adjusting} onSave={handleSave} onClose={() => setAdjustId(null)} />
      )}
    </>
  );
}