# VideoAI - تطبيق أندرويد نيتيف (Android Native)

تطبيق أندرويد أصلي (Native) مبني باستخدام **Kotlin** و **Jetpack Compose** ومكتبات **Android Media3 (ExoPlayer & Transformer)** لإنشاء وتحرير الفيديوهات والصور بالذكاء الاصطناعي، أسهل وأبسط من CapCut ومصمم خصيصاً للمستخدمين الذين لا يملكون خبرة سابقة في المونتاج.

---

## البنية التقنية (Architecture & Tech Stack)

- **لغة التطبيق:** Kotlin 100%
- **واجهة المستخدم:** Jetpack Compose + Material 3
- **مشغل ومعالج الفيديو:** AndroidX Media3 (ExoPlayer & Transformer)
- **منتقي الوسائط:** Android ActivityResultContracts (Photo & Video Picker)
- **تحميل الصور:** Coil Compose
- **التخزين المحلي:** Android Internal Storage (JSON / Room Data Layer)
- **طبقة الذكاء الاصطناعي:** طبقة AI مستقلة (AiRepository) متصلة بخدمات Gemini عبر واجهات API دون كشف مفاتيح سرية
- **دعم اللغات:** العربية (RTL الكامل)، الإنجليزية، الفرنسية
- **السمة:** Dark Mode افتراضياً

---

## شجرة ملفات أندرويد الرئيسية (Android Project Structure)

```
android/
├── build.gradle.kts                 # تكوين Gradle الرئيسي
├── settings.gradle.kts              # إعدادات المشروع وحزم التبعيات
├── gradle.properties
└── app/
    ├── build.gradle.kts             # إعدادات التطبيق والمكتبات
    └── src/main/
        ├── AndroidManifest.xml      # إذن الوسائط، الإنترنت، والنشاط الرئيسي
        ├── res/
        │   ├── values/strings.xml   # النصوص الإنجليزية
        │   ├── values-ar/strings.xml# النصوص العربية (RTL)
        │   ├── values-fr/strings.xml# النصوص الفرنسية
        │   ├── values/colors.xml    # لوحة الألوان
        │   └── values/themes.xml    # سمة التطبيق
        └── java/com/videoai/app/
            ├── MainActivity.kt      # النشاط الرئيسي ومسار الشاشات
            ├── VideoAiApp.kt        # كائن Application
            ├── theme/               # ألوان وسمات Jetpack Compose
            ├── model/               # كائنات البيانات (VideoProject, VideoClip, TextOverlay)
            ├── data/
            │   ├── ProjectRepository.kt # حفظ واسترجاع المشاريع محلياً
            │   └── AiRepository.kt      # طبقة خدمات الذكاء الاصطناعي الآمنة
            ├── media/
            │   ├── Media3PlayerManager.kt # مشغل ExoPlayer للمعاينة
            │   └── VideoExportManager.kt  # معالج تصدير الفيديو MP4 بـ Media3 Transformer
            └── ui/
                ├── home/HomeScreen.kt           # الشاشة الرئيسية والمشاريع
                ├── editor/VideoEditorScreen.kt   # محرر الفيديو البسيط
                ├── editor/TimelineComposable.kt # المخطط الزمني للمقاطع
                ├── text2video/TextToVideoScreen.kt # توليد مشاهد من نص
                ├── photo2video/PhotoToVideoScreen.kt # تحويل ألبوم صور إلى فيديو
                └── photoeditor/PhotoEditorScreen.kt # محرر الصور والممحاة السحرية
```

---

## كيفية تشغيل ومعاينة المشروع على محاكي أندرويد (Android Emulator)

1. افتح **Android Studio**.
2. اختر **Open** وحدد المجلد `android/`.
3. انتظر انتهاء مزامنة Gradle (`Gradle Sync`).
4. اختر أي محاكي أندرويد (Android Emulator مثل Pixel 8 / Android 14 أو أعلى) واضغط على زر **Run ▶**.

---

## خطوات الحصول على ملف APK وتثبيته على هاتف أندرويد حقيقي

### الطريقة الأولى: عبر سطر الأوامر (Terminal)
من داخل مجلد `android/` نفذ الأمر التالي:
```bash
./gradlew assembleDebug
```
سيتم توليد ملف الـ APK في المسار التالي:
```
android/app/build/outputs/apk/debug/app-debug.apk
```

لتثبيته على هاتفك المتصل عبر USB (مع تفعيل خيارات المطور وتصحيح USB):
```bash
adb install app/build/outputs/apk/debug/app-debug.apk
```

### الطريقة الثانية: من داخل Android Studio
1. من القائمة العلوية اختر **Build > Build Bundle(s) / APK(s) > Build APK(s)**.
2. عند اكتمال البناء سيظهر إشعار يحتوي على رابط **locate**.
3. انقل ملف الـ `app-debug.apk` إلى هاتفك عبر البلوتوث، التلغرام، أو كابل الـ USB، ثم انقر عليه في هاتفك لتثبيته مباشرة!
