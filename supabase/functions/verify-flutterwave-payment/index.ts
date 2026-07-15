// Verify a Flutterwave payment server-side and mark the order paid.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.4";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

interface Payload {
  transaction_id?: string | number;
  tx_ref?: string;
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

    const { transaction_id, tx_ref } = (await req.json()) as Payload;
    if (!transaction_id && !tx_ref) {
      return new Response(JSON.stringify({ error: "transaction_id or tx_ref required" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const admin = createClient(supabaseUrl, serviceKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });

    // Locate order by tx_ref stored in payment_reference
    let orderRow: { id: string; total: number; payment_status: string | null } | null = null;
    if (tx_ref) {
      const { data } = await admin
        .from("orders")
        .select("id, total, payment_status")
        .eq("payment_reference", tx_ref)
        .maybeSingle();
      orderRow = data as typeof orderRow;
    }

    // Resolve transaction_id via tx_ref if only tx_ref was provided
    let txId = transaction_id;
    if (!txId && tx_ref) {
      const lookup = await fetch(
        `https://api.flutterwave.com/v3/transactions/verify_by_reference?tx_ref=${encodeURIComponent(tx_ref)}`,
        { headers: { Authorization: `Bearer ${secret}` } },
      );
      const lookupJson = await lookup.json();
      if (lookupJson.status === "success" && lookupJson.data?.id) {
        txId = lookupJson.data.id;
      }
    }

    if (!txId) {
      return new Response(JSON.stringify({ verified: false, error: "Transaction not found" }), {
        status: 404,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const verifyRes = await fetch(
      `https://api.flutterwave.com/v3/transactions/${txId}/verify`,
      { headers: { Authorization: `Bearer ${secret}` } },
    );
    const verifyJson = await verifyRes.json();
    const tx = verifyJson?.data;

    if (verifyJson.status !== "success" || !tx) {
      return new Response(JSON.stringify({ verified: false, error: "Verify call failed", details: verifyJson }), {
        status: 502,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const expectedTxRef = tx_ref ?? tx.tx_ref;
    if (!orderRow && expectedTxRef) {
      const { data } = await admin
        .from("orders")
        .select("id, total, payment_status")
        .eq("payment_reference", expectedTxRef)
        .maybeSingle();
      orderRow = data as typeof orderRow;
    }

    const expectedAmount = orderRow ? Number(orderRow.total) : NaN;
    const paidAmount = Number(tx.amount);
    const okStatus = tx.status === "successful";
    const okCurrency = tx.currency === "NGN";
    const okAmount = orderRow ? paidAmount >= expectedAmount : true;
    const okRef = orderRow ? tx.tx_ref === expectedTxRef : true;

    if (!okStatus || !okCurrency || !okAmount || !okRef) {
      return new Response(
        JSON.stringify({
          verified: false,
          error: "Verification checks failed",
          checks: { okStatus, okCurrency, okAmount, okRef },
          tx: { status: tx.status, amount: tx.amount, currency: tx.currency, tx_ref: tx.tx_ref },
        }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } },
      );
    }

    if (orderRow && orderRow.payment_status !== "paid") {
      const { error: upErr } = await admin
        .from("orders")
        .update({
          payment_status: "paid",
          payment_method: "flutterwave",
          flw_transaction_id: String(txId),
          status: "confirmed",
        })
        .eq("id", orderRow.id);
      if (upErr) console.error("order update failed", upErr);
    }

    return new Response(
      JSON.stringify({
        verified: true,
        order_id: orderRow?.id ?? null,
        amount: paidAmount,
        currency: tx.currency,
        tx_ref: tx.tx_ref,
        transaction_id: txId,
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );
  } catch (e) {
    console.error(e);
    return new Response(JSON.stringify({ error: (e as Error).message }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});