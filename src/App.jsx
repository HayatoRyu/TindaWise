import LoginPage from "./Components/LoginPage";
import Dashboard from "./Components/Dashboard";
import Sidebar from "./Components/Sidebar";
import TransactionsPage from "./Components/TransactionsPage";
import NewSaleModal from "./Components/NewSaleModal";
import {useEffect, useState} from "react";
import { INITIAL_PRODUCTS, peso} from "./data/products";

const load = (key, fallback) => {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback;
  } catch{
    return fallback;
  }
};



function App() {

  const [user, setUser] = useState(null);
  const [products, setProducts] = useState(() => load("tw_products", INITIAL_PRODUCTS));
  const [sales, setSales] = useState(() => load ("tw_sales",[]));
  const [notice, setNotice] = useState("");
  const [saleOpen, setSaleOpen] = useState(false);
  const [page, setPage] = useState("dashboard");
  const [pageParam, setPageParam] = useState(null);

  useEffect(() => localStorage.setItem("tw_products", JSON.stringify(products)), [products]);
  useEffect(() => localStorage.setItem("tw_sales", JSON.stringify(sales)), [sales]);

  const go = (nextPage, param = null) => {
    setPageParam(param);
    setPage(nextPage);
  };

  const handleLogin = async (role, { username, password }) => {
    if (password.length < 6) throw new Error("Incorrect username or password.");
    setUser({ role, name: username });
  };

  const handleLogout = () => {
    setUser(null);
    setSaleOpen(false);
    go("dashboard");
  };

  const completeSale = (cart) => {
    const items = cart.map(({ id, qty }) => {
      const p = products.find((x) => x.id === id);
      return { id, name: p.name, price: p.price, cost: p.cost, qty };
    });

    const sale = {
      id: Date.now(),
      items,
      total: items.reduce((s, i) => s + i.price * i.qty, 0),
      profit: items.reduce((s, i) => s + (i.price - i.cost) * i.qty, 0),
      cashier: user.name,
      createdAt: new Date().toISOString(),
    };

    setSales((prev) => [sale, ...prev]);
    setProducts((prev) =>
      prev.map((p) => {
        const line = cart.find((c) => c.id === p.id);
        return line ? { ...p, stock: p.stock - line.qty } : p;
      })
    );
    setMovements((prev) => [
      ...items.map((i) => ({
        id: `${sale.id}-${i.id}`,
        productId: i.id,
        productName: i.name,
        type: "Sale deduction",
        qty: -i.qty,
        reason: "Sale",
        by: user.name,
        createdAt: sale.createdAt,
      })),
      ...prev,
    ]);
    return sale;
  };

  const handleComplete = (cart) => {
    const sale = completeSale(cart);
    setSaleOpen(false);
    setNotice(`Sale completed. Total: ${peso(sale.total)}`);
    setTimeout(() => setNotice(""), 5000);
  };

  if (!user) return <LoginPage onLogin={handleLogin} />;

  const isOwner = user.role === "owner";

  return (
    <div className="flex min-h-screen flex-col bg-cream font-sans text-wine md:flex-row">
      <Sidebar
        user={user}
        active={page}
        onNavigate={go}
        onSell={() => setSaleOpen(true)}
        onLogout={handleLogout}
      />
      <main className="min-w-0 flex-1 p-6 sm:p-10">
        <div className="mx-auto flex max-w-6xl flex-col gap-6">
          {notice && (
            <p role="status" className="rounded-[10px] bg-[#d3f1e2] px-4 py-3 text-sm font-semibold text-[#0b5a36]">
              {notice}
            </p>
          )}

          {page === "dashboard" && (
            <Dashboard user={user} products={products} sales={sales} onNewSale={() => setSaleOpen(true)} />
          )}

            {page === "transactions" && <TransactionsPage user={user} sales={sales} />}
          </div>
        </main>
        {saleOpen && (
          <NewSaleModal products={products} onComplete={handleComplete} onClose={() => setSaleOpen(false)} />
          )}
      </div>
     );
    }
  

export default App;