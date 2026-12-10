import {useState} from "react";
import {peso} from "../data/products";

const input = "w-full min-h-11 rounded-[10px] border border-[#cdb8b0] bg-white px-3.5 text-wine focus-visible:outline-3 focus-visible:outline-gold";
const btn = "min-h-11 cursor-pointer rounded-[10px] px-5 font-semibold focus-visible:outline-3 focus-visible:outline-gold";

const fields = [
  ["name", "Name", "text"],
  ["category", "Category", "text"],
  ["cost", "Cost price", "number"],
  ["price", "Selling price", "number"],
  ["stock", "Quantity", "number"],
  ["min", "Minimum stock", "number"],
];

const blankForm = {name: "", category: "", cost: "", price: "", stock: "", min: 10};
const PAGE_SIZE = 25;

export function ProductModal({product, products, categories = [], onSave, onClose}) {
  const [form, setForm] = useState(() => (product ? {...product} : blankForm));
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const isNew = !product;
  

  const change = (e) => setForm({...form, [e.target.name]: e.target.value});

  const submit = async (e) => {
    e.preventDefault();
    const {name, category, cost, price, stock, min} = form;
    if (!name.trim()) return setError("Product name is required.");
    if ([cost, price, stock, min].some((n) => n === "" || Number(n) < 0)) {
      return setError("Enter valid numbers (0 or higher).");
    }
    if (Number(price) <= 0) return setError("Selling price must be more than 0.");
    if (products.some((p) => p.id !== product?.id && p.name.toLowerCase() === name.trim().toLowerCase())) {
      return setError("Product already exists.");
    }

    setError("");
    setSaving(true);
    try {
      await onSave(
        {name: name.trim(), category, cost: Number(cost), price: Number(price), stock: Number(stock), min: Number(min)},
        isNew ? null : product.id
      );
    } catch (err) {
      setError(err.message || "Could not save the product. Please try again.");
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-10 flex items-center justify-center bg-wine/70 p-4">
      <form
        onSubmit={submit}
        noValidate
        role="dialog"
        aria-modal="true"
        aria-labelledby="product-title"
        className="flex max-h-[90vh] w-full max-w-md flex-col gap-3 overflow-y-auto rounded-2xl bg-cream p-6"
      >
        <h2 id="product-title" className="text-2xl font-bold text-berry">{isNew ? "Add Product" : "Edit Product"}</h2>

        {fields.map(([key, label, type]) => (
          <div key={key}>
            <label htmlFor={key} className="mb-1 block text-sm font-semibold">{label}</label>
            <input
              id={key}
              name={key}
              type={type}
              min="0"
              list={key === "category" ? "category-options" : undefined}
              value={form[key] ?? ""}
              onChange={change}
              disabled={saving || (key === "stock" && !isNew)}
              className={input}
            />
          </div>
        ))}

        <datalist id="category-options">
          {categories.map((c) => <option key={c} value={c} />)}
        </datalist>

        {error && <p role="alert" className="text-sm text-red-600">{error}</p>}

        <div className="flex gap-3">
          <button type="submit" disabled={saving} className={btn + " flex-1 bg-gold text-wine disabled:opacity-60"}>
            {saving ? "Saving..." : "Save"}
          </button>
          <button type="button" onClick={onClose} disabled={saving} className={btn + " border border-wine text-wine"}>
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}

export default function ProductsPage({products, isOwner, onSave, onDelete}) {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [editing, setEditing] = useState(null); 
  const [deleteError, setDeleteError] = useState("");
  const [pageNum, setPageNum] = useState(1);
  const smallButton = "min-h-9 cursor-pointer rounded-[10px] border border-wine px-3 text-sm font-semibold text-wine focus-visible:outline-3 focus-visible:outline-gold";

  const categories = [...new Set(products.map((p) => p.category).filter(Boolean))];

  const handleSave = async (data, id) => {
    await onSave(data, id); 
    setEditing(null);
  };

  const shown = products.filter((p) =>
    p.name.toLowerCase().includes(search.toLowerCase()) &&
    (status === "all" || (status === "low") === (p.stock <= p.min))
  );

  const totalPages = Math.max(1, Math.ceil(shown.length / PAGE_SIZE));
  const current = Math.min(pageNum, totalPages);
  const visible = shown.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE);

  const handleDelete = async (p) => {
    if (!window.confirm(`Delete "${p.name}"? This cannot be undone.`)) return;
    setDeleteError("");
    try {
      await onDelete(p.id);
    } catch (err) {
      setDeleteError(err.message || "Could not delete the product.");
    }
  };

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-3xl font-bold text-berry">Products</h1>
        {isOwner && (
          <button onClick={() => setEditing("new")} className={btn + " bg-gold text-wine"}>+ Add Product</button>
        )}
      </div>

      <div className="grid gap-4 sm:grid-cols-[2fr_1fr]">
        <input
          aria-label="Search products"
          placeholder="Search by name"
          value={search}
          onChange={(e) => { setSearch(e.target.value); setPageNum(1); }}
          className={input}
        />
        <select aria-label="Stock status" value={status} onChange={(e) => { setStatus(e.target.value); setPageNum(1); }} className={input}>
          <option value="all">All stock status</option>
          <option value="ok">OK</option>
          <option value="low">LOW</option>
        </select>
      </div>

      {deleteError && <p role="alert" className="text-sm text-red-600">{deleteError}</p>}

      <section className="overflow-x-auto rounded-2xl border border-[#ebddd0] bg-white p-6">
        <table className="w-full min-w-150 text-left text-sm">
          <thead>
            <tr className="border-b border-[#f0e4d8] text-[#6b4a52]">
              <th className="py-3">Product</th>
              <th>Category</th>
              {isOwner && <th>Cost</th>}
              <th>Price</th>
              <th>Stock</th>
              <th>Status</th>
              {isOwner && <th></th>}
            </tr>
          </thead>
          <tbody>
            {visible.map((p) => {
              
              const low = p.stock <= p.min;
              return (
                <tr key={p.id} className="border-b border-[#f0e4d8] last:border-0">
                  <td className="py-3 font-semibold">{p.name}</td>
                  <td>{p.category || "-"}</td>
                  {isOwner && <td>{peso(p.cost)}</td>}
                  <td>{peso(p.price)}</td>
                  <td>{p.stock}</td>
                  <td>
                    <span className={`rounded-full px-3 py-0.5 text-xs font-bold ${low ? "bg-[#ffd9dc] text-[#8a0012]" : "bg-[#d3f1e2] text-[#0b5a36]"}`}>
                      {low ? "LOW" : "OK"}
                    </span>
                  </td>
                  {isOwner && (
                    <td className = "whitespace-nowrap">
                      <button onClick={() => setEditing(p)} className="font-semibold text-berry underline">Edit</button>
                      <button onClick={() => handleDelete(p)} className="ml-4 font-semibold text-red-600 underline">Delete</button>
                    </td>
                  )}
                </tr>
              );
            })}
          </tbody>
        </table>
        {shown.length === 0 && <p className="py-4 text-center text-sm text-[#6b4a52]">No products found.</p>}
        <div className="flex items-center justify-between pt-4 text-sm">
        <span>
              Showing {shown.length === 0 ? 0 : (current - 1) * PAGE_SIZE + 1}–{Math.min(current * PAGE_SIZE, shown.length)} of {shown.length}
        </span>
        <div className="flex gap-2">
            <button disabled={current === 1} onClick={() => setPageNum(current - 1)} className={smallButton + " disabled:opacity-50"}>Previous</button>
            <button disabled={current === totalPages} onClick={() => setPageNum(current + 1)} className={smallButton + " disabled:opacity-50"}>Next</button>
        </div>
      </div>
      </section>

      {editing && (
        <ProductModal
          product={editing === "new" ? null : editing}
          products={products}
          categories={categories}
          onSave={handleSave}
          onClose={() => setEditing(null)}
        />
      )}
    </>
  );
}