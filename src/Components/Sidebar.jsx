const NAV = [
  { id: "dashboard", label: "Dashboard" },
  { id: "sell", label: "Sell" },
  { id: "transactions", label: "Transactions" },
  { id: "products", label: "Products", ownerOnly: true },
  { id: "inventory", label: "Inventory" },
  { id: "alerts", label: "Alerts", ownerOnly: true },
  { id: "reports", label: "Reports", ownerOnly: true },
  { id: "expenses", label: "Expenses", ownerOnly: true },
  { id: "users", label: "Users", ownerOnly: true },
];

export default function Sidebar({ user, active, onNavigate, onSell, onLogout }) {
  const isOwner = user.role === "owner";
  const items = NAV.filter((n) => isOwner || !n.ownerOnly);

  return (
    <aside className="flex flex-col gap-2 bg-wine p-3 text-white md:sticky md:top-0 md:h-screen md:w-56 md:shrink-0 md:p-4">
      <p className="px-3 py-2 text-2xl font-bold text-gold md:pb-5">
        Tinda<span className="text-white">Wise</span>
      </p>

      <nav aria-label="Main" className="flex gap-1 overflow-x-auto md:flex-1 md:flex-col md:overflow-visible">
        {items.map((n) => {
          const isActive = n.id === active;
          return (
            <button
              key={n.id}
              onClick={() => (n.id === "sell" ? onSell() : onNavigate(n.id))}
              aria-current={isActive ? "page" : undefined}
              className={`min-h-11 shrink-0 cursor-pointer whitespace-nowrap rounded-[10px] px-3 text-left text-[15px] focus-visible:outline-3 focus-visible:outline-gold ${
                isActive ? "bg-gold font-semibold text-wine" : "text-[#f3d9df] hover:bg-berry"
              }`}
            >
              {n.label}
            </button>
          );
        })}
      </nav>

      <div className="mt-1 flex items-center justify-between gap-3 border-t border-white/20 pt-3 md:flex-col md:items-stretch">
        <p className="px-3 text-sm capitalize text-[#f3d9df]">
          {user.name} · {user.role}
        </p>
        <button
          onClick={onLogout}
          className="min-h-11 cursor-pointer rounded-[10px] border border-white/40 px-4 text-sm font-semibold focus-visible:outline-3 focus-visible:outline-gold"
        >
          Log Out
        </button>
      </div>
    </aside>
  );
}