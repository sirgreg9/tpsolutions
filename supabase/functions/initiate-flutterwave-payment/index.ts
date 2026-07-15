// Initiate a Flutterwave hosted checkout session.
// Called by the storefront cart. Returns the redirect link.

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

interface Payload {
  amount: number;
  name: string;
  email?: string;
  phone: string;
  tx_ref: string;
  redirect_origin: string;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const secret = Deno.env.get("FLUTTERWAVE_SECRET_KEY");
    if (!secret) {
      return new Response(JSON.stringify({ error: "FLUTTERWAVE_SECRET_KEY not configured" }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const body = (await req.json()) as Payload;
    const { amount, name, email, phone, tx_ref, redirect_origin } = body;

    if (!amount || amount <= 0 || !name || !phone || !tx_ref || !redirect_origin) {
      return new Response(JSON.stringify({ error: "Missing required fields" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const safeEmail = email && email.includes("@") ? email : `${phone.replace(/[^0-9]/g, "")}@emacjr.ng`;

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
          description: "Order payment",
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

    return new Response(JSON.stringify({ link: flwJson.data.link, tx_ref }), {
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