import React from "react";

export default function PreviewPhone({ bundle, products, selectedIds, toggleProduct }) {
  const subtotal = selectedIds.reduce((sum, id) => {
    const found = products.find((p) => p.id === id);
    return sum + (found ? found.price : 0);
  }, 0);

  const isUnlocked = selectedIds.length >= bundle.minItems;
  const finalPrice = isUnlocked ? Math.round(subtotal * (1 - bundle.discountPercent / 100)) : subtotal;
  const progress = Math.min((selectedIds.length / bundle.minItems) * 100, 100);

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm flex flex-col items-center">
      <span className="text-xs font-bold text-slate-400 mb-3">معاينة حية لمتجرك (جرّب الضغط على المنتجات)</span>
      <div className="w-full max-w-[320px] border-4 border-slate-800 rounded-[32px] bg-slate-50 overflow-hidden shadow-lg">
        <div className="bg-white p-4 border-b border-slate-100">
          <h3 className="font-bold text-sm text-center text-slate-900">{bundle.title}</h3>
          <div className="mt-2">
            <div className="flex justify-between text-[11px] font-bold mb-1">
              <span className={isUnlocked ? "text-emerald-700" : "text-slate-500"}>
                {isUnlocked ? "🎉 مبروك! تفعّل الخصم" : "اخترت " + selectedIds.length + " من " + bundle.minItems + " منتجات"}
              </span>
              <span>{bundle.discountPercent}% خصم</span>
            </div>
            <div className="w-full h-2 bg-slate-200 rounded-full overflow-hidden">
              <div className="h-full transition-all duration-300" style={{ width: progress + "%", backgroundColor: bundle.buttonColor }} />
            </div>
          </div>
        </div>

        <div className="p-3 grid grid-cols-2 gap-2.5 max-h-[210px] overflow-y-auto">
          {products.map((prod) => {
            const active = selectedIds.includes(prod.id);
            return (
              <div
                key={prod.id}
                onClick={() => toggleProduct(prod.id)}
                className={"p-2.5 rounded-xl border text-center cursor-pointer transition bg-white " + (active ? "border-emerald-700 ring-2 ring-emerald-700/20" : "border-slate-200")}
              >
                <div className="text-2xl mb-1">{prod.img}</div>
                <div className="text-xs font-bold text-slate-800 truncate">{prod.name}</div>
                <div className="text-[11px] text-slate-500 mt-0.5">{prod.price} ر.س</div>
                <div
                  className="mt-2 py-1 rounded-lg text-[11px] font-bold"
                  style={{ backgroundColor: active ? bundle.buttonColor : "#f1f5f9", color: active ? "#fff" : "#334155" }}
                >
                  {active ? "✓ محدد" : "+ أضف"}
                </div>
              </div>
            );
          })}
        </div>

        <div className="bg-white p-3 border-t border-slate-200">
          <div className="flex justify-between items-center text-xs mb-2">
            <span className="text-slate-500">الإجمالي:</span>
            <div>
              {isUnlocked && <span className="line-through text-slate-400 ml-2">{subtotal} ر.س</span>}
              <strong className="text-sm text-slate-900">{finalPrice} ر.س</strong>
            </div>
          </div>
          <button style={{ backgroundColor: isUnlocked ? bundle.buttonColor : "#94a3b8" }} className="w-full py-2.5 rounded-xl text-white font-bold text-xs transition">
            {isUnlocked ? "أضف الباقة للسلة" : "أضف " + (bundle.minItems - selectedIds.length) + " منتجات للإكمال"}
          </button>
        </div>
      </div>
    </div>
  );
}
