import { useEffect, useState } from "react";
import { api } from "../api";
import type { Product, Target } from "../api";

type ProductFormState = {
  name: string;
  price: string;
};

type TargetFormState = {
  productId: string;
  targetQuantity: string;
};

const emptyProductForm: ProductFormState = { name: "", price: "" };
const emptyTargetForm: TargetFormState = { productId: "", targetQuantity: "" };

export function ProductTargetModule() {
  const [products, setProducts] = useState<Product[]>([]);
  const [targets, setTargets] = useState<Target[]>([]);
  const [productForm, setProductForm] = useState<ProductFormState>(emptyProductForm);
  const [targetForm, setTargetForm] = useState<TargetFormState>(emptyTargetForm);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadData = async () => {
    setError(null);
    try {
      const [productsRes, targetsRes] = await Promise.all([
        api.get<Product[]>("/products"),
        api.get<Target[]>("/targets"),
      ]);
      setProducts(productsRes.data);
      setTargets(targetsRes.data);
    } catch (err) {
      console.error(err);
      setError("Failed to load products/targets");
    }
  };

  useEffect(() => {
    void loadData();
  }, []);

  const handleProductSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!productForm.name.trim() || Number(productForm.price) < 0) return;
    setLoading(true);
    setError(null);
    try {
      await api.post<Product>("/products", {
        name: productForm.name.trim(),
        price: Number(productForm.price),
      });
      setProductForm(emptyProductForm);
      await loadData();
    } catch (err: any) {
      console.error(err);
      setError(err?.response?.data?.error ?? "Failed to create product");
    } finally {
      setLoading(false);
    }
  };

  const handleTargetSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!targetForm.productId || Number(targetForm.targetQuantity) < 0) return;
    setLoading(true);
    setError(null);
    try {
      await api.post<Target>("/targets", {
        productId: Number(targetForm.productId),
        targetQuantity: Number(targetForm.targetQuantity),
      });
      setTargetForm(emptyTargetForm);
      await loadData();
    } catch (err: any) {
      console.error(err);
      setError(err?.response?.data?.error ?? "Failed to create target");
    } finally {
      setLoading(false);
    }
  };

  const totalTargetValue = targets.reduce((sum, t) => sum + t.targetValue, 0);

  return (
    <section className="space-y-8">
      <div className="grid gap-6 md:grid-cols-2">
        <form
          onSubmit={handleProductSubmit}
          className="space-y-4 rounded-lg border border-slate-200 bg-slate-50 p-4"
        >
          <h2 className="text-lg font-semibold text-slate-900">Create Product / Service</h2>
          <div>
            <label className="block text-sm font-medium text-slate-700">Name</label>
            <input
              type="text"
              className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
              value={productForm.name}
              onChange={(e) => setProductForm({ ...productForm, name: e.target.value })}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700">Price per unit</label>
            <input
              type="number"
              min={0}
              step="0.01"
              className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
              value={productForm.price}
              onChange={(e) => setProductForm({ ...productForm, price: e.target.value })}
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="inline-flex items-center rounded-md bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700 disabled:cursor-not-allowed disabled:bg-indigo-300"
          >
            {loading ? "Saving..." : "Save Product"}
          </button>
        </form>

        <form
          onSubmit={handleTargetSubmit}
          className="space-y-4 rounded-lg border border-slate-200 bg-slate-50 p-4"
        >
          <h2 className="text-lg font-semibold text-slate-900">Set Target</h2>
          <div>
            <label className="block text-sm font-medium text-slate-700">Product</label>
            <select
              className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
              value={targetForm.productId}
              onChange={(e) => setTargetForm({ ...targetForm, productId: e.target.value })}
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
            <label className="block text-sm font-medium text-slate-700">Target quantity</label>
            <input
              type="number"
              min={0}
              className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
              value={targetForm.targetQuantity}
              onChange={(e) => setTargetForm({ ...targetForm, targetQuantity: e.target.value })}
            />
          </div>
          <button
            type="submit"
            disabled={loading || products.length === 0}
            className="inline-flex items-center rounded-md bg-emerald-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-emerald-700 disabled:cursor-not-allowed disabled:bg-emerald-300"
          >
            {loading ? "Saving..." : "Save Target"}
          </button>
        </form>
      </div>

      {error && (
        <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>
      )}

      <div className="overflow-hidden rounded-lg border border-slate-200">
        <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50 px-4 py-3">
          <h3 className="text-sm font-semibold text-slate-900">Product Targets</h3>
          <p className="text-xs font-medium text-slate-600">
            Total target value:{" "}
            <span className="font-semibold text-slate-900">
              ${totalTargetValue.toFixed(2)}
            </span>
          </p>
        </div>
        <table className="min-w-full divide-y divide-slate-200 text-sm">
          <thead className="bg-slate-50">
            <tr>
              <th className="px-4 py-2 text-left font-semibold text-slate-700">Product</th>
              <th className="px-4 py-2 text-right font-semibold text-slate-700">
                Price / unit
              </th>
              <th className="px-4 py-2 text-right font-semibold text-slate-700">
                Target qty
              </th>
              <th className="px-4 py-2 text-right font-semibold text-slate-700">
                Target value
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 bg-white">
            {targets.length === 0 ? (
              <tr>
                <td
                  colSpan={4}
                  className="px-4 py-6 text-center text-sm text-slate-500"
                >
                  No targets yet. Create a product and set a target.
                </td>
              </tr>
            ) : (
              targets.map((t) => (
                <tr key={t.id}>
                  <td className="px-4 py-2 text-slate-900">{t.product.name}</td>
                  <td className="px-4 py-2 text-right text-slate-700">
                    ${t.product.price.toFixed(2)}
                  </td>
                  <td className="px-4 py-2 text-right text-slate-700">
                    {t.targetQuantity}
                  </td>
                  <td className="px-4 py-2 text-right font-medium text-slate-900">
                    ${t.targetValue.toFixed(2)}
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

