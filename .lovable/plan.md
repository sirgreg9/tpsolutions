## Issue

Your sign-in is failing with `email_not_confirmed`. The account `techpriority.com.ng@gmail.com` exists but Supabase is blocking login because the confirmation email was never clicked. That's why pages (admin) don't respond after sign-in.

## Fix

1. **Disable "Confirm email" requirement** in auth config so existing and new admin/staff signups can log in immediately (we use Google + password, not email verification, per your earlier setup).
2. **Manually confirm the existing admin user** `techpriority.com.ng@gmail.com` (user_id `966b6c38-5919-424e-a460-1fa9e5b4cf41`) via a one-off migration that sets `email_confirmed_at = now()` for that account so you can log in right away.
3. Verify `/admin` loads after sign-in.

No UI/route changes needed — all admin routes already exist. This is purely an auth-config fix.

Approve and I'll apply it.
