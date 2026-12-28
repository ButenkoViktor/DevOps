import { useEffect, useState } from "react";
import "./App.css";
import reactLogo from "./assets/react.svg";

const emptyCart = {
  items: [],
  subtotal: 0,
  discountPercent: 0,
  discountAmount: 0,
  total: 0,
  promoCode: null,
};

export default function App() {
  const [products, setProducts] = useState([]);
  const [cart, setCart] = useState(emptyCart);
  const [cartOpen, setCartOpen] = useState(false);
  const [promoCode, setPromoCode] = useState("");
  const [promoMessage, setPromoMessage] = useState("");
  const [loading, setLoading] = useState(true);

  const loadCart = () =>
    fetch("/api/cart")
      .then((r) => r.json())
      .then(setCart);

  useEffect(() => {
    fetch("/api/products")
      .then((r) => r.json())
      .then(setProducts)
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    loadCart();
  }, []);

  const addToCart = (product) => {
    fetch("/api/cart/items", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ productId: product.id, quantity: 1 }),
    })
      .then((r) => r.json())
      .then(setCart);
  };

  const removeOne = (productId) => {
    fetch(`/api/cart/items/${productId}`, { method: "DELETE" })
      .then((r) => r.json())
      .then(setCart);
  };

  const clearCart = () => {
    fetch("/api/cart", { method: "DELETE" })
      .then((r) => r.json())
      .then((data) => {
        setCart(data);
        setPromoCode("");
        setPromoMessage("");
      });
  };

  const activatePromo = () => {
    const code = promoCode.trim();
    if (!code) {
      setPromoMessage("Podaj kod rabatowy.");
      return;
    }
    fetch("/api/cart/promo", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ code }),
    })
      .then((r) => r.json())
      .then((res) => {
        setCart(res.cart);
        if (res.valid) {
          setPromoMessage(
            `Rabat ${res.cart.discountPercent}% (−${res.cart.discountAmount.toFixed(2)} zł)`
          );
        } else {
          setPromoMessage(res.message ?? "Nieprawidłowy kod.");
        }
      });
  };

  const cartCount = cart.items.reduce((s, i) => s + i.quantity, 0);

  return (
    <div className="layout">
      <header className="topbar">
        <div className="brand">
          <img
            src={reactLogo}
            alt=""
            className="brand-logo"
            width={36}
            height={36}
          />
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

        {cart.items.length === 0 ? (
          <p className="muted">Koszyk jest pusty</p>
        ) : (
          <>
            <ul className="cart-list">
              {cart.items.map((i) => (
                <li key={i.id}>
                  <span>{i.name}</span>
                  <span className="cart-line-actions">
                    <button
                      type="button"
                      className="btn-minus"
                      onClick={() => removeOne(i.id)}
                      aria-label="Usuń jedną sztukę"
                    >
                      −
                    </button>
                    {i.quantity} × {i.price.toFixed(2)} zł
                  </span>
                </li>
              ))}
            </ul>
            <p className="cart-total">
              Suma: {cart.subtotal.toFixed(2)} zł
              {cart.discountAmount > 0 && (
                <>
                  <br />
                  Rabat: −{cart.discountAmount.toFixed(2)} zł
                  <br />
                  Razem: <strong>{cart.total.toFixed(2)} zł</strong>
                </>
              )}
              {cart.discountAmount === 0 && (
                <>
                  <br />
                  Razem: <strong>{cart.total.toFixed(2)} zł</strong>
                </>
              )}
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
              placeholder="SlotTech10 lub SlotTech50"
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