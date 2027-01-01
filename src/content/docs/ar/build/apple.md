---
title: تطبيقات Apple بلغة Swift
description: اختيار واجهة سيدرا المناسبة لتطبيقات iOS وiPadOS وmacOS وتوليد عميل Swift.
---

## اختيار واجهة التطبيق

| التطبيق | الواجهة | بيانات الاعتماد |
| --- | --- | --- |
| تطبيق تسوّق لمنشأة واحدة | [واجهة المتجر](/ar/reference/storefront/) | مفتاح المنشأة القابل للنشر ورمز العميل |
| تطبيق سيدرا للتاجر | [واجهة تطبيق سيدرا](/ar/reference/app/) | جلسة التطبيق من مزوّد مفعّل |
| أداة داخلية للتاجر | واجهة وكيل التاجر عبر خادم وسيط | احتفظ ببيانات `sdr_int_` في الخادم فقط |

## مثال URLSession

اختر علامة Swift في [الأمثلة البرمجية](/ar/build/examples/). يقرأ المثال بيانات المنشأة ويعرض المنتجات باستخدام `async` و`await` و`Decodable` دون تبعيات إضافية.

## تسجيل الدخول إلى تطبيق سيدرا

اقرأ `GET /sedra/app/auth/providers` أولاً واعرض الطرق المفعّلة فقط. عند استخدام Apple، أرسل إليها ناتج SHA-256 لقيمة عشوائية، ثم أرسل القيمة الأصلية `nonce` مع `identity_token` إلى `POST /sedra/app/auth/apple`. عند استخدام Google على iOS، أرسل `id_token` إلى `POST /sedra/app/auth/google`.

احفظ `access_token` و`refresh_token` في Keychain. أرسل رمز الوصول الصالح لمدة 30 دقيقة في `Authorization: Bearer`. نفّذ طلباً واحداً في كل مرة إلى `POST /sedra/app/auth/refresh` واستبدل الرمزين معاً. تؤدي محاولة استخدام رمز تحديث مستبدل إلى إلغاء الجلسة. اقرأ `GET /sedra/app/me` لمعرفة دور الشخص وعضوياته.

## وضع التاجر

إذا كان الشخص مسؤولاً في المنصّة وعضواً في منشأة، أرسل `X-Sedra-Context: merchant` مع كل طلب في وضع التاجر. تُطبّق صلاحيات العضوية فقط، من مالك أو مدير أو مشغّل أو مشاهد، مع قيود حساب البائع. عند غياب العضوية يظهر `403` مع `not_a_member`. يعرض `/businesses/{tenant}/experience` قيمة `context: "merchant"` ودور العضو. من دون الترويسة يحتفظ مسؤول المنصّة بسياق `platform`.

## عنوان الموقع

يمكن للمالك التحقّق من العنوان عبر `GET /sedra/app/website-address?address=…&tenant=…` وحفظه عبر `POST /sedra/app/businesses/{tenant}/website/address`. اقرأ الرابط العام `url` من `GET /sedra/app/businesses/{tenant}/website`. راجع [النطاقات المخصّصة](/ar/build/themes/).

## منشآت الاختبار

عند ظهور `is_test_business: true` في `GET /sedra/app/me`، اعرض علامة «اختبار» واضحة واستبعد المنشأة من أعداد التجّار والملخّصات الفعلية.

## توليد عميل Swift

في اختبار 28 نوفمبر 2026 على macOS باستخدام Swift 6.4 و[Swift OpenAPI Generator](https://github.com/apple/swift-openapi-generator) بالإصدار 1.14.4 وswift-openapi-runtime بالإصدار 1.13.4 وswift-openapi-urlsession بالإصدار 1.4.0، نجح توليد العميلين وترجمتهما. تتضمّن اختبارات `tests/swift` الحالات التالية.

| العقد | نتيجة الاختبار |
| --- | --- |
| [واجهة التطبيق](/openapi/app.json) | نجحت قراءة `appAuthProviders()` وأعاد `appMe()` دون جلسة خطأ `401` من النوع المتوقّع |
| [واجهة المتجر](/openapi/storefront.json) | نجحت قراءة المناطق والمنتجات والحقول الموسّعة وتفاصيل المنتج وإنشاء السلّة وإضافة العناصر مع إعداد التاريخ أدناه |
| [وكيل التاجر](/openapi/agent.json) | مخصّص للخادم وخارج نطاق اختبار التطبيقات |

تتضمّن تواريخ سيدرا أجزاء من الثانية مثل `2026-11-28T09:43:27.495Z`. استخدم الإعداد التالي لقراءتها.

```swift
import OpenAPIRuntime
import OpenAPIURLSession

let client = Client(
  serverURL: try Servers.Server1.url(),
  configuration: Configuration(dateTranscoder: .iso8601WithFractionalSeconds),
  transport: URLSessionTransport()
)
```

- يتيح `?fields=` اختيار الحقول، لذلك قد تكون خصائص الكائنات اختيارية مع بقاء حقول الاستجابة الرئيسية مطلوبة.
- قد تظهر النماذج المجمّعة بواسطة `allOf` في `value1` و`value2`، مثل `response.value2.products`.
- مرّر المفتاح في `headers: .init(xPublishableApiKey: …)`.

إعداد مبسّط لملف `openapi-generator-config.yaml`

```yaml
generate: [types, client]
accessModifier: public
namingStrategy: idiomatic
```

لا تتوفّر حزمة Swift رسمية عامة لسيدرا حالياً. استخدم URLSession أو ولّد العميل من [ملفات OpenAPI](/ar/reference/downloads/).

## الملف الشخصي

- اقرأ الملف عبر `GET` وحدّثه عبر `PATCH /sedra/app/me/profile`. يشمل الاسم واسم العرض وهاتف التواصل واللغة وتفضيلات الإشعارات بحسب الفئة.
- ارفع الصورة بصيغة base64 عبر `POST /sedra/app/me/avatar`. الصيغ المقبولة PNG وJPEG وWebP حتى 2 ميغابايت مع فحص المحتوى. استخدم `DELETE` لإزالتها.

تُدار طرق الدخول المرتبطة والجلسات وحذف حساب مستخدم التطبيق داخل تطبيق سيدرا. عند توفّر `user_message` اختر `ar` أو `en` للعرض واعتمد على `code` و`details.reason` في منطق التطبيق.
