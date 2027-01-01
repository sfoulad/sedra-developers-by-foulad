---
title: البدء
description: تحقّق من المتجر واقرأ أول ثلاثة منتجات.
---

## ١. حدّد المتجر

استخدم Bash وcURL واضبط `SEDRA_PUBLISHABLE_KEY` على المفتاح القابل للنشر لمتجر تجريبي مصرّح به. لن يعمل مفتاح التاجر السرّي هنا.

```bash
set -eu
: "${SEDRA_PUBLISHABLE_KEY:?Set the store publishable key}"
curl -fsS https://api.sedra.one/store/sedra/tenant \
  -H "x-publishable-api-key: $SEDRA_PUBLISHABLE_KEY"
```

تحقّق من `tenant.handle` و`tenant.currency_code`، ثم اضبط `REGION_ID` على قيمة `tenant.region_id`. إذا غابت القيمة، اطلب `GET /store/regions` بالترويسة نفسها وتأكّد من المنطقة المناسبة مع التاجر.

## ٢. اقرأ المنتجات

```bash
: "${REGION_ID:?Set the region ID returned for this store}"
curl -fsS --get https://api.sedra.one/store/products \
  -H "x-publishable-api-key: $SEDRA_PUBLISHABLE_KEY" \
  --data-urlencode "region_id=$REGION_ID" --data-urlencode 'limit=3' \
  --data-urlencode 'fields=id,title,handle,*variants.calculated_price'
```

تحتوي الاستجابة على مصفوفة `products` وقد تكون فارغة. إذا غاب السعر المحسوب لأحد الخيارات، راجع المنطقة والعملة. لا تعرض السعر المفقود على أنه صفر.

## ٣. اختر الخطوة التالية

- [أنشئ واجهة متجر](/ar/build/storefronts/) أو [تصفّح صفحات المنتجات](/ar/start/pagination/).
- عند الربط من الخادم [تحقّق من الهوية والصلاحيات](/ar/start/authentication/) قبل قراءة سجلات التاجر.
- [اربط مساعدًا](/ar/ai/merchant-guide/) أو [ابدأ كتاجر](/ar/help/).
- تصفّح [أمثلة الشيفرة](/ar/build/examples/) و[فهرس العمليات](/ar/reference/operations/).
