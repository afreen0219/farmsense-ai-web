import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Save, Menu } from "lucide-react";
import Sidebar from "../../components/Sidebar";
import BatchService from "../../services/BatchService";
import DailyEntryService from "../../services/DailyEntryService";
import apiClient from "../../services/apiClient";

export default function DailyEntry() {
  const { id } = useParams();
  const navigate = useNavigate();

  const batchService = new BatchService();
  const dailyEntryService = new DailyEntryService();

  const [batchCode, setBatchCode] = useState("");
  const [birdType, setBirdType] = useState("");
  const [purpose, setPurpose] = useState("");

  const [initialBirds, setInitialBirds] = useState(0);
  const [aliveBirds, setAliveBirds] = useState(0);
  const [soldBirds, setSoldBirds] = useState(0);
  const [onFarmBirds, setOnFarmBirds] = useState(0);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const [recommended, setRecommended] = useState(null);
  const [recLoading, setRecLoading] = useState(false);

  const [formData, setFormData] = useState({
    dayNo: "",
    mortalityCount: "",
    totalFeedKg: "",
    totalWaterLitre: "",
    sampleBirdQty: "",
    totalSampleWeightG: "",
    medicineGiven: "",
    medicineNotes: "",
  });

  const [sidebarOpen, setSidebarOpen] = useState(false);

  const getDailyRecomendedPlan = async (dayNo, birdType) => {
    const res = await apiClient.get(
      `/api/water-feed-medicine-master?dayNo=${dayNo}&birdType=${birdType}`
    );
    return res.data;
  };

  useEffect(() => {
    const fetchBatchInfo = async () => {
      try {
        const result = await batchService.fetchBatchDetails(id);

        setBatchCode(result?.batchInfo?.batchCode || "");
        setBirdType(result?.batchInfo?.birdType || "");
        setPurpose(result?.batchInfo?.purpose || "");

        setInitialBirds(result?.birds?.initial ?? 0);
        setAliveBirds(result?.birds?.alive ?? 0);
        setSoldBirds(result?.birds?.soldCount ?? 0);
        setOnFarmBirds(result?.birds?.onFarm ?? 0);

        setFormData((prev) => ({
          ...prev,
          dayNo: result?.batchInfo?.ageInDays ?? "",
        }));
      } catch (err) {
        console.error("Failed to load batch info:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchBatchInfo();
  }, [id]);

  const isFcrDay = useMemo(() => {
    const day = Number(formData.dayNo || 0);
    return day === 1 || (day > 0 && day % 7 === 0);
  }, [formData.dayNo]);

  const selectedRec = useMemo(() => {
    if (!recommended) return null;
    const isEgg = (purpose || "").toUpperCase() === "EGG";
    const feedPerBirdG = isEgg
      ? Number(recommended?.eggPurposeFeed ?? recommended?.eggPuropseFeed ?? 0)
      : Number(recommended?.meatPuropseFeed ?? 0);
    const waterPerBirdMl = isEgg
      ? Number(recommended?.eggPurposeWater ?? recommended?.eggPuropseWater ?? 0)
      : Number(recommended?.meatPuropseWater ?? 0);
    const feedPhase = isEgg
      ? recommended?.feedPhaseEgg || "N/A"
      : recommended?.feedPhaseMeat || "N/A";
    return { isEgg, feedPerBirdG, waterPerBirdMl, feedPhase, medicineNote: recommended?.medicineNoteWithDosageGeneric || "" };
  }, [recommended, purpose]);

  useEffect(() => {
    const fetchRec = async () => {
      if (!formData.dayNo || !birdType) return;
      setRecLoading(true);
      try {
        const rec = await getDailyRecomendedPlan(formData.dayNo, birdType);
        setRecommended(rec);
        setFormData((prev) => ({
          ...prev,
          medicineGiven: prev.medicineGiven || rec?.medicineNoteWithDosageGeneric || "",
        }));
      } catch (e) {
        console.error(e);
        setRecommended(null);
      } finally {
        setRecLoading(false);
      }
    };
    fetchRec();
  }, [formData.dayNo, birdType]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const calculated = useMemo(() => {
    const birds = Number(onFarmBirds || 0);
    const totalFeedKg = Number(formData.totalFeedKg || 0);
    const totalWaterL = Number(formData.totalWaterLitre || 0);
    const feedPerBirdG = birds > 0 ? (totalFeedKg * 1000) / birds : 0;
    const waterPerBirdMl = birds > 0 ? (totalWaterL * 1000) / birds : 0;
    const sampleQty = Number(formData.sampleBirdQty || 0);
    const totalSampleWeightG = Number(formData.totalSampleWeightG || 0);
    const avgWeightG = sampleQty > 0 ? totalSampleWeightG / sampleQty : 0;
    return { feedPerBirdG, waterPerBirdMl, avgWeightG };
  }, [formData.totalFeedKg, formData.totalWaterLitre, formData.sampleBirdQty, formData.totalSampleWeightG, onFarmBirds]);

  const handleUseRecommended = () => {
    if (!selectedRec || !onFarmBirds) return;
    const totalFeedKg = (selectedRec.feedPerBirdG * onFarmBirds) / 1000;
    const totalWaterLitre = (selectedRec.waterPerBirdMl * onFarmBirds) / 1000;
    setFormData((prev) => ({
      ...prev,
      totalFeedKg: totalFeedKg.toFixed(2),
      totalWaterLitre: totalWaterLitre.toFixed(2),
      medicineGiven: prev.medicineGiven || selectedRec.medicineNote || "",
    }));
  };

  const handleUseRecommendedMedicine = () => {
    setFormData((prev) => ({ ...prev, medicineGiven: selectedRec?.medicineNote || "" }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSaving(true);
    try {
      if (!formData.dayNo || Number(formData.dayNo) <= 0) throw new Error("Day No is required");
      if (!onFarmBirds || onFarmBirds <= 0) throw new Error("On-farm birds not found");

      const sampleQty = Number(formData.sampleBirdQty || 0);
      const totalSampleWeightG = Number(formData.totalSampleWeightG || 0);
      const avgWeightG = sampleQty > 0 ? totalSampleWeightG / sampleQty : 0;

      const feedPerBirdG = (Number(formData.totalFeedKg || 0) * 1000) / onFarmBirds;
      const waterPerBirdMl = (Number(formData.totalWaterLitre || 0) * 1000) / onFarmBirds;

      const payload = {
        dayNo: Number(formData.dayNo),
        mortalityCount: Number(formData.mortalityCount || 0),
        feedPerBirdG: Number(feedPerBirdG.toFixed(2)),
        waterPerBirdMl: Number(waterPerBirdMl.toFixed(2)),
        avgWeightG,
        feedName: selectedRec?.feedPhase || "",
        medicineGiven: formData.medicineGiven || "",
        medicineNotes: formData.medicineNotes || "",
      };

      await dailyEntryService.addDailyEntry(id, payload);
      navigate(`/batches/${id}`);
    } catch (err) {
      setError(err?.message || "Failed to save daily entry");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#f6f7f6] via-[#f1f3f2] to-[#ecefed] flex">
      {/* Mobile sidebar overlay */}
      <div className={`fixed inset-0 z-40 md:hidden transition-transform duration-300 ${sidebarOpen ? "translate-x-0" : "-translate-x-full"}`}>
        <Sidebar onClose={() => setSidebarOpen(false)} />
        <div className="absolute inset-0 bg-black/30" onClick={() => setSidebarOpen(false)}></div>
      </div>

      {/* PC sidebar */}
      <div className="hidden md:block md:w-64">
        <Sidebar />
      </div>

      <main className="flex-1 p-4 md:p-8">
        {/* Mobile Menu Button */}
        <div className="md:hidden mb-4 flex items-center justify-between">
          <button onClick={() => setSidebarOpen(true)} className="p-2 rounded-lg hover:bg-gray-200">
            <Menu size={20} />
          </button>
          <h2 className="text-lg font-semibold text-slate-700">Daily Data Entry</h2>
        </div>

        {/* HEADER */}
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between mb-6 gap-3">
          <div className="flex items-center gap-3 w-full md:w-auto">
            <button onClick={() => navigate(-1)} className="p-2 rounded-lg hover:bg-gray-200">
              <ArrowLeft size={18} />
            </button>

            <div className="flex-1">
              <p className="text-sm text-gray-500">
                Batch &gt; <span className="font-semibold text-gray-700">{loading ? "Loading..." : batchCode || "N/A"}</span> &gt; <span className="text-gray-700">Daily Data Entry</span>
              </p>

              <h1 className="text-xl md:text-2xl font-bold text-slate-700 mt-1 md:mt-0">Daily Data Entry</h1>

              {/* Bird Status Strip */}
              <div className="mt-3 grid grid-cols-4 gap-3 max-w-xl">
                <BirdStat label="Initial" value={initialBirds} />
                <BirdStat label="Alive" value={aliveBirds} />
                <BirdStat label="Sold" value={soldBirds} />
                <BirdStat label="On Farm" value={onFarmBirds} highlight />
              </div>

              <p className="text-xs text-gray-500 mt-2">Feed/Water calculation is based on <b className="text-slate-700">On Farm Birds</b>.</p>
              <p className="text-xs text-gray-500 mt-1">Purpose: <b className="text-slate-700">{purpose || "N/A"}</b></p>
              <p className="text-xs mt-1">
                {isFcrDay ? <span className="px-2 py-1 rounded-lg bg-yellow-100 text-yellow-700 font-semibold">FCR Day (Weight Mandatory)</span> : <span className="px-2 py-1 rounded-lg bg-gray-100 text-gray-600">Normal Day (Weight Optional)</span>}
              </p>
            </div>
          </div>
        </div>

        {/* Recommended Plan Card */}
        <div className="max-w-2xl mb-6">
          <div className="bg-white/80 backdrop-blur-md rounded-2xl p-5 border border-white/60 shadow">
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-3">
              <h2 className="font-semibold text-slate-700">Recommended Plan (Day {formData.dayNo || "—"} • {birdType || "—"})</h2>
              <button type="button" onClick={handleUseRecommended} disabled={!selectedRec || !onFarmBirds} className={`px-4 py-2 rounded-xl text-sm font-medium shadow ${selectedRec && onFarmBirds ? "bg-green-600 hover:bg-green-700 text-white" : "bg-gray-200 text-gray-500 cursor-not-allowed"}`}>Use Recommended</button>
            </div>

            {recLoading ? <p className="text-sm text-gray-500 mt-2">Loading recommendations...</p> : !selectedRec ? <p className="text-sm text-gray-500 mt-2">Recommendation not available for this day.</p> : (
              <>
                <div className="mt-4 bg-slate-50 rounded-xl p-4 border">
                  <p className="text-xs text-gray-500">Feed Phase ({selectedRec.isEgg ? "EGG" : "MEAT"})</p>
                  <p className="text-base font-bold text-slate-800">{selectedRec.feedPhase || "N/A"}</p>
                </div>

                <div className="grid grid-cols-2 gap-4 mt-4">
                  <div className="bg-green-50 rounded-xl p-4 border">
                    <p className="text-xs text-gray-500">Recommended Feed</p>
                    <p className="text-lg font-bold text-green-700">{selectedRec.feedPerBirdG} g / bird</p>
                    <p className="text-xs text-gray-500 mt-1">Total (24h): <b>{((selectedRec.feedPerBirdG * onFarmBirds) / 1000).toFixed(2)} kg</b></p>
                  </div>
                  <div className="bg-blue-50 rounded-xl p-4 border">
                    <p className="text-xs text-gray-500">Recommended Water</p>
                    <p className="text-lg font-bold text-blue-700">{selectedRec.waterPerBirdMl} ml / bird</p>
                    <p className="text-xs text-gray-500 mt-1">Total (24h): <b>{((selectedRec.waterPerBirdMl * onFarmBirds)/1000).toFixed(2)} L</b></p>
                  </div>
                </div>

                <div className="mt-4 p-4 rounded-xl border bg-yellow-50">
                  <div className="flex items-center justify-between gap-3">
                    <p className="text-xs text-gray-600 font-semibold">Recommended Medicine / Support</p>
                    <button type="button" onClick={handleUseRecommendedMedicine} disabled={!selectedRec.medicineNote} className={`text-xs px-3 py-1 rounded-lg shadow ${selectedRec.medicineNote ? "bg-yellow-600 hover:bg-yellow-700 text-white" : "bg-gray-200 text-gray-500 cursor-not-allowed"}`}>Use Recommended Medicine</button>
                  </div>
                  <p className="text-sm text-gray-700 mt-2">{selectedRec.medicineNote || "N/A"}</p>
                </div>
              </>
            )}
          </div>
        </div>

        {/* FORM CARD */}
        <form onSubmit={handleSubmit} className="bg-white/80 backdrop-blur-md p-4 md:p-6 rounded-2xl shadow max-w-2xl border border-white/60">
          {error && <p className="text-red-600 text-sm mb-4 font-medium">{error}</p>}
          <div className="grid gap-4">
            <input type="number" name="dayNo" value={formData.dayNo} onChange={handleChange} className="w-full border rounded-xl p-3 text-sm outline-none focus:ring-2 focus:ring-green-300" placeholder="Day No (example: 32)" required />
            <input type="number" name="mortalityCount" value={formData.mortalityCount} onChange={handleChange} className="w-full border rounded-xl p-3 text-sm outline-none focus:ring-2 focus:ring-green-300" placeholder="Mortality Count" />
            <input type="number" name="totalFeedKg" value={formData.totalFeedKg} onChange={handleChange} className="w-full border rounded-xl p-3 text-sm outline-none focus:ring-2 focus:ring-green-300" placeholder="Total Feed (kg) for 24 hours" />
            <input type="number" name="totalWaterLitre" value={formData.totalWaterLitre} onChange={handleChange} className="w-full border rounded-xl p-3 text-sm outline-none focus:ring-2 focus:ring-green-300" placeholder="Total Water (litre) for 24 hours" />
            <input type="number" name="sampleBirdQty" value={formData.sampleBirdQty} onChange={handleChange} className="w-full border rounded-xl p-3 text-sm outline-none focus:ring-2 focus:ring-green-300" placeholder={isFcrDay ? "Sample Bird Quantity (min 10) *Required" : "Sample Bird Quantity (optional, min 10)"} min={0} required={isFcrDay} />
            <input type="number" name="totalSampleWeightG" value={formData.totalSampleWeightG} onChange={handleChange} className="w-full border rounded-xl p-3 text-sm outline-none focus:ring-2 focus:ring-green-300" placeholder={isFcrDay ? "Total Sample Weight (grams) *Required" : "Total Sample Weight (grams) (optional)"} min={0} required={isFcrDay} />
            <textarea rows={3} name="medicineGiven" value={formData.medicineGiven} onChange={handleChange} className="w-full border rounded-xl p-3 text-sm outline-none focus:ring-2 focus:ring-green-300" placeholder="Medicine / Support Given (recommended auto-filled, editable)" />
            <textarea rows={2} name="medicineNotes" value={formData.medicineNotes} onChange={handleChange} className="w-full border rounded-xl p-3 text-sm outline-none focus:ring-2 focus:ring-green-300" placeholder="Additional Notes (optional)" />
            <div className="text-xs text-gray-500">Per bird calculated (On Farm): <b>{calculated.feedPerBirdG.toFixed(2)} g</b> feed • <b>{calculated.waterPerBirdMl.toFixed(2)} ml</b> water • <b>{calculated.avgWeightG.toFixed(2)} g</b> avg weight</div>
            <button type="submit" disabled={saving} className={`w-full flex items-center justify-center gap-2 text-white px-5 py-3 rounded-xl font-medium shadow ${saving ? "bg-green-400 cursor-not-allowed" : "bg-green-600 hover:bg-green-700"}`}><Save size={18} />{saving ? "Saving..." : "Save Today's Data"}</button>
          </div>
        </form>
      </main>
    </div>
  );
}

/* ---------- Small UI component ---------- */
const BirdStat = ({ label, value, highlight }) => (
  <div className={`rounded-xl px-3 py-2 border shadow-sm text-center bg-white/80 ${highlight ? "border-green-300" : "border-white/60"}`}>
    <p className="text-[11px] text-gray-500">{label}</p>
    <p className={`text-sm font-bold ${highlight ? "text-green-700" : "text-slate-700"}`}>{Number(value || 0).toLocaleString()}</p>
  </div>
);
