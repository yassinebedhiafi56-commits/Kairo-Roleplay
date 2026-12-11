KAIRO ROLEPLAY — ملفات المشروع الكاملة

شنوة موجود؟
- public/index.html : واجهة اللانشر
- public/style.css : التصميم
- public/app.js : التفاعل مع الواجهة
- server.js : خادم تسجيل دخول Discord OAuth2 مع PKCE
- package.json : المكتبات المطلوبة
- .env.example : مثال للإعدادات السرية

مهم برشة:
1) هذا مشروع بداية (Starter)، موش APK جاهز.
2) افتح index.html في Acode للمعاينة، أما Discord Login الحقيقي ما يخدمش من معاينة ملف محلي. يلزم استضافة HTTPS وتشغيل server.js.
3) في Discord Developer Portal، Redirect URL لازم يكون بالضبط نفس DISCORD_REDIRECT_URI، مثال:
   https://YOUR-DOMAIN.example/auth/discord/callback
   ما تستعملش المثال حرفياً؛ لازم دومين الاستضافة الحقيقي.
4) Client Secret يتحطّ كان في ملف .env على السيرفر. ما تبعثوش لحتى حد وما تحطّوش في app.js أو index.html.
5) مازال ما فماش اتصال SA-MP حقيقي. يلزم نحدّدوا عنوان السيرفر والمنفذ، وبعدها نختاروا/نربطوا Android SA-MP client متوافق. ما نجمش نوعدك بالاتصال قبل الاختبار.
6) ما تحطّش ملف .env في GitHub أو تبعثه في المحادثة.

للتشغيل على استضافة Node.js:
- انسخ .env.example إلى .env وعمّر القيم على السيرفر فقط.
- شغّل: npm install
- شغّل: npm start
- استعمل HTTPS في الاستضافة.
