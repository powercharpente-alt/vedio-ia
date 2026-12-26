package com.videoai.app.model

import java.util.UUID

enum class AspectRatio(val ratio: Float, val label: String) {
    NINE_SIXTEEN(9f / 16f, "9:16"),
    SIXTEEN_NINE(16f / 9f, "16:9"),
    ONE_ONE(1f, "1:1")
}

enum class ClipType {
    IMAGE, VIDEO, COLOR
}

enum class TransitionType {
    NONE, ZOOM, FADE, SLIDE
}

data class VideoClip(
    val id: String = UUID.randomUUID().toString(),
    val type: ClipType = ClipType.IMAGE,
    val uri: String,
    val thumbnailUrl: String? = null,
    val title: String = "Clip",
    val durationSeconds: Float = 3.5f,
    val volume: Float = 1.0f,
    val transition: TransitionType = TransitionType.ZOOM,
    val filter: String = "none"
)

data class TextOverlay(
    val id: String = UUID.randomUUID().toString(),
    val text: String,
    val startTime: Float = 0f,
    val duration: Float = 3f,
    val xPercent: Float = 50f,
    val yPercent: Float = 50f,
    val fontSizeSp: Float = 22f,
    val colorHex: String = "#FFFFFF",
    val backgroundColorHex: String? = "#B3000000",
    val animation: String = "pop"
)

data class AudioTrack(
    val id: String = UUID.randomUUID().toString(),
    val title: String,
    val artist: String = "VideoAI Studio",
    val uri: String? = null,
    val genre: String = "upbeat",
    val volume: Float = 0.8f
)

data class VideoProject(
    val id: String = UUID.randomUUID().toString(),
    val title: String,
    val aspectRatio: AspectRatio = AspectRatio.NINE_SIXTEEN,
    val clips: List<VideoClip> = emptyList(),
    val textOverlays: List<TextOverlay> = emptyList(),
    val audioTrack: AudioTrack? = null,
    val createdAt: Long = System.currentTimeMillis(),
    val updatedAt: Long = System.currentTimeMillis(),
    val thumbnailUrl: String? = null
) {
    val totalDurationSeconds: Float
        get() = clips.sumOf { it.durationSeconds.toDouble() }.toFloat()
}

data class ScriptScene(
    val id: String = UUID.randomUUID().toString(),
    val title: String,
    val durationSeconds: Float = 3.5f,
    val visualDescription: String,
    val overlayText: String,
    val narrationText: String = "",
    val transition: TransitionType = TransitionType.ZOOM,
    val imageUrl: String? = null
)
