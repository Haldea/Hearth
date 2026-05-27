import { useState, useEffect, useCallback, useRef } from "react";

// ─── DESIGN TOKENS ───────────────────────────────────────────────────────────
const T = {
  cream: "#FAF7F2",
  sage: "#8FAF8F",
  sageLt: "#C8DBC8",
  sageXlt: "#EAF2EA",
  blush: "#D4A5A0",
  blushLt: "#EDDDD9",
  blushXlt: "#F7EEEC",
  terra: "#B8714E",
  terraLt: "#DEB49F",
  terraXlt: "#F5E8E0",
  charcoal: "#2D2D2D",
  charcoalMd: "#5A5A5A",
  charcoalLt: "#9A9A9A",
  white: "#FFFFFF",
  border: "#E8E2DA",
};

// ─── INITIAL SEED DATA ────────────────────────────────────────────────────────
const SEED_CATALOG = [
  { id: "p1", name: "Eggs", priceEur: 0.25, unit: "pc", category: "Dairy & Eggs" },
  { id: "p2", name: "Butter", priceEur: 2.40, unit: "100g", category: "Dairy & Eggs" },
  { id: "p3", name: "Milk", priceEur: 1.10, unit: "L", category: "Dairy & Eggs" },
  { id: "p4", name: "Flour", priceEur: 0.80, unit: "kg", category: "Pantry" },
  { id: "p5", name: "Sugar", priceEur: 1.20, unit: "kg", category: "Pantry" },
  { id: "p6", name: "Olive Oil", priceEur: 4.50, unit: "L", category: "Pantry" },
  { id: "p7", name: "Salt", priceEur: 0.60, unit: "kg", category: "Pantry" },
  { id: "p8", name: "Garlic", priceEur: 0.30, unit: "head", category: "Produce" },
  { id: "p9", name: "Tomatoes", priceEur: 1.80, unit: "kg", category: "Produce" },
  { id: "p10", name: "Onion", priceEur: 0.50, unit: "kg", category: "Produce" },
  { id: "p11", name: "Chicken Breast", priceEur: 5.50, unit: "kg", category: "Meat" },
  { id: "p12", name: "Pasta", priceEur: 1.30, unit: "500g", category: "Pantry" },
  { id: "p13", name: "Chocolate Chips", priceEur: 2.80, unit: "200g", category: "Pantry" },
  { id: "p14", name: "Baking Powder", priceEur: 0.90, unit: "pkg", category: "Pantry" },
  { id: "p15", name: "Vanilla Extract", priceEur: 1.50, unit: "bottle", category: "Pantry" },
];

const SEED_RECIPES = [
  {
    id: "r1", name: "Chocolate Chip Cookies", prepTime: 25,
    instructions: "1. Preheat oven to 180°C.\n2. Cream butter and sugar.\n3. Beat in eggs and vanilla.\n4. Mix in flour, baking powder, salt.\n5. Fold in chocolate chips.\n6. Drop spoonfuls on baking sheet.\n7. Bake 10–12 min until golden.",
    ingredients: [
      { productName: "Butter", qty: 1 },
      { productName: "Sugar", qty: 0.2 },
      { productName: "Eggs", qty: 2 },
      { productName: "Vanilla Extract", qty: 0.25 },
      { productName: "Flour", qty: 0.25 },
      { productName: "Baking Powder", qty: 0.5 },
      { productName: "Salt", qty: 0.01 },
      { productName: "Chocolate Chips", qty: 1 },
    ],
  },
  {
    id: "r2", name: "Tomato Pasta", prepTime: 20,
    instructions: "1. Boil salted water, cook pasta al dente.\n2. Sauté garlic in olive oil.\n3. Add tomatoes, simmer 10 min.\n4. Season with salt.\n5. Toss with pasta and serve.",
    ingredients: [
      { productName: "Pasta", qty: 1 },
      { productName: "Tomatoes", qty: 0.3 },
      { productName: "Garlic", qty: 1 },
      { productName: "Olive Oil", qty: 0.05 },
      { productName: "Salt", qty: 0.005 },
    ],
  },
  {
    id: "r3", name: "Simple Omelette", prepTime: 10,
    instructions: "1. Crack eggs into bowl, whisk with pinch of salt.\n2. Heat butter in non-stick pan.\n3. Pour in eggs, cook gently.\n4. Fold and serve immediately.",
    ingredients: [
      { productName: "Eggs", qty: 3 },
      { productName: "Butter", qty: 0.1 },
      { productName: "Salt", qty: 0.002 },
      { productName: "Milk", qty: 0.03 },
    ],
  },
];

const SEED_SHOPPING = [
  { id: "s1", productName: "Eggs", qty: 2, isFavorite: true, checked: false, isManual: true },
  { id: "s2", productName: "Milk", qty: 1, isFavorite: true, checked: false, isManual: true },
];

const CATEGORIES = ["Dairy & Eggs", "Meat", "Produce", "Pantry", "Bakery", "Other"];
const CAT_COLORS = {
  "Dairy & Eggs": { bg: T.blushXlt, accent: T.blush, border: T.blushLt },
  "Meat": { bg: T.terraXlt, accent: T.terra, border: T.terraLt },
  "Produce": { bg: T.sageXlt, accent: T.sage, border: T.sageLt },
  "Pantry": { bg: "#F5F0E8", accent: "#C4A97D", border: "#E0D5C0" },
  "Bakery": { bg: "#F0EAF5", accent: "#A882C4", border: "#D9C8E8" },
  "Other": { bg: "#F0F2F5", accent: "#8896AA", border: "#C8D0DC" },
};

const CURRENCIES = {
  EUR: { symbol: "€", label: "Euro" },
  USD: { symbol: "$", label: "US Dollar" },
  CZK: { symbol: "Kč", label: "Czech Koruna" },
  GEL: { symbol: "₾", label: "Georgian Lari" },
};

function useLocalStorage(key, init) {
  const [val, setVal] = useState(() => {
    try { const s = localStorage.getItem(key); return s ? JSON.parse(s) : init; }
    catch { return init; }
  });
  useEffect(() => { localStorage.setItem(key, JSON.stringify(val)); }, [key, val]);
  return [val, setVal];
}

function uid() { return Math.random().toString(36).slice(2, 10); }

// ─── STYLES ───────────────────────────────────────────────────────────────────
const styles = `
  @import url('https://fonts.googleapis.com/css2?family=Lora:ital,wght@0,400;0,600;1,400&family=DM+Sans:wght@300;400;500;600&display=swap');
  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
  html, body, #root { height: 100%; width: 100%; background: ${T.cream}; }
  body { font-family: 'DM Sans', sans-serif; color: ${T.charcoal}; -webkit-font-smoothing: antialiased; }
  ::-webkit-scrollbar { width: 4px; } ::-webkit-scrollbar-track { background: transparent; }
  ::-webkit-scrollbar-thumb { background: ${T.border}; border-radius: 4px; }
  input, select, textarea { font-family: inherit; }
  button { cursor: pointer; font-family: inherit; }

  .app-shell { display: flex; flex-direction: column; height: 100dvh; max-width: 430px; margin: 0 auto; position: relative; background: ${T.cream}; box-shadow: 0 0 60px rgba(0,0,0,0.08); overflow: hidden; }
  .screen { flex: 1; overflow-y: auto; padding: 0 0 90px 0; }

  .top-bar { padding: 16px 20px 0; display: flex; align-items: center; justify-content: space-between; }
  .top-bar h1 { font-family: 'Lora', serif; font-size: 26px; font-weight: 600; color: ${T.charcoal}; }
  .top-bar-sub { font-size: 12px; color: ${T.charcoalLt}; margin-top: 2px; }

  .bottom-nav { position: absolute; bottom: 0; left: 0; right: 0; background: ${T.white}; border-top: 1px solid ${T.border}; display: flex; padding: 8px 0 env(safe-area-inset-bottom, 8px); z-index: 100; }
  .nav-btn { flex: 1; display: flex; flex-direction: column; align-items: center; gap: 3px; padding: 4px; background: none; border: none; color: ${T.charcoalLt}; font-size: 10px; font-weight: 500; transition: color .2s; }
  .nav-btn.active { color: ${T.sage}; }
  .nav-btn svg { width: 22px; height: 22px; }
  .nav-dot { width: 4px; height: 4px; border-radius: 2px; background: ${T.sage}; opacity: 0; transition: opacity .2s; }
  .nav-btn.active .nav-dot { opacity: 1; }

  .card { background: ${T.white}; border-radius: 20px; padding: 16px; border: 1px solid ${T.border}; margin: 10px 16px; }
  .card-sm { border-radius: 14px; padding: 12px 14px; }

  .pill { display: inline-flex; align-items: center; gap: 5px; padding: 4px 10px; border-radius: 20px; font-size: 11px; font-weight: 500; }

  .btn { display: inline-flex; align-items: center; justify-content: center; gap: 6px; padding: 11px 20px; border-radius: 50px; font-size: 14px; font-weight: 500; border: none; transition: all .18s; }
  .btn-primary { background: ${T.sage}; color: white; }
  .btn-primary:hover { background: #7A9E7A; }
  .btn-secondary { background: ${T.sageXlt}; color: ${T.sage}; border: 1px solid ${T.sageLt}; }
  .btn-danger { background: ${T.blushXlt}; color: ${T.blush}; border: 1px solid ${T.blushLt}; }
  .btn-sm { padding: 7px 14px; font-size: 12px; }
  .btn-icon { width: 34px; height: 34px; padding: 0; border-radius: 10px; }

  .input { width: 100%; padding: 11px 14px; border-radius: 12px; border: 1.5px solid ${T.border}; background: ${T.cream}; font-size: 14px; color: ${T.charcoal}; outline: none; transition: border-color .2s; }
  .input:focus { border-color: ${T.sage}; background: white; }
  .input-sm { padding: 7px 10px; font-size: 13px; border-radius: 9px; }
  .textarea { min-height: 80px; resize: vertical; }
  .select { appearance: none; background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%239A9A9A' stroke-width='2'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E"); background-repeat: no-repeat; background-position: right 12px center; padding-right: 32px; }

  .label { font-size: 11px; font-weight: 600; letter-spacing: 0.06em; text-transform: uppercase; color: ${T.charcoalLt}; margin-bottom: 6px; display: block; }

  .section-header { display: flex; align-items: center; justify-content: space-between; padding: 14px 20px 6px; }
  .section-title { font-family: 'Lora', serif; font-size: 18px; font-weight: 600; }

  .recipe-card { background: white; border-radius: 18px; border: 1px solid ${T.border}; margin: 0 16px 10px; overflow: hidden; transition: box-shadow .2s; }
  .recipe-card:hover { box-shadow: 0 4px 20px rgba(0,0,0,0.06); }
  .recipe-header { padding: 14px 16px; display: flex; align-items: center; justify-content: space-between; cursor: pointer; }
  .recipe-body { padding: 0 16px 14px; border-top: 1px solid ${T.border}; }
  .recipe-cost { font-size: 13px; color: ${T.terra}; font-weight: 600; }

  .ing-row { display: flex; align-items: center; gap: 8px; padding: 6px 0; border-bottom: 1px solid #F5F0EB; }
  .ing-row:last-child { border-bottom: none; }

  .shop-cat-section { margin: 0 16px 8px; }
  .shop-cat-header { display: flex; align-items: center; justify-content: space-between; padding: 10px 14px; border-radius: 14px 14px 0 0; cursor: pointer; }
  .shop-item-row { display: flex; align-items: center; gap: 10px; padding: 10px 14px; background: white; border-left: 3px solid transparent; transition: all .15s; }
  .shop-item-row:last-child { border-radius: 0 0 14px 14px; }
  .shop-item-row.checked { opacity: 0.5; }

  .custom-checkbox { width: 22px; height: 22px; min-width: 22px; border-radius: 7px; border: 2px solid ${T.border}; display: flex; align-items: center; justify-content: center; cursor: pointer; transition: all .15s; background: white; }
  .custom-checkbox.checked { background: ${T.sage}; border-color: ${T.sage}; }

  .price-input { width: 80px; padding: 5px 8px; border-radius: 8px; border: 1.5px solid ${T.border}; font-size: 13px; text-align: right; background: ${T.cream}; outline: none; }
  .price-input:focus { border-color: ${T.terra}; background: white; }

  .grand-total-bar { background: white; border-radius: 20px; margin: 10px 16px; padding: 16px 20px; border: 1px solid ${T.border}; display: flex; align-items: center; justify-content: space-between; }
  .total-amount { font-family: 'Lora', serif; font-size: 24px; font-weight: 600; color: ${T.charcoal}; }

  .modal-overlay { position: absolute; inset: 0; background: rgba(0,0,0,0.35); backdrop-filter: blur(3px); z-index: 200; display: flex; align-items: flex-end; }
  .modal-sheet { background: ${T.cream}; border-radius: 28px 28px 0 0; padding: 20px 20px env(safe-area-inset-bottom, 20px); width: 100%; max-height: 90vh; overflow-y: auto; }
  .modal-handle { width: 40px; height: 4px; background: ${T.border}; border-radius: 2px; margin: 0 auto 18px; }

  .ledger-row { display: flex; align-items: center; justify-content: space-between; padding: 13px 0; border-bottom: 1px solid ${T.border}; }
  .ledger-row:last-child { border-bottom: none; }

  .receipt-card { background: white; border-radius: 18px; border: 1px solid ${T.border}; margin: 0 16px 10px; overflow: hidden; }
  .receipt-header { padding: 14px 16px; display: flex; align-items: center; justify-content: space-between; cursor: pointer; }

  .currency-toggle { display: flex; background: ${T.sageXlt}; border-radius: 12px; padding: 3px; gap: 2px; }
  .curr-btn { padding: 5px 10px; border-radius: 9px; border: none; background: transparent; font-size: 12px; font-weight: 500; color: ${T.charcoalLt}; transition: all .15s; }
  .curr-btn.active { background: white; color: ${T.charcoal}; box-shadow: 0 1px 4px rgba(0,0,0,0.08); }

  .analytics-stat { background: white; border-radius: 18px; border: 1px solid ${T.border}; padding: 16px; flex: 1; }
  .stat-value { font-family: 'Lora', serif; font-size: 22px; font-weight: 600; color: ${T.charcoal}; }
  .stat-label { font-size: 11px; color: ${T.charcoalLt}; font-weight: 500; margin-top: 2px; }

  .bar-chart-bar { background: ${T.sageLt}; border-radius: 6px 6px 0 0; transition: height .4s ease; position: absolute; bottom: 0; }
  .chart-wrap { display: flex; align-items: flex-end; gap: 6px; height: 120px; padding: 0 4px; position: relative; }

  .empty-state { text-align: center; padding: 50px 30px; color: ${T.charcoalLt}; }
  .empty-state svg { width: 48px; height: 48px; opacity: 0.3; margin-bottom: 12px; }
  .empty-state p { font-size: 14px; }

  .fab { position: absolute; right: 20px; bottom: 100px; width: 52px; height: 52px; border-radius: 16px; background: ${T.sage}; color: white; display: flex; align-items: center; justify-content: center; border: none; box-shadow: 0 4px 16px rgba(143,175,143,0.5); z-index: 50; }
  .fab:active { transform: scale(0.95); }

  .tag { display: inline-flex; align-items: center; padding: 3px 8px; border-radius: 6px; font-size: 11px; font-weight: 500; }

  .divider { height: 1px; background: ${T.border}; margin: 8px 0; }

  .star { color: ${T.terra}; font-size: 16px; cursor: pointer; }

  .qty-stepper { display: flex; align-items: center; gap: 8px; }
  .qty-btn { width: 28px; height: 28px; border-radius: 8px; border: 1.5px solid ${T.border}; background: white; font-size: 16px; display: flex; align-items: center; justify-content: center; }
  .qty-val { font-size: 15px; font-weight: 600; min-width: 20px; text-align: center; }

  .portion-badge { background: ${T.sageXlt}; color: ${T.sage}; border: 1px solid ${T.sageLt}; border-radius: 8px; padding: 4px 10px; font-size: 13px; font-weight: 600; }

  .finish-btn { margin: 0 16px; width: calc(100% - 32px); padding: 15px; border-radius: 18px; background: linear-gradient(135deg, ${T.sage}, #7A9E7A); color: white; font-size: 15px; font-weight: 600; border: none; box-shadow: 0 4px 20px rgba(143,175,143,0.35); letter-spacing: 0.01em; }
`;

// ─── ICONS ─────────────────────────────────────────────────────────────────── 
const Icon = {
  Cookbook: () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/><line x1="12" y1="6" x2="12" y2="12"/><line x1="9" y1="9" x2="15" y2="9"/></svg>,
  Shopping: () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 0 1-8 0"/></svg>,
  Ledger: () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><rect x="2" y="3" width="20" height="14" rx="2"/><path d="M8 21h8M12 17v4"/><path d="M6 8h2M6 11h6"/></svg>,
  Analytics: () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg>,
  Plus: () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>,
  Check: () => <svg viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5"><polyline points="20 6 9 17 4 12"/></svg>,
  Trash: () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/></svg>,
  ChevDown: () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="6 9 12 15 18 9"/></svg>,
  ChevUp: () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="18 15 12 9 6 15"/></svg>,
  Clock: () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>,
  Edit: () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>,
  X: () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>,
  Star: ({ filled }) => <svg viewBox="0 0 24 24" fill={filled ? T.terra : "none"} stroke={T.terra} strokeWidth="1.8"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>,
  Cart: () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/></svg>,
};

// ─── CURRENCY UTILS ───────────────────────────────────────────────────────────
function useCurrency() {
  const [currency, setCurrency] = useLocalStorage("hearth_currency", "EUR");
  const [rates, setRates] = useLocalStorage("hearth_rates", { EUR: 1, USD: 1.08, CZK: 25.2, GEL: 2.92 });
  const [lastFetch, setLastFetch] = useLocalStorage("hearth_rates_ts", 0);

  useEffect(() => {
    const now = Date.now();
    if (now - lastFetch < 86400000) return;
    fetch("https://api.frankfurter.app/latest?from=EUR&to=USD,CZK,GEL")
      .then(r => r.json())
      .then(d => { setRates({ EUR: 1, ...d.rates }); setLastFetch(now); })
      .catch(() => {});
  }, []);

  const fmt = useCallback((eur) => {
    const sym = CURRENCIES[currency].symbol;
    const amt = (eur * (rates[currency] || 1));
    const val = amt < 10 ? amt.toFixed(2) : amt.toFixed(1);
    return currency === "CZK" ? `${val} ${sym}` : `${sym}${val}`;
  }, [currency, rates]);

  const toEur = useCallback((displayVal) => displayVal / (rates[currency] || 1), [currency, rates]);

  return { currency, setCurrency, rates, fmt, toEur };
}

// ─── MAIN APP ─────────────────────────────────────────────────────────────────
export default function Hearth() {
  const [tab, setTab] = useState("shopping");
  const [catalog, setCatalog] = useLocalStorage("hearth_catalog", SEED_CATALOG);
  const [recipes, setRecipes] = useLocalStorage("hearth_recipes", SEED_RECIPES);
  const [shoppingItems, setShoppingItems] = useLocalStorage("hearth_shopping", SEED_SHOPPING);
  const [selectedRecipes, setSelectedRecipes] = useLocalStorage("hearth_sel_recipes", []);
  const [receipts, setReceipts] = useLocalStorage("hearth_receipts", []);
  const { currency, setCurrency, fmt, toEur } = useCurrency();
  const [modal, setModal] = useState(null);

  // Resolve product price
  const getPrice = (name) => {
    const p = catalog.find(c => c.name.toLowerCase() === name.toLowerCase());
    return p ? p.priceEur : 0;
  };

  // Compute recipe base cost (1 portion)
  const recipeCost = (recipe) =>
    recipe.ingredients.reduce((s, ing) => s + ing.qty * getPrice(ing.productName), 0);

  // Compute aggregated shopping list
  const computedShoppingList = useCallback(() => {
    // Start with manual items
    const map = {};
    shoppingItems.forEach(item => {
      const key = item.productName.toLowerCase();
      if (!map[key]) map[key] = { ...item, totalQty: 0, manualQty: item.isManual ? item.qty : 0 };
      if (item.isManual) map[key].totalQty += item.qty;
    });

    // Add recipe contributions
    selectedRecipes.forEach(sel => {
      const recipe = recipes.find(r => r.id === sel.recipeId);
      if (!recipe) return;
      recipe.ingredients.forEach(ing => {
        const key = ing.productName.toLowerCase();
        const scaled = ing.qty * sel.portions;
        if (!map[key]) {
          map[key] = { id: uid(), productName: ing.productName, totalQty: 0, manualQty: 0, isFavorite: false, checked: false, isManual: false };
        }
        map[key].totalQty += scaled;
      });
    });

    return Object.values(map).filter(i => i.totalQty > 0);
  }, [shoppingItems, selectedRecipes, recipes, catalog]);

  const aggregated = computedShoppingList();

  // Group by category
  const grouped = {};
  aggregated.forEach(item => {
    const p = catalog.find(c => c.name.toLowerCase() === item.productName.toLowerCase());
    const cat = p ? p.category : "Other";
    if (!grouped[cat]) grouped[cat] = [];
    grouped[cat].push({ ...item, category: cat, priceEur: p ? p.priceEur : 0 });
  });

  const grandTotal = aggregated.reduce((s, i) => {
    const p = getPrice(i.productName);
    return s + p * i.totalQty;
  }, 0);

  function updateManualQty(productName, delta) {
    setShoppingItems(prev => {
      const existing = prev.find(i => i.productName.toLowerCase() === productName.toLowerCase() && i.isManual);
      if (existing) {
        const newQty = Math.max(0, existing.qty + delta);
        if (newQty === 0) return prev.filter(i => !(i.productName.toLowerCase() === productName.toLowerCase() && i.isManual));
        return prev.map(i => i.productName.toLowerCase() === productName.toLowerCase() && i.isManual ? { ...i, qty: newQty } : i);
      }
      if (delta > 0) return [...prev, { id: uid(), productName, qty: delta, isFavorite: false, checked: false, isManual: true }];
      return prev;
    });
  }

  function toggleChecked(productName) {
    setShoppingItems(prev => {
      const has = prev.find(i => i.productName.toLowerCase() === productName.toLowerCase());
      if (has) return prev.map(i => i.productName.toLowerCase() === productName.toLowerCase() ? { ...i, checked: !i.checked } : i);
      return prev.map(i => i);
    });
  }

  function toggleFavorite(productName) {
    setShoppingItems(prev => {
      const has = prev.find(i => i.productName.toLowerCase() === productName.toLowerCase());
      if (has) return prev.map(i => i.productName.toLowerCase() === productName.toLowerCase() ? { ...i, isFavorite: !i.isFavorite } : i);
      return [...prev, { id: uid(), productName, qty: 0, isFavorite: true, checked: false, isManual: false }];
    });
  }

  function updatePrice(productName, displayVal) {
    const eurVal = toEur(parseFloat(displayVal) || 0);
    setCatalog(prev => prev.map(p => p.name.toLowerCase() === productName.toLowerCase() ? { ...p, priceEur: eurVal } : p));
  }

  function finishShopping() {
    const checked = aggregated.filter(i => {
      const si = shoppingItems.find(s => s.productName.toLowerCase() === i.productName.toLowerCase());
      return si && si.checked;
    });
    if (checked.length === 0) return;

    const receipt = {
      id: uid(),
      date: new Date().toISOString(),
      items: checked.map(i => ({ productName: i.productName, qty: i.totalQty, priceEur: i.priceEur })),
      totalEur: checked.reduce((s, i) => s + i.priceEur * i.totalQty, 0),
    };
    setReceipts(prev => [receipt, ...prev]);

    // Remove checked non-favorites, reset favorites
    setShoppingItems(prev => prev.map(i => {
      if (i.checked && i.isFavorite) return { ...i, checked: false };
      return i;
    }).filter(i => !i.checked));

    // Remove recipe selections whose ingredients are all checked
    setSelectedRecipes([]);
    setModal({ type: "receipt_saved", receipt });
  }

  const TABS = [
    { id: "cookbook", label: "Cookbook", Icon: Icon.Cookbook },
    { id: "shopping", label: "Shopping", Icon: Icon.Shopping },
    { id: "ledger", label: "Ledger", Icon: Icon.Ledger },
    { id: "analytics", label: "Analytics", Icon: Icon.Analytics },
  ];

  return (
    <>
      <style>{styles}</style>
      <div className="app-shell">
        {/* TOP BAR */}
        <div className="top-bar">
          <div>
            <h1>Hearth</h1>
            <div className="top-bar-sub">
              {tab === "cookbook" && `${recipes.length} recipes`}
              {tab === "shopping" && `${aggregated.length} items · ${fmt(grandTotal)}`}
              {tab === "ledger" && `${receipts.length} receipts`}
              {tab === "analytics" && "spending overview"}
            </div>
          </div>
          <div className="currency-toggle">
            {Object.keys(CURRENCIES).map(c => (
              <button key={c} className={`curr-btn${currency === c ? " active" : ""}`} onClick={() => setCurrency(c)}>
                {CURRENCIES[c].symbol}
              </button>
            ))}
          </div>
        </div>

        {/* SCREENS */}
        <div className="screen">
          {tab === "cookbook" && <CookbookScreen recipes={recipes} setRecipes={setRecipes} catalog={catalog} setCatalog={setCatalog} recipeCost={recipeCost} fmt={fmt} setModal={setModal} />}
          {tab === "shopping" && <ShoppingScreen aggregated={aggregated} grouped={grouped} selectedRecipes={selectedRecipes} setSelectedRecipes={setSelectedRecipes} recipes={recipes} shoppingItems={shoppingItems} grandTotal={grandTotal} toggleChecked={toggleChecked} toggleFavorite={toggleFavorite} updateManualQty={updateManualQty} updatePrice={updatePrice} finishShopping={finishShopping} fmt={fmt} toEur={toEur} currency={currency} catalog={catalog} setCatalog={setCatalog} setModal={setModal} />}
          {tab === "ledger" && <LedgerScreen receipts={receipts} setReceipts={setReceipts} fmt={fmt} />}
          {tab === "analytics" && <AnalyticsScreen receipts={receipts} catalog={catalog} fmt={fmt} />}
        </div>

        {/* BOTTOM NAV */}
        <nav className="bottom-nav">
          {TABS.map(t => (
            <button key={t.id} className={`nav-btn${tab === t.id ? " active" : ""}`} onClick={() => setTab(t.id)}>
              <t.Icon />
              <span>{t.label}</span>
              <div className="nav-dot" />
            </button>
          ))}
        </nav>

        {/* MODALS */}
        {modal && <ModalLayer modal={modal} setModal={setModal} catalog={catalog} setCatalog={setCatalog} recipes={recipes} setRecipes={setRecipes} fmt={fmt} toEur={toEur} />}
      </div>
    </>
  );
}

// ─── COOKBOOK ─────────────────────────────────────────────────────────────────
function CookbookScreen({ recipes, setRecipes, catalog, setCatalog, recipeCost, fmt, setModal }) {
  const [expanded, setExpanded] = useState(null);

  return (
    <div>
      <div className="section-header">
        <span className="section-title" style={{ fontFamily: "Lora, serif" }}>My Recipes</span>
        <button className="btn btn-primary btn-sm" onClick={() => setModal({ type: "add_recipe", catalog, setCatalog, setRecipes })}>
          <Icon.Plus /> New
        </button>
      </div>

      {recipes.length === 0 && (
        <div className="empty-state"><Icon.Cookbook /><p>Add your first recipe</p></div>
      )}

      {recipes.map(r => (
        <div key={r.id} className="recipe-card">
          <div className="recipe-header" onClick={() => setExpanded(expanded === r.id ? null : r.id)}>
            <div>
              <div style={{ fontWeight: 600, fontSize: 15 }}>{r.name}</div>
              <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 4 }}>
                <span style={{ display: "flex", alignItems: "center", gap: 3, fontSize: 12, color: T.charcoalLt }}>
                  <Icon.Clock />{r.prepTime} min
                </span>
                <span className="recipe-cost">{fmt(recipeCost(r))} / portion</span>
              </div>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <button className="btn btn-icon btn-secondary" onClick={e => { e.stopPropagation(); setModal({ type: "edit_recipe", recipe: r, catalog, setCatalog, setRecipes }); }}>
                <Icon.Edit />
              </button>
              {expanded === r.id ? <Icon.ChevUp /> : <Icon.ChevDown />}
            </div>
          </div>
          {expanded === r.id && (
            <div className="recipe-body">
              <div style={{ marginTop: 12, marginBottom: 10 }}>
                <span className="label">Ingredients (1 portion)</span>
                {r.ingredients.map((ing, i) => (
                  <div key={i} className="ing-row">
                    <span style={{ flex: 1, fontSize: 14 }}>{ing.productName}</span>
                    <span style={{ fontSize: 13, color: T.charcoalLt }}>{ing.qty}</span>
                    <span style={{ fontSize: 13, color: T.terra, minWidth: 60, textAlign: "right" }}>{fmt(ing.qty * (catalog.find(c => c.name.toLowerCase() === ing.productName.toLowerCase())?.priceEur || 0))}</span>
                  </div>
                ))}
              </div>
              <div className="divider" />
              <span className="label" style={{ marginTop: 10, display: "block" }}>Instructions</span>
              <p style={{ fontSize: 13, color: T.charcoalMd, lineHeight: 1.6, whiteSpace: "pre-line" }}>{r.instructions}</p>
              <div style={{ display: "flex", justifyContent: "flex-end", marginTop: 12 }}>
                <button className="btn btn-danger btn-sm" onClick={() => setRecipes(prev => prev.filter(x => x.id !== r.id))}>
                  <Icon.Trash /> Delete
                </button>
              </div>
            </div>
          )}
        </div>
      ))}
      <div style={{ height: 10 }} />
    </div>
  );
}

// ─── SHOPPING ─────────────────────────────────────────────────────────────────
function ShoppingScreen({ aggregated, grouped, selectedRecipes, setSelectedRecipes, recipes, shoppingItems, grandTotal, toggleChecked, toggleFavorite, updateManualQty, updatePrice, finishShopping, fmt, toEur, currency, catalog, setCatalog, setModal }) {
  const [collapsed, setCollapsed] = useState({});
  const [recipeDropOpen, setRecipeDropOpen] = useState(false);
  const checkedCount = aggregated.filter(i => shoppingItems.find(s => s.productName.toLowerCase() === i.productName.toLowerCase())?.checked).length;

  function addManualItem() {
    setModal({ type: "add_manual_item", catalog, setCatalog });
  }

  function removeRecipe(recipeId) {
    setSelectedRecipes(prev => prev.filter(s => s.recipeId !== recipeId));
  }

  function adjustPortions(recipeId, delta) {
    setSelectedRecipes(prev => prev.map(s => s.recipeId === recipeId ? { ...s, portions: Math.max(1, Math.min(9, s.portions + delta)) } : s));
  }

  return (
    <div>
      {/* Recipe planner */}
      <div className="card" style={{ margin: "10px 16px" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: selectedRecipes.length ? 10 : 0 }}>
          <span style={{ fontWeight: 600, fontSize: 14 }}>Meal Planner</span>
          <button className="btn btn-secondary btn-sm" onClick={() => setRecipeDropOpen(v => !v)}>
            <Icon.Plus /> Add Recipe
          </button>
        </div>

        {recipeDropOpen && (
          <div style={{ background: T.cream, borderRadius: 12, border: `1px solid ${T.border}`, marginTop: 8, overflow: "hidden" }}>
            {recipes.map(r => (
              <div key={r.id} style={{ padding: "10px 14px", borderBottom: `1px solid ${T.border}`, cursor: "pointer", fontSize: 14, display: "flex", justifyContent: "space-between", alignItems: "center" }}
                onClick={() => { setSelectedRecipes(prev => prev.find(s => s.recipeId === r.id) ? prev : [...prev, { recipeId: r.id, portions: 1 }]); setRecipeDropOpen(false); }}>
                <span>{r.name}</span>
                {selectedRecipes.find(s => s.recipeId === r.id) && <span style={{ color: T.sage, fontSize: 12 }}>✓ added</span>}
              </div>
            ))}
          </div>
        )}

        {selectedRecipes.map(sel => {
          const r = recipes.find(x => x.id === sel.recipeId);
          if (!r) return null;
          return (
            <div key={sel.recipeId} style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 8, background: T.sageXlt, borderRadius: 12, padding: "8px 12px" }}>
              <span style={{ flex: 1, fontSize: 13, fontWeight: 500 }}>{r.name}</span>
              <div className="qty-stepper">
                <button className="qty-btn" onClick={() => adjustPortions(sel.recipeId, -1)}>−</button>
                <span className="qty-val">{sel.portions}</span>
                <button className="qty-btn" onClick={() => adjustPortions(sel.recipeId, 1)}>+</button>
              </div>
              <button style={{ background: "none", border: "none", color: T.charcoalLt, padding: 2 }} onClick={() => removeRecipe(sel.recipeId)}><Icon.X /></button>
            </div>
          );
        })}
      </div>

      {/* Shopping list */}
      {Object.keys(grouped).length === 0 && (
        <div className="empty-state">
          <Icon.Cart />
          <p>Your list is empty.<br />Add items or select a recipe.</p>
        </div>
      )}

      {Object.entries(grouped).map(([cat, items]) => {
        const colors = CAT_COLORS[cat] || CAT_COLORS["Other"];
        const catTotal = items.reduce((s, i) => s + i.priceEur * i.totalQty, 0);
        const isCollapsed = collapsed[cat];
        return (
          <div key={cat} className="shop-cat-section">
            <div className="shop-cat-header" style={{ background: colors.bg, borderBottom: isCollapsed ? "none" : `1px solid ${colors.border}`, borderRadius: isCollapsed ? 14 : "14px 14px 0 0" }}
              onClick={() => setCollapsed(c => ({ ...c, [cat]: !c[cat] }))}>
              <span style={{ fontWeight: 600, fontSize: 13, color: colors.accent }}>{cat}</span>
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <span style={{ fontSize: 13, fontWeight: 600, color: colors.accent }}>{fmt(catTotal)}</span>
                {isCollapsed ? <Icon.ChevDown /> : <Icon.ChevUp />}
              </div>
            </div>
            {!isCollapsed && items.map((item, idx) => {
              const si = shoppingItems.find(s => s.productName.toLowerCase() === item.productName.toLowerCase());
              const isChecked = si?.checked || false;
              const isFav = si?.isFavorite || false;
              return (
                <ShopItemRow key={item.productName} item={item} isChecked={isChecked} isFav={isFav}
                  isLast={idx === items.length - 1} colors={colors}
                  onCheck={() => toggleChecked(item.productName)}
                  onFav={() => toggleFavorite(item.productName)}
                  onQtyChange={(d) => updateManualQty(item.productName, d)}
                  onPriceChange={(v) => updatePrice(item.productName, v)}
                  fmt={fmt} currency={currency} />
              );
            })}
          </div>
        );
      })}

      {/* Grand total */}
      {aggregated.length > 0 && (
        <div className="grand-total-bar">
          <div>
            <div className="label">Grand Total</div>
            <div className="total-amount">{fmt(grandTotal)}</div>
          </div>
          <div style={{ textAlign: "right" }}>
            <div style={{ fontSize: 12, color: T.charcoalLt }}>{aggregated.length} items</div>
            {checkedCount > 0 && <div style={{ fontSize: 12, color: T.sage }}>{checkedCount} checked</div>}
          </div>
        </div>
      )}

      <div style={{ display: "flex", gap: 10, margin: "0 16px 8px" }}>
        <button className="btn btn-secondary btn-sm" style={{ flex: 1 }} onClick={addManualItem}><Icon.Plus /> Add Item</button>
      </div>

      {checkedCount > 0 && (
        <button className="finish-btn" onClick={finishShopping}>
          🛒 Shopping Finished ({checkedCount} items)
        </button>
      )}
      <div style={{ height: 10 }} />
    </div>
  );
}

function ShopItemRow({ item, isChecked, isFav, isLast, colors, onCheck, onFav, onQtyChange, onPriceChange, fmt, currency }) {
  const [editingPrice, setEditingPrice] = useState(false);
  const [priceVal, setPriceVal] = useState("");
  const rate = CURRENCIES[currency];
  const displayPrice = (item.priceEur * (1)).toFixed(2); // will be handled by fmt

  return (
    <div className={`shop-item-row${isChecked ? " checked" : ""}`}
      style={{ background: "white", borderLeft: `3px solid ${colors.accent}`, borderRadius: isLast ? "0 0 14px 14px" : 0, borderBottom: isLast ? "none" : `1px solid ${colors.border}` }}>
      <div className={`custom-checkbox${isChecked ? " checked" : ""}`} onClick={onCheck}>
        {isChecked && <Icon.Check />}
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontWeight: 500, fontSize: 14, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{item.productName}</div>
        <div style={{ fontSize: 12, color: T.charcoalLt, marginTop: 1 }}>
          qty: {item.totalQty % 1 === 0 ? item.totalQty : item.totalQty.toFixed(2)}
        </div>
      </div>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 2 }}>
        {editingPrice ? (
          <input className="price-input" autoFocus value={priceVal} onChange={e => setPriceVal(e.target.value)}
            onBlur={() => { onPriceChange(priceVal); setEditingPrice(false); }}
            onKeyDown={e => { if (e.key === "Enter") { onPriceChange(priceVal); setEditingPrice(false); } }}
            style={{ width: 70 }} />
        ) : (
          <button style={{ background: "none", border: "none", fontSize: 13, fontWeight: 600, color: T.terra, cursor: "pointer" }}
            onClick={() => { setPriceVal((item.priceEur).toFixed(2)); setEditingPrice(true); }}>
            {fmt(item.priceEur * item.totalQty)}
          </button>
        )}
        <div style={{ fontSize: 11, color: T.charcoalLt }}>{fmt(item.priceEur)} ea.</div>
      </div>
      <button style={{ background: "none", border: "none", lineHeight: 1 }} onClick={onFav}>
        <Icon.Star filled={isFav} />
      </button>
    </div>
  );
}

// ─── LEDGER ───────────────────────────────────────────────────────────────────
function LedgerScreen({ receipts, setReceipts, fmt }) {
  const [expanded, setExpanded] = useState(null);
  return (
    <div>
      <div className="section-header">
        <span className="section-title">Receipts</span>
        <span style={{ fontSize: 12, color: T.charcoalLt }}>{receipts.length} trips</span>
      </div>
      {receipts.length === 0 && (
        <div className="empty-state"><Icon.Ledger /><p>Complete your first shopping trip<br/>to see receipts here.</p></div>
      )}
      {receipts.map(r => (
        <div key={r.id} className="receipt-card">
          <div className="receipt-header" onClick={() => setExpanded(expanded === r.id ? null : r.id)}>
            <div>
              <div style={{ fontWeight: 600, fontSize: 15 }}>{new Date(r.date).toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "long" })}</div>
              <div style={{ fontSize: 12, color: T.charcoalLt, marginTop: 2 }}>{r.items.length} items</div>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <span style={{ fontFamily: "Lora, serif", fontSize: 18, fontWeight: 600, color: T.charcoal }}>{fmt(r.totalEur)}</span>
              {expanded === r.id ? <Icon.ChevUp /> : <Icon.ChevDown />}
            </div>
          </div>
          {expanded === r.id && (
            <div style={{ padding: "0 16px 14px", borderTop: `1px solid ${T.border}` }}>
              {r.items.map((item, i) => (
                <div key={i} className="ledger-row">
                  <div>
                    <div style={{ fontSize: 14 }}>{item.productName}</div>
                    <div style={{ fontSize: 12, color: T.charcoalLt }}>× {item.qty % 1 === 0 ? item.qty : item.qty.toFixed(2)}</div>
                  </div>
                  <span style={{ fontSize: 14, fontWeight: 500 }}>{fmt(item.priceEur * item.qty)}</span>
                </div>
              ))}
              <div style={{ display: "flex", justifyContent: "flex-end", marginTop: 8 }}>
                <button className="btn btn-danger btn-sm" onClick={() => setReceipts(prev => prev.filter(x => x.id !== r.id))}>
                  <Icon.Trash /> Delete
                </button>
              </div>
            </div>
          )}
        </div>
      ))}
      <div style={{ height: 10 }} />
    </div>
  );
}

// ─── ANALYTICS ────────────────────────────────────────────────────────────────
function AnalyticsScreen({ receipts, catalog, fmt }) {
  const totalSpend = receipts.reduce((s, r) => s + r.totalEur, 0);
  const avgTrip = receipts.length ? totalSpend / receipts.length : 0;
  const last6 = receipts.slice(0, 6).reverse();
  const maxSpend = Math.max(...last6.map(r => r.totalEur), 1);

  // Category breakdown
  const catSpend = {};
  receipts.forEach(r => r.items.forEach(item => {
    const p = catalog.find(c => c.name.toLowerCase() === item.productName.toLowerCase());
    const cat = p ? p.category : "Other";
    catSpend[cat] = (catSpend[cat] || 0) + item.priceEur * item.qty;
  }));
  const sortedCats = Object.entries(catSpend).sort((a, b) => b[1] - a[1]);

  return (
    <div>
      <div className="section-header"><span className="section-title">Analytics</span></div>
      <div style={{ display: "flex", gap: 10, margin: "0 16px 10px" }}>
        <div className="analytics-stat">
          <div className="stat-value">{fmt(totalSpend)}</div>
          <div className="stat-label">Total Spent</div>
        </div>
        <div className="analytics-stat">
          <div className="stat-value">{fmt(avgTrip)}</div>
          <div className="stat-label">Avg per Trip</div>
        </div>
        <div className="analytics-stat">
          <div className="stat-value">{receipts.length}</div>
          <div className="stat-label">Trips</div>
        </div>
      </div>

      {/* Bar chart */}
      <div className="card">
        <span className="label">Last {last6.length} Trips</span>
        {last6.length === 0 ? (
          <div style={{ textAlign: "center", padding: "20px 0", color: T.charcoalLt, fontSize: 13 }}>No data yet</div>
        ) : (
          <div style={{ display: "flex", alignItems: "flex-end", gap: 8, height: 120, paddingTop: 10 }}>
            {last6.map((r, i) => {
              const h = Math.round((r.totalEur / maxSpend) * 100);
              return (
                <div key={r.id} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 4, height: "100%", justifyContent: "flex-end" }}>
                  <div style={{ fontSize: 10, color: T.charcoalLt }}>{fmt(r.totalEur)}</div>
                  <div style={{ width: "100%", height: `${h}%`, background: i === last6.length - 1 ? T.sage : T.sageLt, borderRadius: "6px 6px 0 0", minHeight: 4 }} />
                  <div style={{ fontSize: 10, color: T.charcoalLt }}>{new Date(r.date).toLocaleDateString("en-GB", { day: "numeric", month: "short" })}</div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Category breakdown */}
      {sortedCats.length > 0 && (
        <div className="card">
          <span className="label">By Category</span>
          {sortedCats.map(([cat, spend]) => {
            const colors = CAT_COLORS[cat] || CAT_COLORS["Other"];
            const pct = totalSpend > 0 ? Math.round((spend / totalSpend) * 100) : 0;
            return (
              <div key={cat} style={{ marginTop: 10 }}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
                  <span style={{ fontSize: 13, fontWeight: 500 }}>{cat}</span>
                  <span style={{ fontSize: 13, color: T.charcoalLt }}>{fmt(spend)} · {pct}%</span>
                </div>
                <div style={{ background: T.border, borderRadius: 4, height: 6 }}>
                  <div style={{ width: `${pct}%`, height: "100%", background: colors.accent, borderRadius: 4, transition: "width .4s" }} />
                </div>
              </div>
            );
          })}
        </div>
      )}
      <div style={{ height: 10 }} />
    </div>
  );
}

// ─── MODALS ───────────────────────────────────────────────────────────────────
function ModalLayer({ modal, setModal, catalog, setCatalog, recipes, setRecipes, fmt, toEur }) {
  const close = () => setModal(null);

  if (modal.type === "receipt_saved") {
    return (
      <div className="modal-overlay" onClick={close}>
        <div className="modal-sheet" onClick={e => e.stopPropagation()}>
          <div className="modal-handle" />
          <div style={{ textAlign: "center", padding: "10px 0 20px" }}>
            <div style={{ fontSize: 40, marginBottom: 10 }}>🛒</div>
            <h2 style={{ fontFamily: "Lora, serif", fontSize: 22, marginBottom: 6 }}>Trip saved!</h2>
            <p style={{ color: T.charcoalLt, fontSize: 14, marginBottom: 20 }}>Receipt has been added to your ledger.</p>
            <button className="btn btn-primary" style={{ width: "100%" }} onClick={close}>Done</button>
          </div>
        </div>
      </div>
    );
  }

  if (modal.type === "add_manual_item") {
    return <AddItemModal setModal={setModal} catalog={catalog} setCatalog={setCatalog} />;
  }

  if (modal.type === "add_recipe" || modal.type === "edit_recipe") {
    return <RecipeModal modal={modal} setModal={setModal} catalog={catalog} setCatalog={setCatalog} setRecipes={setRecipes} />;
  }

  return null;
}

function AddItemModal({ setModal, catalog, setCatalog }) {
  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [category, setCategory] = useState("Other");
  const [unit, setUnit] = useState("pc");
  const close = () => setModal(null);

  function save() {
    if (!name.trim()) return;
    const existing = catalog.find(c => c.name.toLowerCase() === name.toLowerCase());
    if (!existing) {
      setCatalog(prev => [...prev, { id: uid(), name: name.trim(), priceEur: parseFloat(price) || 0, unit, category }]);
    }
    close();
  }

  return (
    <div className="modal-overlay" onClick={close}>
      <div className="modal-sheet" onClick={e => e.stopPropagation()}>
        <div className="modal-handle" />
        <h3 style={{ fontFamily: "Lora, serif", fontSize: 20, marginBottom: 16 }}>Add Item</h3>
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <div>
            <label className="label">Product Name</label>
            <input className="input" value={name} onChange={e => setName(e.target.value)} placeholder="e.g. Butter" list="cat-products" />
            <datalist id="cat-products">{catalog.map(c => <option key={c.id} value={c.name} />)}</datalist>
          </div>
          <div style={{ display: "flex", gap: 10 }}>
            <div style={{ flex: 1 }}>
              <label className="label">Price (€)</label>
              <input className="input" type="number" value={price} onChange={e => setPrice(e.target.value)} placeholder="0.00" />
            </div>
            <div style={{ flex: 1 }}>
              <label className="label">Unit</label>
              <input className="input" value={unit} onChange={e => setUnit(e.target.value)} placeholder="pc, kg, L..." />
            </div>
          </div>
          <div>
            <label className="label">Category</label>
            <select className="input select" value={category} onChange={e => setCategory(e.target.value)}>
              {CATEGORIES.map(c => <option key={c}>{c}</option>)}
            </select>
          </div>
          <div style={{ display: "flex", gap: 10, marginTop: 4 }}>
            <button className="btn btn-secondary" style={{ flex: 1 }} onClick={close}>Cancel</button>
            <button className="btn btn-primary" style={{ flex: 1 }} onClick={save}>Add to List</button>
          </div>
        </div>
      </div>
    </div>
  );
}

function RecipeModal({ modal, setModal, catalog, setCatalog, setRecipes }) {
  const isEdit = modal.type === "edit_recipe";
  const [name, setName] = useState(isEdit ? modal.recipe.name : "");
  const [prepTime, setPrepTime] = useState(isEdit ? modal.recipe.prepTime : "");
  const [instructions, setInstructions] = useState(isEdit ? modal.recipe.instructions : "");
  const [ingredients, setIngredients] = useState(isEdit ? modal.recipe.ingredients : []);
  const [ingName, setIngName] = useState("");
  const [ingQty, setIngQty] = useState("");
  const close = () => setModal(null);

  function addIngredient() {
    if (!ingName.trim() || !ingQty) return;
    setIngredients(prev => [...prev, { productName: ingName.trim(), qty: parseFloat(ingQty) }]);
    // Auto-add to catalog if not present
    if (!catalog.find(c => c.name.toLowerCase() === ingName.toLowerCase())) {
      setCatalog(prev => [...prev, { id: uid(), name: ingName.trim(), priceEur: 0, unit: "unit", category: "Other" }]);
    }
    setIngName(""); setIngQty("");
  }

  function save() {
    if (!name.trim()) return;
    const recipe = { id: isEdit ? modal.recipe.id : uid(), name: name.trim(), prepTime: parseInt(prepTime) || 0, instructions, ingredients };
    setRecipes(prev => isEdit ? prev.map(r => r.id === recipe.id ? recipe : r) : [...prev, recipe]);
    close();
  }

  return (
    <div className="modal-overlay" onClick={close}>
      <div className="modal-sheet" onClick={e => e.stopPropagation()}>
        <div className="modal-handle" />
        <h3 style={{ fontFamily: "Lora, serif", fontSize: 20, marginBottom: 16 }}>{isEdit ? "Edit Recipe" : "New Recipe"}</h3>
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <div>
            <label className="label">Recipe Name</label>
            <input className="input" value={name} onChange={e => setName(e.target.value)} placeholder="e.g. Pasta Bolognese" />
          </div>
          <div>
            <label className="label">Prep Time (minutes)</label>
            <input className="input" type="number" value={prepTime} onChange={e => setPrepTime(e.target.value)} placeholder="30" />
          </div>
          <div>
            <label className="label">Instructions</label>
            <textarea className="input textarea" value={instructions} onChange={e => setInstructions(e.target.value)} placeholder="Step by step..." />
          </div>
          <div>
            <label className="label">Ingredients (per 1 portion)</label>
            {ingredients.map((ing, i) => (
              <div key={i} style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 6 }}>
                <span style={{ flex: 1, fontSize: 13, background: T.cream, padding: "6px 10px", borderRadius: 8 }}>{ing.productName}</span>
                <span style={{ fontSize: 13, color: T.charcoalLt, minWidth: 40 }}>×{ing.qty}</span>
                <button style={{ background: "none", border: "none", color: T.blush }} onClick={() => setIngredients(prev => prev.filter((_, j) => j !== i))}><Icon.X /></button>
              </div>
            ))}
            <div style={{ display: "flex", gap: 6, marginTop: 4 }}>
              <div style={{ flex: 2 }}>
                <input className="input input-sm" value={ingName} onChange={e => setIngName(e.target.value)} placeholder="Ingredient name" list="ing-catalog"
                  onKeyDown={e => e.key === "Enter" && addIngredient()} />
                <datalist id="ing-catalog">{catalog.map(c => <option key={c.id} value={c.name} />)}</datalist>
              </div>
              <div style={{ flex: 1 }}>
                <input className="input input-sm" type="number" value={ingQty} onChange={e => setIngQty(e.target.value)} placeholder="Qty" onKeyDown={e => e.key === "Enter" && addIngredient()} />
              </div>
              <button className="btn btn-secondary btn-sm" onClick={addIngredient}>+</button>
            </div>
          </div>
          <div style={{ display: "flex", gap: 10, marginTop: 4 }}>
            <button className="btn btn-secondary" style={{ flex: 1 }} onClick={close}>Cancel</button>
            <button className="btn btn-primary" style={{ flex: 1 }} onClick={save}>{isEdit ? "Save" : "Create"}</button>
          </div>
        </div>
      </div>
    </div>
  );
}
