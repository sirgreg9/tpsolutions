
-- Grant Data API access so guest checkout can create orders (RLS policies already restrict what they can do).
GRANT SELECT, INSERT ON public.customers TO anon, authenticated;
GRANT UPDATE ON public.customers TO authenticated;
GRANT ALL ON public.customers TO service_role;

GRANT SELECT, INSERT ON public.orders TO anon, authenticated;
GRANT ALL ON public.orders TO service_role;

GRANT SELECT, INSERT ON public.order_items TO anon, authenticated;
GRANT ALL ON public.order_items TO service_role;
