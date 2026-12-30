# مستندات پلتفرم Integrated Systems

## نقشهٔ مستندات

برای هر کار از ردیف مرتبط شروع کنید. مرجع هر موضوع را در همان مسیر به‌روز کنید و سند تازه را در این فهرست یا فهرست بخش مربوط پیوند دهید. پوشه‌های «اسناد تولیدی من» و «اسناد کارفرما» محل نگهداری منابع اصلی هستند. فایل‌های خصوصی را در گزارش‌ها بازنشر نکنید.

| موضوع و مخاطب | مسیر و نقطهٔ شروع | آنچه اینجا ثبت می‌شود |
|---|---|---|
| تحلیل محصول | [product/requirements](product/requirements/question-bank-prd.md) | هدف، دامنه، شناسه، منبع نیاز، معیار پذیرش و پرسش باز |
| قواعد کسب‌وکار | [product/business-rules](product/business-rules/README.md) | شرط، نتیجه، استثنا و ارجاع به نیاز |
| شناخت کاربر | [product/user-roles](product/user-roles/teachers.md) | نقش، وظیفه، نیاز و محدودیت کاربر |
| گردش کار | [product/workflows](product/workflows/README.md) | اقدام کاربر، پاسخ سامانه و مسیر جایگزین |
| طراحی فنی | [architecture](architecture/overview.md) | [مسئولیت سرویس‌ها](architecture/modules.md)، [داده](architecture/database.md) و [ارتباطات](architecture/integrations.md) |
| تصمیم پروژه | [decisions](decisions/INDEX.md) | چرایی انتخاب محصول یا معماری و محدودیت‌های سراسری |
| مصرف‌کنندهٔ سرویس | [api](api/README.md) | قرارداد درخواست، پاسخ، خطا و نسخه |
| ارزیابی کیفیت | [testing](testing/README.md) | سناریو، ورودی، انتظار و معیار قبولی |
| دسترسی | [security](security/authentication-and-iam.md) | احراز هویت، مجوز و مرز دسترسی |
| راه‌اندازی | [deployment](deployment/getting-started.md) | پیش‌نیازها، نصب، تنظیم و بررسی سلامت محیط |
| بهره‌برداری فنی | [operations](operations/troubleshooting.md) | نشانهٔ خرابی، تشخیص، رفع و بازیابی |
| کاربر نهایی | [user-guide](user-guide/README.md) | روش استفاده از امکانات موجود و محدودیت‌هایشان |
| ایجنت توسعه | [development agent's docs](development%20agent%27s%20docs/README.md) | قواعد کار، وضعیت کارت، شواهد، سوابق و تصمیم روش توسعه |

## این پروژه چیست؟

**Integrated Systems** پلتفرم پایه برای سامانه‌های سازمانی با معماری **میکروسرویس + میکروفرانت** است: SSO، IAM، Gateway، Shell، Base Entity و Flow. سرویس و فرانت محصول روی همین بستر اضافه می‌شوند.

## راهنمای مطالعهٔ پلتفرم

**QuestionGenerator، نسخهٔ اولیه با پیاده‌سازی واقعی** — [دامنهٔ مصوب](decisions/DEC-019.md) · [برنامهٔ ساخت و آزمون](development%20agent%27s%20docs/question-generator-plan.md) · [مستندات همراه بستهٔ مستقل](../standalone/question-generator-rebuild/docs/README.md)

حسابان ۲ — [گزینه‌های پیاده‌سازی و برنامهٔ پیشنهادی](development%20agent%27s%20docs/calculus-plan.md)

بانک سؤال — [نیازمندی‌های بانک](product/requirements/question-bank-prd.md) · [حسابان ۲](product/requirements/subjects/calculus-prd.md) · [معماری ویرایشگر](architecture/editor.md) · [مدل سؤال](architecture/question-model.md) · [تنظیمات](architecture/configuration.md) · [ویرایشگر مشترک](product/requirements/editor-prd.md) · [سوابق توسعه و پذیرش ویرایشگر](development%20agent%27s%20docs/editor-plan.md) · [کاربران ویرایشگر](product/user-roles/teachers.md)

| # | سند | محتوا |
|---|-----|--------|
| 1 | [معرفی و مفاهیم پایه](architecture/introduction.md) | میکروسرویس، میکروفرانت، Gateway، Shell، SSO، IAM |
| 2 | [ساختار پوشه‌ها](architecture/project-structure.md) | درخت ریپو و نقش هر پوشه |
| 3 | [معماری و جریان درخواست](architecture/overview.md) | دیاگرام، احراز هویت، پروکسی API |
| 4 | [سرویس‌های بک‌اند](architecture/modules.md) | SSO، IAM، Base Entity، Flow |
| 5 | [فرانت‌اند و Shell](architecture/frontends.md) | پورت‌ها، URLها، لود MFها |
| 6 | [دیتابیس](architecture/database.md) | PostgreSQL، اسکیما، Redis |
| 7 | [راه‌اندازی از صفر](deployment/getting-started.md) | نصب، env، اجرای stack |
| 8 | [راهنمای توسعه](development%20agent%27s%20docs/development.md) | اسکریپت‌ها، build، افزودن محصول |
| 9 | [احراز هویت و IAM](security/authentication-and-iam.md) | سشن، نقش، بخش‌های فرانت |
| 10 | [پکیج‌های مشترک](architecture/packages.md) | shared-ui و وابستگی‌ها |
| 11 | [عیب‌یابی](operations/troubleshooting.md) | خطاهای رایج |
| 12 | [راه‌اندازی sandbox](deployment/sandbox-fresh-setup.md) | PostgreSQL/Redis روی پورت جدا + seed دمو |

## شروع سریع

**Sandbox (پورت 5433):** [راه‌اندازی sandbox](deployment/sandbox-fresh-setup.md)

```bash
npm install
npm run sandbox:setup
npm run dev:stack
```

**PostgreSQL روی 5432:**

```bash
psql -h 127.0.0.1 -p 5432 -U postgres -f databases/00-create-databases.sql
psql -h 127.0.0.1 -p 5432 -U postgres -d sso_runtime -f databases/sso_runtime-schema.sql
psql -h 127.0.0.1 -p 5432 -U postgres -d base_entity_runtime -f databases/base_entity_runtime-schema.sql
psql -h 127.0.0.1 -p 5432 -U postgres -d flow_orchestrator -f databases/flow_orchestrator-schema.sql
# .env هر سرویس را از .env.example کپی و تنظیم کنید
npm run dev:stack
```

| آدرس | نقش |
|------|-----|
| http://localhost:5173 | Shell |
| http://localhost:4000 | Gateway (`/health`) |
| http://localhost:5176/login | ورود (mf-sso) |
| http://localhost:5177/iam | مدیریت دسترسی |
