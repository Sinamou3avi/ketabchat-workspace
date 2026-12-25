# کتابچت | KetabChat

یک پلتفرم مینیمال برای کشف کتاب و گفت‌وگو با دستیار کتاب‌خوان.

## پیش‌نیازها
- Node.js 20+
- npm
- اختیاری: Docker و Docker Compose برای اجرای کانتینری محیط توسعه

## اجرای محلی با Node.js

از پوشه backend، وابستگی‌ها را با `npm ci` نصب و با `npm start` اجرا کنید. سپس [http://localhost:3001](http://localhost:3001) را باز کنید.

برای اجرای تست‌ها از همان پوشه، دستور `npm test` را اجرا کنید.

سرور از متغیر محیطی `PORT` استفاده می‌کند و در صورت تنظیم نبودن آن، پورت `3001` را انتخاب می‌کند. مقدار باید یک عدد صحیح بین 1 و 65535 باشد.

## اجرای اختیاری با Docker Compose

از ریشه مخزن دستور `docker compose up --build` را اجرا کنید و [http://localhost:3001](http://localhost:3001) را باز کنید.

برای تغییر پورت میزبان، مقدار `KETABCHAT_HOST_PORT` را در محیط یا فایل محلی `.env` تنظیم کنید. نمونه در `.env.example` قرار دارد. برای توقف سرویس از `docker compose down` استفاده کنید.

این تنظیمات صرفاً مسیر جایگزین توسعه محلی هستند و به معنی انتخاب پلتفرم یا معماری استقرار production نیستند.

## قابلیت‌ها

### فرانت‌اند
- رابط واکنش‌گرا با HTML، CSS و JavaScript ساده
- جست‌وجو و فیلتر دسته‌بندی کتاب
- نمایش جزئیات کتاب
- چت نمونه متصل به API

### API بک‌اند
- `GET /api/health` وضعیت سرویس
- `GET /api/books` فهرست کتاب‌ها با فیلتر جست‌وجو و دسته
- `GET /api/books/:id` جزئیات کتاب
- `GET /api/categories` دسته‌بندی‌ها
- `POST /api/chat` گفت‌وگو با دستیار نمونه
- `GET /api/chat/:sessionId` تاریخچه نشست

## تکنولوژی‌ها
- Frontend: HTML5, CSS3, Vanilla JavaScript
- Backend: Node.js 20, Express 4
- Package manager: npm
- Optional local runtime: Docker Compose
