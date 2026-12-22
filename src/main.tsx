import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import CheckoutPage from "./Checkout";
import "./index.css";

class DashboardErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error: Error) {
    console.error("ZYPhor Dashboard:", error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <main
          style={{
            minHeight: "100vh",
            display: "grid",
            placeItems: "center",
            padding: 24,
            background: "#090d11",
            color: "#f4f8fa",
            fontFamily: "Arial, sans-serif",
            textAlign: "center",
          }}
        >
          <section style={{ maxWidth: 420 }}>
            <h1 style={{ color: "#67e8f9" }}>
              ZYPhor Dashboard
            </h1>

            <h2>Não foi possível abrir o painel.</h2>

            <p style={{ color: "#91a3ad", lineHeight: 1.6 }}>
              Ocorreu um erro ao carregar a interface.
              Atualize a página para tentar novamente.
            </p>

            <button
              onClick={() => window.location.reload()}
              style={{
                padding: "12px 20px",
                border: 0,
                borderRadius: 10,
                background: "#67e8f9",
                color: "#071014",
                fontWeight: 700,
                cursor: "pointer",
              }}
            >
              Recarregar painel
            </button>
          </section>
        </main>
      );
    }

    return this.props.children;
  }
}

ReactDOM.createRoot(
  document.getElementById("root")!
).render(
  <React.StrictMode>
    <DashboardErrorBoundary>
      {new URLSearchParams(window.location.search).has("checkout") ? <CheckoutPage /> : <App />}
    </DashboardErrorBoundary>
  </React.StrictMode>
);
