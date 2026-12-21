# توسعهٔ سیستم یکپارچه

از ریشه مخزن کار کنید. ابتدا `git status --short` را اجرا کنید و تغییرات قبلی را جدا گزارش دهید. برای پرسش خواندنی فایل نسازید.

[سه تصمیم مصوب](docs/development%20agent%27s%20docs/records/DEC/INDEX.md)، [استاندارد توسعه](docs/development%20agent%27s%20docs/standard.md) و [معیارهای کیفیت](docs/development%20agent%27s%20docs/nfr.md) را رعایت کنید. برای تغییر از [مهارت نگهداری](.agents/skills/platform-care/SKILL.md) استفاده کنید.

پیش از تغییر [معماری](docs/03-architecture.md) و [مسیر توسعه](docs/08-development.md) و برای رابط کاربری [قواعد پلتفرم](RULE.md) را بخوانید. عضویت بسته‌ها را با package.json، مسیر سرویس‌ها را با apps/gateway/src/config/services.ts و مسیر رابط را با apps/shell/src/routes.tsx تطبیق دهید. فهرست tools/is-base.json مبنای مقایسهٔ فایل‌های اولیه است. آن را با تغییر محصول بازنویسی نکنید.

تغییر کنترل، محصول و زیرساخت مشترک را جدا ثبت کنید. پیش از تغییر پرریسک تصمیم مالک را بگیرید. داده واقعی، راز یا سند خصوصی را وارد گزارش یا سرویس خارجی نکنید.
