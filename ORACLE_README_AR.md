# تسليم قاعدة بيانات Books and Stationery Store

## ملفات قاعدة البيانات

- `SQL Books Store.sql`: إنشاء جديد للجداول والبيانات والحزم.
- `BOOKSSTORE_FULL_DB.sql`: تصدير Oracle كامل. استخدم واحدًا من السكربتين فقط لإنشاء القاعدة.
- `ASSESSMENT_REMEDIATION.sql`: ترقية آمنة نسبيًا للقاعدة الموجودة أو إصلاح بعد الاستيراد؛ يستدعيه السكربتان تلقائيًا بوضع Run Script في SQL Developer.

## قاعدة جديدة في Oracle SQL Developer

1. اتصل بمستخدم المخطط `MY_PROJECT_USER` على خدمة Oracle XE التي يستخدمها مشروعك.
2. افتح `SQL Books Store.sql` واختر **Run Script (F5)**. لا تشغّل السكربتين الأساسيين معًا.
3. إذا لم ينفذ SQL Developer أمر `@@` في آخر الملف، افتح `ASSESSMENT_REMEDIATION.sql` وشغّله يدويًا بعد السكربت الأساسي.
4. راجع `Script Output` و`Log` وتأكد من عدم وجود أخطاء `ORA-` أو `PLS-`.

## قاعدة موجودة فيها بيانات

خذ Export من Oracle قبل الترقية. لا تعِد تشغيل سكربت الإنشاء الأساسي على مخطط قائم؛ شغّل `ASSESSMENT_REMEDIATION.sql` فقط. إذا كانت هناك أسعار غير موجبة أو مخزونات سالبة أو كميات طلب غير صحيحة، سيوقف السكربت إضافة القيود ويذكر السبب.

توحيد `LOGIN` مع `ADMINS` يحوّل صفوف الدخول القديمة إلى روابط مع الحساب الإداري. الحسابان التجريبيان `adminesraa` و`rabi` يُحدّثان إلى PBKDF2. الحسابات القديمة الأخرى توضع بكلمة مرور `RESET_REQUIRED`، وتحتاج إعادة تعيين كلمة مرور عبر الـAPI قبل تسجيل الدخول.

## تحقق من النتيجة

```sql
SELECT object_name, object_type, status
FROM user_objects
WHERE object_type IN ('PACKAGE','PACKAGE BODY','VIEW')
ORDER BY object_name, object_type;

SELECT constraint_name, table_name, status
FROM user_constraints
WHERE constraint_name IN (
  'FK_PROD_CATEGORY','FK_ITEM_PRODUCT','FK_LOGIN_ADMIN',
  'CK_PRODUCT_PRICE_POS','CK_PRODUCT_STOCK_NONNEG','CK_ORDER_ITEM_QTY_INTEGER'
);

SELECT * FROM VW_TOP_RATED_BOOKS;

SELECT name, type, line, position, text
FROM user_errors
ORDER BY name, sequence;
SELECT * FROM PRODUCT_AUTHORS ORDER BY PRODUCT_ID, AUTHOR_ORDER;
SELECT COUNT(*) AS product_count FROM PRODUCTS;
```

## ما تغير بحسب ملاحظات التقييم

- إزالة `ON DELETE CASCADE` من الفئة إلى المنتج، ومن المنتج إلى سطر الطلب؛ سجل الطلب يحمي المنتج الذي بيع. قيود الأسعار والمخزون وكمية الطلب تمنع القيم غير الصحيحة.
- إضافة `PRODUCT_AUTHORS` لعلاقة متعدد إلى متعدد، مع ترحيل المؤلف الحالي لكل كتاب. عمود `PRODUCTS.AUTHOR_ID` باقٍ لتوافق الـAPI القديم؛ دعم أكثر من مؤلف في نموذج الواجهة ما زال يتطلب توسيع عقد الـAPI.
- `BOOK_SEARCH_PKG.SEARCHBOOKS` يدعم ISBN مع إبقاء استدعاء الثلاث معاملات متوافقًا. `PRODUCT_FILTER_PKG.SEARCH_PRODUCTS` يضيف الناشر والسنة والسعر والفرز بالاسم أو السعر، وendpoint `POST /api/Product/Filter` يستعمله.
- `VW_TOP_RATED_BOOKS` يقيّم الكتب فقط.
- الـAPI يتحقق من PBKDF2-SHA256 مع salt عشوائي و210,000 دورة؛ Oracle يحتفظ بالهاش ولا يقارن كلمة المرور الواضحة مباشرة به.
- يضيف الترحيل ربطَي الدخول التجريبيين `rabi` و`adminesraa` إلى `LOGIN` بشكل لا يكرر السجلات عند إعادة التشغيل. بيانات الدخول التجريبية في بيئة المشروع: `rabi / rabi123` و`adminesraa / esraa123`.
- إنشاء الطلب يجري في `ORDER_WORKFLOW_PKG.CREATEORDERWITHITEMS`: يفحص المخزون ويقفل صفوف المنتجات ويحسِب السعر من قاعدة البيانات ويضيف عناصر الطلب ويخصم المخزون في معاملة واحدة. `POST /api/Order` يرسل الترويسة والعناصر معًا ويرجع `orderId`.
- عمليات الإدارة في الـAPI تتطلب JWT؛ سجّلي الدخول من واجهة الإدارة حتى يرسل الفرونت التوكن مع الطلبات الإدارية.
- يحتوي سكربت الترقية على كتب وقرطاسية تجريبية إضافية بأسعار ومخزون؛ الإدخال `MERGE` حتى لا يكرر المنتجات عند إعادة تشغيل الترقية.

