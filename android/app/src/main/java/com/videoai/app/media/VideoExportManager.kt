package com.videoai.app.media

import android.content.Context
import androidx.media3.common.MediaItem
import androidx.media3.transformer.Composition
import androidx.media3.transformer.EditedMediaItem
import androidx.media3.transformer.EditedMediaItemSequence
import androidx.media3.transformer.ExportException
import androidx.media3.transformer.ExportResult
import androidx.media3.transformer.Transformer
import com.videoai.app.model.VideoProject
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import java.io.File
import kotlin.coroutines.resume
import kotlin.coroutines.suspendCancellableCoroutine

/**
 * Android native video export engine powered by AndroidX Media3 Transformer.
 * Generates hardware-encoded MP4 videos ready to share.
 */
class VideoExportManager(private val context: Context) {

    suspend fun exportProject(
        project: VideoProject,
        onProgress: (Int) -> Unit
    ): Result<File> = withContext(Dispatchers.IO) {
        val outputFile = File(
            context.cacheDir,
            "videoai_export_${System.currentTimeMillis()}.mp4"
        )

        suspendCancellableCoroutine { continuation ->
            try {
                val editedItems = project.clips.map { clip ->
                    EditedMediaItem.Builder(MediaItem.fromUri(clip.uri)).build()
                }

                val sequence = EditedMediaItemSequence(editedItems)
                val composition = Composition.Builder(listOf(sequence)).build()

                val transformer = Transformer.Builder(context)
                    .addListener(object : Transformer.Listener {
                        override fun onCompleted(composition: Composition, exportResult: ExportResult) {
                            onProgress(100)
                            continuation.resume(Result.success(outputFile))
                        }

                        override fun onError(
                            composition: Composition,
                            exportResult: ExportResult,
                            exportException: ExportException
                        ) {
                            continuation.resume(Result.failure(exportException))
                        }
                    })
                    .build()

                onProgress(20)
                transformer.start(composition, outputFile.absolutePath)
                onProgress(60)
            } catch (e: Exception) {
                continuation.resume(Result.failure(e))
            }
        }
    }
}
