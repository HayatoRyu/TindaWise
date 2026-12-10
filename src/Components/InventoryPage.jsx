import {useState} from "react";

const input = "w-full min-h-11 rounded-[10px] border border-[#cdb8b0] bg-white px-3.5 text-wine focus-visible:outline-3 focus-visible:outline-gold";
const btn = "min-h-11 cursor-pointer rounded-[10px] px-5 font-semibold focus-visible:outline-3 focus-visible:outline-gold";
const emptyForm = {type: "add", qty: "", reason: ""};

export default function InventoryPage({products, movements, initialAdjustId, onAdjust, isOwner}) {
  const [adjustId, setAdjustId] = useState(initialAdjustId ?? null);
  const [showHistory, setShowHistory] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const product = products.find((p) => p.id === adjustId);

  const openAdjust = (id) => {
    setAdjustId(id);
    setForm(emptyForm);
    setError("");
  };

  const save = async (e) => {
  e.preventDefault();
  const qty = Number(form.qty);
  if (!Number.isInteger(qty) || qty <= 0) return setError("Enter a whole number above 0.");
  if (!form.reason.trim()) return setError("Reason is required.");
  if (form.type === "deduct" && qty > product.stock) return setError("Not enough stock.");

  setError("");
  setSaving(true);
  try {
    await onAdjust(product.id, form.type === "deduct" ? -qty : qty, form.reason.trim());
    setAdjustId(null);
  } catch (err) {
    setError(err.message || "Could not save the adjustment.");
  } finally {
    setSaving(false);
  }
  };

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-3xl font-bold text-berry">Inventory</h1>
        <button onClick={() => setShowHistory(!showHistory)} className={btn + " bg-berry text-white"}>
          {showHistory ? "Hide History" : "Movement History"}
        </button>
      </div>

      <section className="overflow-x-auto rounded-2xl border border-[#ebddd0] bg-white p-6">
        <table className="w-full min-w-[480px] text-left text-sm">
          <thead>
            <tr className="border-b border-[#f0e4d8] text-[#6b4a52]">
              <th className="py-3">Product</th>
              <th>In stock</th>
              <th>Minimum</th>
              <th>Status</th>
              {isOwner && <th></th>}
            </tr>
          </thead>
          <tbody>
            {products.map((p) => {
              const low = p.stock <= p.min;
              return (
                <tr key={p.id} className="border-b border-[#f0e4d8] last:border-0">
                  <td className="py-3 font-semibold">{p.name}</td>
                  <td>{p.stock}</td>
                  <td>{p.min}</td>
                  <td>
                    <span className={`rounded-full px-3 py-0.5 text-xs font-bold ${low ? "bg-[#ffd9dc] text-[#8a0012]" : "bg-[#d3f1e2] text-[#0b5a36]"}`}>
                      {low ? "LOW" : "OK"}
                    </span>
                  </td>
                  {isOwner && (
                    <td>
                      <button onClick={() => openAdjust(p.id)} className="font-semibold text-berry underline">Adjust</button>
                    </td>
                  )}
                </tr>
              );
            })}
          </tbody>
        </table>
      </section>

      {showHistory && (
        <section className="overflow-x-auto rounded-2xl border border-[#ebddd0] bg-white p-6">
          <h2 className="mb-3 text-lg font-bold">Movement History</h2>
          {movements.length === 0 ? (
            <p className="text-sm text-[#6b4a52]">No stock movements yet.</p>
          ) : (
            <table className="w-full min-w-[560px] text-left text-sm">
              <thead>
                <tr className="border-b border-[#f0e4d8] text-[#6b4a52]">
                  <th className="py-3">Product</th>
                  <th>Type</th>
                  <th>Qty</th>
                  <th>Reason</th>
                  <th>By</th>
                  <th>Date</th>
                </tr>
              </thead>
              <tbody>
                {movements.slice(0, 30).map((m) => (
                  <tr key={m.id} className="border-b border-[#f0e4d8] last:border-0">
                    <td className="py-3 font-semibold">{m.productName}</td>
                    <td>{m.type}</td>
                    <td className={m.qty < 0 ? "font-bold text-[#8a0012]" : "font-bold text-[#0b5a36]"}>
                      {m.qty > 0 ? `+${m.qty}` : m.qty}
                    </td>
                    <td>{m.reason}</td>
                    <td>{m.by}</td>
                    <td>{new Date(m.createdAt).toLocaleString("en-PH", {dateStyle: "medium", timeStyle: "short"})}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </section>
      )}

      {product && (
        <div className="fixed inset-0 z-10 flex items-center justify-center bg-wine/70 p-4">
          <form onSubmit={save} noValidate className="flex w-full max-w-md flex-col gap-3 rounded-2xl bg-cream p-6">
            <h2 className="text-2xl font-bold text-berry">Adjust Stock</h2>
            <p className="text-sm text-[#6b4a52]">{product.name} · {product.stock} in stock</p>

            <select
              aria-label="Type"
              value={form.type}
              onChange={(e) => setForm({...form, type: e.target.value})}
              className={input}
            >
              <option value="add">Add</option>
              <option value="deduct">Deduct</option>
            </select>
            <input
              aria-label="Quantity"
              type="number"
              min="1"
              placeholder="Quantity"
              value={form.qty}
              onChange={(e) => setForm({...form, qty: e.target.value})}
              className={input}
            />
            <input
              aria-label="Reason"
              placeholder="Reason (e.g. new delivery, damaged)"
              value={form.reason}
              onChange={(e) => setForm({...form, reason: e.target.value})}
              className={input}
            />

            {error && <p role="alert" className="text-sm text-red-600">{error}</p>}

            <div className="flex gap-3">
              <button type="submit" disabled={saving} className={btn + " flex-1 bg-gold text-wine disabled:opacity-60"}>
                {saving ? "Saving..." : "Save"}
              </button>
              <button type="button" onClick={() => setAdjustId(null)} className={btn + " border border-wine text-wine"}>
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}
    </>
  );
}