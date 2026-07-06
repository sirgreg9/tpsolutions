import { useState } from "react";
import { Tag, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { formatNaira, useCart } from "@/lib/cart";

export function CouponInput() {
  const {
    coupon, couponError, couponLoading, applyCoupon, removeCoupon,
    total, discountAmount, finalTotal,
  } = useCart();
  const [code, setCode] = useState("");

  async function onApply() {
    const ok = await applyCoupon(code);
    if (ok) setCode("");
  }

  return (
    <div className="space-y-3">
      {coupon ? (
        <div className="flex items-center justify-between rounded-lg border border-primary/30 bg-primary/5 p-3">
          <div className="flex items-center gap-2">
            <Tag className="h-4 w-4 text-primary" />
            <div>
              <p className="text-sm font-bold">{coupon.code}</p>
              <p className="text-xs text-muted-foreground">
                {coupon.discount_type === "percentage"
                  ? `${coupon.discount_value}% off`
                  : `${formatNaira(coupon.discount_value)} off`}
              </p>
            </div>
          </div>
          <button
            onClick={removeCoupon}
            className="flex items-center gap-1 text-xs text-muted-foreground hover:text-destructive"
          >
            <X className="h-3 w-3" /> Remove
          </button>
        </div>
      ) : (
        <div className="flex gap-2">
          <Input
            value={code}
            onChange={(e) => setCode(e.target.value)}
            placeholder="Coupon code"
            onKeyDown={(e) => { if (e.key === "Enter") onApply(); }}
          />
          <button
            onClick={onApply}
            disabled={couponLoading}
            className="rounded-md bg-primary px-4 py-2 text-xs font-bold text-primary-foreground disabled:opacity-60"
          >
            {couponLoading ? "…" : "Apply"}
          </button>
        </div>
      )}
      {couponError && <p className="text-xs text-destructive">{couponError}</p>}

      <dl className="space-y-2 border-t border-border pt-3 text-sm">
        <div className="flex justify-between">
          <dt>Subtotal</dt>
          <dd className="font-semibold">{formatNaira(total)}</dd>
        </div>
        {discountAmount > 0 && (
          <div className="flex justify-between text-[color:var(--whatsapp,#22D3A8)]">
            <dt>Discount</dt>
            <dd className="font-semibold">−{formatNaira(discountAmount)}</dd>
          </div>
        )}
        <div className="flex justify-between border-t border-border pt-2 text-base font-extrabold">
          <span>Total</span>
          <span className="text-primary">{formatNaira(finalTotal)}</span>
        </div>
      </dl>
    </div>
  );
}