import { useEffect, useState } from "react";
import {
  ArrowRight,
  Monitor,
  EyeOff,
  PhoneCall,
  Building2,
  ClipboardCheck,
  ShieldAlert,
  Car,
} from "lucide-react";
import api, { API_ORIGIN } from "../services/api";

export default function CarDetailPage({ carId, onBack, presentationMode, setPresentationMode }) {
  const [car, setCar] = useState(null);
  const [activeImage, setActiveImage] = useState(null);

  useEffect(() => {
    api.get(`/cars/${carId}`).then((res) => {
      setCar(res.data);
      if (res.data.images?.length > 0) {
        setActiveImage(res.data.images[0].file_path);
      }
    });
  }, [carId]);

  if (!car) {
    return (
      <div className="max-w-5xl mx-auto p-8 text-center text-slate-400">
        در حال بارگذاری جزئیات خودرو...
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-6 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-900 border border-slate-800 rounded-2xl p-3.5">
        {!presentationMode ? (
          <button
            onClick={onBack}
            className="flex items-center gap-1.5 text-sm text-slate-300 hover:text-white"
          >
            <ArrowRight className="w-4 h-4" />
            <span>بازگشت به کاتالوگ</span>
          </button>
        ) : (
          <div className="flex items-center gap-2 text-teal-400 font-bold text-sm">
            <Car className="w-5 h-5" />
            <span>مشخصات خودرو — مجموعه قاسم‌پور</span>
          </div>
        )}

        <button
          onClick={() => setPresentationMode((prev) => !prev)}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold transition ${
            presentationMode
              ? "bg-amber-500 text-slate-950 shadow-lg shadow-amber-500/20"
              : "bg-teal-500 text-slate-950 hover:bg-teal-400"
          }`}
        >
          {presentationMode ? (
            <>
              <EyeOff className="w-4 h-4" />
              <span>خروج از حالت نمایش به مشتری</span>
            </>
          ) : (
            <>
              <Monitor className="w-4 h-4" />
              <span>حالت نمایش به مشتری</span>
            </>
          )}
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 space-y-3">
          <div className="aspect-[16/10] bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden flex items-center justify-center">
            {activeImage ? (
              <img
                src={`${API_ORIGIN}${activeImage}`}
                alt={`${car.brand} ${car.model}`}
                className="w-full h-full object-cover"
              />
            ) : (
              <Car className="w-16 h-16 text-slate-700" />
            )}
          </div>

          {car.images?.length > 1 && (
            <div className="flex gap-2 overflow-x-auto pb-1">
              {car.images.map((img) => (
                <button
                  key={img.id}
                  onClick={() => setActiveImage(img.file_path)}
                  className={`w-20 h-16 shrink-0 rounded-xl overflow-hidden border-2 transition ${
                    activeImage === img.file_path
                      ? "border-teal-400"
                      : "border-slate-800 opacity-70 hover:opacity-100"
                  }`}
                >
                  <img
                    src={`${API_ORIGIN}${img.file_path}`}
                    alt="thumbnail"
                    className="w-full h-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}

          {car.public_description && (
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
              <h3 className="font-bold text-sm text-white mb-2">توضیحات خودرو</h3>
              <p className="text-sm text-slate-300 leading-relaxed whitespace-pre-line">
                {car.public_description}
              </p>
            </div>
          )}
        </div>

        <div className="lg:col-span-5 space-y-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4">
            <div>
              <h1 className="text-2xl font-bold text-white">
                {car.brand} - {car.model}
              </h1>
              <p className="text-2xl font-extrabold text-teal-400 mt-2">
                {car.price.toLocaleString("fa-IR")} تومان
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3 pt-3 border-t border-slate-800 text-sm">
              <div className="bg-slate-950/70 p-3 rounded-xl">
                <span className="text-xs text-slate-400 block">سال ساخت</span>
                <span className="font-semibold text-white">{car.year}</span>
              </div>
              <div className="bg-slate-950/70 p-3 rounded-xl">
                <span className="text-xs text-slate-400 block">کارکرد</span>
                <span className="font-semibold text-white">
                  {car.mileage.toLocaleString("fa-IR")} کیلومتر
                </span>
              </div>
              <div className="bg-slate-950/70 p-3 rounded-xl">
                <span className="text-xs text-slate-400 block">رنگ</span>
                <span className="font-semibold text-white">
                  {car.color || "ثبت نشده"}
                </span>
              </div>
              <div className="bg-slate-950/70 p-3 rounded-xl">
                <span className="text-xs text-slate-400 block">وضعیت موجودی</span>
                <span className="font-semibold text-emerald-400">
                  {car.status === "available"
                    ? "موجود"
                    : car.status === "in_negotiation"
                    ? "در حال معامله"
                    : "فروخته شد"}
                </span>
              </div>
            </div>
          </div>

          {car.inspection && (
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-3">
              <div className="flex items-center gap-2 text-teal-400 font-bold text-sm">
                <ClipboardCheck className="w-5 h-5" />
                <span>گزارش کارشناسی فنی</span>
              </div>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-slate-400">بدنه:</span>
                  <span className="text-white">{car.inspection.body_status}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">شاسی:</span>
                  <span className="text-white">{car.inspection.chassis_status}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">موتور و گیربکس:</span>
                  <span className="text-white">
                    {car.inspection.engine_gearbox_status}
                  </span>
                </div>
                {car.inspection.notes && (
                  <p className="text-xs text-slate-300 pt-2 border-t border-slate-800">
                    {car.inspection.notes}
                  </p>
                )}
              </div>
              {car.inspection.report_image_path && (
                <a
                  href={`${API_ORIGIN}${car.inspection.report_image_path}`}
                  target="_blank"
                  rel="noreferrer"
                  className="block text-center text-xs text-teal-400 hover:underline pt-2"
                >
                  مشاهده تصویر برگه کارشناسی
                </a>
              )}
            </div>
          )}

          {!presentationMode && (
            <>
              <div className="bg-slate-900 border border-teal-500/30 rounded-2xl p-5 space-y-3">
                <div className="flex items-center gap-2 text-teal-400 font-bold text-sm">
                  <Building2 className="w-5 h-5" />
                  <span>اطلاعات تماس مستقیم شعبه مبدأ (نمای داخلی)</span>
                </div>
                <div className="text-sm space-y-1.5">
                  <p className="text-slate-300">
                    شعبه: <strong className="text-white">{car.branch_name}</strong>{" "}
                    {car.branch_city ? `(${car.branch_city})` : ""}
                  </p>
                  <p className="text-slate-300">
                    مسئول خودرو:{" "}
                    <strong className="text-white">{car.responsible_user_name}</strong>
                  </p>
                </div>
                <div className="flex flex-wrap gap-2 pt-2">
                  {car.responsible_user_phone && (
                    <a
                      href={`tel:${car.responsible_user_phone}`}
                      className="flex-1 flex items-center justify-center gap-2 bg-teal-500 hover:bg-teal-400 text-slate-950 font-bold text-xs py-2.5 rounded-xl transition"
                    >
                      <PhoneCall className="w-4 h-4" />
                      <span dir="ltr">{car.responsible_user_phone}</span>
                    </a>
                  )}
                  {car.branch_phone && (
                    <a
                      href={`tel:${car.branch_phone}`}
                      className="flex-1 flex items-center justify-center gap-2 bg-slate-800 hover:bg-slate-700 text-white font-semibold text-xs py-2.5 rounded-xl transition"
                    >
                      <PhoneCall className="w-4 h-4 text-teal-400" />
                      <span dir="ltr">{car.branch_phone}</span>
                    </a>
                  )}
                </div>
              </div>

              {(car.consignment_owner_phone || car.internal_notes) && (
                <div className="bg-amber-500/10 border border-amber-500/30 rounded-2xl p-4 space-y-2 text-sm">
                  <div className="flex items-center gap-2 text-amber-300 font-bold text-xs">
                    <ShieldAlert className="w-4 h-4" />
                    <span>اطلاعات محرمانه داخلی (مخفی در حالت مشتری)</span>
                  </div>
                  {car.consignment_owner_phone && (
                    <p className="text-xs text-amber-200">
                      شماره مالک خودروی امانی:{" "}
                      <span dir="ltr" className="font-mono font-bold">
                        {car.consignment_owner_phone}
                      </span>
                    </p>
                  )}
                  {car.internal_notes && (
                    <p className="text-xs text-amber-100/90 whitespace-pre-line">
                      {car.internal_notes}
                    </p>
                  )}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
