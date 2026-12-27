# کتابچت | KetabChat

یک پلتفرم مینیمال برای کشف کتاب و گفت‌وگو با دستیار کتاب‌خوان.

## پیش‌نیازها
- Node.js 20+
- npm
- اختیاری: Docker و Docker Compose برای اجرای کانتینری محیط توسعه

## اجرای محلی با Node.js

از پوشه `backend`، وابستگی‌ها را با `npm ci` نصب کنید. برای فعال شدن API کاتالوگ و گفت‌وگو، ابتدا `DATABASE_URL` را تنظیم کنید، سپس `npm run migrate:up` و `npm run seed:catalogue` را اجرا کنید و در پایان با `npm start` سرور را بالا بیاورید. تاریخچه گفت‌وگو در PostgreSQL ذخیره می‌شود؛ مرورگر از cookie امن HttpOnly استفاده می‌کند و حذف گفت‌وگو فقط با تأیید کاربر انجام می‌شود. سپس [http://localhost:3001](http://localhost:3001) را باز کنید. راه‌اندازی PostgreSQL محلی در بخش پایین توضیح داده شده است. راهنمای provider-neutral پشتیبان‌گیری و بازیابی در [DATABASE_OPERATIONS.md](docs/engineering/DATABASE_OPERATIONS.md) قرار دارد.

برای اجرای تست‌ها از همان پوشه، دستور `npm test` را اجرا کنید.

سرور از متغیر محیطی `PORT` استفاده می‌کند و در صورت تنظیم نبودن آن، پورت `3001` را انتخاب می‌کند. مقدار باید یک عدد صحیح بین 1 و 65535 باشد. اتصال PostgreSQL با `DATABASE_URL` و pool محدود (پیش‌فرض 10 اتصال و حداکثر 20) پیکربندی می‌شود. TLS در محیط‌هایی که نیاز دارند با `DATABASE_SSL=true` فعال می‌شود. مهاجرت‌ها با `npm run migrate:up` و به‌صورت مرحله release اجرا می‌شوند، نه هنگام startup سرور. پس از اعمال migrationها، seed اولیه کاتالوگ را به‌صورت صریح و تراکنشی با `DATABASE_URL=postgres://... npm run seed:catalogue` اجرا کنید؛ این فرمان فقط رکوردها و ارتباط‌های غایب را اضافه می‌کند و مقادیر موجود را به‌روزرسانی یا حذف نمی‌کند.

## اجرای اختیاری با Docker Compose

از ریشه مخزن دستور `docker compose up --build` را اجرا کنید و [http://localhost:3001](http://localhost:3001) را باز کنید.

برای تغییر پورت میزبان، مقدار `KETABCHAT_HOST_PORT` را در محیط یا فایل محلی `.env` تنظیم کنید. نمونه در `.env.example` قرار دارد. برای توقف سرویس از `docker compose down` استفاده کنید.

### PostgreSQL محلی برای تست

برای اجرای دیتابیس تست، دستور `docker compose --profile test up -d --wait postgres-test` را اجرا کنید. سپس از پوشه `backend`، دستور `npm ci` و بعد `DATABASE_URL=postgres://ketabchat:ketabchat_test@localhost:5433/ketabchat_test npm test` را اجرا کنید. مقدار اتصال نمونه در `.env.example` نیز ثبت شده است. برای خاموش کردن دیتابیس تست از ریشه مخزن `docker compose --profile test down` را اجرا کنید. سرویس PostgreSQL در پروفایل `test` جدا از سرویس برنامه است و هیچ تنظیم production را انتخاب نمی‌کند.

این تنظیمات صرفاً مسیر جایگزین توسعه محلی هستند و به معنی انتخاب پلتفرم یا معماری استقرار production نیستند.

## قابلیت‌ها

### فرانت‌اند
- رابط واکنش‌گرا با HTML، CSS و JavaScript ساده
- جست‌وجو و فیلتر دسته‌بندی کتاب
- نمایش جزئیات کتاب
- چت نمونه متصل به API

### API بک‌اند
- `GET /api/health` وضعیت سرویس
- `GET /api/books` فهرست کتاب‌های PostgreSQL با فیلتر جست‌وجو و دسته
- `GET /api/books/:id` جزئیات کتاب
- `GET /api/categories` دسته‌بندی‌ها
- `POST /api/chat` گفت‌وگو با دستیار نمونه
- `GET /api/chat/history` تاریخچه نشست با cookie یا Bearer token
- `DELETE /api/chat/session` حذف صریح نشست و پیام‌های آن

## تکنولوژی‌ها
- Frontend: HTML5, CSS3, Vanilla JavaScript
- Backend: Node.js 20, Express 4
- Package manager: npm
- Optional local runtime: Docker Compose
