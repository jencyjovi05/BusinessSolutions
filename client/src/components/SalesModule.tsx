import { useEffect, useMemo, useState } from "react";
import { api } from "../api";
import type { Product, Sale } from "../api";

type SalesFormState = {
  date: string;
  productId: string;
  quantity: string;
};

const emptySalesForm: SalesFormState = {
  date: new Date().toISOString().slice(0, 10),
  productId: "",
  quantity: "",
};

export function SalesModule() {
  const [products, setProducts] = useState<Product[]>([]);
  const [sales, setSales] = useState<Sale[]>([]);
  const [form, setForm] = useState<SalesFormState>(emptySalesForm);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadData = async () => {
    setError(null);
    try {
      const [productsRes, salesRes] = await Promise.all([
        api.get<Product[]>("/products"),
        api.get<Sale[]>("/sales"),
      ]);
      setProducts(productsRes.data);
      setSales(salesRes.data);
    } catch (err) {
      console.error(err);
      setError("Failed to load sales/products");
    }
  };

  useEffect(() => {
    void loadData();
  }, []);

  const selectedProduct = useMemo(
    () => products.find((p) => p.id === Number(form.productId)),
    [products, form.productId],
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.productId || Number(form.quantity) <= 0) return;
    setLoading(true);
    setError(null);
    try {
      await api.post<Sale>("/sales", {
        productId: Number(form.productId),
        date: form.date,
        quantity: Number(form.quantity),
      });
      setForm(emptySalesForm);
      await loadData();
    } catch (err: any) {
      console.error(err);
      setError(err?.response?.data?.error ?? "Failed to record sale");
    } finally {
      setLoading(false);
    }
  };

  const totalSales = sales.reduce((sum, s) => sum + s.saleValue, 0);

  return (
    <section className="space-y-8">
      <form
        onSubmit={handleSubmit}
        className="space-y-4 rounded-lg border border-slate-200 bg-slate-50 p-4"
      >
        <h2 className="text-lg font-semibold text-slate-900">Record Daily Sale</h2>
        <div className="grid gap-4 md:grid-cols-3">
          <div>
            <label className="block text-sm font-medium text-slate-700">Date</label>
            <input
              type="date"
              className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
              value={form.date}
              onChange={(e) => setForm({ ...form, date: e.target.value })}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700">Product</label>
            <select
              className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
              value={form.productId}
              onChange={(e) => setForm({ ...form, productId: e.target.value })}
            >
              <option value="">Select product</option>
              {products.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} (${p.price.toFixed(2)})
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700">
              Quantity sold
            </label>
            <input
              type="number"
              min={1}
              className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
              value={form.quantity}
              onChange={(e) => setForm({ ...form, quantity: e.target.value })}
            />
          </div>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <p className="text-sm text-slate-600">
            Unit price:{" "}
            <span className="font-semibold text-slate-900">
              {selectedProduct ? `$${selectedProduct.price.toFixed(2)}` : "—"}
            </span>
          </p>
          <button
            type="submit"
            disabled={loading || products.length === 0}
            className="inline-flex items-center rounded-md bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700 disabled:cursor-not-allowed disabled:bg-indigo-300"
          >
            {loading ? "Saving..." : "Save Sale"}
          </button>
        </div>
      </form>

      {error && (
        <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>
      )}

      <div className="overflow-hidden rounded-lg border border-slate-200">
        <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50 px-4 py-3">
          <h3 className="text-sm font-semibold text-slate-900">Sales</h3>
          <p className="text-xs font-medium text-slate-600">
            Total sales value:{" "}
            <span className="font-semibold text-slate-900">
              ${totalSales.toFixed(2)}
            </span>
          </p>
        </div>
        <table className="min-w-full divide-y divide-slate-200 text-sm">
          <thead className="bg-slate-50">
            <tr>
              <th className="px-4 py-2 text-left font-semibold text-slate-700">Date</th>
              <th className="px-4 py-2 text-left font-semibold text-slate-700">
                Product
              </th>
              <th className="px-4 py-2 text-right font-semibold text-slate-700">
                Qty
              </th>
              <th className="px-4 py-2 text-right font-semibold text-slate-700">
                Unit price
              </th>
              <th className="px-4 py-2 text-right font-semibold text-slate-700">
                Sale value
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 bg-white">
            {sales.length === 0 ? (
              <tr>
                <td
                  colSpan={5}
                  className="px-4 py-6 text-center text-sm text-slate-500"
                >
                  No sales recorded yet.
                </td>
              </tr>
            ) : (
              sales.map((s) => (
                <tr key={s.id}>
                  <td className="px-4 py-2 text-slate-700">
                    {new Date(s.date).toISOString().slice(0, 10)}
                  </td>
                  <td className="px-4 py-2 text-slate-900">{s.product.name}</td>
                  <td className="px-4 py-2 text-right text-slate-700">{s.quantity}</td>
                  <td className="px-4 py-2 text-right text-slate-700">
                    ${s.unitPrice.toFixed(2)}
                  </td>
                  <td className="px-4 py-2 text-right font-medium text-slate-900">
                    ${s.saleValue.toFixed(2)}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}

