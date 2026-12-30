# به‌روزرسانی اسکرچ اصلی، ۳۰ دسامبر ۲۰۲۶

کاربر بررسی و اعمال آخرین تغییرات این مخزن را درخواست کرد. مرجع develop در
mirbehnam/scratch-editor-fa و مقصد شاخهٔ محلی my-develop است. آخرین مبنای بررسی
انتخابی ab2a198d5f5bbcb71b28e3cfde6c45b27553b0df بود. مقصد دریافت‌شده
a7672fa9987cbefacba6e45b1ac32f7a1865c218 است.

این ادامهٔ ادغام انتخابی قبلی است. تاریخچهٔ develop به‌طور کامل merge نشده است.
وضعیت محلی شامل اصلاحات Blocks، SVG، صدا، فونت‌های بیت‌مپ و تغییرات رابط بود.
قبل از ویرایش، patch و تمام فایل‌های تغییرکرده و untracked بیرون مخزن حفظ شدند.

## بررسی پیش از اعمال

| گروه | تغییر و اثر | تطبیق با نسخهٔ سفارشی |
| --- | --- | --- |
| ec41472592، 690e98c35a و merge a6bc1cc538 | پاک‌سازی دادهٔ Paper.js بازگشتی از sandbox، پیش از importJSON، با تست انتها به انتها | مقدارهای سادهٔ metadata حفظ می‌شوند. مسیر SVG sandbox، فونت‌های بیت‌مپ و خروجی PNG حفظ شدند. این کار هنگام ورود تصویر انجام می‌شود. |
| 8d5a8203a8 و merge 2b10ac9a7d | استفاده از SwiftShader در Selenium برای تست WebGL روی Chrome | فقط تست‌ها این آرگومان‌ها را می‌گیرند. تنظیم GPU محصول تغییر نکرد. |
| 817b7a5794، f21bf7cd06 | scratch-audio تا 2.0.279 | بسته‌های منتشرشده با نسخهٔ محلی 2.0.274 مقایسه شدند. تغییرها فقط package.json و CHANGELOG هستند. اصلاح محلی SharedAudioContext حفظ شد. |
| b2c8b66264 | scratch-render-fonts تا 1.0.262 | فایل‌های فونت و کد با 1.0.258 یکسان‌اند. فقط metadata و CHANGELOG تغییر کرده‌اند. |
| 497f665da3 | scratch-sb1-converter تا 2.0.288 | منبع کتابخانه با 2.0.283 یکسان است. فایل‌های تولیدشدهٔ playground و metadata متفاوت‌اند. |
| 650670983c، f977591046، a7672fa998 | webpack تا 5.114.4 | دستورها، اهداف Android، aliasها و بسته‌بندی سفارشی نگه داشته شدند. |
| 6718ff91e9 | نسخه‌های منتخب Babel 7 | Babel 8 وارد اسکرچ اصلی نشد. targets آفلاین حفظ شدند. |
| 182247c292 | Redux Toolkit 2.17.0 | نسخهٔ وابستگی مطابق develop و سازگاری از طریق آزمون GUI بررسی می‌شود. |
| 57a81edd00، db591fe437، 710adc5d45 | Playwright 1.66.1، import-x 4.20.4، Tap 21.8.2 | ابزارهای توسعه و تست به‌روزرسانی شدند. |

تمام تغییرات بالا پیش از ویرایش برای کاربر توضیح داده شدند و درخواست جاری مجوز اعمال بود.
نسخه‌های manifest فقط برای کلیدهای تغییرکردهٔ این بازه تطبیق داده شدند. نسخه‌های داخلی
workspace و ریشه 15.3.0 ثابت‌اند. patch بالادست package-lock جایگزین lock سفارشی نشد.
lockfile از manifestهای ترکیب‌شده با npm ساخته شد.

فهرست‌های sprite، backdrop، costume و sound در این بازه تغییری ندارند.
دانلود رسانه یا افزودن مسیر CDN لازم نبود. آموزش‌ها، بریج و loader اندروید،
دانلودی‌ها، منوی زبان، رفتار RTL، پکیجر و player محلی و اکشن‌های انتشار ثابت‌اند.
توربو و سورس کلاینت Android در محدودهٔ این درخواست قرار ندارند.

## کامیت‌های بررسی‌شده

- a7672fa998 chore(deps): update dependency webpack to v5.114.4
- f977591046 chore(deps): update dependency webpack to v5.114.3
- f21bf7cd06 fix(deps): update dependency scratch-audio to v2.0.279
- 182247c292 chore(deps): update dependency @reduxjs/toolkit to v2.17.0
- 650670983c chore(deps): update dependency webpack to v5.114.2 (#814)
- 6718ff91e9 fix(deps): update babel monorepo (#805)
- 57a81edd00 chore(deps): update playwright monorepo to v1.66.1 (#813)
- db591fe437 chore(deps): update dependency eslint-plugin-import-x to v4.20.4 (#803)
- 710adc5d45 chore(deps): update dependency tap to v21.8.2 (#804)
- 497f665da3 fix(deps): update dependency scratch-sb1-converter to v2.0.288 (#809)
- b2c8b66264 fix(deps): update dependency scratch-render-fonts to v1.0.262 (#810)
- a6bc1cc538 Merge pull request #812 from scratchfoundation/fix/sanitize-paper-json
- 817b7a5794 fix(deps): update dependency scratch-audio to v2.0.278 (#808)
- 690e98c35a test: cover importSvg's handoff import end to end
- ec41472592 fix: keep only scalar data when importing sandboxed SVG JSON
- 2b10ac9a7d Merge pull request #815 from scratchfoundation/fix/ci-chrome-software-webgl
- 8d5a8203a8 test: request software WebGL for Chrome integration tests

## پشتیبان

C:\Users\olobu_nanowoh\AppData\Local\ScratchFarsiAutoBuilder\scratch-update-20261230-034229


## اعتبارسنجی نهایی

- npm ci با Node 24.24.0 و رجیستری اصلی موفق بود. مرورگر آزمون، Chrome نصب‌شده است.
- آزمون بازتولید SVG روی مسیر قبلی شکست خورد. دو خواندن منبع خارجی از metadata ثبت شد.
  سپس ۱۶ مجموعهٔ نقاشی، شامل ۷۵ آزمون، با اصلاح جدید قبول شدند.
- GUI شامل ۷۵ مجموعه، ۴۰۷ آزمون موفق، یک آزمون از قبل skipped و ۱۳ snapshot موفق بود.
- Blocks شامل ۱۰۰ آزمون واحد و ۵۸ آزمون مرورگری موفق بود.
- SVG شامل ۱۴۴ بررسی prefix، sanitize و fixup موفق بود.
- VM شامل ۲۳۷۱ آزمون واحد موفق بود. اجرا با دو worker، timeout برابر ۱۲۰ ثانیه و بدون coverage انجام شد.
- lint فایل‌های نقاشیِ درگیر و تست ساعت بدون خطا بود. دو هشدار قبلی نقاشی باقی است.
- سه آزمون Chromium برای fa/ar/en، دو تم، مقایسه‌ها، سایهٔ انتخاب، دیالوگ قطعه،
  popup حذف و اولویت لایه در drag موفق بودند.
- آزمون مرورگر آفلاین صدا و نقاشی، بارگذاری هر چهار فونت موجود بیت‌مپ، ثبت PNG در SB3،
  نبود فایل فونت در آرشیو، برگشت به vector و ماندگاری checkbox راهنما موفق بود.
  این ویژگی‌های محلیِ موجود حفظ شده‌اند.
- بیلد Android آفلاین موفق و ۱۳۴۷ رسانهٔ کتابخانه تأیید شد. source map وجود ندارد.
- هر ۱۶۰۰ فایل خروجی وب در هر دو پوشهٔ Windows، SHA256 یکسان با build اصلی دارند.
- دو Setup ساخته شدند. اجرای واقعی Electron در x64 و ia32، صدا پیش از اولین gesture،
  ویرایش نقاشی، زبان‌های سه‌گانه و عنوان بومی پنجره موفق بود. نصب در پروفایل کاربر انجام نشد.

## اصلاح‌های لازم در ابزار آزمون

تست چیدمان آیکون افزونه، sounds را با مقدار پیش‌فرض فعال می‌کرد و دو fetch ناموفق
خارجی داشت. در همان fixture گزینهٔ sounds=false اضافه شد، مانند دیگر آزمون‌های UI.
کد تولید محصول عوض نشد.

اجرای نخست Tap تحت بار چند آزمون هم‌زمان، دو فایل را با timeout متوقف کرد.
اجرای کنترل‌شده همچنین یک وابستگی زمانی در io_clock را نشان داد. _step ممکن است
در همان میلی‌ثانیهٔ ساخت Runtime اجرا شود و با وجود رفتار صحیح، assertion پیشروی
ساعت رد شود. فقط در تست cycle، updateCurrentMSecs به‌ازای هر فراخوانی یک میلی‌ثانیه
جلو می‌رود. ساعت واقعی VM تغییری نکرد. مجموعهٔ کامل پس از این اصلاح قبول شد.

## خروجی و محدودیت‌ها

بیلد وب در packages/scratch-gui/build و نصب‌کننده‌ها در
packages/scratch-gui/build-windows/installers هستند. نسخهٔ محصول 15.3.0 ثابت است.

دانلود مستقیم rcedit برای بسته‌بندی Windows خطای HTTP 502 داشت و متوقف شد.
فایل rcedit و آرشیوهای دقیق Electron 42.11.2 از کش موجود و قبلاً استفاده‌شدهٔ
مخزن توربو به کش این پروژه کپی شدند. سورس توربو تغییر نکرد و پروکسی استفاده نشد.
بسته‌بندی از همان خروجی آفلاین جدید انجام شد.

در پایان مرحلهٔ بررسی، بیلد هنوز به assets کلاینت Android منتقل نشده بود.
انتقال بعدی با درخواست کاربر در بخش تحویل زیر ثبت شده است. APK میزبان ساخته یا روی گوشی نصب نشده است.
کد تولید Android و Auto Builder تغییری نکردند. آزمایش بازی سنگین خصوصی انجام نشد.
نتیجهٔ benchmark به همهٔ پروژه‌ها تعمیم داده نمی‌شود. build warningهای اندازهٔ bundle
و declarationهای TypeScript بیرون outputPath ثبت شدند. verifier و اجرای برنامه موفق‌اند.

در پایان مرحلهٔ بررسی، آپدیت هنوز کامیت یا push نشده بود و release/tag ایجاد نشده بود. my-develop و نسخهٔ ریشه
حفظ شده‌اند. برای بازگرداندن، patch و کپی فایل‌های محلی پیش از ویرایش را از مسیر
پشتیبان بالا با HEAD برابر 138f6d2895 مقایسه کنید. reset/clean روی تغییرات محلی اجرا نکنید.

میانهٔ زمان‌ها بر حسب میلی‌ثانیه، از اندازه‌گیری محدود پنج‌تایی

- ready پیش از آپدیت 1733.0 و پس از آن 1670.0
- blocks پیش از آپدیت 71.5 و پس از آن 56.7

داده‌های خام در UPSTREAM_UPDATE_2026-12-30_METRICS.json هستند. اندازه‌گیری‌ها چند ساعت فاصله دارند.

- Scratch-FA-15.3.0-win-ia32-Setup.exe، 175270604 بایت، SHA256 برابر 9af3072f8d70bbbb6f31e691abb376b3596beb860e0e33c0f600b13bfc0684b4
- Scratch-FA-15.3.0-win-x64-Setup.exe، 191349090 بایت، SHA256 برابر 588972a3281ba0e0f68a8ef7411a661a711df25196495626156dc40c334ddd92


## تحویل با درخواست بعدی کاربر

با درخواست کاربر، تغییرات محلی آمادهٔ ثبت و push روی my-develop شدند.
این مجموعه شامل تغییرات محلیِ قبلاً تست‌شدهٔ Blocks، SVG، صدا و فونت بیت‌مپ،
مستندات و به‌روزرسانی انتخابی develop است. درخواست تحویل شامل توربو نبود.

خروجی کامل اسکرچ اصلی، با ۱۶۰۰ فایل، پس از مقایسهٔ SHA256 با هر دو بستهٔ Windows
در مقصد زیر جایگزین شد. staging و پشتیبان بیرون assets هستند و پس از انتقال،
هش تک‌تک فایل‌ها دوباره با خروجی تأییدشده مقایسه شد.

- مقصد برابر C:\Users\olobu_nanowoh\AndroidStudioProjects\farsiscratch\app\src\main\assets\build
- پشتیبان بیلد قبلی برابر C:\Users\olobu_nanowoh\AndroidStudioProjects\farsiscratch\app\src\main\.autobuilder-backups\original-update-20261230-112614\build
- هر 1745 فایل turbobuild پیش و پس از انتقال، SHA256 یکسان داشتند.

پوشهٔ اصلی Android، پروژه‌های ذخیره‌شده و دانلودی‌ها تغییر نکردند. APK جدید در این
مرحله ساخته یا نصب نشد. فرمان‌ها و مسیرهای Auto Builder تغییری نکردند.

پس از push، اکشن restore-point.yml روی سرور برای SHA جدید تگ و source prerelease
می‌سازد. تگ و آرشیو محلی ساخته نمی‌شوند. نسخهٔ ریشه 15.3.0 ثابت است.
