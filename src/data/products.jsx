
export const INITIAL_PRODUCTS = [
  { id: 1, name: "Bottled Water 500ml", category: "Beverages", cost: 10, price: 15, stock: 12, min: 10 },
  { id: 2, name: "Instant Noodles", category: "Food", cost: 18, price: 25, stock: 18, min: 10 },
  { id: 3, name: "Coke 12oz", category: "Beverages", cost: 18, price: 25, stock: 5, min: 10 },
  { id: 4, name: "Eggs (per pc)", category: "Food", cost: 11, price: 15, stock: 30, min: 10 },
  { id: 5, name: "Rice (1KG)", category: "Food", cost: 50, price: 61, stock: 25, min: 10 },
];

export const peso = (n) =>
  new Intl.NumberFormat("en-PH", { style: "currency", currency: "PHP" }).format(n);