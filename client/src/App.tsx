import { useState } from "react";
import { ProductTargetModule } from "./components/ProductTargetModule";
import { SalesModule } from "./components/SalesModule";
import { FinanceModule } from "./components/FinanceModule";
import { ReportModule } from "./components/ReportModule";
import { LandingPage } from "./components/LandingPage";

type TabKey = "products" | "sales" | "finance" | "reports";

const tabs: { key: TabKey; label: string }[] = [
  { key: "products", label: "Products & Targets" },
  { key: "sales", label: "Sales" },
  { key: "finance", label: "Finance" },
  { key: "reports", label: "Reports" },
];

function App() {
  const [showLanding, setShowLanding] = useState(true);
  const [activeTab, setActiveTab] = useState<TabKey>("products");

  if (showLanding) {
    return <LandingPage onGetStarted={() => setShowLanding(false)} />;
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <div className="mx-auto max-w-6xl px-4 py-8 md:py-10">
        <header className="mb-6 md:mb-8">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-indigo-600">
                Sales &amp; Finance
              </p>
              <div className="mt-1 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h1 className="text-2xl font-bold md:text-3xl">Business App</h1>
                  <p className="mt-1 text-sm text-slate-600 md:text-base">
                    Define targets, record daily sales, control costs, and analyze performance.
                  </p>
                </div>
              </div>
            </div>
            <button
              onClick={() => setShowLanding(true)}
              className="hidden rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 md:block"
            >
              ← Back to Home
            </button>
          </div>
        </header>

        <div className="mb-4 flex flex-wrap gap-2 rounded-xl bg-white/80 p-2 shadow-sm ring-1 ring-slate-200">
          {tabs.map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setActiveTab(tab.key)}
              className={`flex-1 rounded-lg px-3 py-2 text-xs font-medium transition md:text-sm ${
                activeTab === tab.key
                  ? "bg-indigo-600 text-white shadow-sm"
                  : "bg-transparent text-slate-700 hover:bg-slate-100"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <main className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm md:p-6">
          {activeTab === "products" && <ProductTargetModule />}
          {activeTab === "sales" && <SalesModule />}
          {activeTab === "finance" && <FinanceModule />}
          {activeTab === "reports" && <ReportModule />}
        </main>
      </div>
    </div>
  );
}

export default App;

