import { useEffect, useState } from "react";
import {
  Car,
  PlusCircle,
  ClipboardCheck,
  ImagePlus,
  CheckCircle2,
  AlertCircle,
  X,
} from "lucide-react";
import api, { API_ORIGIN } from "../services/api";

const STATUS_BADGE = {
  available: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30",
  in_negotiation: "bg-amber-500/15 text-amber-300 border-amber-500/30",
  sold: "bg-rose-500/15 text-rose-300 border-rose-500/30",
};

export default function BranchPanelPage({ user }) {
  const [meta, setMeta] = useState(null);
  const [cars, setCars] = useState([]);
  const [activeTab, setActiveTab] = useState("list");
  const [message, setMessage] = useState({ type: "", text: "" });
  const [submitting, setSubmitting] = useState(false);

  const [form, setForm] = useState({
    brand: "",
    model: "",
    year: 1404,
    color: "",
    mileage: 0,
    price: "",
    ownership: "tavana_khodro",
    sale_type: "non_corporate",
    inventory_type: "physical",
    consignment_owner_phone: "",
    internal_notes: "",
    public_description: "",
    branch_id: "",
  });
  const [selectedImages, setSelectedImages] = useState([]);

  const [inspectCar, setInspectCar] = useState(null);
  const [inspectForm, setInspectForm] = useState({
    body_status: "",
    chassis_status: "",
    engine_gearbox_status: "",
    notes: "",
    report_image: null,
  });

  const loadData = async () => {
    const [metaRes, carsRes] = await Promise.all([
      api.get("/cars/meta"),
      api.get("/cars/my-branch"),
    ]);
    setMeta(metaRes.data);
    setCars(carsRes.data);
  };

  useEffect(() => {
    loadData().catch(() =>
      setMessage({ type: "error", text: "خطا در دریافت اطلاعات خودروها." })
    );
  }, []);

  const handleCreateCar = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setMessage({ type: "", text: "" });

    try {
      const payload = {
        ...form,
        year: Number(form.year),
        mileage: Number(form.mileage || 0),
        price: Number(form.price),
        branch_id: form.branch_id ? Number(form.branch_id) : null,
      };
      const { data: createdCar } = await api.post("/cars", payload);

      if (selectedImages.length > 0) {
        const fd = new FormData();
        selectedImages.forEach((file) => fd.append("files", file));
        await api.post(`/cars/${createdCar.id}/images`, fd, {
          headers: { "Content-Type": "multipart/form-data" },
        });
      }

      setMessage({
        type: "success",
        text: "خودرو و تصاویر با موفقیت ثبت و فشرده‌سازی شدند.",
      });
      setForm({
        brand: "",
        model: "",
        year: 1404,
        color: "",
        mileage: 0,
        price: "",
        ownership: "tavana_khodro",
        sale_type: "non_corporate",
        inventory_type: "physical",
        consignment_owner_phone: "",
        internal_notes: "",
        public_description: "",
        branch_id: "",
      });
      setSelectedImages([]);
      await loadData();
      setActiveTab("list");
    } catch (err) {
      setMessage({
        type: "error",
        text: err.response?.data?.detail || "خطا در ثبت خودرو.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleStatusChange = async (carId, newStatus) => {
    try {
      await api.patch(`/cars/${carId}/status`, { status: newStatus });
      setCars((prev) =>
        prev.map((c) => (c.id === carId ? { ...c, status: newStatus } : c))
      );
      setMessage({ type: "success", text: "وضعیت موجودی خودرو به‌روزرسانی شد." });
    } catch (err) {
      setMessage({
        type: "error",
        text: err.response?.data?.detail || "خطا در تغییر وضعیت خودرو.",
      });
    }
  };

  const openInspectionModal = (car) => {
    setInspectCar(car);
    setInspectForm({
      body_status: car.inspection?.body_status || "",
      chassis_status: car.inspection?.chassis_status || "",
      engine_gearbox_status: car.inspection?.engine_gearbox_status || "",
      notes: car.inspection?.notes || "",
      report_image: null,
    });
  };

  const handleSaveInspection = async (e) => {
    e.preventDefault();
    if (!inspectCar) return;
    setSubmitting(true);
    try {
      const fd = new FormData();
      fd.append("body_status", inspectForm.body_status);
      fd.append("chassis_status", inspectForm.chassis_status);
      fd.append("engine_gearbox_status", inspectForm.engine_gearbox_status);
      if (inspectForm.notes) fd.append("notes", inspectForm.notes);
      if (inspectForm.report_image) {
        fd.append("report_image", inspectForm.report_image);
      }

      await api.put(`/cars/${inspectCar.id}/inspection`, fd, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      setInspectCar(null);
      setMessage({ type: "success", text: "گزارش کارشناسی فنی با موفقیت ثبت شد." });
      await loadData();
    } catch (err) {
      setMessage({
        type: "error",
        text: err.response?.data?.detail || "خطا در ثبت کارشناسی فنی.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const brandNames = meta ? Object.keys(meta.brands_models) : [];
  const modelOptions =
    form.brand && meta ? meta.brands_models[form.brand] || [] : [];

  return (
    <div className="max-w-7xl mx-auto px-4 py-6 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-white">مدیریت خودروهای شعبه</h1>
          <p className="text-xs text-slate-400 mt-1">
            ثبت خودرو، آپلود فشرده تصاویر WebP، کارشناسی فنی و تغییر وضعیت موجودی
          </p>
        </div>

        <div className="flex gap-2">
          <button
            onClick={() => setActiveTab("list")}
            className={`px-4 py-2.5 rounded-xl text-xs font-bold transition ${
              activeTab === "list"
                ? "bg-teal-500 text-slate-950"
                : "bg-slate-900 text-slate-300 border border-slate-800 hover:border-slate-700"
            }`}
          >
            خودروهای ثبت‌شده ({cars.length.toLocaleString("fa-IR")})
          </button>
          <button
            onClick={() => setActiveTab("create")}
            className={`px-4 py-2.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition ${
              activeTab === "create"
                ? "bg-teal-500 text-slate-950"
                : "bg-slate-900 text-slate-300 border border-slate-800 hover:border-slate-700"
            }`}
          >
            <PlusCircle className="w-4 h-4" />
            <span>ثبت خودروی جدید</span>
          </button>
        </div>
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

      {activeTab === "list" && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {cars.length === 0 ? (
            <div className="col-span-full bg-slate-900 border border-slate-800 rounded-2xl p-10 text-center text-slate-400">
              هنوز خودرویی ثبت نشده است. از دکمه «ثبت خودروی جدید» استفاده کنید.
            </div>
          ) : (
            cars.map((car) => {
              const cover = car.images?.[0]?.file_path;
              return (
                <div
                  key={car.id}
                  className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden flex flex-col"
                >
                  <div className="h-44 bg-slate-950 relative flex items-center justify-center">
                    {cover ? (
                      <img
                        src={`${API_ORIGIN}${cover}`}
                        alt={`${car.brand} ${car.model}`}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <Car className="w-12 h-12 text-slate-700" />
                    )}
                    <span
                      className={`absolute top-3 right-3 text-xs px-2.5 py-1 rounded-lg border font-medium ${
                        STATUS_BADGE[car.status]
                      }`}
                    >
                      {car.status === "available"
                        ? "موجود"
                        : car.status === "in_negotiation"
                        ? "در حال معامله"
                        : "فروخته شد"}
                    </span>
                  </div>

                  <div className="p-4 space-y-3 flex-1 flex flex-col justify-between">
                    <div>
                      <h3 className="font-bold text-white">
                        {car.brand} - {car.model}
                      </h3>
                      <p className="text-xs text-slate-400 mt-1">
                        سال {car.year} • کارکرد {car.mileage.toLocaleString("fa-IR")} کیلومتر •{" "}
                        {car.ownership === "tavana_khodro"
                          ? "توانا خودرو"
                          : "آقای قاسم‌پور"}
                      </p>
                      <p className="text-teal-400 font-bold mt-2">
                        {car.price.toLocaleString("fa-IR")} تومان
                      </p>
                    </div>

                    <div className="pt-3 border-t border-slate-800 space-y-2.5">
                      <select
                        value={car.status}
                        onChange={(e) => handleStatusChange(car.id, e.target.value)}
                        className="w-full rounded-xl bg-slate-950 border border-slate-700 px-3 py-2 text-xs text-slate-200 outline-none"
                      >
                        <option value="available">وضعیت: موجود</option>
                        <option value="in_negotiation">وضعیت: در حال معامله</option>
                        <option value="sold">وضعیت: فروخته شد</option>
                      </select>

                      <button
                        onClick={() => openInspectionModal(car)}
                        className="w-full rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-100 py-2 text-xs font-semibold flex items-center justify-center gap-1.5 transition"
                      >
                        <ClipboardCheck className="w-4 h-4 text-teal-400" />
                        <span>
                          {car.inspection ? "ویرایش کارشناسی فنی" : "ثبت کارشناسی فنی"}
                        </span>
                      </button>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      {activeTab === "create" && meta && (
        <form
          onSubmit={handleCreateCar}
          className="bg-slate-900 border border-slate-800 rounded-2xl p-5 sm:p-6 space-y-5"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {user.role === "executive_admin" && meta.branches?.length > 0 && (
              <div>
                <label className="block text-xs text-slate-400 mb-1.5">
                  شعبه خودرو *
                </label>
                <select
                  required
                  value={form.branch_id}
                  onChange={(e) => setForm({ ...form, branch_id: e.target.value })}
                  className="w-full rounded-xl bg-slate-950 border border-slate-700 px-3 py-2.5 text-sm"
                >
                  <option value="">انتخاب شعبه...</option>
                  {meta.branches.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.name} ({b.city})
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div>
              <label className="block text-xs text-slate-400 mb-1.5">برند خودرو *</label>
              <select
                required
                value={form.brand}
                onChange={(e) => setForm({ ...form, brand: e.target.value, model: "" })}
                className="w-full rounded-xl bg-slate-950 border border-slate-700 px-3 py-2.5 text-sm"
              >
                <option value="">انتخاب برند...</option>
                {brandNames.map((b) => (
                  <option key={b} value={b}>
                    {b}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs text-slate-400 mb-1.5">مدل خودرو *</label>
              <select
                required
                value={form.model}
                onChange={(e) => setForm({ ...form, model: e.target.value })}
                disabled={!form.brand}
                className="w-full rounded-xl bg-slate-950 border border-slate-700 px-3 py-2.5 text-sm disabled:opacity-50"
              >
                <option value="">انتخاب مدل...</option>
                {modelOptions.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs text-slate-400 mb-1.5">سال ساخت *</label>
              <input
                type="number"
                required
                value={form.year}
                onChange={(e) => setForm({ ...form, year: e.target.value })}
                className="w-full rounded-xl bg-slate-950 border border-slate-700 px-3 py-2.5 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs text-slate-400 mb-1.5">قیمت (تومان) *</label>
              <input
                type="number"
                required
                value={form.price}
                onChange={(e) => setForm({ ...form, price: e.target.value })}
                placeholder="مثال: 2450000000"
                className="w-full rounded-xl bg-slate-950 border border-slate-700 px-3 py-2.5 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs text-slate-400 mb-1.5">کارکرد (کیلومتر)</label>
              <input
                type="number"
                value={form.mileage}
                onChange={(e) => setForm({ ...form, mileage: e.target.value })}
                className="w-full rounded-xl bg-slate-950 border border-slate-700 px-3 py-2.5 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs text-slate-400 mb-1.5">رنگ</label>
              <input
                type="text"
                value={form.color}
                onChange={(e) => setForm({ ...form, color: e.target.value })}
                placeholder="سفید، مشکی..."
                className="w-full rounded-xl bg-slate-950 border border-slate-700 px-3 py-2.5 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs text-slate-400 mb-1.5">
                مالکیت (پیش‌فرض توانا خودرو)
              </label>
              <select
                value={form.ownership}
                onChange={(e) => setForm({ ...form, ownership: e.target.value })}
                className="w-full rounded-xl bg-slate-950 border border-slate-700 px-3 py-2.5 text-sm"
              >
                {meta.ownership_options.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs text-slate-400 mb-1.5">نوع فروش</label>
              <select
                value={form.sale_type}
                onChange={(e) => setForm({ ...form, sale_type: e.target.value })}
                className="w-full rounded-xl bg-slate-950 border border-slate-700 px-3 py-2.5 text-sm"
              >
                {meta.sale_type_options.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs text-slate-400 mb-1.5">نوع موجودی</label>
              <select
                value={form.inventory_type}
                onChange={(e) => setForm({ ...form, inventory_type: e.target.value })}
                className="w-full rounded-xl bg-slate-950 border border-slate-700 px-3 py-2.5 text-sm"
              >
                {meta.inventory_type_options.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {form.inventory_type === "consignment" && (
            <div>
              <label className="block text-xs text-amber-300 mb-1.5">
                شماره تماس مالک خودروی امانی (محرمانه داخلی)
              </label>
              <input
                type="text"
                dir="ltr"
                value={form.consignment_owner_phone}
                onChange={(e) =>
                  setForm({ ...form, consignment_owner_phone: e.target.value })
                }
                placeholder="0917..."
                className="w-full sm:w-1/3 rounded-xl bg-slate-950 border border-amber-500/40 px-3 py-2.5 text-sm text-left"
              />
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs text-slate-400 mb-1.5">
                توضیحات عمومی (قابل نمایش به مشتری)
              </label>
              <textarea
                rows={3}
                value={form.public_description}
                onChange={(e) =>
                  setForm({ ...form, public_description: e.target.value })
                }
                className="w-full rounded-xl bg-slate-950 border border-slate-700 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs text-amber-300 mb-1.5">
                یادداشت داخلی شعبه (در حالت مشتری مخفی می‌شود)
              </label>
              <textarea
                rows={3}
                value={form.internal_notes}
                onChange={(e) => setForm({ ...form, internal_notes: e.target.value })}
                className="w-full rounded-xl bg-slate-950 border border-amber-500/30 px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div className="border border-dashed border-slate-700 rounded-xl p-4">
            <label className="flex items-center gap-2 text-sm font-medium text-teal-400 cursor-pointer">
              <ImagePlus className="w-5 h-5" />
              <span>انتخاب تصاویر خودرو (فشرده‌سازی خودکار به WebP)</span>
              <input
                type="file"
                multiple
                accept="image/*"
                onChange={(e) => setSelectedImages(Array.from(e.target.files || []))}
                className="hidden"
              />
            </label>
            {selectedImages.length > 0 && (
              <p className="text-xs text-slate-400 mt-2">
                {selectedImages.length.toLocaleString("fa-IR")} تصویر انتخاب شد.
              </p>
            )}
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="px-6 py-3 rounded-xl bg-teal-500 hover:bg-teal-400 text-slate-950 font-bold text-sm transition disabled:opacity-60"
          >
            {submitting ? "در حال ثبت و فشرده‌سازی..." : "ثبت نهایی خودرو"}
          </button>
        </form>
      )}

      {inspectCar && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
          <form
            onSubmit={handleSaveInspection}
            className="w-full max-w-lg bg-slate-900 border border-slate-700 rounded-2xl p-6 space-y-4"
          >
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="font-bold text-white">
                کارشناسی فنی: {inspectCar.brand} {inspectCar.model}
              </h3>
              <button type="button" onClick={() => setInspectCar(null)}>
                <X className="w-5 h-5 text-slate-400" />
              </button>
            </div>

            <div>
              <label className="block text-xs text-slate-400 mb-1">وضعیت بدنه *</label>
              <input
                type="text"
                required
                value={inspectForm.body_status}
                onChange={(e) =>
                  setInspectForm({ ...inspectForm, body_status: e.target.value })
                }
                placeholder="مثال: بی‌رنگ، یک لکه رنگ گلگیر جلو"
                className="w-full rounded-xl bg-slate-950 border border-slate-700 px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs text-slate-400 mb-1">وضعیت شاسی *</label>
              <input
                type="text"
                required
                value={inspectForm.chassis_status}
                onChange={(e) =>
                  setInspectForm({ ...inspectForm, chassis_status: e.target.value })
                }
                placeholder="مثال: سالم و پلمپ"
                className="w-full rounded-xl bg-slate-950 border border-slate-700 px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs text-slate-400 mb-1">
                وضعیت موتور و گیربکس *
              </label>
              <input
                type="text"
                required
                value={inspectForm.engine_gearbox_status}
                onChange={(e) =>
                  setInspectForm({
                    ...inspectForm,
                    engine_gearbox_status: e.target.value,
                  })
                }
                placeholder="مثال: کاملاً سالم بدون خطا"
                className="w-full rounded-xl bg-slate-950 border border-slate-700 px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs text-slate-400 mb-1">توضیحات تکمیلی</label>
              <textarea
                rows={2}
                value={inspectForm.notes}
                onChange={(e) =>
                  setInspectForm({ ...inspectForm, notes: e.target.value })
                }
                className="w-full rounded-xl bg-slate-950 border border-slate-700 px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs text-slate-400 mb-1">
                آپلود تصویر برگه کارشناسی (اختیاری)
              </label>
              <input
                type="file"
                accept="image/*"
                onChange={(e) =>
                  setInspectForm({
                    ...inspectForm,
                    report_image: e.target.files?.[0] || null,
                  })
                }
                className="text-xs text-slate-300"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setInspectCar(null)}
                className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 text-sm"
              >
                انصراف
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="px-5 py-2 rounded-xl bg-teal-500 text-slate-950 font-bold text-sm"
              >
                {submitting ? "در حال ذخیره..." : "ذخیره کارشناسی"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
