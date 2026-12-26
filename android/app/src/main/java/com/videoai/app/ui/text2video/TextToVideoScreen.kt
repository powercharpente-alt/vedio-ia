package com.videoai.app.ui.text2video

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import coil.compose.AsyncImage
import com.videoai.app.R
import com.videoai.app.data.AiRepository
import com.videoai.app.model.*
import com.videoai.app.theme.*
import kotlinx.coroutines.launch

@Composable
fun TextToVideoScreen(
    onOpenInEditor: (VideoProject) -> Unit,
    onBack: () -> Unit
) {
    val coroutineScope = rememberCoroutineScope()
    val aiRepository = remember { AiRepository() }

    var prompt by remember { mutableStateOf("") }
    var isGenerating by remember { mutableStateOf(false) }
    var scenes by remember { mutableStateOf<List<ScriptScene>>(emptyList()) }

    Scaffold(
        topBar = {
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .background(DarkSurface)
                    .padding(8.dp),
                verticalAlignment = Alignment.CenterVertically
            ) {
                IconButton(onClick = onBack) {
                    Icon(Icons.Default.ArrowBack, contentDescription = "Back", tint = Color.White)
                }
                Text(
                    text = stringResource(R.string.text_to_video),
                    color = Color.White,
                    fontWeight = FontWeight.Bold,
                    fontSize = 17.sp
                )
            }
        },
        containerColor = DarkBackground
    ) { padding ->
        LazyColumn(
            modifier = Modifier
                .fillMaxSize()
                .padding(padding)
                .padding(16.dp),
            verticalArrangement = Arrangement.spacedBy(16.dp)
        ) {
            item {
                Card(
                    shape = RoundedCornerShape(20.dp),
                    colors = CardDefaults.cardColors(containerColor = DarkSurface),
                    modifier = Modifier.fillMaxWidth()
                ) {
                    Column(
                        modifier = Modifier.padding(16.dp),
                        verticalArrangement = Arrangement.spacedBy(12.dp)
                    ) {
                        Text(
                            text = "اكتب فكرة الفيديو أو السيناريو",
                            color = Color.White,
                            fontWeight = FontWeight.Bold,
                            fontSize = 16.sp
                        )

                        OutlinedTextField(
                            value = prompt,
                            onValueChange = { prompt = it },
                            placeholder = { Text("مثلاً: ٣ عادات صباحية تصنع فارقاً حقيقياً في يومك...", color = Color.Gray) },
                            modifier = Modifier
                                .fillMaxWidth()
                                .height(120.dp),
                            shape = RoundedCornerShape(14.dp)
                        )

                        Button(
                            onClick = {
                                if (prompt.isNotBlank()) {
                                    isGenerating = true
                                    coroutineScope.launch {
                                        scenes = aiRepository.generateScriptScenes(prompt.trim())
                                        isGenerating = false
                                    }
                                }
                            },
                            enabled = prompt.isNotBlank() && !isGenerating,
                            colors = ButtonDefaults.buttonColors(containerColor = AccentIndigo),
                            shape = RoundedCornerShape(14.dp),
                            modifier = Modifier.fillMaxWidth()
                        ) {
                            if (isGenerating) {
                                CircularProgressIndicator(color = Color.White, modifier = Modifier.size(20.dp))
                                Spacer(Modifier.width(8.dp))
                                Text("جاري صياغة المشاهد...")
                            } else {
                                Icon(Icons.Default.AutoAwesome, contentDescription = null)
                                Spacer(Modifier.width(8.dp))
                                Text("توليد المشاهد بالذكاء الاصطناعي", fontWeight = FontWeight.Bold)
                            }
                        }
                    }
                }
            }

            if (scenes.isNotEmpty()) {
                item {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Text("المشاهد المقترحة (${scenes.size})", color = Color.White, fontWeight = FontWeight.Bold, fontSize = 16.sp)

                        Button(
                            onClick = {
                                val clips = scenes.mapIndexed { idx, sc ->
                                    VideoClip(
                                        uri = sc.imageUrl ?: "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=800&q=80",
                                        title = sc.title,
                                        durationSeconds = sc.durationSeconds,
                                        transition = sc.transition
                                    )
                                }
                                val project = VideoProject(
                                    title = prompt.take(30),
                                    aspectRatio = AspectRatio.NINE_SIXTEEN,
                                    clips = clips,
                                    textOverlays = scenes.mapIndexed { idx, sc ->
                                        TextOverlay(text = sc.overlayText, yPercent = 75f)
                                    }
                                )
                                onOpenInEditor(project)
                            },
                            colors = ButtonDefaults.buttonColors(containerColor = AccentPurple),
                            shape = RoundedCornerShape(12.dp)
                        ) {
                            Text("فتح في المحرر", fontWeight = FontWeight.Bold, fontSize = 12.sp)
                        }
                    }
                }

                items(scenes) { scene ->
                    Card(
                        shape = RoundedCornerShape(16.dp),
                        colors = CardDefaults.cardColors(containerColor = DarkSurface),
                        modifier = Modifier.fillMaxWidth()
                    ) {
                        Row(
                            modifier = Modifier.padding(12.dp),
                            horizontalArrangement = Arrangement.spacedBy(12.dp),
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            AsyncImage(
                                model = scene.imageUrl,
                                contentDescription = null,
                                contentScale = ContentScale.Crop,
                                modifier = Modifier
                                    .size(64.dp)
                                    .clip(RoundedCornerShape(10.dp))
                            )

                            Column(modifier = Modifier.weight(1f)) {
                                Text(scene.title, color = Color.White, fontWeight = FontWeight.Bold, fontSize = 14.sp)
                                Text(scene.visualDescription, color = Color.Gray, fontSize = 11.sp, maxLines = 1)
                                Text("\"${scene.overlayText}\"", color = AccentPurple, fontSize = 12.sp, fontWeight = FontWeight.SemiBold)
                            }

                            Text("${scene.durationSeconds}s", color = Color.LightGray, fontSize = 11.sp)
                        }
                    }
                }
            }
        }
    }
}
