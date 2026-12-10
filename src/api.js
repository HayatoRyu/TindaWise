const BASE = "/api"; 

async function request(path, options = {}) {
  const token = localStorage.getItem("tw_token");
  const res = await fetch(BASE + path, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token && { Authorization: `Bearer ${token}` }),
    },
  });


  if (res.status === 401 && token) {
    localStorage.removeItem("tw_token");
    localStorage.removeItem("tw_user");
    window.location.reload();
    throw new Error("Session expired. Please log in again.");
  }
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.message || "Something went wrong. Please try again.");
  }
  if (res.status === 204) return null;
  

  return res.json();
  
}

const post = (path, data) => request(path, { method: "POST", body: JSON.stringify(data) });
const put = (path, data) => request(path, { method: "PUT", body: JSON.stringify(data) });


export const login = (role, username, password) => post("/auth/login", { role, username, password });

export const register = (role, name, username, password) => post("/auth/register", { role, name, username, password });


export const getSummary = () => request("/dashboard/summary");


export const getProducts = () => request("/products");
export const createProduct = (p) => post("/products", p);       // { name, category, cost, price, stock, minStock }
export const updateProduct = (id, p) => put(`/products/${id}`, p);
export const deleteProduct = (id) => request(`/products/${id}`, { method: "DELETE" });


export const getMovements = () => request("/inventory/movements");
export const adjustStock = (productId, qty, reason) => post("/inventory/adjust", { productId, qty, reason });


export const getSales = () => request("/sales");
export const createSale = (items) => post("/sales", { items });  // items: [{ productId, qty }]


export const getExpenses = () => request("/expenses");
export const createExpense = (e) => post("/expenses", e);        // { description, category, amount, expenseDate: "2026-12-01" }


export const getUsers = () => request("/users");
export const createUser = (u) => post("/users", u);              // { name, username, password, role: "cashier" }


export const getReport = (from, to) => request(`/reports/summary${from && to ? `?from=${from}&to=${to}` : ""}`);