import LoginPage from "./Components/LoginPage";
import Dashboard from "./Components/Dashboard";
import {useEffect, useState} from "react";
import { INITIAL_PRODUCTS } from "./data/products";

 const load = (key, fallback) => {
  try{
    return JSON.parse(localStorage.getItem(key)) ?? fallback;
  } catch{
    return fallback;
  }
 };

function App() {
  
  const [user,setUser] = useState(null);
  const [products, setProducts] = useState(() => load("tw_products", INITIAL_PRODUCTS));
  const [sales, setSales] = useState(() => load ("tw_sales",[]));

  useEffect(() => localStorage.setItem("tw_products", JSON.stringify(products)), [products]);
  useEffect(() => localStorage.setItem("tw_sales", JSON.stringify(sales)), [sales]);


  const handleLogin = async (role, { username, password }) => {
    if (password.length < 6) throw new Error("Incorrect username or password.");
    setUser({ role, name: username });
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
    return sale;
  };

     if (!user) return <LoginPage onLogin={handleLogin} />;

     return(
      <Dashboard
      user={user}
      products={products}
      sales={sales}
      onCompleteSale={completeSale}
      onLogout={() => setUser(null)}/>
     );
    }
  

export default App;
