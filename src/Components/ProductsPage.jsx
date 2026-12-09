import {useEffect, useState} from "react";
import {peso} from "../data/products";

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

const emptyForm = { name: "", category: "", cost: "", price: "", stock: "", min: "10" };

export function ProductModal({ product, products, categories, onSave, onClose }) {
  const editing = product !== null;
  const [form, setForm] = useState(
    editing
      ? {
          name: product.name,
          category: product.category ?? "",
          cost: String(product.cost),
          price: String(product.price),
          stock: String(product.stock),
          min: String(product.min),
        }
      : emptyForm
  );
  const [error, setError] = useState("");

  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  const submit = (e) => {
    e.preventDefault();
    const name = form.name.trim();
    if (!name) return setError("Product name is required.");
    if (form.cost === "" || form.price === "" || form.min === "" || form.stock === "") {
      return setError("Fill in all number fields.");
    }
    const cost = Number(form.cost);
    const price = Number(form.price);
    const stock = Number(form.stock);
    const min = Number(form.min);
    if ([cost, price, stock, min].some((n) => Number.isNaN(n) || n < 0)) {
      return setError("Numbers must be 0 or higher.");
    }
    if (!Number.isInteger(stock) || !Number.isInteger(min)) {
      return setError("Stock and minimum must be whole numbers.");
    }
    const duplicate = products.some(
      (p) => p.id !== product?.id && p.name.toLowerCase() === name.toLowerCase()
    );
    if (duplicate) return setError("A product with that name already exists.");

    onSave({ name, category: form.category.trim(), cost, price, stock, min }, product?.id ?? null);
  };

  const label = "mb-1.5 block text-sm font-semibold";

  return (
    <div className="fixed inset-0 z-10 flex items-center justify-center bg-wine/70 p-4">
      <form
        onSubmit={submit}
        noValidate
        role="dialog"
        aria-modal="true"
        aria-labelledby="product-title"
        className="flex max-h-[90vh] w-full max-w-lg flex-col gap-4 overflow-y-auto rounded-2xl bg-cream p-6"
      >
        <h2 id="product-title" className="text-2xl font-bold text-berry">
          {editing ? "Edit Product" : "Add New Product"}
        </h2>

        <div>
          <label htmlFor="p-name" className={label}>Name</label>
          <input id="p-name" value={form.name} onChange={set("name")} className={inputClass} />
        </div>

        <div>
          <label htmlFor="p-category" className={label}>Category</label>
          <input
            id="p-category"
            list="category-list"
            value={form.category}
            onChange={set("category")}
            placeholder="Choose or type a new one"
            className={inputClass}
          />
          <datalist id="category-list">
            {categories.map((c) => <option key={c} value={c} />)}
          </datalist>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label htmlFor="p-cost" className={label}>Cost price</label>
            <input id="p-cost" type="number" min="0" step="0.01" value={form.cost} onChange={set("cost")} className={inputClass} />
          </div>
          <div>
            <label htmlFor="p-price" className={label}>Selling price</label>
            <input id="p-price" type="number" min="0" step="0.01" value={form.price} onChange={set("price")} className={inputClass} />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label htmlFor="p-stock" className={label}>Quantity on hand</label>
            <input
              id="p-stock"
              type="number"
              min="0"
              step="1"
              value={form.stock}
              onChange={set("stock")}
              disabled={editing}
              className={inputClass}
            />
            {editing && <p className="mt-1 text-xs text-[#6b4a52]">Use Inventory → Adjust to change stock.</p>}
          </div>
          <div>
            <label htmlFor="p-min" className={label}>Minimum stock level</label>
            <input id="p-min" type="number" min="0" step="1" value={form.min} onChange={set("min")} className={inputClass} />
          </div>
        </div>

        {error && <p role="alert" className="text-sm text-red-600">{error}</p>}

        <div className="flex gap-3">
          <button type="submit" className={buttonClass + " flex-1 bg-gold text-wine"}>Save Product</button>
          <button type="button" onClick={onClose} className={buttonClass + " border border-wine text-wine"}>Cancel</button>
        </div>
      </form>
    </div>
  );
}

export default function ProductsPage({ products, isOwner, onSave }) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("all");
  const [status, setStatus] = useState("all");
  const [modal, setModal] = useState({ open: false, product: null });
  const [notice, setNotice] = useState("");

  const categories = [...new Set(products.map((p) => p.category).filter(Boolean))];

  const shown = products.filter((p) => {
    const low = p.stock <= p.min;
    if (query && !p.name.toLowerCase().includes(query.trim().toLowerCase())) return false;
    if (category !== "all" && p.category !== category) return false;
    if (status === "low" && !low) return false;
    if (status === "ok" && low) return false;
    return true;
  });

  const handleSave = (data, id) => {
    onSave(data, id);
    setModal({ open: false, product: null });
    setNotice(id === null ? "Product added." : "Product updated.");
    setTimeout(() => setNotice(""), 4000);
  };

  const th = "pb-3 pr-4 text-xs font-bold text-[#6b4a52]";

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-berry">Products</h1>
          <p className="mt-1 text-sm text-[#6b4a52]">Search and filter by name, category or stock status</p>
        </div>
        {isOwner && (
          <button onClick={() => setModal({ open: true, product: null })} className={buttonClass + " bg-gold text-wine"}>
            + Add Product
          </button>
        )}
      </div>

      {notice && (
        <p role="status" className="rounded-[10px] bg-[#d3f1e2] px-4 py-3 text-sm font-semibold text-[#0b5a36]">
          {notice}
        </p>
      )}

      <div className="grid gap-4 sm:grid-cols-[2fr_1fr_1fr]">
        <input
          aria-label="Search products"
          placeholder="Search by name"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className={inputClass}
        />
        <select aria-label="Category" value={category} onChange={(e) => setCategory(e.target.value)} className={inputClass}>
          <option value="all">All categories</option>
          {categories.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
        <select aria-label="Stock status" value={status} onChange={(e) => setStatus(e.target.value)} className={inputClass}>
          <option value="all">All stock status</option>
          <option value="ok">OK</option>
          <option value="low">LOW</option>
        </select>
      </div>

      <section className="overflow-x-auto rounded-2xl border border-[#ebddd0] bg-white p-6">
        <table className="w-full min-w-160 text-left text-sm">
          <thead>
            <tr>
              <th className={th}>Product</th>
              <th className={th}>Category</th>
              {isOwner && <th className={th}>Cost</th>}
              <th className={th}>Price</th>
              <th className={th}>Stock</th>
              <th className={th}>Status</th>
              {isOwner && <th className={th}></th>}
            </tr>
          </thead>
          <tbody>
            {shown.map((p) => {
              const low = p.stock <= p.min;
              return (
                <tr key={p.id} className="border-b border-[#f0e4d8] last:border-0">
                  <td className="py-3 pr-4 font-semibold">{p.name}</td>
                  <td className="py-3 pr-4">{p.category || "—"}</td>
                  {isOwner && <td className="py-3 pr-4">{peso(p.cost)}</td>}
                  <td className="py-3 pr-4">{peso(p.price)}</td>
                  <td className="py-3 pr-4">{p.stock}</td>
                  <td className="py-3 pr-4">
                    <span className={`rounded-full px-3 py-0.5 text-xs font-bold ${low ? "bg-[#ffd9dc] text-[#8a0012]" : "bg-[#d3f1e2] text-[#0b5a36]"}`}>
                      {low ? "LOW" : "OK"}
                    </span>
                  </td>
                  {isOwner && (
                    <td className="py-3 text-right">
                      <button onClick={() => setModal({ open: true, product: p })} className={smallButton}>Edit</button>
                    </td>
                  )}
                </tr>
              );
            })}
          </tbody>
        </table>
        {shown.length === 0 && <p className="py-6 text-center text-sm text-[#6b4a52]">No products match your search.</p>}
      </section>

      {modal.open && (
        <ProductModal
          product={modal.product}
          products={products}
          categories={categories}
          onSave={handleSave}
          onClose={() => setModal({ open: false, product: null })}
        />
      )}
    </>
  );
}