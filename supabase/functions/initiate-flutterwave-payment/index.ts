// Initiate a Flutterwave hosted checkout session.
// Also creates the pending order + customer server-side (service role)
// so we can bypass RLS returning issues on anon inserts.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.4";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

interface CartLine { legacy_id: number; title: string; price: number; qty: number }
interface Payload {
  amount: number;
  name: string;
  email?: string;
  phone: string;
  tx_ref: string;
  redirect_origin: string;
  items: CartLine[];
  coupon_id?: string | null;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const secret = Deno.env.get("FLUTTERWAVE_SECRET_KEY");
    const supabaseUrl = Deno.env.get("SUPABASE_URL");
    const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    if (!secret || !supabaseUrl || !serviceKey) {
      return new Response(JSON.stringify({ error: "Server misconfigured" }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const body = (await req.json()) as Payload;
    const { amount, name, email, phone, tx_ref, redirect_origin, items, coupon_id } = body;

    if (!amount || amount <= 0 || !name || !phone || !tx_ref || !redirect_origin || !Array.isArray(items) || items.length === 0) {
      return new Response(JSON.stringify({ error: "Missing required fields" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const safeEmail = email && email.includes("@") ? email : `${phone.replace(/[^0-9]/g, "")}@emacjr.ng`;

    // Create/find customer and create pending order server-side (bypasses RLS).
    const admin = createClient(supabaseUrl, serviceKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });

    let customerId: string | undefined;
    const { data: existing } = await admin
      .from("customers")
      .select("id, total_orders, total_spent")
      .eq("phone", phone)
      .maybeSingle();
    if (existing) {
      customerId = existing.id as string;
    } else {
      const { data: newCust, error: custErr } = await admin
        .from("customers")
        .insert({ full_name: name, phone, email: safeEmail })
        .select("id")
        .single();
      if (custErr) {
        console.error("customer insert failed", custErr);
      }
      customerId = newCust?.id;
    }

    const { data: order, error: orderErr } = await admin
      .from("orders")
      .insert({
        customer_id: customerId,
        total: amount,
        status: "new",
        channel: "web",
        payment_status: "unpaid",
        payment_method: "flutterwave",
        payment_reference: tx_ref,
      })
      .select("id, order_number")
      .single();
    if (orderErr || !order) {
      console.error("order insert failed", orderErr);
      return new Response(JSON.stringify({ error: "Could not create order", details: orderErr }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const { error: itemsErr } = await admin.from("order_items").insert(
      items.map((i) => ({
        order_id: order.id,
        legacy_product_id: i.legacy_id,
        title: i.title,
        unit_price: i.price,
        quantity: i.qty,
        subtotal: i.price * i.qty,
      })),
    );
    if (itemsErr) console.error("order_items insert failed", itemsErr);

    if (coupon_id) {
      await admin.rpc("increment_coupon_use", { _coupon_id: coupon_id });
    }

    const flwRes = await fetch("https://api.flutterwave.com/v3/payments", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${secret}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        tx_ref,
        amount,
        currency: "NGN",
        redirect_url: `${redirect_origin}/checkout/verify?tx_ref=${encodeURIComponent(tx_ref)}`,
        customer: { email: safeEmail, name, phonenumber: phone },
        customizations: {
          title: "EmacJr Electronics",
          description: `Order ${order.order_number ?? tx_ref}`,
        },
        payment_options: "card,banktransfer,ussd,account",
      }),
    });

    const flwJson = await flwRes.json();
    if (flwJson.status !== "success" || !flwJson.data?.link) {
      console.error("Flutterwave initiate failed", flwJson);
      return new Response(JSON.stringify({ error: "Flutterwave initiate failed", details: flwJson }), {
        status: 502,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    return new Response(JSON.stringify({ link: flwJson.data.link, tx_ref, order_number: order.order_number }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    console.error(e);
    return new Response(JSON.stringify({ error: (e as Error).message }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});