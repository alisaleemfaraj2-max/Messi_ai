# Messi_ai — مساعد الدراسة

تطبيق ويب لتلخيص المحاضرات، حل الأسئلة، وكتابة التقارير من ملفات PDF و Word أو النصوص المباشرة، مصمم للعمل مباشرة على **Cloudflare Pages** مع **Google Gemini API**.

## هيكل الملفات
- `index.html`: الواجهة الأمامية باسم **Messi_ai — مساعد الدراسة**.
- `functions/api/process.js`: دالة خادم Cloudflare Pages Function تتصل بـ `gemini-2.5-flash` بشكل آمن دون كشف مفتاح API للمستخدمين.

## طريقة الرفع والتشغيل
1. أنشئ مستودعاً جديداً في GitHub باسم `Messi_ai` وارفع هذه الملفات إليه.
2. في **Cloudflare Pages**، أنشئ مشروعاً جديداً مرتبطاً بمستودع `Messi_ai`.
3. أضف متغير البيئة `GEMINI_API_KEY` (أو `GEMINI_API_KEY1`) بقيمة مفتاح Gemini API الصالح ثم انشر المشروع.
