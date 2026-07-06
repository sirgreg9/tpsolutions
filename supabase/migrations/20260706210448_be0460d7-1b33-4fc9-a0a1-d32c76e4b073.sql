GRANT SELECT ON public.coupons TO anon, authenticated;

CREATE OR REPLACE FUNCTION public.increment_coupon_use(_coupon_id uuid)
RETURNS void
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
AS $$
  UPDATE public.coupons SET uses_count = uses_count + 1 WHERE id = _coupon_id;
$$;

GRANT EXECUTE ON FUNCTION public.increment_coupon_use(uuid) TO anon, authenticated;