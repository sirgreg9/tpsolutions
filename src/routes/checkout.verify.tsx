import { createFileRoute, Link, useSearch } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { CheckCircle2, XCircle, Loader2, MessageCircle } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { formatNaira, useCart, waLink } from "@/lib/cart";

type Search = { tx_ref?: string; transaction_id?: string; status?: string };

export const Route = createFileRoute("/checkout/verify")({
  head: () => ({ meta: [{ title: "Verifying Payment — EmacJr Electronics" }] }),
  validateSearch: (s: Record<string, unknown>): Search => ({
    tx_ref: typeof s.tx_ref === "string" ? s.tx_ref : undefined,
    transaction_id: typeof s.transaction_id === "string" ? s.transaction_id : undefined,
    status: typeof s.status === "string" ? s.status : undefined,
  }),
  component: VerifyPage,
});

type State =
  | { kind: "loading" }
  | { kind: "ok"; amount: number; tx_ref: string; transaction_id: string; orderNumber?: string | null; items: { title: string; qty: number; price: number }[] }
  | { kind: "fail"; message: string };

function VerifyPage() {
  const { tx_ref, transaction_id, status } = useSearch({ from: "/checkout/verify" });
  const { items, clear } = useCart();
  const [state, setState] = useState<State>({ kind: "loading" });

  useEffect(() => {
    let cancelled = false;
    async function run() {
      if (!tx_ref && !transaction_id) {
        setState({ kind: "fail", message: "Missing payment reference." });
        return;
      }
      if (status && status !== "successful" && status !== "completed") {
        setState({ kind: "fail", message: `Payment ${status}. If you were charged, contact us via WhatsApp.` });
        return;
      }
      try {
        const { data, error } = await supabase.functions.invoke("verify-flutterwave-payment", {
          body: { tx_ref, transaction_id },
        });
        if (cancelled) return;
        if (error || !data?.verified) {
          setState({ kind: "fail", message: (data?.error as string) || "We could not verify your payment." });
          return;
        }
        const snapshot = items.map((i) => ({ title: i.title, qty: i.qty, price: i.price }));
        let orderNumber: string | null = null;
        if (data.order_id) {
          const { data: ord } = await supabase.from("orders").select("order_number").eq("id", data.order_id).maybeSingle();
          orderNumber = ord?.order_number ?? null;
        }
        setState({
          kind: "ok",
          amount: Number(data.amount),
          tx_ref: data.tx_ref,
          transaction_id: String(data.transaction_id),
          orderNumber,
          items: snapshot,
        });
        clear();
      } catch (e) {
        if (!cancelled) setState({ kind: "fail", message: (e as Error).message });
      }
    }
    void run();
    return () => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tx_ref, transaction_id, status]);

  if (state.kind === "loading") {
    return (
      <div className="mx-auto max-w-lg px-4 py-24 text-center">
        <Loader2 className="mx-auto h-10 w-10 animate-spin text-primary" />
        <h1 className="mt-4 text-xl font-bold">Verifying your payment…</h1>
        <p className="mt-1 text-sm text-muted-foreground">This takes a few seconds. Please don't close the page.</p>
      </div>
    );
  }

  if (state.kind === "fail") {
    return (
      <div className="mx-auto max-w-lg px-4 py-16 text-center">
        <div className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-destructive/10">
          <XCircle className="h-9 w-9 text-destructive" />
        </div>
        <h1 className="mt-4 text-2xl font-extrabold">Payment could not be verified</h1>
        <p className="mt-2 text-sm text-muted-foreground">{state.message}</p>
        <div className="mt-6 flex flex-col gap-3">
          <Link
            to="/cart"
            className="rounded-full bg-primary px-5 py-3 text-sm font-bold text-primary-foreground"
          >
            Back to cart & retry
          </Link>
          <a
            href={waLink(`Hi EmacJr, I tried to pay online (ref ${tx_ref ?? "unknown"}) but verification failed. Please help.`)}
            target="_blank"
            rel="noreferrer"
            className="flex items-center justify-center gap-2 rounded-full bg-[var(--whatsapp)] px-5 py-3 text-sm font-bold text-white"
          >
            <MessageCircle className="h-4 w-4" /> Contact us on WhatsApp
          </a>
        </div>
      </div>
    );
  }

  const itemsLine = state.items.length
    ? state.items.map((i) => `• ${i.title} × ${i.qty} = ${formatNaira(i.qty * i.price)}`).join("\n")
    : "(items already confirmed on the order)";

  const waMsg =
    `Hi EmacJr, my payment is CONFIRMED via Flutterwave ✅\n\n` +
    `Order: ${state.orderNumber ?? state.tx_ref}\n` +
    `Payment ref: ${state.tx_ref}\n` +
    `Transaction ID: ${state.transaction_id}\n` +
    `Amount paid: ${formatNaira(state.amount)}\n\n` +
    `Items:\n${itemsLine}\n\n` +
    `Please confirm delivery details.`;

  return (
    <div className="mx-auto max-w-lg px-4 py-16 text-center">
      <div className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-[var(--whatsapp)]/10">
        <CheckCircle2 className="h-9 w-9 text-[var(--whatsapp)]" />
      </div>
      <h1 className="mt-4 text-2xl font-extrabold">Payment Confirmed ✅</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        Thanks! Your payment of <strong className="text-foreground">{formatNaira(state.amount)}</strong> has been verified.
      </p>

      <div className="mt-6 rounded-2xl border border-border bg-card p-5 text-left text-sm shadow-[var(--shadow-card)]">
        <div className="flex justify-between"><span className="text-muted-foreground">Order</span><span className="font-semibold">{state.orderNumber ?? state.tx_ref}</span></div>
        <div className="mt-2 flex justify-between"><span className="text-muted-foreground">Payment ref</span><span className="font-mono text-xs">{state.tx_ref}</span></div>
        <div className="mt-2 flex justify-between"><span className="text-muted-foreground">Transaction ID</span><span className="font-mono text-xs">{state.transaction_id}</span></div>
        <div className="mt-2 flex justify-between"><span className="text-muted-foreground">Amount paid</span><span className="font-bold text-primary">{formatNaira(state.amount)}</span></div>
      </div>

      <a
        href={waLink(waMsg)}
        target="_blank"
        rel="noreferrer"
        className="mt-6 flex items-center justify-center gap-2 rounded-full bg-[var(--whatsapp)] px-5 py-3 text-sm font-bold text-white shadow-md"
      >
        <MessageCircle className="h-4 w-4" /> Confirm Order on WhatsApp
      </a>
      <Link to="/shop" className="mt-3 inline-block text-xs text-muted-foreground hover:text-primary">Continue shopping</Link>
    </div>
  );
}