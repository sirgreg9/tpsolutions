## Scope

Full admin portal for EmacJr behind login. Built on Lovable Cloud (DB + auth + storage). Storefront keeps reading existing products until you import them; the admin can create/edit on top of that.

## Phases (delivered in this turn)

### 1. Foundation
- Enable Lovable Cloud.
- Migrations:
  - `app_role` enum (`admin`, `editor`, `viewer`) + `user_roles` table + `has_role()` security-definer fn.
  - `categories`, `products`, `product_variations`, `product_related`, `product_assets` (images + datasheets).
  - `customers` (unique by phone), `orders` + `order_items` (logged from WhatsApp checkout & signup).
  - `inquiries` (bulk-orders + services form submissions).
- Storage buckets: `product-images` (public), `product-datasheets` (public).
- RLS: public read for products/categories/variations/assets; writes restricted to `admin`/`editor`; customers/orders/inquiries readable by `admin`/`viewer` only.

### 2. Auth & portal shell
- `/auth` page (email + password, no public signup for staff — admin invites via Cloud Users panel).
- `/admin` layout protected by `_authenticated` + role check (`admin`/`editor`/`viewer`).
- Sidebar: Dashboard, Products, Customers, Orders, Inquiries, Staff (admin-only).

### 3. Product management
- List with search/filter, bulk actions.
- Edit page: title, slug, category, price, description (rich text), condition, location, status.
- Image gallery upload (multi, drag-reorder, primary flag).
- Datasheet PDF upload.
- Variations table (e.g. size/voltage/SKU/price/stock).
- Related-products picker.

### 4. Customers & orders
- WhatsApp checkout updated to POST order + upsert customer to DB before opening WA link.
- Optional account signup on storefront (`/account`) — order history view.
- Admin: customer list, detail page with order history, CSV export.

### 5. Inquiries inbox
- Bulk-orders & services forms POST to `inquiries` table.
- Admin inbox: list, status (new/contacted/closed), notes.

### 6. Dashboard analytics
- Cards: orders today/week/month, revenue, new customers, top categories.
- Recent orders & inquiries.

### 7. Staff management (admin-only)
- List users + roles. Assign/revoke roles. (User creation via Cloud Users panel — link provided.)

## Notes
- Existing 253 JSON products remain visible on the storefront. Admin starts empty; an "Import from JSON" button on Products imports them in one click when you're ready.
- WhatsApp number still configured in code (`src/lib/cart.tsx`) — let me know if you want it admin-editable too.

This is a large build (≈25–35 files). I'll ship it end-to-end in this turn unless you want me to stop after a specific phase.