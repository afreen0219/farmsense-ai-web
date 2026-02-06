import apiClient from "./apiClient";

class DailyEntryService {
  /**
   * Save daily entry for a batch
   * POST /api/batches/{batchId}/daily-entry
   *
   * payload example:
   * {
   *   dayNo: 32,
   *   avgWeightG: 620,
   *   feedPerBirdG: 62,
   *   waterPerBirdMl: 135,
   *   mortalityCount: 1,
   *   medicineGiven: "MON: Liver tonic 1ml/L ...",
   *   medicineNotes: "optional notes"
   * }
   */
  async addDailyEntry(batchId, payload) {
    try {
      const res = await apiClient.post(
        `/api/batches/${batchId}/daily-entry`,
        payload
      );
      return res.data;
    } catch (err) {
      console.error("Daily entry API error:", err);
      throw err;
    }
  }

  /**
   * (Optional) Get recommendation plan
   * GET /api/water-feed-medicine-master?dayNo=1&birdType=SONALI
   */
  async getDailyRecomendedPlan(dayNo, birdType) {
    try {
      const res = await apiClient.get(
        `/api/water-feed-medicine-master?dayNo=${dayNo}&birdType=${birdType}`
      );
      return res.data;
    } catch (err) {
      console.error("Recommendation API error:", err);
      throw err;
    }
  }
}

export default DailyEntryService;
