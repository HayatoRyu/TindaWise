import {useState} from "react";

const inputClass =
  "w-full min-h-11 rounded-[10px] border border-[#cdb8b0] bg-white px-3.5 text-base text-wine " +
  "focus-visible:border-berry focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-gold " +
  "disabled:opacity-60";

const buttonClass =
  "min-h-11 rounded-[10px] px-5 font-semibold cursor-pointer " +
  "focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-gold " +
  "disabled:cursor-not-allowed disabled:opacity-60";

const ROLES = [
  ["cashier", "Cashier / Sales Staff"],
  ["owner", "Owner / Administrator"],
];

const roleLabel = (role) => ROLES.find(([value]) => value === role)?.[1] ?? role;

const emptyForm = { name: "", username: "", password: "", role: "cashier" };

export default function UsersPage({ users, onAdd }) {
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  const submit = (e) => {
    e.preventDefault();
    const name = form.name.trim();
    const username = form.username.trim();
    if (!name) return setError("Full name is required.");
    if (!username) return setError("Username is required.");
    if (users.some((u) => u.username.toLowerCase() === username.toLowerCase())) {
      return setError("That username is already taken.");
    }
    if (form.password.length < 6) return setError("Password must be at least 6 characters.");

    onAdd({ name, username, password: form.password, role: form.role });
    setForm(emptyForm);
    setError("");
    setNotice("Account created.");
    setTimeout(() => setNotice(""), 4000);
  };

  const label = "mb-1.5 block text-sm font-semibold";
  const th = "pb-3 pr-4 text-xs font-bold text-[#6b4a52]";

  return (
    <>
      <div>
        <h1 className="text-3xl font-bold text-berry">Users</h1>
        <p className="mt-1 text-sm text-[#6b4a52]">Create accounts and assign roles</p>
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
          <h2 className="text-lg font-bold">Add user</h2>

          <div>
            <label htmlFor="u-name" className={label}>Full name</label>
            <input id="u-name" value={form.name} onChange={set("name")} className={inputClass} />
          </div>

          <div>
            <label htmlFor="u-username" className={label}>Username</label>
            <input
              id="u-username"
              autoComplete="off"
              value={form.username}
              onChange={set("username")}
              className={inputClass}
            />
          </div>

          <div>
            <label htmlFor="u-password" className={label}>Password</label>
            <input
              id="u-password"
              type="password"
              autoComplete="new-password"
              value={form.password}
              onChange={set("password")}
              className={inputClass}
            />
          </div>

          <div>
            <label htmlFor="u-role" className={label}>Role</label>
            <select id="u-role" value={form.role} onChange={set("role")} className={inputClass}>
              {ROLES.map(([value, text]) => <option key={value} value={value}>{text}</option>)}
            </select>
          </div>

          {error && <p role="alert" className="text-sm text-red-600">{error}</p>}

          <button type="submit" className={buttonClass + " bg-gold text-wine"}>Create Account</button>
        </form>

        <section className="overflow-x-auto rounded-2xl border border-[#ebddd0] bg-white p-6">
          <table className="w-full min-w-[420px] text-left text-sm">
            <thead>
              <tr>
                <th className={th}>Name</th>
                <th className={th}>Username</th>
                <th className={th}>Role</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id} className="border-b border-[#f0e4d8] last:border-0">
                  <td className="py-3 pr-4 font-semibold">{u.name}</td>
                  <td className="py-3 pr-4">{u.username}</td>
                  <td className="py-3">{roleLabel(u.role)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      </div>
    </>
  );
}