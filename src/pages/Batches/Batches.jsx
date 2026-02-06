import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Plus, ChevronDown, Search, Menu } from "lucide-react";

import Sidebar from "../../components/Sidebar";
import BatchCard from "../../components/BatchCard";
import BatchService from "../../services/BatchService";

export default function Batches() {
  const [data, setData] = useState(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // ✅ backend status: ACTIVE | READY_TO_SALE | SOLD | ALL
  const [status, setStatus] = useState("ACTIVE");
  const [search, setSearch] = useState("");

  const navigate = useNavigate();
  const batchService = new BatchService();

  const fetchData = async () => {
    try {
      const result = await batchService.fetchBatches({
        status: status === "ALL" ? undefined : status,
      });
      setData(result);
    } catch (err) {
      console.error("Batch list API error:", err);
    }
  };

  useEffect(() => {
    fetchData();
  }, [status]);

  const filteredBatches = useMemo(() => {
    const batches = data?.batches || [];
    const q = search.trim().toLowerCase();

    if (!q) return batches;

    return batches.filter((b) => {
      const code = String(b?.batchCode || "").toLowerCase();
      const type = String(b?.birdType || "").toLowerCase();
      return code.includes(q) || type.includes(q);
    });
  }, [data, search]);

  if (!data) {
    return (
      <div className="flex">
        <Sidebar />
        <main className="ml-64 p-6">Loading...</main>
      </div>
    );
  }

  const summary = data?.summary;

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Mobile sidebar overlay */}
      <div
        className={`fixed inset-0 z-40 md:hidden transition-transform duration-300 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <Sidebar onClose={() => setSidebarOpen(false)} />
        <div
          className="absolute inset-0 bg-black/30"
          onClick={() => setSidebarOpen(false)}
        ></div>
      </div>

      {/* PC sidebar */}
      <div className="hidden md:block md:w-64">
        <Sidebar />
      </div>

      <main className="flex-1 p-4 md:p-8">
        {/* Mobile menu + header */}
        <div className="md:hidden mb-4 flex items-center justify-between">
          <button
            onClick={() => setSidebarOpen(true)}
            className="p-2 rounded-lg hover:bg-gray-200"
          >
            <Menu size={20} />
          </button>
          <h2 className="text-lg font-semibold text-slate-700">Batches</h2>
        </div>

        {/* HEADER */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-4 gap-4">
          <div>
            <h1 className="text-2xl font-semibold">Batches</h1>
            <p className="text-sm text-gray-500">
              Manage and monitor all batches
            </p>
          </div>

          <button
            onClick={() => navigate("/batches/new")}
            className="flex items-center gap-2 bg-green-700 hover:bg-green-800 text-white px-4 py-2 rounded-xl shadow"
          >
            <Plus size={16} />
            Add New Batch
          </button>
        </div>

        {/* SUMMARY STRIP */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
          <SummaryCard label="Total" value={summary?.total ?? 0} />
          <SummaryCard label="Active" value={summary?.active ?? 0} />
          <SummaryCard label="Ready to Sale" value={summary?.readyToSale ?? 0} />
          <SummaryCard label="Sold" value={summary?.sold ?? 0} />
        </div>

        {/* FILTER BAR */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
          {/* STATUS FILTER */}
          <div className="relative w-full sm:w-auto">
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="appearance-none w-full sm:w-auto bg-white border rounded-lg px-4 py-2 pr-10 text-sm shadow-sm hover:bg-gray-50 focus:outline-none"
            >
              <option value="ACTIVE">Active (In Production)</option>
              <option value="READY_TO_SALE">Ready to Sale</option>
              <option value="SOLD">Sold</option>
              <option value="ALL">All</option>
            </select>

            <ChevronDown
              size={16}
              className="absolute right-3 top-2.5 text-gray-400 pointer-events-none"
            />
          </div>

          {/* SEARCH */}
          <div className="relative w-full sm:max-w-sm">
            <Search className="absolute left-3 top-2.5 text-gray-400" size={18} />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2 rounded-lg border text-sm bg-white"
              placeholder="Search by batch code / bird type..."
            />
          </div>
        </div>

        {/* GRID */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredBatches.map((batch) => (
            <BatchCard
              key={batch.batchId}
              data={batch}
              onView={() => navigate(`/batches/${batch.batchId}`)}
            />
          ))}
        </div>

        {/* EMPTY STATE */}
        {filteredBatches.length === 0 && (
          <div className="text-center text-gray-500 mt-12">
            No batches found for this filter/search.
          </div>
        )}
      </main>
    </div>
  );
}

/* ---------------- COMPONENTS ---------------- */

const SummaryCard = ({ label, value }) => (
  <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
    <div className="text-sm text-gray-500">{label}</div>
    <div className="text-2xl font-bold text-slate-800">{value}</div>
  </div>
);
