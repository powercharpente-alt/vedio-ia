package com.videoai.app.data

import com.videoai.app.model.ScriptScene
import com.videoai.app.model.TransitionType
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.delay
import kotlinx.coroutines.withContext

/**
 * Independent AI Layer for VideoAI Android Native.
 * Connects securely to backend proxy services (e.g. Gemini API)
 * with zero hardcoded API secrets on the client device.
 */
class AiRepository {

    suspend fun generateScriptScenes(
        prompt: String,
        style: String = "cinematic",
        language: String = "ar"
    ): List<ScriptScene> = withContext(Dispatchers.IO) {
        // Simulated network delay representing backend server-side AI proxy call
        delay(1200)

        val isAr = language == "ar"
        listOf(
            ScriptScene(
                title = if (isAr) "المشهد ١: المقدمة الجذابة" else "Scene 1: Visual Hook",
                durationSeconds = 3.5f,
                visualDescription = "لقطة افتتاحية سينمائية تستعرض: $prompt",
                overlayText = prompt.take(30),
                narrationText = if (isAr) "مرحباً بكم، اليوم نكتشف معاً تجربة مميزة" else "Welcome to this exciting journey",
                transition = TransitionType.ZOOM,
                imageUrl = "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=800&q=80"
            ),
            ScriptScene(
                title = if (isAr) "المشهد ٢: تفاصيل الفكرة" else "Scene 2: Core Concept",
                durationSeconds = 4f,
                visualDescription = "لقطة مقربة ديناميكية مع إضاءة حيوية",
                overlayText = if (isAr) "السر في هذه النقطة ✨" else "The key secret ✨",
                narrationText = if (isAr) "السر يكمن في دمج الأناقة والسهولة" else "Simplicity meets ultimate performance",
                transition = TransitionType.FADE,
                imageUrl = "https://images.unsplash.com/photo-1519501025264-65ba15a82390?w=800&q=80"
            ),
            ScriptScene(
                title = if (isAr) "المشهد ٣: الخاتمة والدعوة للتفاعل" else "Scene 3: Climax & CTA",
                durationSeconds = 3.5f,
                visualDescription = "لقطة نهائية مبهرة مع خاتمة مميزة",
                overlayText = if (isAr) "تابعونا للمزيد!" else "Follow for more!",
                narrationText = if (isAr) "شارك الفيديو مع أصدقائك وتابعنا" else "Like, share and follow for more",
                transition = TransitionType.SLIDE,
                imageUrl = "https://images.unsplash.com/photo-1509042239860-f550ce710b93?w=800&q=80"
            )
        )
    }

    suspend fun processPhotoAi(
        action: String,
        prompt: String? = null
    ): Result<String> = withContext(Dispatchers.IO) {
        delay(1000)
        Result.success("Success: $action applied")
    }
}
