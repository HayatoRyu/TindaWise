import {useEffect, useState} from "react";
import {peso} from "../data/products";

export default function NewSaleModal({products, onComplete, onClose}) {
    const[query, setQuery] = useState("");
    const[cart, setCart] = useState({});

    useEffect(() => {
        const onKey = (e) => e.key === "Escape" && onClose();
        window.addEventListener("keydown", onKey);
        return() => window.removeEventListener("keydown", onKey);
    }, [onClose]);

    const setQty = (p, qty) => {
        const next = Math.max(0, Math.min(qty, p.stock));
        setCart((c) => {
            const copy = {...c};
            if(next === 0){
                delete copy[p.id];
            } else {
                copy[p.id] = next;
            }
            return copy;
        });
    };

     const lines = products.filter((p) => cart[p.id]).map((p) => ({ ...p, qty: cart[p.id] }));
     const total = lines.reduce((s, l) => s + l.price * l.qty, 0);
     const visible = products.filter((p) => p.name.toLowerCase().includes(query.toLowerCase()));

     const qtyBtn = "h-11 w-11 cursor-pointer rounded-[10px] border border-[#cdb8b0] text-lg font-bold focus-visible:outline-3 focus-visible:outline-gold";

     return (
        <div className="fixed inset-0 z-10 flex items-center justify-center bg-wine/70 p-4">
            <div role="dialog" aria-modal="true" aria-labelledby="sale-title" className="flex max-h-[90vh] w-full max-w-4xl flex-col gap-4 overflow-y-auto rounded-2xl bg-cream p-6">
                <div className="flex items-center justify-between gap-4">
                    <h2 id="sale-title" className="text-2xl font-bold text-berry">New Sale</h2>
                    <button onClick={onClose} className="min-h-11 cursor-pointer px-3 text-sm font-semibold text-berry focus-visible:outline-3 focus-visible:outline-gold">
                        Cancel
                    </button>
                </div>

                <div className="grid gap-6 md:grid-cols-[3fr_2fr]">
                    <div className="flex flex-col gap-3">
                        <input
                            aria-label="Search products"
                            placeholder="Search products"
                            value={query}
                            onChange={(e) => setQuery(e.target.value)}
                            className="min-h-11 w-full rounded-[10px] border border-[#cdb8b0] bg-white px-3.5 focus-visible:outline-3 focus-visible:outline-gold"
                            />
                        <ul className="grid gap-3 sm:grid-cols-2">
                            {visible.map((p)=>{
                                 const soldOut = p.stock === 0;
                                 const atMax = (cart[p.id] || 0) >= p.stock;
                                 return(
                                    <li key={p.id} className="flex flex-col gap-2 rounded-2xl bg-berry p-4 text-white">
                                        <p className="font-semibold">{p.name}</p>
                                        <p className="text-sm text-gold">{peso(p.price)} · {p.stock} in stock</p>
                                        <button
                                        onClick={() => setQty(p, (cart[p.id] || 0) + 1)}
                                        disabled={soldOut || atMax}
                                        className="min-h-11 cursor-pointer rounded-[10px] bg-gold font-semibold text-wine focus-visible:outline-3 focus-visible:outline-white disabled:cursor-not-allowed disabled:opacity-50"
                                        >
                                            {soldOut ? "Out of stock" : atMax ? "Max in cart" : "Add"}
                                        </button>
                                    </li>
                                 );
                            })}

                        </ul>
                    </div>

                    <div className="flex flex-col gap-3 rounded-2xl border border-[#ebddd0] bg-white p-5">
                        <h3 className="text-lg font-bold">Current Order</h3>
                        {lines.length === 0 ? (
                            <p className="text-sm text-[#6b4a52]">Add products to start the order.</p>
                        ):(
                            <ul>
                                {lines.map((l) => (<li key={l.id} className="flex items-center justify-between gap-2 border-b border-[#f0e4d8] py-2 text-sm last:border-0">
                                    <span className="min-w-0 flex-1 truncate">{l.name}</span>
                                    <button aria-label={`Decrease ${l.name}`} className={qtyBtn} onClick={() => setQty(l, l.qty - 1)}>−</button>
                                    <span className="w-6 text-center font-semibold">{l.qty}</span>
                                    <button aria-label={`Increase ${l.name}`} className={qtyBtn} onClick={() => setQty(l, l.qty + 1)} disabled={l.qty >= l.stock}>+</button>
                                    <span className="w-20 text-right font-bold">{peso(l.price * l.qty)}</span>

                                </li>
                                ))};
                            </ul>
                        )}
                         <div className="mt-auto flex items-center justify-between text-xl font-bold">
                            <span>Total</span>
                            <span className="text-berry">{peso(total)}</span>
                         </div>
                          <button
                          onClick={() => onComplete(lines.map((l) => ({ id: l.id, qty: l.qty })))}
                          disabled={lines.length === 0}
                          className="min-h-11 cursor-pointer rounded-[10px] bg-berry font-semibold text-white focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-gold disabled:cursor-not-allowed disabled:opacity-50"
                          > Complete Sale
                          </button>
                    </div>
                </div>
            </div>
        </div>
     );
}