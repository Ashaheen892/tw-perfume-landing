# مجموعة العطور

صفحتا هبوط لمتاجر العطور. النَّدّ تعرض القارورة وطبقات العطر وثباته واختبار اختيار العطر، وأثر تختصر الطريق إلى الحجم والعرض والآراء.

المستودع: https://github.com/Ashaheen892/tw-perfume-landing

سلة تطلب قالبين على الأقل لمجموعة صفحات الهبوط. التاجر يختار القالب من قنوات البيع ثم صفحات الهبوط، ويعدّل النصوص والصور من لوحة التحكم. في صفحة منتج تفتح أزرار الشراء الشراء السريع، وفي صفحة العروض تتبع رابط الزر.

## النَّدّ — `templates/nadd.json`

1. رأس العطر (`scent-bar`)
2. واجهة القارورة (`flacon-hero`)
3. هرم الطبقات (`note-pyramid`)
4. مقياس الثبات (`sillage-meter`)
5. اعرف عطرك (`scent-finder`)
6. اختيار القارورة (`flacon-pick`)
7. ماذا لاحظوا (`skin-notes`)
8. عرض القارورة (`decant-clock`)
9. أسئلة العطر (`scent-faq`)
10. أرقام الدار (إحصائيات) (`scent-figures`)
11. بيوت الزيوت (ماركات) (`oil-houses`)
12. شركاء القارورة (شركاء النجاح) (`bottle-partners`)
13. استشارة عطرية (تواصل سريع) (`scent-call`)
14. فوتر العطر (`scent-footer`)

## أثر — `templates/athar.json`

1. رأس العطر (`scent-bar`)
2. اختيار القارورة (`flacon-pick`)
3. هرم الطبقات (`note-pyramid`)
4. عرض القارورة (`decant-clock`)
5. ماذا لاحظوا (`skin-notes`)
6. أسئلة العطر (`scent-faq`)
7. أرقام الدار (إحصائيات) (`scent-figures`)
8. بيوت الزيوت (ماركات) (`oil-houses`)
9. شركاء القارورة (شركاء النجاح) (`bottle-partners`)
10. استشارة عطرية (تواصل سريع) (`scent-call`)
11. فوتر العطر (`scent-footer`)

## التشغيل

```bash
pnpm install
pnpm dev      # معاينة محلية
pnpm build    # يبني dist ويحدّث twilight-bundle.json
pnpm audit:salla
```

الإعدادات الافتراضية والقوالب تُكتب من `scripts/build-manifest.mjs` (والدوال المشتركة في `scripts/kit.mjs`). عدّل النصوص هناك ثم شغّل `pnpm build`.
