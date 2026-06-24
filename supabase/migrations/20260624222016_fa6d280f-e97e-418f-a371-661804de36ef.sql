
CREATE SCHEMA IF NOT EXISTS private;
REVOKE ALL ON SCHEMA private FROM PUBLIC, anon, authenticated;
GRANT USAGE ON SCHEMA private TO authenticated, service_role;

CREATE OR REPLACE FUNCTION private.has_role(_user_id uuid, _role public.app_role)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public' AS $$
  SELECT EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = _user_id AND role = _role)
$$;

CREATE OR REPLACE FUNCTION private.is_staff(_user_id uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public' AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE user_id = _user_id AND role IN ('admin'::public.app_role, 'editor'::public.app_role)
  )
$$;

REVOKE ALL ON FUNCTION private.has_role(uuid, public.app_role) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION private.is_staff(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION private.has_role(uuid, public.app_role) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION private.is_staff(uuid) TO authenticated, service_role;

-- Rewrite public policies
DROP POLICY IF EXISTS "Users can read own roles" ON public.user_roles;
DROP POLICY IF EXISTS "Admins manage roles" ON public.user_roles;
CREATE POLICY "Users can read own roles" ON public.user_roles FOR SELECT
  USING ((user_id = auth.uid()) OR private.has_role(auth.uid(), 'admin'::public.app_role));
CREATE POLICY "Admins manage roles" ON public.user_roles FOR ALL
  USING (private.has_role(auth.uid(), 'admin'::public.app_role))
  WITH CHECK (private.has_role(auth.uid(), 'admin'::public.app_role));

DROP POLICY IF EXISTS "Users read own profile" ON public.profiles;
CREATE POLICY "Users read own profile" ON public.profiles FOR SELECT
  USING ((id = auth.uid()) OR private.is_staff(auth.uid()));

DROP POLICY IF EXISTS "Staff write categories" ON public.categories;
CREATE POLICY "Staff write categories" ON public.categories FOR ALL
  USING (private.has_role(auth.uid(), 'admin'::public.app_role) OR private.has_role(auth.uid(), 'editor'::public.app_role))
  WITH CHECK (private.has_role(auth.uid(), 'admin'::public.app_role) OR private.has_role(auth.uid(), 'editor'::public.app_role));

DROP POLICY IF EXISTS "Public read products" ON public.products;
DROP POLICY IF EXISTS "Staff write products" ON public.products;
CREATE POLICY "Public read products" ON public.products FOR SELECT
  USING ((status = 'active'::text) OR private.is_staff(auth.uid()));
CREATE POLICY "Staff write products" ON public.products FOR ALL
  USING (private.has_role(auth.uid(), 'admin'::public.app_role) OR private.has_role(auth.uid(), 'editor'::public.app_role))
  WITH CHECK (private.has_role(auth.uid(), 'admin'::public.app_role) OR private.has_role(auth.uid(), 'editor'::public.app_role));

DROP POLICY IF EXISTS "Staff write product images" ON public.product_images;
CREATE POLICY "Staff write product images" ON public.product_images FOR ALL
  USING (private.has_role(auth.uid(), 'admin'::public.app_role) OR private.has_role(auth.uid(), 'editor'::public.app_role))
  WITH CHECK (private.has_role(auth.uid(), 'admin'::public.app_role) OR private.has_role(auth.uid(), 'editor'::public.app_role));

DROP POLICY IF EXISTS "Staff write variations" ON public.product_variations;
CREATE POLICY "Staff write variations" ON public.product_variations FOR ALL
  USING (private.has_role(auth.uid(), 'admin'::public.app_role) OR private.has_role(auth.uid(), 'editor'::public.app_role))
  WITH CHECK (private.has_role(auth.uid(), 'admin'::public.app_role) OR private.has_role(auth.uid(), 'editor'::public.app_role));

DROP POLICY IF EXISTS "Staff write related" ON public.product_related;
CREATE POLICY "Staff write related" ON public.product_related FOR ALL
  USING (private.has_role(auth.uid(), 'admin'::public.app_role) OR private.has_role(auth.uid(), 'editor'::public.app_role))
  WITH CHECK (private.has_role(auth.uid(), 'admin'::public.app_role) OR private.has_role(auth.uid(), 'editor'::public.app_role));

DROP POLICY IF EXISTS "Staff read inquiries" ON public.inquiries;
DROP POLICY IF EXISTS "Staff update inquiries" ON public.inquiries;
DROP POLICY IF EXISTS "Admin delete inquiries" ON public.inquiries;
DROP POLICY IF EXISTS "Anyone create inquiry" ON public.inquiries;
CREATE POLICY "Staff read inquiries" ON public.inquiries FOR SELECT
  USING (private.is_staff(auth.uid()));
CREATE POLICY "Staff update inquiries" ON public.inquiries FOR UPDATE
  USING (private.is_staff(auth.uid()))
  WITH CHECK (private.is_staff(auth.uid()));
CREATE POLICY "Admin delete inquiries" ON public.inquiries FOR DELETE
  USING (private.has_role(auth.uid(), 'admin'::public.app_role));
CREATE POLICY "Anyone create inquiry" ON public.inquiries FOR INSERT
  WITH CHECK (
    status = 'new'
    AND type IN ('contact','bulk','quote','support','other')
    AND char_length(full_name) BETWEEN 1 AND 120
    AND char_length(phone) BETWEEN 5 AND 30
    AND (email IS NULL OR char_length(email) <= 200)
    AND (message IS NULL OR char_length(message) <= 5000)
    AND staff_notes IS NULL
  );

DROP POLICY IF EXISTS "Customers self read" ON public.customers;
DROP POLICY IF EXISTS "Staff update customers" ON public.customers;
DROP POLICY IF EXISTS "Admin delete customers" ON public.customers;
CREATE POLICY "Customers self read" ON public.customers FOR SELECT
  USING ((user_id = auth.uid()) OR private.is_staff(auth.uid()));
CREATE POLICY "Staff update customers" ON public.customers FOR UPDATE
  USING (private.is_staff(auth.uid()))
  WITH CHECK (private.is_staff(auth.uid()));
CREATE POLICY "Admin delete customers" ON public.customers FOR DELETE
  USING (private.has_role(auth.uid(), 'admin'::public.app_role));

DROP POLICY IF EXISTS "Orders self or staff read" ON public.orders;
DROP POLICY IF EXISTS "Staff update orders" ON public.orders;
CREATE POLICY "Orders self or staff read" ON public.orders FOR SELECT
  USING ((user_id = auth.uid()) OR private.is_staff(auth.uid()));
CREATE POLICY "Staff update orders" ON public.orders FOR UPDATE
  USING (private.is_staff(auth.uid()))
  WITH CHECK (private.is_staff(auth.uid()));

DROP POLICY IF EXISTS "Order items self or staff read" ON public.order_items;
DROP POLICY IF EXISTS "Insert order items restricted" ON public.order_items;
CREATE POLICY "Order items self or staff read" ON public.order_items FOR SELECT
  USING (EXISTS (
    SELECT 1 FROM public.orders o
    WHERE o.id = order_items.order_id
      AND ((o.user_id = auth.uid()) OR private.is_staff(auth.uid()))
  ));
CREATE POLICY "Insert order items restricted" ON public.order_items FOR INSERT
  WITH CHECK (
    quantity > 0 AND unit_price >= 0 AND subtotal >= 0
    AND EXISTS (
      SELECT 1 FROM public.orders o
      WHERE o.id = order_items.order_id
        AND (
          (auth.uid() IS NULL AND o.user_id IS NULL)
          OR (auth.uid() IS NOT NULL AND o.user_id = auth.uid())
          OR private.is_staff(auth.uid())
        )
    )
  );

DROP POLICY IF EXISTS "Admins can insert site settings" ON public.site_settings;
DROP POLICY IF EXISTS "Admins can update site settings" ON public.site_settings;
DROP POLICY IF EXISTS "Admins can delete site settings" ON public.site_settings;
CREATE POLICY "Admins can insert site settings" ON public.site_settings FOR INSERT
  WITH CHECK (private.has_role(auth.uid(), 'admin'::public.app_role));
CREATE POLICY "Admins can update site settings" ON public.site_settings FOR UPDATE
  USING (private.has_role(auth.uid(), 'admin'::public.app_role))
  WITH CHECK (private.has_role(auth.uid(), 'admin'::public.app_role));
CREATE POLICY "Admins can delete site settings" ON public.site_settings FOR DELETE
  USING (private.has_role(auth.uid(), 'admin'::public.app_role));

-- Storage policies
DROP POLICY IF EXISTS "Staff upload product files" ON storage.objects;
DROP POLICY IF EXISTS "Staff update product files" ON storage.objects;
DROP POLICY IF EXISTS "Staff delete product files" ON storage.objects;
CREATE POLICY "Staff upload product files" ON storage.objects FOR INSERT
  WITH CHECK (
    bucket_id = ANY (ARRAY['product-images'::text, 'product-datasheets'::text])
    AND (private.has_role(auth.uid(), 'admin'::public.app_role) OR private.has_role(auth.uid(), 'editor'::public.app_role))
  );
CREATE POLICY "Staff update product files" ON storage.objects FOR UPDATE
  USING (
    bucket_id = ANY (ARRAY['product-images'::text, 'product-datasheets'::text])
    AND (private.has_role(auth.uid(), 'admin'::public.app_role) OR private.has_role(auth.uid(), 'editor'::public.app_role))
  );
CREATE POLICY "Staff delete product files" ON storage.objects FOR DELETE
  USING (
    bucket_id = ANY (ARRAY['product-images'::text, 'product-datasheets'::text])
    AND (private.has_role(auth.uid(), 'admin'::public.app_role) OR private.has_role(auth.uid(), 'editor'::public.app_role))
  );

-- Drop public helpers (no remaining dependents)
DROP FUNCTION IF EXISTS public.has_role(uuid, public.app_role);
DROP FUNCTION IF EXISTS public.is_staff(uuid);
