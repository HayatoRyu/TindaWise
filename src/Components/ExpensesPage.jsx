import {useState} from "react";
import {peso} from "../data/products";

const inputClass =
  "w-full min-h-11 rounded-[10px] border border-[#cdb8b0] bg-white px-3.5 text-base text-wine " +
  "focus-visible:border-berry focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-gold " +
  "disabled:opacity-60";

const buttonClass =
  "min-h-11 rounded-[10px] px-5 font-semibold cursor-pointer " +
  "focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-gold " +
  "disabled:cursor-not-allowed disabled:opacity-60";

const CATEGORIES = ["Rent", "Utilities", "Supplies", "Transport", "Salaries", "Other"];

const todayStr = () => {
  const d = new Date();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${month}-${day}`;
};

const emptyForm = () => ({ description: "", amount: "", category: "", date: todayStr() });

export default function ExpensesPage({ expenses, onAdd }) {
  const [form, setForm] = useState(emptyForm());
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  const submit = (e) => {
    e.preventDefault();
    const description = form.description.trim();
    const amount = Number(form.amount);
    if (!description) return setError("Description is required.");
    if (form.amount === "" || Number.isNaN(amount) || amount <= 0) return setError("Amount must be above 0.");
    if (!form.category) return setError("Please select a category.");
    if (!form.date) return setError("Please select a date.");

    onAdd({ description, amount, category: form.category, date: form.date });
    setForm(emptyForm());
    setError("");
    setNotice("Expense saved.");
    setTimeout(() => setNotice(""), 4000);
  };

  const sorted = [...expenses].sort((a, b) => b.date.localeCompare(a.date) || b.id - a.id);
  const total = sorted.reduce((sum, x) => sum + x.amount, 0);

  const label = "mb-1.5 block text-sm font-semibold";
  const th = "pb-3 pr-4 text-xs font-bold text-[#6b4a52]";

  return (
    <>
      <div>
        <h1 className="text-3xl font-bold text-berry">Expenses</h1>
        <p className="mt-1 text-sm text-[#6b4a52]">Record and review operational expenses</p>
      </div>

      {notice && (
        <p role="status" className="rounded-[10px] bg-[#d3f1e2] px-4 py-3 text-sm font-semibold text-[#0b5a36]">
          {notice}
        </p>
      )}

      <div className="grid items-start gap-6 lg:grid-cols-[1fr_1.4fr]">
        <form
          onSubmit={submit}
          noValidate
          className="flex flex-col gap-4 rounded-2xl border border-[#ebddd0] bg-white p-6"
        >
          <h2 className="text-lg font-bold">Record expense</h2>

          <div>
            <label htmlFor="e-description" className={label}>Description</label>
            <input id="e-description" value={form.description} onChange={set("description")} className={inputClass} />
          </div>

          <div>
            <label htmlFor="e-amount" className={label}>Amount</label>
            <input
              id="e-amount"
              type="number"
              min="0"
              step="0.01"
              value={form.amount}
              onChange={set("amount")}
              className={inputClass}
            />
          </div>

          <div>
            <label htmlFor="e-category" className={label}>Category</label>
            <select id="e-category" value={form.category} onChange={set("category")} className={inputClass}>
              <option value="">Select</option>
              {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>

          <div>
            <label htmlFor="e-date" className={label}>Date</label>
            <input id="e-date" type="date" value={form.date} onChange={set("date")} className={inputClass} />
          </div>

          {error && <p role="alert" className="text-sm text-red-600">{error}</p>}

          <button type="submit" className={buttonClass + " bg-gold text-wine"}>Save Expense</button>
        </form>

        <section className="overflow-x-auto rounded-2xl border border-[#ebddd0] bg-white p-6">
          {sorted.length === 0 ? (
            <p className="py-4 text-center text-sm text-[#6b4a52]">No expenses recorded yet.</p>
          ) : (
            <>
              <table className="w-full min-w-[480px] text-left text-sm">
                <thead>
                  <tr>
                    <th className={th}>Description</th>
                    <th className={th}>Category</th>
                    <th className={th}>Amount</th>
                    <th className={th}>Date</th>
                  </tr>
                </thead>
                <tbody>
                  {sorted.map((x) => (
                    <tr key={x.id} className="border-b border-[#f0e4d8] last:border-0">
                      <td className="py-3 pr-4 font-semibold">{x.description}</td>
                      <td className="py-3 pr-4">{x.category}</td>
                      <td className="py-3 pr-4">{peso(x.amount)}</td>
                      <td className="py-3 text-[#6b4a52]">
                        {new Date(`${x.date}T00:00:00`).toLocaleDateString("en-PH", { dateStyle: "medium" })}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <div className="mt-3 flex items-center justify-between border-t border-[#f0e4d8] pt-3 font-bold">
                <span>Total</span>
                <span className="text-berry">{peso(total)}</span>
              </div>
            </>
          )}
        </section>
      </div>
    </>
  );
}