
CREATE POLICY "Public read product files" ON storage.objects FOR SELECT TO anon, authenticated
  USING (bucket_id IN ('product-images', 'product-datasheets'));
CREATE POLICY "Staff upload product files" ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (bucket_id IN ('product-images', 'product-datasheets')
    AND (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'editor')));
CREATE POLICY "Staff update product files" ON storage.objects FOR UPDATE TO authenticated
  USING (bucket_id IN ('product-images', 'product-datasheets')
    AND (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'editor')));
CREATE POLICY "Staff delete product files" ON storage.objects FOR DELETE TO authenticated
  USING (bucket_id IN ('product-images', 'product-datasheets')
    AND (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'editor')));
