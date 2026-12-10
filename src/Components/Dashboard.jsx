import {peso} from "../data/products";

const cols = "grid grid-cols-[1fr_3rem_4rem] items-center gap-3";

function StatCard({label, value, accent}){
    return (
        <div className={`rounded-2xl p-5 ${accent ? "bg-gold text-wine" : "bg-berry text-white"}`}>
            <p className={`text-sm ${accent ? "text-wine" : "text-[#f3d9df]"}`}>{label}</p>
            <p className="mt-1 text-3xl font-bold">{value}</p>
        </div>   
    );
}


export default function Dashboard({sales, onNewSale, onAddProduct, products, user}) {

    const isOwner = user.role === "owner";
    const today = new Date().toDateString();
    const todaySales = sales.filter((s) => new Date(s.createdAt).toDateString() === today);
    const salesToday = todaySales.reduce((sum, s) => sum + s.total, 0);
    const profitToday = todaySales.reduce((sum, s) => sum + s.profit, 0);
    const lowStock = products.filter((p) => p.stock <= p.min);
    const inventoryPreview = [...products]
    .sort((a, b) => (a.stock <= a.min ? 0 : 1) - (b.stock <= b.min ? 0 : 1))
    .slice(0, 5);

    return (
        <>
                <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                        <h1 className="text-3xl font-bold text-berry">
                            Good Day, {user.name}
                        </h1>
                        <p className="mt-1 text-sm text-[#6b4a52]">Here is how your store is doing today.</p>
                    </div>
                    <div className="flex flex-wrap gap-3">
                    
                    {isOwner && (
                        <button
                            type="button"
                            onClick={onAddProduct}
                            className="min-h-11 cursor-pointer rounded-[10px] bg-wine px-5 font-semibold text-white focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-gold">
                            + Add Product
                        </button>
                    )}

                    <button 
                        onClick={onNewSale}
                        className="min-h-11 cursor-pointer rounded-[10px] bg-gold px-5 font-semibold text-wine focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-berry">
                        + New Sale
                    </button>
                    </div>
                </div>

                <div className="grid gap-4 grid-cols-[repeat(auto-fit,minmax(180px,1fr))]">
                    <StatCard label="Sales Today" value={peso(salesToday)}/>
                     {isOwner && <StatCard label="Est. Gross Profit" value={peso(profitToday)} />}
                    <StatCard label="Transactions" value={todaySales.length} />
                    <StatCard label="Products" value={products.length} />
                    <StatCard label="Low Stock" value={lowStock.length} accent/>
                </div>

                <div className ="grid gap-6 lg:grid-cols-[2fr_1fr]">
                    <section className="rounded-2xl border border-[#ebddd0] bg-white p-6">
                        <h2 className="mb-3 text-lg font-bold">Recent Sales</h2>
                        {sales.length === 0 ?  (
                            <p className="text-sm text-[#6b4a52]">No sales yet. Press “New Sale” to record your first one.</p>
                        ):(
                           <ul>
                            {sales.slice(0, 8).map((s) => (
                                <li key={s.id} className="flex items-start justify-between gap-4 border-b border-[#f0e4d8] py-3 last:border-0">
                                    <div className="min-w-0">
                                        <p className="text-sm font-semibold">
                                            {s.items.map((i) => `${i.name} × ${i.qty}`).join(", ")}
                                        </p>
                                        <p className="text-xs text-[#6b4a52]">
                                             {new Date(s.createdAt).toLocaleString("en-PH", { dateStyle: "medium", timeStyle: "short" })} · {s.cashier}
                                        </p>
                                    </div>
                                    <p className="shrink-0 font-bold">{peso(s.total)}</p>
                                </li>
                            ))} 
                           </ul> 
                        )}
                    </section>
                    <section className="rounded-2xl border border-[#ebddd0] bg-white p-6">
                        <h2 className="mb-3 text-lg font-bold">Inventory Status</h2>
                            <div className={`${cols} border-b border-[#f0e4d8] pb-2 text-xs font-bold text-[#6b4a52]`}>
                               <span>Product</span>
                               <span className="text-right">Stock</span>
                               <span className="text-center">Status</span>
                            </div>
                        <ul>
                            {inventoryPreview.map((p) => {
                                const low = p.stock <= p.min;
                                return(
                                    <li key={p.id} className={`${cols} border-b border-[#f0e4d8] py-3 text-sm last:border-0`}>
                                        <span className="truncate">{p.name}</span>
                                        <span className="text-right tabular-nums">{p.stock}</span>
                                        <span className={`rounded-full py-0.5 text-center text-xs font-bold ${low ? "bg-[#ffd9dc] text-[#8a0012]" : "bg-[#d3f1e2] text-[#0b5a36]"}`}>
                                            {low ? "LOW" : "OK"}
                                        </span>
                                    </li>
                                );
                            })}
                            </ul>
                            {products.length > inventoryPreview.length && (
                                <p className="pt-3 text-xs text-[#6b4a52]">
                                    Showing {inventoryPreview.length} of {products.length} products. Low stock items are listed first.
                                </p>
                            )}
                    </section>
                </div>
            </>
    )
}
