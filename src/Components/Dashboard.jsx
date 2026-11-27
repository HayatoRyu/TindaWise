import {useState} from "react";
import NewSaleModal from "./NewSaleModal";
import {peso} from "../data/products";

function StatCard({label, value, accent}){
    return (
        <div className={`rounded-2xl p-5 ${accent ? "bg-gold text-wine" : "bg-berry text-white"}`}>
            <p className={`text-sm ${accent ? "text-wine" : "text-[#f3d9df]"}`}>{label}</p>
            <p className="mt-1 text-3xl font-bold">{value}</p>
        </div>   
    );
}


export default function Dashboard({sales, products, user, onCompleteSale, onLogout}) {
    const[open, setOpen] = useState(false);
    const[notice, setNotice] = useState("");

    const isOwner = user.role === "owner";
    const today = new Date().toDateString();
    const todaySales = sales.filter((s) => new Date(s.createdAt).toDateString() === today);
    const salesToday = todaySales.reduce((sum, s) => sum + s.total, 0);
    const profitToday = todaySales.reduce((sum, s) => sum + s.profit, 0);
    const lowStock = products.filter((p) => p.stock <= p.min);

    const handleCompleteSale = (cart) => {
        const sale = onCompleteSale?.(cart);
        setOpen(false);
        setNotice(`Sale completed successfully. Total: ${peso(sale.total)}`);
        setTimeout(() => setNotice(""), 5000);
    };

    return (
         <div className="min-h-screen bg-cream font-sans text-wine">
             <header className="flex flex-wrap items-center justify-between gap-4 bg-wine px-6 py-4 text-white sm:px-10">
                 <p className="text-2xl font-bold text-gold">
                    Tinda<span className="text-white">Wise</span>
                 </p>

                 <div className="flex items-center gap-4">
                     <span className="text-sm capitalize text-[#f3d9df]">
                         {user.name} · {user.role}
                     </span>
                     <button
                        onClick={onLogout}
                        className= "min-h-11 cursor-pointer rounded-[10px] border border-white/40 px-4 text-sm font-semibold focus-visible:outline-3 focus-visible:outline-gold" >
                            Logout
                     </button>
                 </div>
             </header>
             <main className="mx-auto flex max-w-6xl flex-col gap-6 p-6 sm:p-10">
                <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                        <h1 className="text-3xl font-bold text-berry">
                            Good Day, {user.name}
                        </h1>
                        <p className="mt-1 text-sm text-[#6b4a52]">Here is how your store is doing today.</p>
                    </div>
                    <button 
                        onClick={()=> setOpen(true)}
                        className="min-h-11 cursor-pointer rounded-[10px] bg-gold px-5 font-semibold text-wine focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-berry">
                        + New Sale
                        </button>
                </div>

                {notice &&(
                    <p role="status" className="rounded-[10px] bg-[#d3f1e2] px-4 py-3 text-sm font-semibold text-[#0b5a36]">
                        {notice}
                    </p>
                )}

                <div className="grid gap-4 grid-cols-[repeat(auto-fit,minmax(180px,1fr))]">
                    <StatCard label="Sales Today" value={peso(salesToday)}/>
                     {isOwner && <StatCard label="Est. Gross Profit" value={peso(profitToday)} />}
                    <StatCard label="Transactions" value={peso(todaySales.length)}/>
                    <StatCard label="Products" value={products.length}/>
                    <StatCard label="Low Stock" value={lowStock.length} accent/>
                </div>

                <div className ="grid gap-6 lg:grid-cols-[2fr_1fr]">
                    <section className = "rounded-2xl border border-[#ebddd0] bg-white p-6">
                        <h2 className="mb-3 text-lg font-bold">Recent Sales</h2>
                        {sales.length === 0 ?  (
                            <p className="text-sm text-[#6b4a52]">No sales yet. Press “New Sale” to record your first one.</p>
                        ):(
                           <ul>
                            {sales.slice(0, 8).map((s) => (
                                <li key={s.id} className="flex items-center justify-between gap-4 border-b border-[#f0e4d8] py-3 last:border-0">
                                    <div className="min-w-0">
                                        <p className="truncate text-sm font-semibold">
                                            {s.items.map((i) => `${i.name} × ${i.qty}`).join(", ")}
                                        </p>
                                        <p className="text-xs text-[#6b4a52]">
                                             {new Date(s.createdAt).toLocaleString("en-PH", { dateStyle: "medium", timeStyle: "short" })} · {s.cashier}
                                        </p>
                                    </div>
                                    <p className="font-bold">{peso(s.total)}</p>
                                </li>
                            ))} 
                           </ul> 
                        )}
                    </section>
                    <section className="rounded-2xl border border-[#ebddd0] bg-white p-6">
                        <h2 className="mb-3 text-lg font-bold">Inventory Status</h2>
                         <ul>
                            {products.map((p) => {
                                const low = p.stock <= p.min;
                                return(
                                    <li key={p.id} className="flex items-center justify-between gap-3 border-b border-[#f0e4d8] py-3 text-sm last:border-0">
                                        <span className="min-w-0 truncate">{p.name}</span>
                                        <span className="text-[#6b4a52]">{p.stock}</span>
                                        <span className={`rounded-full px-3 py-0.5 text-xs font-bold ${low ? "bg-[#ffd9dc] text-[#8a0012]" : "bg-[#d3f1e2] text-[#0b5a36]"}`}> {low ? "LOW" : "OK"} </span>
                                    </li>
                                );
                            })}
                         </ul>
                    </section>
                </div>
             </main>

            {open && (
                <NewSaleModal products={products} onComplete={handleCompleteSale} onClose={() => setOpen(false)}/>
            )}


         </div>
    )
}
