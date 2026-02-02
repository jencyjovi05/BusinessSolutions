import { useEffect, useState } from "react";
import { api } from "../api";
import type { Cost, FinanceSummary } from "../api";

type CostFormState = {
  date: string;
  fixedCost: string;
  variableCost: string;
};

const emptyCostForm: CostFormState = {
  date: new Date().toISOString().slice(0, 10),
  fixedCost: "",
  variableCost: "",
};

export function FinanceModule() {
  const [form, setForm] = useState<CostFormState>(emptyCostForm);
  const [costs, setCosts] = useState<Cost[]>([]);
  const [summary, setSummary] = useState<FinanceSummary | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadData = async () => {
    setError(null);
    try {
      const [costsRes, summaryRes] = await Promise.all([
        api.get<Cost[]>("/costs"),
        api.get<FinanceSummary>("/finance/summary"),
      ]);
      setCosts(costsRes.data);
      setSummary(summaryRes.data);
    } catch (err) {
      console.error(err);
      setError("Failed to load finance data");
    }
  };

  useEffect(() => {
    void loadData();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (Number(form.fixedCost) < 0 || Number(form.variableCost) < 0) return;
    setLoading(true);
    setError(null);
    try {
      await api.post<Cost>("/costs", {
        date: form.date,
        fixedCost: Number(form.fixedCost || 0),
        variableCost: Number(form.variableCost || 0),
      });
      setForm(emptyCostForm);
      await loadData();
    } catch (err: any) {
      console.error(err);
      setError(err?.response?.data?.error ?? "Failed to save costs");
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="space-y-8">
      <div className="grid gap-6 md:grid-cols-3">
        <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            Total Sales
          </p>
          <p className="mt-2 text-2xl font-bold text-slate-900">
            ${summary ? summary.totalSales.toFixed(2) : "0.00"}
          </p>
        </div>
        <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            Total Cost
          </p>
          <p className="mt-2 text-2xl font-bold text-slate-900">
            ${summary ? summary.totalCost.toFixed(2) : "0.00"}
          </p>
        </div>
        <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            Total Profit
          </p>
          <p className="mt-2 text-2xl font-bold text-emerald-600">
            ${summary ? summary.totalProfit.toFixed(2) : "0.00"}
          </p>
        </div>
      </div>

      <form
        onSubmit={handleSubmit}
        className="space-y-4 rounded-lg border border-slate-200 bg-slate-50 p-4"
      >
        <h2 className="text-lg font-semibold text-slate-900">Add Costs</h2>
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
            <label className="block text-sm font-medium text-slate-700">
              Fixed cost
            </label>
            <input
              type="number"
              min={0}
              step="0.01"
              className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
              value={form.fixedCost}
              onChange={(e) => setForm({ ...form, fixedCost: e.target.value })}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700">
              Variable cost
            </label>
            <input
              type="number"
              min={0}
              step="0.01"
              className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
              value={form.variableCost}
              onChange={(e) => setForm({ ...form, variableCost: e.target.value })}
            />
          </div>
        </div>
        <button
          type="submit"
          disabled={loading}
          className="inline-flex items-center rounded-md bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700 disabled:cursor-not-allowed disabled:bg-indigo-300"
        >
          {loading ? "Saving..." : "Save Costs"}
        </button>
      </form>

      {error && (
        <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>
      )}

      <div className="overflow-hidden rounded-lg border border-slate-200">
        <div className="border-b border-slate-200 bg-slate-50 px-4 py-3">
          <h3 className="text-sm font-semibold text-slate-900">Cost Entries</h3>
        </div>
        <table className="min-w-full divide-y divide-slate-200 text-sm">
          <thead className="bg-slate-50">
            <tr>
              <th className="px-4 py-2 text-left font-semibold text-slate-700">Date</th>
              <th className="px-4 py-2 text-right font-semibold text-slate-700">
                Fixed
              </th>
              <th className="px-4 py-2 text-right font-semibold text-slate-700">
                Variable
              </th>
              <th className="px-4 py-2 text-right font-semibold text-slate-700">
                Total
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 bg-white">
            {costs.length === 0 ? (
              <tr>
                <td
                  colSpan={4}
                  className="px-4 py-6 text-center text-sm text-slate-500"
                >
                  No cost records yet.
                </td>
              </tr>
            ) : (
              costs.map((c) => (
                <tr key={c.id}>
                  <td className="px-4 py-2 text-slate-700">
                    {new Date(c.date).toISOString().slice(0, 10)}
                  </td>
                  <td className="px-4 py-2 text-right text-slate-700">
                    ${c.fixedCost.toFixed(2)}
                  </td>
                  <td className="px-4 py-2 text-right text-slate-700">
                    ${c.variableCost.toFixed(2)}
                  </td>
                  <td className="px-4 py-2 text-right font-medium text-slate-900">
                    ${c.totalCost.toFixed(2)}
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

