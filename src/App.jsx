import LoginPage from "./Components/LoginPage";
import Dashboard from "./Components/Dashboard";
import Sidebar from "./Components/Sidebar";
import TransactionsPage from "./Components/TransactionsPage";
import NewSaleModal from "./Components/NewSaleModal";
import ProductsPage, {ProductModal} from "./Components/ProductsPage";
import InventoryPage from "./Components/InventoryPage";
import AlertPage from "./Components/AlertPage";
import ReportsPage from "./Components/ReportsPage";
import ExpensesPage from "./Components/ExpensesPage";
import UsersPage from "./Components/UsersPage";
import {useEffect, useState} from "react";
import {peso} from "./data/products";
import * as api from "./api";
import RegisterPage from "./Components/RegisterPage";

const load = (key, fallback) => {
  try{
    return JSON.parse(localStorage.getItem(key)) ?? fallback;
  } catch{
    return fallback;
  }
};


const fromApi = (p) => ({
  id: p.id,
  name: p.name,
  category: p.category ?? "",
  cost: p.cost,
  price: p.price,
  stock: p.stock,
  min: p.minStock,
});

const fromMovementApi = (m) => ({
  id: m.id,
  productId: m.productId,
  productName: m.productName,
  type: m.type,
  qty: m.qty,
  reason: m.reason,
  by: m.createdBy,
  createdAt: m.createdAt,
});

const fromExpenseApi = (e) => ({ ...e, date: e.expenseDate ?? e.date });

function App() {

  const [user, setUser] = useState(() => load("tw_user", null));
  const [products, setProducts] = useState([]);
  const [sales, setSales] = useState([]);
  const [expenses, setExpenses] = useState([]);
  const [users, setUsers] = useState([]);
  const [notice, setNotice] = useState("");
  const [saleOpen, setSaleOpen] = useState(false);
  const [addProductOpen, setAddProductOpen] = useState(false);
  const [page, setPage] = useState(() => load("tw_page", "dashboard"));
  const [pageParam, setPageParam] = useState(null);
  const [authView, setAuthView] = useState("login");
  const [registered, setRegistered] = useState("");
  const [movements, setMovements] = useState([]);

  useEffect(() => {
  if (!user) return;
  let cancelled = false;

  api.getProducts()
    .then((list) => {
      if (!cancelled) setProducts(list.map(fromApi));
    })
    .catch((err) => {
      if (!cancelled) setNotice(err.message);
    });

  return () => {
    cancelled = true;
    };
  }, [user]);

  useEffect(() => {
  if (!user || user.role !== "owner") return;
  let cancelled = false;

  api.getUsers()
    .then((list) => {
      if (!cancelled) setUsers(list);
    })
    .catch((err) => {
      if (!cancelled) setNotice(err.message);
    });

  return () => {
    cancelled = true;
  };
}, [user]);
  useEffect(() => {
  if (!user) return;
  let cancelled = false;

  api.getMovements()
    .then((list) => {
      if (!cancelled) setMovements(list.map(fromMovementApi));
    })
    .catch((err) => {
      if (!cancelled) setNotice(err.message);
    });

  return () => {
    cancelled = true;
    };
  }, [user]);

  useEffect(() => {
  if (!user) return;
  api.getSales().then(setSales).catch((err) => setNotice(err.message));
  if (user.role === "owner") {
    api.getExpenses().then((list) => setExpenses(list.map(fromExpenseApi))).catch((err) => setNotice(err.message));
  }
  }, [user]);

  useEffect(() => {
  if (user) localStorage.setItem("tw_user", JSON.stringify(user));
  else localStorage.removeItem("tw_user");
  }, [user]);

  useEffect(() => localStorage.setItem("tw_page", JSON.stringify(page)), [page]);

  const go = (nextPage, param = null) => {
    setPageParam(param);
    setPage(nextPage);
  };

  const handleLogin = async (role, { username, password }) => {
    const res = await api.login(role, username, password);
    localStorage.setItem("tw_token", res.token);
    setUser({ role: res.role, name: res.name });
  };

  const handleRegister = async (role, { name, username, password }) => {
  await api.register(role, name, username, password);
  setRegistered("Account created. You can log in now.");
  setAuthView("login");
  };

  const handleLogout = () => {
    localStorage.removeItem("tw_token");
    setUser(null);
    setProducts([]);
    setUsers([]);
    setMovements([]);
    setSales([]);
    setExpenses([]);
    setSaleOpen(false);
    go("dashboard");
  };

  const completeSale = async (cart) => {
    const saved = await api.createSale(cart.map(({id, qty}) => ({productId: id, qty})));
    setSales((prev) => [saved, ...prev]);
    const [prods, moves] = await Promise.all([api.getProducts(), api.getMovements()]);
    setProducts(prods.map(fromApi));
    setMovements(moves.map(fromMovementApi));
    return saved;
    };

  const handleComplete = async (cart) => {
  try {
    const sale = await completeSale(cart);
    setSaleOpen(false);
    setNotice(`Sale completed. Total: ${peso(sale.total)}`);
    setTimeout(() => setNotice(""), 5000);
    } catch (err) {
    setNotice(err.message || "Could not save the sale.");
    }
  };

  const saveProduct = async (data, id) => {
  const body = {
    name: data.name,
    category: data.category,
    cost: data.cost,
    price: data.price,
    stock: data.stock,
    minStock: data.min,
  };
  const saved = id === null ? await api.createProduct(body) : await api.updateProduct(id, body);
  const product = fromApi(saved);
  setProducts((prev) =>
    id === null ? [...prev, product] : prev.map((p) => (p.id === id ? product : p))
    );
  };

  const deleteProduct = async (id) => {
  await api.deleteProduct(id);
  setProducts((prev) => prev.filter((p) => p.id !== id));
  };

  const adjustStock = async(id, signedQty, reason) => {
    const updated = await api.adjustStock(id, signedQty, reason);
    setProducts((prev) => prev.map((p) => (p.id === id ? fromApi(updated) : p)));
     api.getMovements()
    .then((list) => setMovements(list.map(fromMovementApi)))
    .catch(() => {});
  };

  const addExpense = async (data) => {
  const saved = await api.createExpense(data);
  setExpenses((prev) => [fromExpenseApi(saved), ...prev]);
  };

  const addUser = async (data) => {
    const created = await api.createUser({
    name: data.name,
    username: data.username,
    password: data.password,
    role: data.role,
  });
    setUsers((prev) => [...prev, created]);
  };

  if (!user) {
    return authView === "register" ? (
      <RegisterPage
        onRegister={handleRegister}
        onBackToLogin={() => setAuthView("login")}
      />
    ) : (
      <LoginPage
        onLogin={handleLogin}
        onShowRegister={() => { setRegistered(""); setAuthView("register"); }}
        successMessage={registered}
      />
    );
  }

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
            <Dashboard 
            user={user} 
            products={products} 
            sales={sales} 
            onAddProduct={() => setAddProductOpen(true)}
            onNewSale={() => setSaleOpen(true)} 
            />
          )}

          {page === "transactions" && <TransactionsPage user={user} sales={sales} />}

          {page === "products" && isOwner && (
            <ProductsPage products={products} isOwner={isOwner} onSave={saveProduct} onDelete={deleteProduct} />
          )}

          {page === "inventory" && (
            <InventoryPage
              key={pageParam ?? "none"}
              products={products}
              movements={movements}
              initialAdjustId={pageParam}
              onAdjust={adjustStock}
              isOwner={isOwner}
            />
          )}

          {page === "alerts" && isOwner && (
            <AlertPage products={products} onNavigate={go} />
          )}

          {page === "reports" && isOwner && (
            <ReportsPage sales={sales} products={products} expenses={expenses} />
          )}

          {page === "expenses" && isOwner && (
            <ExpensesPage expenses={expenses} onAdd={addExpense} />
          )}

          {page === "users" && isOwner && (
            <UsersPage users={users} onAdd={addUser} />
          )}
        </div>
      </main>
      {saleOpen && (
        <NewSaleModal products={products} onComplete={handleComplete} onClose={() => setSaleOpen(false)} />
      )}
      {addProductOpen && (
        <ProductModal
          product={null}
          products={products}
          categories={[...new Set(products.map((p) => p.category).filter(Boolean))]}
          onSave={ async(data, id) => {
          await saveProduct(data, id);
          setAddProductOpen(false);
          setNotice("Product added.");
          setTimeout(() => setNotice(""), 4000);
        }}
          onClose={() => setAddProductOpen(false)}
        />
        )}
    </div>
  );
}

export default App;