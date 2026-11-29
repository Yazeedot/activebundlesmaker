import "./styles.css";
import React, { useState, useEffect } from "react";

const API_URL = "https://supabase.co";
const SUPABASE_PUBLISHABLE_KEY =
  "sb_publishable_6A2eJdadepDwJ6avyuF8SA_HHKkDJxR";

export default function App() {
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");
  const [merchant, setMerchant] = useState(null);
  const [products, setProducts] = useState([]);
  const [type, setType] = useState("quantity_discount");
  const [input, setInput] = useState("");
  const [msgs, setMsgs] = useState([
    {
      role: "ai",
      text: "أهلاً بك! تم تحميل منتجات متجرك الحقيقية. اختر نوع الباقة واكتب عرضك.",
    },
  ]);
  const [selected, setSelected] = useState([]);
  const [showProfit, setShowProfit] = useState(false);
  const [profit, setProfit] = useState({ shipping: 0, cac: 0, margin: 20 });
  const [bundle, setBundle] = useState({
    title: "صمّم باقتك ووفّر 20%",
    discount: 20,
    min: 3,
    active: true,
    color: "#004d3d",
  });

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const token = params.get("token");

    if (!token) {
      setErrorMsg("وصول غير مصرح: يرجى فتح التطبيق من داخل لوحة تحكم سلة.");
      setLoading(false);
      return;
    }

    fetch(API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        apikey: SUPABASE_PUBLISHABLE_KEY,
      },
      body: JSON.stringify({ token }),
    })
      .then((res) => res.json())
      .then((data) => {
        if (data.error) {
          setErrorMsg(data.error);
        } else if (data.merchant) {
          setMerchant(data.merchant);
          setProfit({
            shipping: data.merchant.avg_shipping_cost || 0,
            cac: data.merchant.cac_cost || 0,
            margin: data.merchant.min_profit_margin || 20,
          });
          setProducts(data.products || []);
        }
        setLoading(false);
      })
      .catch((err) => {
        setErrorMsg("خطأ في الشبكة: " + err.message);
        setLoading(false);
      });
  }, []);

  const send = (txt) => {
    const q = txt || input.trim();
    if (
      !q ||
      !merchant ||
      merchant.ai_credits_used >= merchant.ai_credits_limit
    )
      return;
    setMerchant({ ...merchant, ai_credits_used: merchant.ai_credits_used + 1 });
    setInput("");
    const next = {
      ...bundle,
      title: q.includes("25") ? "وفّر 25% على باقتك" : "باقة " + q.slice(0, 18),
      discount: q.includes("25") ? 25 : 20,
    };
    setBundle(next);
    setMsgs([
      ...msgs,
      { role: "user", text: q },
      { role: "ai", text: "تم تحديث الباقة: " + next.title },
    ]);
  };

  const toggle = (id) =>
    setSelected((p) =>
      p.includes(id) ? p.filter((x) => x !== id) : [...p, id]
    );
  const getPrice = (p) =>
    p.sale_price && p.sale_price > 0 ? p.sale_price : p.price;
  const total = selected.reduce((s, id) => {
    const item = products.find((p) => p.id === id);
    return s + (item ? getPrice(item) : 0);
  }, 0);
  const unlocked = selected.length >= bundle.min;
  const currency = merchant?.store_currency || "SAR";

  if (loading)
    return (
      <div style={{ padding: 40, textAlign: "center" }}>
        جاري التحقق من الجلسة وتحميل بيانات متجرك...
      </div>
    );
  if (errorMsg)
    return (
      <div
        style={{
          padding: 40,
          textAlign: "center",
          color: "#b91c1c",
          fontWeight: "bold",
        }}
      >
        {errorMsg}
      </div>
    );

  return (
    <div
      dir="rtl"
      className="min-h-screen bg-slate-50 p-4 font-sans text-slate-800"
    >
      <div className="max-w-6xl mx-auto bg-white border rounded-2xl p-4 mb-4 flex flex-wrap justify-between items-center gap-3">
        <div>
          <b className="text-lg">🎁 الباقات الذكية AI</b>
          <div style={{ fontSize: 12, color: "#64748b" }}>
            {merchant?.store_name} ({products.length} منتج)
          </div>
        </div>
        <div className="flex gap-4 text-xs bg-slate-100 px-4 py-2 rounded-xl">
          <span>
            المشاهدات: <b>0</b>
          </span>
          <span>
            بالسلة: <b>0</b>
          </span>
          <span>
            المبيعات: <b className="text-emerald-700">0 {currency}</b>
          </span>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => setShowProfit(true)}
            className="px-3 py-1.5 text-xs bg-slate-100 border rounded-lg font-bold"
          >
            ⚙️ الربحية
          </button>
          <span className="px-3 py-1.5 text-xs bg-amber-100 text-amber-800 rounded-lg font-bold">
            الرصيد:{" "}
            {(merchant?.ai_credits_limit || 5) -
              (merchant?.ai_credits_used || 0)}
            /{merchant?.ai_credits_limit || 5}
          </span>
        </div>
      </div>

      <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-12 gap-5">
        <div className="md:col-span-7 bg-white border rounded-2xl p-4 flex flex-col">
          <div className="grid grid-cols-4 gap-2 mb-3">
            {["خصم كمية", "هدية مجانية", "سعر ثابت", "باقة متكاملة"].map(
              (t) => (
                <button
                  key={t}
                  onClick={() => setType(t)}
                  className={
                    "py-2 rounded-xl text-xs font-bold border " +
                    (type === t ? "bg-emerald-800 text-white" : "")
                  }
                >
                  {t}
                </button>
              )
            )}
          </div>
          <div className="flex-1 space-y-2 min-h-[240px] mb-3 overflow-y-auto">
            {msgs.map((m, i) => (
              <div
                key={i}
                className={
                  "p-3 rounded-xl text-sm max-w-[80%] " +
                  (m.role === "user"
                    ? "bg-emerald-800 text-white mr-auto"
                    : "bg-slate-100 ml-auto")
                }
              >
                {m.text}
              </div>
            ))}
          </div>
          <div className="flex gap-2 mb-2">
            {["ارفع الخصم 25%", "غيّر الاسم"].map((c) => (
              <button
                key={c}
                onClick={() => send(c)}
                className="text-xs border px-3 py-1 rounded-full bg-slate-50"
              >
                ⚡ {c}
              </button>
            ))}
          </div>
          <div className="flex gap-2">
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="اكتب طلب الباقة..."
              className="flex-1 border rounded-xl px-3 py-2 text-sm"
            />
            <button
              onClick={() => send()}
              className="px-5 py-2 bg-emerald-800 text-white rounded-xl text-sm font-bold"
            >
              إرسال
            </button>
          </div>
        </div>

        <div className="md:col-span-5 bg-white border rounded-2xl p-4 flex flex-col items-center">
          <div className="w-72 border-4 border-slate-800 rounded-3xl p-3 bg-slate-50 mb-4">
            <h3 className="font-bold text-sm text-center mb-2">
              {bundle.title}
            </h3>
            <div
              className="grid grid-cols-2 gap-2 mb-3"
              style={{ maxHeight: 240, overflowY: "auto" }}
            >
              {products.map((p) => (
                <div
                  key={p.id}
                  onClick={() => toggle(p.id)}
                  className={
                    "p-2 border rounded-xl text-center cursor-pointer bg-white " +
                    (selected.includes(p.id) ? "border-emerald-700" : "")
                  }
                >
                  {p.image_url ? (
                    <img
                      src={p.image_url}
                      alt={p.name}
                      style={{
                        width: 45,
                        height: 45,
                        objectFit: "cover",
                        borderRadius: 8,
                        margin: "0 auto 4px",
                      }}
                    />
                  ) : (
                    <div>🛍️</div>
                  )}
                  <div className="text-xs font-bold" style={{ fontSize: 11 }}>
                    {p.name}
                  </div>
                  <div
                    className="text-[11px] text-slate-500"
                    style={{ fontSize: 11 }}
                  >
                    {getPrice(p)} {currency}
                  </div>
                </div>
              ))}
            </div>
            <button
              style={{
                backgroundColor: unlocked ? bundle.color : "#94a3b8",
                width: "100%",
                color: "#fff",
              }}
              className="w-full py-2 rounded-xl text-white text-xs font-bold"
            >
              {unlocked
                ? "أضف للسلة (" +
                  Math.round(total * (1 - bundle.discount / 100)) +
                  " " +
                  currency +
                  ")"
                : "اختر " + (bundle.min - selected.length) + " منتجات"}
            </button>
          </div>
          <div className="w-full flex gap-2">
            <input
              type="color"
              value={bundle.color}
              onChange={(e) => setBundle({ ...bundle, color: e.target.value })}
              className="h-10 w-12 rounded cursor-pointer"
            />
            <button
              onClick={() => alert("تم الحفظ!")}
              className="flex-1 bg-slate-900 text-white rounded-xl text-xs font-bold"
            >
              حفظ ونشر الباقة
            </button>
          </div>
        </div>
      </div>

      {showProfit && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-5 w-80 space-y-3">
            <b className="block">⚙️ إعدادات الربحية ({currency})</b>
            <input
              type="number"
              placeholder="الشحن"
              value={profit.shipping}
              onChange={(e) =>
                setProfit({ ...profit, shipping: +e.target.value })
              }
              className="w-full border p-2 rounded-xl text-sm"
            />
            <input
              type="number"
              placeholder="CAC"
              value={profit.cac}
              onChange={(e) => setProfit({ ...profit, cac: +e.target.value })}
              className="w-full border p-2 rounded-xl text-sm"
            />
            <input
              type="number"
              placeholder="الهامش %"
              value={profit.margin}
              onChange={(e) =>
                setProfit({ ...profit, margin: +e.target.value })
              }
              className="w-full border p-2 rounded-xl text-sm"
            />
            <button
              onClick={() => setShowProfit(false)}
              className="w-full py-2 bg-emerald-800 text-white rounded-xl text-xs font-bold"
            >
              حفظ
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
