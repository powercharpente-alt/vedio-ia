package com.videoai.app.data

import android.content.Context
import com.google.gson.Gson
import com.google.gson.reflect.TypeToken
import com.videoai.app.model.*
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.withContext
import java.io.File

class ProjectRepository(private val context: Context) {
    private val gson = Gson()
    private val projectsFile = File(context.filesDir, "videoai_projects.json")

    private val _projects = MutableStateFlow<List<VideoProject>>(emptyList())
    val projects: StateFlow<List<VideoProject>> = _projects.asStateFlow()

    init {
        loadProjects()
    }

    private fun loadProjects() {
        if (!projectsFile.exists()) {
            val initial = getSampleProjects()
            saveProjectsInternal(initial)
            _projects.value = initial
            return
        }

        try {
            val json = projectsFile.readText()
            val type = object : TypeToken<List<VideoProject>>() {}.type
            val loaded: List<VideoProject> = gson.fromJson(json, type) ?: getSampleProjects()
            _projects.value = loaded
        } catch (e: Exception) {
            e.printStackTrace()
            _projects.value = getSampleProjects()
        }
    }

    suspend fun saveProject(project: VideoProject) = withContext(Dispatchers.IO) {
        val current = _projects.value.toMutableList()
        val index = current.indexOfFirst { it.id == project.id }
        val updatedProject = project.copy(updatedAt = System.currentTimeMillis())

        if (index >= 0) {
            current[index] = updatedProject
        } else {
            current.add(0, updatedProject)
        }

        saveProjectsInternal(current)
        _projects.value = current
    }

    suspend fun deleteProject(id: String) = withContext(Dispatchers.IO) {
        val current = _projects.value.filter { it.id != id }
        saveProjectsInternal(current)
        _projects.value = current
    }

    suspend fun duplicateProject(id: String) = withContext(Dispatchers.IO) {
        val orig = _projects.value.find { it.id == id } ?: return@withContext
        val dup = orig.copy(
            id = java.util.UUID.randomUUID().toString(),
            title = "${orig.title} (نسخة)",
            createdAt = System.currentTimeMillis(),
            updatedAt = System.currentTimeMillis()
        )
        saveProject(dup)
    }

    private fun saveProjectsInternal(list: List<VideoProject>) {
        try {
            val json = gson.toJson(list)
            projectsFile.writeText(json)
        } catch (e: Exception) {
            e.printStackTrace()
        }
    }

    private fun getSampleProjects(): List<VideoProject> {
        return listOf(
            VideoProject(
                id = "sample-1",
                title = "فيديو ريلز سينمائي سريع",
                aspectRatio = AspectRatio.NINE_SIXTEEN,
                clips = listOf(
                    VideoClip(
                        uri = "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=800&q=80",
                        thumbnailUrl = "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=800&q=80",
                        title = "شروق الجبال",
                        durationSeconds = 4f,
                        transition = TransitionType.ZOOM
                    ),
                    VideoClip(
                        uri = "https://images.unsplash.com/photo-1519501025264-65ba15a82390?w=800&q=80",
                        thumbnailUrl = "https://images.unsplash.com/photo-1519501025264-65ba15a82390?w=800&q=80",
                        title = "أضواء المدينة",
                        durationSeconds = 4f,
                        transition = TransitionType.FADE
                    )
                ),
                textOverlays = listOf(
                    TextOverlay(
                        text = "ابدأ يومك بشغف 🚀",
                        startTime = 0.5f,
                        duration = 3f,
                        yPercent = 75f
                    )
                ),
                audioTrack = AudioTrack(title = "Pop Rhythm (تريند حماسي)", genre = "upbeat"),
                thumbnailUrl = "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=800&q=80"
            ),
            VideoProject(
                id = "sample-2",
                title = "إعلان قهوة الصباح",
                aspectRatio = AspectRatio.ONE_ONE,
                clips = listOf(
                    VideoClip(
                        uri = "https://images.unsplash.com/photo-1509042239860-f550ce710b93?w=800&q=80",
                        thumbnailUrl = "https://images.unsplash.com/photo-1509042239860-f550ce710b93?w=800&q=80",
                        title = "فنجان القهوة",
                        durationSeconds = 3.5f,
                        transition = TransitionType.ZOOM
                    )
                ),
                thumbnailUrl = "https://images.unsplash.com/photo-1509042239860-f550ce710b93?w=800&q=80"
            )
        )
    }
}
