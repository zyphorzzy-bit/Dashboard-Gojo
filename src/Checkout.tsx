import { useCallback, useEffect, useState } from "react";
import { Check, Clock3, Copy, ExternalLink, RefreshCw, ShieldCheck } from "lucide-react";

const API = "https://gojo-zyphor.fadehost.app/api";
const DASHBOARD = "https://zyphorzzy-bit.github.io/Dashboard-Gojo/";

type CheckoutData = {
  success: boolean;
  orderId: string;
  guildName: string;
  plan: string;
  duration: number;
  amount: number;
  pixCode: string;
  qrCode: string | null;
  expiresAt: string | null;
  paymentStatus: string;
  vipActivated: boolean;
  roleDeliveryStatus: string;
  error?: string;
};

const money = (value: number) => new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(value || 0);

export default function CheckoutPage() {
  const orderId = new URLSearchParams(window.location.search).get("checkout") || "";
  const [data, setData] = useState<CheckoutData | null>(null);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    if (!/^[a-f0-9-]{36}$/i.test(orderId)) {
      setError("Link de checkout inválido.");
      setLoading(false);
      return;
    }
    try {
      const response = await fetch(`${API}/public/checkout/${encodeURIComponent(orderId)}`, { cache: "no-store" });
      const result = await response.json();
      if (!response.ok || !result.success) throw new Error(result.error || "Não foi possível carregar o pagamento.");
      setData(result);
      setError("");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Falha ao consultar o checkout.");
    } finally {
      setLoading(false);
    }
  }, [orderId]);

  useEffect(() => {
    void load();
    const timer = window.setInterval(() => void load(), 4000);
    return () => window.clearInterval(timer);
  }, [load]);

  async function copyPix() {
    if (!data?.pixCode) return;
    try {
      await navigator.clipboard.writeText(data.pixCode);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      setError("Não foi possível copiar automaticamente. Selecione e copie o código Pix.");
    }
  }

  const paid = data?.paymentStatus === "paid" && data.vipActivated;
  const ended = !!data && ["expired", "cancelled", "refunded", "failed"].includes(data.paymentStatus);

  return (
    <main style={{ minHeight: "100vh", background: "radial-gradient(circle at 50% 0%, #10252c 0, #090d11 42%)", color: "#f4f8fa", padding: "28px 16px", fontFamily: "Inter,system-ui,Arial,sans-serif" }}>
      <div style={{ width: "100%", maxWidth: 560, margin: "0 auto" }}>
        <header style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 28 }}>
          <div style={{ width: 42, height: 42, borderRadius: 13, display: "grid", placeItems: "center", background: "#102027", border: "1px solid #28505a", color: "#67e8f9", fontWeight: 900, fontSize: 22 }}>Z</div>
          <div><div style={{ fontWeight: 900, letterSpacing: 1 }}>ZYPhor <span style={{ color: "#67e8f9" }}>Checkout</span></div><small style={{ color: "#91a3ad" }}>Pagamento seguro via Pix</small></div>
        </header>

        <section style={{ border: "1px solid #24343b", background: "rgba(13,20,25,.96)", borderRadius: 22, padding: 24, boxShadow: "0 22px 70px #0007" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12 }}>
            <span style={{ color: "#91a3ad", fontSize: 12, letterSpacing: 1.4, fontWeight: 800 }}>RESUMO DO PEDIDO</span>
            <span style={{ color: "#67e8f9", fontSize: 12, fontWeight: 800 }}>#{orderId.slice(0, 8).toUpperCase()}</span>
          </div>
          {loading && !data ? <p style={{ color: "#91a3ad", padding: "34px 0", textAlign: "center" }}>Carregando seu checkout...</p> : null}
          {error ? <div role="alert" style={{ marginTop: 18, padding: 14, borderRadius: 12, background: "#351c20", color: "#ffb4bd" }}>{error}</div> : null}
          {data ? <>
            <div style={{ marginTop: 22, padding: 18, borderRadius: 15, background: "#111b20", border: "1px solid #24343b" }}>
              <div style={{ fontSize: 18, fontWeight: 850 }}>{data.plan} {data.duration === 365 ? "Anual" : "Mensal"}</div>
              <div style={{ color: "#91a3ad", marginTop: 5, fontSize: 13 }}>Servidor: {data.guildName}</div>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 20, borderTop: "1px solid #29383e", paddingTop: 16 }}>
                <span style={{ color: "#91a3ad" }}>Total</span><strong style={{ fontSize: 25, color: "#67e8f9" }}>{money(data.amount)}</strong>
              </div>
            </div>

            <div style={{ marginTop: 22, textAlign: "center" }}>
              {paid ? <div style={{ padding: 20, borderRadius: 15, background: "#102a24", color: "#8df0c4" }}><Check size={34}/><h2 style={{ margin: "8px 0" }}>Pagamento confirmado!</h2><p style={{ margin: 0 }}>O VIP foi ativado no servidor.</p></div> :
              ended ? <div style={{ padding: 18, borderRadius: 15, background: "#30251a", color: "#ffd39a" }}>Este Pix está {data.paymentStatus === "expired" ? "expirado" : data.paymentStatus}. Volte ao Dashboard para iniciar uma nova cobrança.</div> :
              <>
                <p style={{ fontWeight: 800, marginBottom: 14 }}>Escaneie o QR Code com o aplicativo do seu banco</p>
                {data.qrCode ? <img src={data.qrCode} alt="QR Code Pix" style={{ width: 230, maxWidth: "75%", aspectRatio: "1", objectFit: "contain", background: "#fff", padding: 10, borderRadius: 14 }} /> : <p style={{ color: "#91a3ad" }}>QR Code indisponível. Use o Pix copia e cola.</p>}
                <button onClick={() => void copyPix()} style={{ width: "100%", marginTop: 18, padding: 15, border: 0, borderRadius: 12, background: "#67e8f9", color: "#071014", fontWeight: 900, cursor: "pointer", display: "flex", justifyContent: "center", alignItems: "center", gap: 9 }}><Copy size={17}/>{copied ? "Código Pix copiado!" : "Copiar código Pix"}</button>
                <textarea readOnly value={data.pixCode} aria-label="Código Pix copia e cola" style={{ width: "100%", minHeight: 78, marginTop: 12, resize: "vertical", borderRadius: 10, border: "1px solid #2a3b42", background: "#080e12", color: "#b9c9cf", padding: 12, fontSize: 11 }} />
              </>}
            </div>

            <div style={{ marginTop: 20, padding: 13, borderRadius: 12, background: "#111b20", color: paid ? "#8df0c4" : "#a9bbc2", display: "flex", gap: 10, alignItems: "center", fontSize: 13 }}>
              {paid ? <ShieldCheck size={18}/> : <Clock3 size={18}/>}
              <span>{paid ? "Confirmação recebida pelo servidor." : ended ? "Cobrança encerrada." : "Aguardando confirmação automática da A4therPay. Esta tela atualiza sozinha."}</span>
            </div>
          </> : null}
        </section>

        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 18, color: "#71858e", fontSize: 12 }}>
          <span>Não feche esta página enquanto o Pix estiver pendente.</span>
          <button onClick={() => void load()} aria-label="Atualizar pagamento" style={{ border: "1px solid #2a3b42", background: "#10191e", color: "#b9c9cf", borderRadius: 9, padding: 9, cursor: "pointer" }}><RefreshCw size={16}/></button>
        </div>
        <a href={DASHBOARD} style={{ display: "flex", justifyContent: "center", alignItems: "center", gap: 7, color: "#67e8f9", textDecoration: "none", marginTop: 24, fontSize: 13 }}>Voltar ao ZYPhor Dashboard <ExternalLink size={14}/></a>
      </div>
    </main>
  );
}
