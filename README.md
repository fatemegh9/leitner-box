# جعبه لایتنر

اپلیکیشن فلش‌کارت با روش جعبه لایتنر؛ React + TypeScript، کاملاً سمت کاربر و با ذخیره در LocalStorage.

## اجرا

```bash
pnpm install        # یا npm install
pnpm dev            # اجرای توسعه
pnpm typecheck      # بررسی نوع‌ها
pnpm build          # typecheck + build
```

## ساختار

- `src/types.ts` — مدل داده
- `src/logic/` — منطق خالص (لایتنر، جلسه، جای خالی، جست‌وجو، اعتبارسنجی، reducer، ذخیره‌سازی) بدون وابستگی به React
- `src/components/`, `src/pages/` — رابط کاربری
- وابستگی‌ها: `react`, `react-dom`, `react-router-dom` (جابه‌جایی صفحه‌ها)
