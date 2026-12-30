# راه‌اندازی اتصال واقعی Supabase در PetHub

## بخش اول: ساخت پروژه
1. وارد https://supabase.com/dashboard شو و یک پروژه جدید بساز.
2. از پنل Connect یا Project Settings → API، مقدار Project URL و Publishable key را بردار.
3. در مخزن GitHub فایل `supabase-config.example.js` را باز کن و Edit بزن.
4. مقدار `url` و `publishableKey` را با اطلاعات پروژه خودت جایگزین کن. این فایل در حال حاضر مستقیماً توسط `index.html` بارگذاری می‌شود.

## بخش دوم: ساخت دیتابیس
1. در داشبورد Supabase وارد SQL Editor شو.
2. فایل `supabase/schema.sql` را از مخزن باز کن.
3. تمام SQL را کپی کن، در SQL Editor قرار بده و Run را بزن.
4. در بخش Table Editor وجود جدول‌های `pets`، `pet_records` و `community_posts` را بررسی کن.

## بخش سوم: احراز هویت
1. در Authentication → Providers، ورود با Email را فعال کن.
2. در Authentication → URL Configuration، آدرس سایت/محیطی را که برنامه را از آن اجرا می‌کنی به Redirect URLs اضافه کن.
3. در تنظیمات ایمیل، تأیید ایمیل را مطابق نیازت تنظیم کن.

## نکات امنیتی
- فقط Publishable key یا کلید قدیمی anon را در فایل مرورگر قرار بده.
- هرگز Secret key یا service_role را در HTML، JavaScript یا GitHub قرار نده.
- RLS در SQL فعال است؛ پیش از استفاده واقعی، دسترسی دو حساب مستقل را آزمایش کن.
- اطلاعات محلی موجود خودکار به حساب ابری منتقل نمی‌شوند؛ ابتدا باید ورود انجام شود و سپس اطلاعات جدید ذخیره شود.

## وضعیت کنونی
کد کلاینت Supabase v2، فرم ورود/ثبت‌نام، بازیابی نشست و همگام‌سازی CRUD در مخزن اضافه شده‌اند. تا زمانی که URL و Publishable Key واقعی در فایل تنظیمات وارد نشود و SQL در پروژه اجرا نشود، اتصال زنده و تست End-to-End ممکن نیست.
