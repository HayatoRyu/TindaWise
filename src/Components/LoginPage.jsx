import {useState} from 'react'

const inputClass =
  "w-full min-h-11 rounded-[10px] border border-[#cdb8b0] bg-white px-3.5 text-base text-wine " +
  "focus-visible:border-berry focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-gold " +
  "disabled:opacity-60";

const buttonClass =
  "min-h-11 rounded-[10px] px-5 font-semibold cursor-pointer " +
  "focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-gold " +
  "disabled:cursor-not-allowed disabled:opacity-60";

export default function LoginPage({onLogin, onShowRegister, successMessage}){
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(null);

  const busy = loading !== null;

  const handleLogin = async (role) => {
    if(!username.trim() || !password.trim()){
      setError("Enter both username and password.");
      return;
    }
    setError("");
    setLoading(role);

    try{
        await onLogin?.(role,{username: username.trim(), password});
    } catch (err){
        setError(err.message || "Login failed. Check your details and try again.");
    } finally {
        setLoading(null);
    }
    
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    handleLogin("owner");
  };

  return(
    <div className="flex min-h-screen flex-wrap bg-cream font-sans text-wine">

        {/*Branding Section*/}
         <section className="flex flex-[1_1_420px] flex-col justify-center gap-4  bg-wine px-6 py-10 text-white sm:p-16">
            <h1 className="text-5xl font-bold text-gold sm:text-6xl">
                Tinda<span className="text-white">Wise</span>
            </h1>
           <p className="max-w-100 text-xl leading-normal text-[#f3d9df]">
            Record sales, monitor stock and see your estimated profit in one place, replacing notebooks and calculators.
           </p>
         </section>

        {/* Form side */}
        <section className="flex flex-[1_1_420px] items-center justify-center px-6 py-12">
            <form  
                  onSubmit={handleSubmit}
                  noValidate
                  className="flex w-full max-w-100 flex-col gap-4 rounded-2xl border border-[#ebddd0] bg-white p-8"
                  >

            <h2 className="text-2xl font-bold text-berry">Log in</h2>

            <div>
                <label htmlFor="username" className="mb-1 block text-sm font-semibold">Username</label>
                <input
                    id="username"
                    type="text"
                    autoComplete="username"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    className={inputClass}
                    disabled={busy}
                />
            </div>
            <div>
                <label  htmlFor="password" className="mb-1.5 block text-sm font-semibold">Password</label>
                <div className="relative">
                <input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className={inputClass + " pr-16"}
                    disabled={busy}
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

            {successMessage && (
                <p role="status" className="rounded-[10px] bg-[#d3f1e2] px-3 py-2 text-sm font-semibold text-[#0b5a36]">
                {successMessage}
                </p>
            )}

            {error && (<p role = "alert" className="text-sm text-red-600">{error}</p>)}

            <button
                type="button"
                onClick={() => handleLogin("owner")}
                className={buttonClass + " bg-gold text-wine"}
                disabled={busy}
            >
                {loading === "owner" ? "Logging in..." : "Log in as Owner"}
            </button>
            <button
                type="button"
                onClick={() => handleLogin("cashier")}
                disabled={busy}
                className={buttonClass + " bg-wine text-white"}
                >
                {loading === "cashier" ? "Logging in..." : "Log in as Cashier"}
            </button>

            <p className="text-center text-sm">
                No account yet?{" "}
            <button
                type="button"
                onClick={onShowRegister}
                disabled={busy}
                className="cursor-pointer font-semibold text-berry underline focus-visible:outline-3 focus-visible:outline-gold"
                >
                Register
            </button>
            </p>

            </form>
        </section>
    </div>
    );
}