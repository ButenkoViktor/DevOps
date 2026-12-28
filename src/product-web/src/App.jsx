import { useEffect, useState } from "react";
import "./App.css";
import reactLogo from "./assets/react.svg";

export default function App() {
  const [products, setProducts] = useState([]);
  const [cart, setCart] = useState([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [promoCode, setPromoCode] = useState("");
  const [promoMessage, setPromoMessage] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/products")
      .then((r) => r.json())
      .then(setProducts)
      .finally(() => setLoading(false));
  }, []);

  const addToCart = (product) => {
    setCart((prev) => {
      const existing = prev.find((i) => i.id === product.id);
      if (existing) {
        return prev.map((i) =>
          i.id === product.id ? { ...i, qty: i.qty + 1 } : i
        );
      }
      return [...prev, { ...product, qty: 1 }];
    });
  };

  const clearCart = () => {
    setCart([]);
    setPromoCode("");
    setPromoMessage("");
  };

  const activatePromo = () => {
    const code = promoCode.trim();
    if (!code) {
      setPromoMessage("Podaj kod rabatowy.");
      return;
    }
    setPromoMessage(
      `Kod „${code}” — walidacja i rabat w następnym kroku (#20).`
    );
  };

  const cartCount = cart.reduce((s, i) => s + i.qty, 0);
  const cartTotal = cart.reduce((s, i) => s + i.price * i.qty, 0);

  return (
    <div className="layout">
      <header className="topbar">
        <div className="brand">
          <img src={reactLogo} alt="React Logo" className="brand-logo" width={36} height={36} />
          <h1>SlotTech</h1>
        </div>
        <button
          type="button"
          className="cart-btn"
          onClick={() => setCartOpen(true)}
          aria-label="Koszyk"
        >
          <svg
            width="22"
            height="22"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <path d="M6 6h15l-1.5 9h-12z" />
            <circle cx="9" cy="20" r="1.5" />
            <circle cx="18" cy="20" r="1.5" />
            <path d="M6 6L5 3H2" />
          </svg>
          {cartCount > 0 && <span className="badge">{cartCount}</span>}
        </button>
      </header>

      <main className="main">
        <p className="breadcrumb">Sklep / Wszystkie produkty</p>
        <h2 className="page-title">Produkty</h2>

        {loading && <p className="muted">Ładowanie…</p>}
        <div className="grid">
          {products.map((p) => (
            <article key={p.id} className="card">
              <div className="card-img placeholder" />
              <div className="card-body">
                <h3>{p.name}</h3>
                <p className="price">{p.price.toFixed(2)} zł</p>
                <button
                  type="button"
                  className="btn-add"
                  onClick={() => addToCart(p)}
                >
                  Dodaj do koszyka
                </button>
              </div>
            </article>
          ))}
        </div>
      </main>

      {cartOpen && (
        <div
          className="overlay"
          onClick={() => setCartOpen(false)}
          aria-hidden
        />
      )}
      <aside className={`cart-panel ${cartOpen ? "open" : ""}`}>
        <div className="cart-head">
          <h2>Koszyk</h2>
          <button
            type="button"
            className="close"
            onClick={() => setCartOpen(false)}
          >
            ×
          </button>
        </div>

        {cart.length === 0 ? (
          <p className="muted">Koszyk jest pusty</p>
        ) : (
          <>
            <ul className="cart-list">
              {cart.map((i) => (
                <li key={i.id}>
                  <span>{i.name}</span>
                  <span>
                    {i.qty} × {i.price.toFixed(2)} zł
                  </span>
                </li>
              ))}
            </ul>
            <p className="cart-total">
              Razem: <strong>{cartTotal.toFixed(2)} zł</strong>
            </p>
            <button type="button" className="btn-clear" onClick={clearCart}>
              Wyczyść koszyk
            </button>
          </>
        )}

        <div className="promo-label">
          <span>Kod rabatowy</span>
          <div className="promo-row">
            <input
              type="text"
              placeholder="np. SlotTech10"
              value={promoCode}
              onChange={(e) => {
                setPromoCode(e.target.value);
                setPromoMessage("");
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter") activatePromo();
              }}
            />
            <button
              type="button"
              className="btn-promo"
              onClick={activatePromo}
            >
              Aktywuj
            </button>
          </div>
        </div>
        {promoMessage && (
          <p className="promo-feedback" role="status">
            {promoMessage}
          </p>
        )}
       
      </aside>
    </div>
  );
}