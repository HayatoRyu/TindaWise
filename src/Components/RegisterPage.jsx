import { useState } from "react";

const inputClass =
  "w-full min-h-11 rounded-[10px] border border-[#cdb8b0] bg-white px-3.5 text-base text-wine " +
  "focus-visible:border-berry focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-gold " +
  "disabled:opacity-60";

const buttonClass =
  "min-h-11 rounded-[10px] px-5 font-semibold cursor-pointer " +
  "focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-gold " +
  "disabled:cursor-not-allowed disabled:opacity-60";

export default function RegisterPage({ onRegister, onBackToLogin }) {
  const [role, setRole] = useState("cashier");
  const [name, setName] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!name.trim() || !username.trim() || !password.trim()) {
      setError("Fill in all fields.");
      return;
    }
    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }
    if (password !== confirm) {
      setError("Passwords do not match.");
      return;
    }

    setError("");
    setLoading(true);
    try {
      await onRegister?.(role, {
        name: name.trim(),
        username: username.trim(),
        password,
      });
    } catch (err) {
      setError(err.message || "Registration failed. Try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-wrap bg-cream font-sans text-wine">
      <section className="flex flex-[1_1_420px] flex-col justify-center gap-4 bg-wine px-6 py-10 text-white sm:p-16">
        <h1 className="text-5xl font-bold text-gold sm:text-6xl">
          Tinda<span className="text-white">Wise</span>
        </h1>
        <p className="max-w-100 text-xl leading-normal text-[#f3d9df]">
          Create an account for the store owner or a cashier.
        </p>
      </section>

      <section className="flex flex-[1_1_420px] items-center justify-center px-6 py-12">
        <form
          onSubmit={handleSubmit}
          noValidate
          className="flex w-full max-w-100 flex-col gap-4 rounded-2xl border border-[#ebddd0] bg-white p-8"
        >
          <h2 className="text-2xl font-bold text-berry">Register</h2>

          <div>
            <label htmlFor="role" className="mb-1 block text-sm font-semibold">Register as</label>
            <select
              id="role"
              value={role}
              onChange={(e) => setRole(e.target.value)}
              className={inputClass}
              disabled={loading}
            >
              <option value="cashier">Cashier</option>
              <option value="owner">Owner</option>
            </select>
          </div>

          <div>
            <label htmlFor="name" className="mb-1 block text-sm font-semibold">Full name</label>
            <input
              id="name"
              type="text"
              autoComplete="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className={inputClass}
              disabled={loading}
            />
          </div>

          <div>
            <label htmlFor="reg-username" className="mb-1 block text-sm font-semibold">Username</label>
            <input
              id="reg-username"
              type="text"
              autoComplete="username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className={inputClass}
              disabled={loading}
            />
          </div>

          <div>
            <label htmlFor="reg-password" className="mb-1.5 block text-sm font-semibold">Password</label>
            <div className="relative">
              <input
                id="reg-password"
                type={showPassword ? "text" : "password"}
                autoComplete="new-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className={inputClass + " pr-16"}
                disabled={loading}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute top-0 right-1 h-11 cursor-pointer px-3 text-sm font-semibold text-wine focus-visible:outline-3 focus-visible:outline-gold"
                aria-pressed={showPassword}
              >
                {showPassword ? "Hide" : "Show"}
              </button>
            </div>
          </div>

          <div>
            <label htmlFor="confirm" className="mb-1 block text-sm font-semibold">Confirm password</label>
            <input
              id="confirm"
              type={showPassword ? "text" : "password"}
              autoComplete="new-password"
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              className={inputClass}
              disabled={loading}
            />
          </div>

          {error && <p role="alert" className="text-sm text-red-600">{error}</p>}

          <button type="submit" disabled={loading} className={buttonClass + " bg-gold text-wine"}>
            {loading ? "Registering..." : "Register"}
          </button>
          <button
            type="button"
            onClick={onBackToLogin}
            disabled={loading}
            className={buttonClass + " bg-wine text-white"}
          >
            Back to Log in
          </button>
        </form>
      </section>
    </div>
  );
}