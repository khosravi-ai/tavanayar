import { useEffect, useState } from "react";
import { CheckCircle, XCircle, ZoomIn, X, FileCheck2 } from "lucide-react";
import api, { API_ORIGIN } from "../services/api";

export default function AccountingPage() {
  const [deals, setDeals] = useState([]);
  const [ownershipFilter, setOwnershipFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("");
  const [zoomImage, setZoomImage] = useState(null);
  const [defectModal, setDefectModal] = useState({ dealId: null, reason: "" });

  const loadDeals = async () => {
    const params = {};
    if (ownershipFilter !== "all") params.ownership = ownershipFilter;
    if (statusFilter) params.status_filter = statusFilter;
    const { data } = await api.get("/deals", { params });
    setDeals(data);
  };

  useEffect(() => {
    loadDeals();
  }, [ownershipFilter, statusFilter]);

  const handleApprove = async (dealId) => {
    await api.patch(`/deals/${dealId}/review`, { status: "approved" });
    await loadDeals();
  };

  const handleDefectSubmit = async (e) => {
    e.preventDefault();
    await api.patch(`/deals/${defectModal.dealId}/review`, {
      status: "defective",
      defect_reason: defectModal.reason,
    });
    setDefectModal({ dealId: null, reason: "" });
    await loadDeals();
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-6 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-2.5">
          <FileCheck2 className="w-6 h-6 text-teal-400" />
          <div>
            <h1 className="text-xl font-bold text-white">کارتابل حسابداری فروش</h1>
            <p className="text-xs text-slate-400">
              تفکیک پرونده‌های توانا خودرو (حقوقی) و آقای قاسم‌پور (حقیقی)
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {[
            { id: "all", label: "همه پرونده‌ها" },
            { id: "tavana_khodro", label: "توانا خودرو (حقوقی)" },
            { id: "ghasempour", label: "آقای قاسم‌پور (حقیقی)" },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setOwnershipFilter(tab.id)}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold transition ${
                ownershipFilter === tab.id
                  ? "bg-teal-500 text-slate-950"
                  : "bg-slate-900 border border-slate-800 text-slate-300"
              }`}
            >
              {tab.label}
            </button>
          ))}

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-xl bg-slate-900 border border-slate-800 px-3 py-2 text-xs text-slate-200"
          >
            <option value="">همه وضعیت‌ها</option>
            <option value="pending">در انتظار بررسی</option>
            <option value="approved">تأیید نهایی</option>
            <option value="defective">نقص مدرک</option>
          </select>
        </div>
      </div>

      <div className="space-y-4">
        {deals.length === 0 ? (
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-12 text-center text-slate-400 text-sm">
            پرونده‌ای با فیلتر انتخابی یافت نشد.
          </div>
        ) : (
          deals.map((deal) => (
            <div
              key={deal.id}
              className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h3 className="font-bold text-white text-base">
                    پرونده #{deal.id} — {deal.car_title}
                  </h3>
                  <p className="text-xs text-slate-400 mt-1">
                    شعبه: <strong className="text-slate-200">{deal.branch_name}</strong>{" "}
                    • کارشناس: {deal.sales_agent_name} • خریدار: {deal.customer_name} (
                    {deal.customer_phone})
                  </p>
                  <p className="text-xs text-teal-400 mt-1 font-semibold">
                    مبلغ کل: {deal.total_amount.toLocaleString("fa-IR")} تومان
                    {deal.deal_type === "solh" &&
                      deal.manufacturer_deposit_amount != null && (
                        <span className="text-amber-300 mr-3">
                          | واریزی شرکت مادر (صلح):{" "}
                          {deal.manufacturer_deposit_amount.toLocaleString("fa-IR")} تومان
                        </span>
                      )}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleApprove(deal.id)}
                    className="px-3.5 py-2 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/30 text-emerald-300 text-xs font-bold flex items-center gap-1.5"
                  >
                    <CheckCircle className="w-4 h-4" />
                    <span>تأیید نهایی</span>
                  </button>
                  <button
                    onClick={() =>
                      setDefectModal({
                        dealId: deal.id,
                        reason: deal.defect_reason || "",
                      })
                    }
                    className="px-3.5 py-2 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/30 text-rose-300 text-xs font-bold flex items-center gap-1.5"
                  >
                    <XCircle className="w-4 h-4" />
                    <span>اعلام نقص مدرک</span>
                  </button>
                </div>
              </div>

              {deal.status === "defective" && deal.defect_reason && (
                <div className="bg-rose-500/10 border border-rose-500/30 rounded-xl p-3 text-xs text-rose-200">
                  <strong>علت نقص ثبت‌شده:</strong> {deal.defect_reason}
                </div>
              )}

              <div className="pt-3 border-t border-slate-800">
                <p className="text-xs text-slate-400 mb-2">مدارک پیوست‌شده:</p>
                {deal.documents.length === 0 ? (
                  <span className="text-xs text-slate-500">
                    مدرکی بارگذاری نشده است.
                  </span>
                ) : (
                  <div className="flex flex-wrap gap-3">
                    {deal.documents.map((doc) => (
                      <button
                        key={doc.id}
                        onClick={() =>
                          setZoomImage({
                            url: `${API_ORIGIN}${doc.file_path}`,
                            title: `${doc.doc_type} - پرونده #${deal.id}`,
                          })
                        }
                        className="group relative w-28 h-24 rounded-xl overflow-hidden border border-slate-700 bg-slate-950"
                      >
                        <img
                          src={`${API_ORIGIN}${doc.file_path}`}
                          alt={doc.doc_type}
                          className="w-full h-full object-cover group-hover:scale-105 transition"
                        />
                        <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 flex items-center justify-center transition">
                          <ZoomIn className="w-5 h-5 text-white" />
                        </div>
                        <span className="absolute bottom-0 inset-x-0 bg-black/75 text-[10px] text-white py-1 truncate px-1">
                          {doc.doc_type}
                        </span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ))
        )}
      </div>

      {zoomImage && (
        <div
          onClick={() => setZoomImage(null)}
          className="fixed inset-0 z-50 bg-black/85 flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="max-w-4xl w-full bg-slate-900 border border-slate-700 rounded-2xl p-4 space-y-3"
          >
            <div className="flex items-center justify-between">
              <span className="text-sm font-bold text-white">{zoomImage.title}</span>
              <button onClick={() => setZoomImage(null)}>
                <X className="w-5 h-5 text-slate-400" />
              </button>
            </div>
            <div className="max-h-[75vh] overflow-auto rounded-xl bg-black flex justify-center">
              <img
                src={zoomImage.url}
                alt={zoomImage.title}
                className="max-w-full object-contain"
              />
            </div>
          </div>
        </div>
      )}

      {defectModal.dealId && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
          <form
            onSubmit={handleDefectSubmit}
            className="w-full max-w-md bg-slate-900 border border-slate-700 rounded-2xl p-5 space-y-4"
          >
            <h3 className="font-bold text-white text-sm">
              ثبت علت نقص مدرک (پرونده #{defectModal.dealId})
            </h3>
            <textarea
              required
              rows={3}
              value={defectModal.reason}
              onChange={(e) =>
                setDefectModal({ ...defectModal, reason: e.target.value })
              }
              placeholder="مثال: تصویر فیش واریزی ناخوانا است / کپی پشت کارت ملی ارسال نشده"
              className="w-full rounded-xl bg-slate-950 border border-slate-700 p-3 text-sm text-white"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setDefectModal({ dealId: null, reason: "" })}
                className="px-4 py-2 rounded-xl bg-slate-800 text-xs text-slate-300"
              >
                انصراف
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-rose-500 text-white font-bold text-xs"
              >
                ثبت نقص مدرک
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
