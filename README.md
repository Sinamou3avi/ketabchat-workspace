# کتابچت | KetabChat — Luxury Book Experience

یک پلتفرم لوکس و مینیمال برای کشف کتاب و گفت‌وگو با هوش مصنوعی.

## ساختار پروژه

```
ketabchat/
├── backend/
│   ├── data/books.json     # دیتای کتاب‌ها
│   ├── server.js           # سرور Express
│   └── package.json
├── frontend/
│   └── index.html          # فرانت‌اند کامل (HTML + CSS + JS)
└── README.md
```

## راه‌اندازی

### ۱. نصب وابستگی‌ها

```bash
cd backend
npm install
```

### ۲. اجرای سرور

```bash
npm start
```

سپس مرورگر را باز کنید:

**http://localhost:3001**

## قابلیت‌ها

### فرانت‌اند
- طراحی مینیمال و لوکس (کرم + طلایی + مشکی)
- ریسپانسیو کامل
- جستجوی زنده کتاب
- فیلتر بر اساس دسته‌بندی
- مودال جزئیات کتاب
- چت‌بات هوشمند (متصل به API)

### بک‌اند (Node.js + Express)
- `GET  /api/books`          → لیست کتاب‌ها (با فیلتر جستجو و دسته)
- `GET  /api/books/:id`      → جزئیات یک کتاب
- `GET  /api/categories`     → دسته‌بندی‌ها
- `POST /api/chat`           → چت با دستیار کتاب‌خوان
- `GET  /api/health`         → وضعیت سرور

## تکنولوژی‌ها

- **Frontend**: HTML5, CSS3, Vanilla JS
- **Backend**: Node.js, Express, CORS
- **فونت**: Vazirmatn

---

ساخته شده با ❤️ برای تجربه لوکس کتاب‌خوانی
