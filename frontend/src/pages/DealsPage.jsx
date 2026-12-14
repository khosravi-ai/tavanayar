import { useEffect, useState } from "react";
import {
  FileText,
  PlusCircle,
  Upload,
  CheckCircle2,
  AlertCircle,
  Clock,
  Camera,
} from "lucide-react";
import api from "../services/api";

const STATUS_MAP = {
  pending: {
    label: "در انتظار بررسی مالی",
    cls: "bg-amber-500/15 text-amber-300 border-amber-500/30",
  },
  approved: {
    label: "تأیید نهایی شده",
    cls: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30",
  },
  defective: {
    label: "نقص مدرک",
    cls: "bg-rose-500/15 text-rose-300 border-rose-500/30",
  },
};

export default function DealsPage() {
  const [deals, setDeals] = useState([]);
  const [cars, setCars] = useState([]);
  const [docTypes, setDocTypes] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [message, setMessage] = useState({ type: "", text: "" });
  const [submitting, setSubmitting] = useState(false);

  const [form, setForm] = useState({
    car_mode: "catalog",
    car_id: "",
    manual_car_title: "",
    customer_name: "",
    customer_national_id: "",
    customer_phone: "",
    ownership: "tavana_khodro",
    sale_type: "non_corporate",
    deal_type: "normal",
    total_amount: "",
    manufacturer_deposit_amount: "",
  });

  const [uploadState, setUploadState] = useState({
    dealId: null,
    docType: "کپی کارت ملی",
    file: null,
  });

  const loadData = async () => {
    const [dealsRes, carsRes, docRes] = await Promise.all([
      api.get("/deals"),
      api.get("/cars/catalog"),
      api.get("/deals/doc-types"),
    ]);
    setDeals(dealsRes.data);
    setCars(carsRes.data);
    setDocTypes(docRes.data.doc_types);
  };

  useEffect(() => {
    loadData().catch(() =>
      setMessage({ type: "error", text: "خطا در دریافت لیست معاملات." })
    );
  }, []);

  const handleCreateDeal = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setMessage({ type: "", text: "" });

    try {
      const payload = {
        car_id:
          form.car_mode === "catalog" && form.car_id ? Number(form.car_id) : null,
        manual_car_title: form.car_mode === "manual" ? form.manual_car_title : null,
        customer_name: form.customer_name,
        customer_national_id: form.customer_national_id || null,
        customer_phone: form.customer_phone,
        ownership: form.ownership,
        sale_type: form.sale_type,
        deal_type: form.deal_type,
        total_amount: Number(form.total_amount),
        manufacturer_deposit_amount:
          form.deal_type === "solh" ? Number(form.manufacturer_deposit_amount) : null,
      };
      await api.post("/deals", payload);
      setMessage({
        type: "success",
        text: "پرونده معامله ثبت شد. اکنون می‌توانید مدارک آن را آپلود کنید.",
      });
      setShowForm(false);
      setForm({
        car_mode: "catalog",
        car_id: "",
        manual_car_title: "",
        customer_name: "",
        customer_national_id: "",
        customer_phone: "",
        ownership: "tavana_khodro",
        sale_type: "non_corporate",
        deal_type: "normal",
        total_amount: "",
        manufacturer_deposit_amount: "",
      });
      await loadData();
    } catch (err) {
      setMessage({
        type: "error",
        text: err.response?.data?.detail || "خطا در ثبت معامله.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleUploadDoc = async (e) => {
    e.preventDefault();
    if (!uploadState.dealId || !uploadState.file) return;
    setSubmitting(true);
    try {
      const fd = new FormData();
      fd.append("doc_type", uploadState.docType);
      fd.append("file", uploadState.file);
      await api.post(`/deals/${uploadState.dealId}/documents`, fd, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      setMessage({
        type: "success",
        text: "مدرک با موفقیت فشرده‌سازی و در پرونده ثبت شد.",
      });
      setUploadState({ dealId: null, docType: "کپی کارت ملی", file: null });
      await loadData();
    } catch (err) {
      setMessage({
        type: "error",
        text: err.response?.data?.detail || "خطا در آپلود مدرک.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-6 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-white">پرونده‌های فروش شعبه</h1>
          <p className="text-xs text-slate-400 mt-1">
            ثبت معامله، ارسال دیجیتال مدارک به واحد مالی و پیگیری وضعیت تأیید
          </p>
        </div>
        <button
          onClick={() => setShowForm((s) => !s)}
          className="px-4 py-2.5 rounded-xl bg-teal-500 hover:bg-teal-400 text-slate-950 font-bold text-sm flex items-center gap-1.5 transition"
        >
          <PlusCircle className="w-4 h-4" />
          <span>{showForm ? "بستن فرم" : "ثبت معامله جدید"}</span>
        </button>
      </div>

      {message.text && (
        <div
          className={`flex items-center gap-2 rounded-xl px-4 py-3 text-sm border ${
            message.type === "success"
              ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-300"
              : "bg-rose-500/10 border-rose-500/30 text-rose-300"
          }`}
        >
          {message.type === "success" ? (
            <CheckCircle2 className="w-4 h-4 shrink-0" />
          ) : (
            <AlertCircle className="w-4 h-4 shrink-0" />
          )}
          <span>{message.text}</span>
        </div>
      )}

      {showForm && (
        <form
          onSubmit={handleCreateDeal}
          className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4"
        >
          <div className="flex gap-3 text-xs">
            <button
              type="button"
              onClick={() => setForm({ ...form, car_mode: "catalog" })}
              className={`px-3 py-1.5 rounded-lg ${
                form.car_mode === "catalog"
                  ? "bg-teal-500/20 text-teal-300 border border-teal-500/40"
                  : "bg-slate-800 text-slate-400"
              }`}
            >
              انتخاب خودرو از کاتالوگ
            </button>
            <button
              type="button"
              onClick={() => setForm({ ...form, car_mode: "manual" })}
              className={`px-3 py-1.5 rounded-lg ${
                form.car_mode === "manual"
                  ? "bg-teal-500/20 text-teal-300 border border-teal-500/40"
                  : "bg-slate-800 text-slate-400"
              }`}
            >
              ورود دستی مشخصات خودرو
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {form.car_mode === "catalog" ? (
              <div className="sm:col-span-2 lg:col-span-3">
                <label className="block text-xs text-slate-400 mb-1">خودرو *</label>
                <select
                  required
                  value={form.car_id}
                  onChange={(e) => setForm({ ...form, car_id: e.target.value })}
                  className="w-full rounded-xl bg-slate-950 border border-slate-700 px-3 py-2.5 text-sm"
                >
                  <option value="">انتخاب خودرو...</option>
                  {cars.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.brand} {c.model} ({c.year}) - {c.price.toLocaleString("fa-IR")}{" "}
                      تومان
                    </option>
                  ))}
                </select>
              </div>
            ) : (
              <div className="sm:col-span-2 lg:col-span-3">
                <label className="block text-xs text-slate-400 mb-1">
                  عنوان خودرو (ورود دستی) *
                </label>
                <input
                  type="text"
                  required
                  value={form.manual_car_title}
                  onChange={(e) =>
                    setForm({ ...form, manual_car_title: e.target.value })
                  }
                  placeholder="مثال: تویوتا کرولا کراس 2024 سفید"
                  className="w-full rounded-xl bg-slate-950 border border-slate-700 px-3 py-2.5 text-sm"
                />
              </div>
            )}

            <div>
              <label className="block text-xs text-slate-400 mb-1">
                نام و نام خانوادگی خریدار *
              </label>
              <input
                type="text"
                required
                value={form.customer_name}
                onChange={(e) => setForm({ ...form, customer_name: e.target.value })}
                className="w-full rounded-xl bg-slate-950 border border-slate-700 px-3 py-2.5 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs text-slate-400 mb-1">کد ملی خریدار</label>
              <input
                type="text"
                dir="ltr"
                value={form.customer_national_id}
                onChange={(e) =>
                  setForm({ ...form, customer_national_id: e.target.value })
                }
                className="w-full rounded-xl bg-slate-950 border border-slate-700 px-3 py-2.5 text-sm text-left"
              />
            </div>

            <div>
              <label className="block text-xs text-slate-400 mb-1">
                شماره تماس خریدار *
              </label>
              <input
                type="text"
                dir="ltr"
                required
                value={form.customer_phone}
                onChange={(e) => setForm({ ...form, customer_phone: e.target.value })}
                className="w-full rounded-xl bg-slate-950 border border-slate-700 px-3 py-2.5 text-sm text-left"
              />
            </div>

            <div>
              <label className="block text-xs text-slate-400 mb-1">
                پرونده به نام (پیش‌فرض توانا خودرو)
              </label>
              <select
                value={form.ownership}
                onChange={(e) => setForm({ ...form, ownership: e.target.value })}
                className="w-full rounded-xl bg-slate-950 border border-slate-700 px-3 py-2.5 text-sm"
              >
                <option value="tavana_khodro">توانا خودرو (حقوقی)</option>
                <option value="ghasempour">آقای قاسم‌پور (حقیقی)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs text-slate-400 mb-1">نوع فروش</label>
              <select
                value={form.sale_type}
                onChange={(e) => setForm({ ...form, sale_type: e.target.value })}
                className="w-full rounded-xl bg-slate-950 border border-slate-700 px-3 py-2.5 text-sm"
              >
                <option value="non_corporate">غیرسازمانی</option>
                <option value="corporate">سازمانی</option>
                <option value="leasing">لیزینگ</option>
                <option value="voucher">حواله</option>
              </select>
            </div>

            <div>
              <label className="block text-xs text-slate-400 mb-1">نوع معامله</label>
              <select
                value={form.deal_type}
                onChange={(e) => setForm({ ...form, deal_type: e.target.value })}
                className="w-full rounded-xl bg-slate-950 border border-slate-700 px-3 py-2.5 text-sm"
              >
                <option value="normal">عادی</option>
                <option value="solh">صلح</option>
              </select>
            </div>

            <div>
              <label className="block text-xs text-slate-400 mb-1">
                مبلغ کل معامله (تومان) *
              </label>
              <input
                type="number"
                required
                value={form.total_amount}
                onChange={(e) => setForm({ ...form, total_amount: e.target.value })}
                className="w-full rounded-xl bg-slate-950 border border-slate-700 px-3 py-2.5 text-sm"
              />
            </div>

            {form.deal_type === "solh" && (
              <div>
                <label className="block text-xs text-amber-300 mb-1">
                  مبلغ واریزی به شرکت مادر / خودروساز (تومان) *
                </label>
                <input
                  type="number"
                  required
                  value={form.manufacturer_deposit_amount}
                  onChange={(e) =>
                    setForm({ ...form, manufacturer_deposit_amount: e.target.value })
                  }
                  className="w-full rounded-xl bg-slate-950 border border-amber-500/40 px-3 py-2.5 text-sm"
                />
              </div>
            )}
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="px-6 py-2.5 rounded-xl bg-teal-500 hover:bg-teal-400 text-slate-950 font-bold text-sm"
          >
            {submitting ? "در حال ثبت..." : "ثبت پرونده معامله"}
          </button>
        </form>
      )}

      <div className="space-y-4">
        {deals.length === 0 ? (
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-10 text-center text-slate-400 text-sm">
            هنوز پرونده فروشی برای شعبه شما ثبت نشده است.
          </div>
        ) : (
          deals.map((deal) => (
            <div
              key={deal.id}
              className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <FileText className="w-4 h-4 text-teal-400" />
                    <h3 className="font-bold text-white">
                      پرونده #{deal.id} — {deal.car_title}
                    </h3>
                  </div>
                  <p className="text-xs text-slate-400 mt-1">
                    خریدار: {deal.customer_name} ({deal.customer_phone}) •{" "}
                    {deal.ownership === "tavana_khodro"
                      ? "توانا خودرو"
                      : "آقای قاسم‌پور"}{" "}
                    • {deal.deal_type === "solh" ? "معامله صلح" : "معامله عادی"}
                  </p>
                </div>

                <span
                  className={`text-xs px-3 py-1 rounded-lg border font-medium ${
                    STATUS_MAP[deal.status].cls
                  }`}
                >
                  {STATUS_MAP[deal.status].label}
                </span>
              </div>

              {deal.status === "defective" && deal.defect_reason && (
                <div className="bg-rose-500/10 border border-rose-500/30 rounded-xl p-3 text-xs text-rose-200">
                  <strong>علت نقص اعلام‌شده توسط حسابداری:</strong> {deal.defect_reason}
                </div>
              )}

              <div className="pt-3 border-t border-slate-800 flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap gap-2">
                  {deal.documents.length === 0 ? (
                    <span className="text-xs text-slate-500 flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5" /> هنوز مدرکی آپلود نشده است
                    </span>
                  ) : (
                    deal.documents.map((doc) => (
                      <span
                        key={doc.id}
                        className="text-xs px-2.5 py-1 rounded-lg bg-slate-800 text-teal-300"
                      >
                        ✓ {doc.doc_type}
                      </span>
                    ))
                  )}
                </div>

                <button
                  onClick={() =>
                    setUploadState({
                      dealId: deal.id,
                      docType: docTypes[0] || "کپی کارت ملی",
                      file: null,
                    })
                  }
                  className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-white flex items-center gap-1.5"
                >
                  <Camera className="w-4 h-4 text-teal-400" />
                  <span>آپلود / عکس‌برداری مدرک</span>
                </button>
              </div>

              {uploadState.dealId === deal.id && (
                <form
                  onSubmit={handleUploadDoc}
                  className="bg-slate-950 border border-slate-800 rounded-xl p-3.5 flex flex-wrap items-center gap-3"
                >
                  <select
                    value={uploadState.docType}
                    onChange={(e) =>
                      setUploadState({ ...uploadState, docType: e.target.value })
                    }
                    className="rounded-lg bg-slate-900 border border-slate-700 px-3 py-2 text-xs"
                  >
                    {docTypes.map((dt) => (
                      <option key={dt} value={dt}>
                        {dt}
                      </option>
                    ))}
                  </select>

                  <input
                    type="file"
                    accept="image/*"
                    capture="environment"
                    required
                    onChange={(e) =>
                      setUploadState({
                        ...uploadState,
                        file: e.target.files?.[0] || null,
                      })
                    }
                    className="text-xs text-slate-300 flex-1"
                  />

                  <button
                    type="submit"
                    disabled={submitting}
                    className="px-4 py-2 rounded-lg bg-teal-500 text-slate-950 font-bold text-xs flex items-center gap-1"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    <span>ارسال مدرک</span>
                  </button>
                </form>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
