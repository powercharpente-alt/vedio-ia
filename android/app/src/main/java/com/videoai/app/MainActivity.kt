package com.videoai.app

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.material3.Surface
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
import com.videoai.app.data.ProjectRepository
import com.videoai.app.model.VideoProject
import com.videoai.app.theme.DarkBackground
import com.videoai.app.theme.VideoAiTheme
import com.videoai.app.ui.editor.VideoEditorScreen
import com.videoai.app.ui.home.HomeScreen
import com.videoai.app.ui.photo2video.PhotoToVideoScreen
import com.videoai.app.ui.photoeditor.PhotoEditorScreen
import com.videoai.app.ui.text2video.TextToVideoScreen
import kotlinx.coroutines.launch

class MainActivity : ComponentActivity() {

    private lateinit var projectRepository: ProjectRepository

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        projectRepository = ProjectRepository(applicationContext)

        setContent {
            VideoAiTheme {
                Surface(
                    modifier = Modifier.fillMaxSize(),
                    color = DarkBackground
                ) {
                    val coroutineScope = rememberCoroutineScope()
                    val projects by projectRepository.projects.collectAsState()

                    var currentScreen by remember { mutableStateOf("home") }
                    var activeProject by remember { mutableStateOf<VideoProject?>(null) }

                    when (currentScreen) {
                        "home" -> {
                            HomeScreen(
                                projects = projects,
                                onCreateVideo = {
                                    val newProj = VideoProject(title = "مشروع جديد")
                                    activeProject = newProj
                                    currentScreen = "editor"
                                },
                                onTextToVideo = { currentScreen = "text_to_video" },
                                onPhotosToVideo = { currentScreen = "photos_to_video" },
                                onEditPhoto = { currentScreen = "photo_editor" },
                                onOpenProject = { proj ->
                                    activeProject = proj
                                    currentScreen = "editor"
                                },
                                onDeleteProject = { id ->
                                    coroutineScope.launch {
                                        projectRepository.deleteProject(id)
                                    }
                                },
                                onDuplicateProject = { id ->
                                    coroutineScope.launch {
                                        projectRepository.duplicateProject(id)
                                    }
                                }
                            )
                        }

                        "editor" -> {
                            activeProject?.let { proj ->
                                VideoEditorScreen(
                                    project = proj,
                                    onSaveProject = { updated ->
                                        activeProject = updated
                                        coroutineScope.launch {
                                            projectRepository.saveProject(updated)
                                        }
                                    },
                                    onBack = { currentScreen = "home" }
                                )
                            } ?: run {
                                currentScreen = "home"
                            }
                        }

                        "text_to_video" -> {
                            TextToVideoScreen(
                                onOpenInEditor = { proj ->
                                    coroutineScope.launch {
                                        projectRepository.saveProject(proj)
                                    }
                                    activeProject = proj
                                    currentScreen = "editor"
                                },
                                onBack = { currentScreen = "home" }
                            )
                        }

                        "photos_to_video" -> {
                            PhotoToVideoScreen(
                                onOpenInEditor = { proj ->
                                    coroutineScope.launch {
                                        projectRepository.saveProject(proj)
                                    }
                                    activeProject = proj
                                    currentScreen = "editor"
                                },
                                onBack = { currentScreen = "home" }
                            )
                        }

                        "photo_editor" -> {
                            PhotoEditorScreen(
                                onSendToVideoEditor = { proj ->
                                    coroutineScope.launch {
                                        projectRepository.saveProject(proj)
                                    }
                                    activeProject = proj
                                    currentScreen = "editor"
                                },
                                onBack = { currentScreen = "home" }
                            )
                        }
                    }
                }
            }
        }
    }
}
