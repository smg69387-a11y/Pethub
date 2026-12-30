# راه‌اندازی اتصال واقعی Supabase در PetHub

1. در https://supabase.com/dashboard یک پروژه بساز.
2. از Project Settings / API یا پنل Connect، Project URL و Publishable key را بردار.
3. فایل `supabase-config.example.js` را به `supabase-config.js` کپی کن و مقادیر واقعی را وارد کن.
4. در Supabase SQL Editor محتوای `supabase/schema.sql` را اجرا کن.
5. فایل `supabase-config.js` را در ریشه کنار `index.html` قرار بده. این فایل را در Git commit نکن؛ publishable key قابل استفاده در مرورگر است، اما کلید secret/service_role مطلقاً ممنوع است.
6. فایل `supabase/pethub-client.js` برای supabase-js v2 نوشته شده و باید بعد از CDN و config بارگذاری شود.

## نکته وضعیت
این مخزن اکنون لایه اتصال، توابع Auth و عملیات بارگذاری/ذخیره را دارد، اما تا زمانی که URL و Publishable Key پروژه واقعی وارد نشود و SQL در پروژه اجرا نشود، اتصال زنده قابل آزمایش نیست. قبل از استفاده عمومی باید تست چندکاربره RLS و تست end-to-end انجام شود.
