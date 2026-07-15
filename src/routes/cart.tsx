import { createFileRoute, Link } from "@tanstack/react-router";
import { Minus, Plus, Trash2, MessageCircle, ShoppingBag, CreditCard } from "lucide-react";
import { formatNaira, incrementCouponUse, useCart, waLink } from "@/lib/cart";
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { CouponInput } from "@/components/CouponInput";

export const Route = createFileRoute("/cart")({
  head: () => ({ meta: [{ title: "Your Cart — EmacJr Electronics" }] }),
  component: CartPage,
});

function CartPage() {
  const { items, setQty, remove, total, clear, coupon, finalTotal } = useCart();
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [payLoading, setPayLoading] = useState(false);
  const [payError, setPayError] = useState<string | null>(null);

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center">
        <div className="mx-auto grid h-20 w-20 place-items-center rounded-full bg-muted">
          <ShoppingBag className="h-10 w-10 text-muted-foreground" />
        </div>
        <h1 className="mt-5 text-2xl font-extrabold">Your cart is empty</h1>
        <p className="mt-1 text-sm text-muted-foreground">Add components to start your order.</p>
        <Link to="/shop" className="mt-6 inline-block rounded-full bg-primary px-6 py-3 text-sm font-bold text-primary-foreground">Browse Shop</Link>
      </div>
    );
  }

  const waMsg = `Hi EmacJr, I'd like to order:\n\n${items
    .map((i) => `• ${i.title} × ${i.qty} = ${formatNaira(i.qty * i.price)}`)
    .join("\n")}${coupon ? `\n\nCoupon: ${coupon.code} (−${formatNaira(total - finalTotal)})` : ""}\n\nTotal: ${formatNaira(finalTotal)}`;

  async function upsertCustomerAndOrder(paymentStatus: "unpaid" | "pending", txRef: string | null, orderStatus: string, channel: string) {
    const { data: existing } = await supabase.from("customers").select("id, total_orders, total_spent").eq("phone", phone).maybeSingle();
    let customerId = existing?.id as string | undefined;
    if (!customerId) {
      const { data: ins } = await supabase.from("customers").insert({ full_name: name, phone }).select("id").single();
      customerId = ins?.id;
    }
    const { data: { user } } = await supabase.auth.getUser();
    const { data: order, error: orderErr } = await supabase.from("orders").insert({
      customer_id: customerId,
      user_id: user?.id ?? null,
      total: finalTotal,
      status: orderStatus,
      channel,
      payment_status: paymentStatus,
      payment_reference: txRef,
    }).select("id, order_number").single();
    if (orderErr) throw orderErr;
    if (order) {
      await supabase.from("order_items").insert(items.map((i) => ({
        order_id: order.id, legacy_product_id: i.id, title: i.title,
        unit_price: i.price, quantity: i.qty, subtotal: i.price * i.qty,
      })));
      if (coupon) await incrementCouponUse(coupon.coupon_id);
    }
    if (existing) {
      await supabase.from("customers").update({
        total_orders: (existing.total_orders ?? 0) + 1,
        total_spent: Number(existing.total_spent ?? 0) + finalTotal,
        full_name: name,
      }).eq("id", existing.id);
    } else if (customerId) {
      await supabase.from("customers").update({ total_orders: 1, total_spent: finalTotal }).eq("id", customerId);
    }
    return order;
  }

  async function checkout() {
    if (!name.trim() || !phone.trim()) {
      window.open(waLink(waMsg), "_blank");
      return;
    }
    setSubmitting(true);
    try {
      await upsertCustomerAndOrder("unpaid", null, "new", "whatsapp");
    } catch (e) { console.error(e); }
    setSubmitting(false);
    window.open(waLink(waMsg), "_blank");
    clear();
  }

  async function payWithFlutterwave() {
    setPayError(null);
    if (!name.trim() || !phone.trim()) {
      setPayError("Enter your name and phone number to pay.");
      return;
    }
    setPayLoading(true);
    try {
      const txRef = `EMJ-${Date.now()}-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;
      await upsertCustomerAndOrder("unpaid", txRef, "new", "web");

      const { data, error } = await supabase.functions.invoke("initiate-flutterwave-payment", {
        body: {
          amount: finalTotal,
          name,
          phone,
          tx_ref: txRef,
          redirect_origin: window.location.origin,
        },
      });
      if (error || !data?.link) {
        console.error("initiate error", error, data);
        setPayError("Could not start payment. Please try again or use WhatsApp.");
        setPayLoading(false);
        return;
      }
      window.location.href = data.link as string;
    } catch (e) {
      console.error(e);
      setPayError("Something went wrong. Please try again.");
      setPayLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-8">
      <h1 className="text-3xl font-extrabold tracking-tight">Your Cart</h1>
      <p className="text-sm text-muted-foreground">{items.length} item{items.length > 1 ? "s" : ""}</p>

      <div className="mt-6 grid gap-6 md:grid-cols-[1fr_320px]">
        <ul className="space-y-3">
          {items.map((i) => (
            <li key={i.id} className="flex gap-3 rounded-2xl border border-border bg-card p-3 shadow-[var(--shadow-card)]">
              <img src={i.image} alt={i.title} className="h-24 w-24 rounded-lg object-cover" />
              <div className="flex flex-1 flex-col">
                <Link to="/product/$id" params={{ id: String(i.id) }} className="line-clamp-2 text-sm font-semibold hover:text-primary">{i.title}</Link>
                <p className="mt-1 text-base font-extrabold text-primary">{formatNaira(i.price)}</p>
                <div className="mt-auto flex items-center justify-between">
                  <div className="flex items-center rounded-full border border-border">
                    <button onClick={() => setQty(i.id, i.qty - 1)} className="grid h-8 w-8 place-items-center"><Minus className="h-3.5 w-3.5" /></button>
                    <span className="w-8 text-center text-sm font-semibold">{i.qty}</span>
                    <button onClick={() => setQty(i.id, i.qty + 1)} className="grid h-8 w-8 place-items-center"><Plus className="h-3.5 w-3.5" /></button>
                  </div>
                  <button onClick={() => remove(i.id)} className="text-muted-foreground hover:text-destructive"><Trash2 className="h-4 w-4" /></button>
                </div>
              </div>
            </li>
          ))}
        </ul>

        <aside className="h-fit rounded-2xl border border-border bg-card p-5 shadow-[var(--shadow-card)] md:sticky md:top-24">
          <h2 className="text-lg font-bold">Order Summary</h2>
          <div className="mt-4"><CouponInput /></div>
          <p className="mt-2 text-xs text-muted-foreground">Delivery calculated on WhatsApp.</p>
          <div className="mt-5 space-y-3">
            <div><Label className="text-xs">Your name</Label><Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Full name" /></div>
            <div><Label className="text-xs">Phone (WhatsApp)</Label><Input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+234..." /></div>
            <button
              onClick={payWithFlutterwave}
              disabled={payLoading}
              className="flex w-full items-center justify-center gap-2 rounded-full bg-primary px-5 py-3 text-sm font-bold text-primary-foreground shadow-md disabled:opacity-60"
            >
              <CreditCard className="h-4 w-4" /> {payLoading ? "Starting payment…" : "Pay with Flutterwave"}
            </button>
            {payError && <p className="text-xs text-destructive">{payError}</p>}
            <div className="flex items-center gap-2 text-[10px] uppercase tracking-widest text-muted-foreground">
              <span className="h-px flex-1 bg-border" /> or <span className="h-px flex-1 bg-border" />
            </div>
            <button
              onClick={checkout}
              disabled={submitting}
              className="flex w-full items-center justify-center gap-2 rounded-full bg-[var(--whatsapp)] px-5 py-3 text-sm font-bold text-white shadow-md disabled:opacity-60"
            >
              <MessageCircle className="h-4 w-4" /> {submitting ? "Saving…" : "Checkout via WhatsApp"}
            </button>
            <p className="text-[11px] text-muted-foreground text-center">Pay online now, or arrange payment via WhatsApp.</p>
          </div>
          <button onClick={clear} className="mt-3 w-full text-xs text-muted-foreground hover:text-destructive">Clear cart</button>
        </aside>
      </div>
    </div>
  );
}