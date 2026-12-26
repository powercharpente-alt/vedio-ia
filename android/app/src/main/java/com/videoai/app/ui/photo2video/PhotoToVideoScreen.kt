package com.videoai.app.ui.photo2video

import android.net.Uri
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.itemsIndexed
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
import com.videoai.app.model.*
import com.videoai.app.theme.*

@Composable
fun PhotoToVideoScreen(
    onOpenInEditor: (VideoProject) -> Unit,
    onBack: () -> Unit
) {
    var selectedPhotos by remember {
        mutableStateOf(
            listOf(
                "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=800&q=80",
                "https://images.unsplash.com/photo-1519501025264-65ba15a82390?w=800&q=80",
                "https://images.unsplash.com/photo-1509042239860-f550ce710b93?w=800&q=80"
            )
        )
    }

    var durationPerPhoto by remember { mutableStateOf(3f) }
    var selectedTransition by remember { mutableStateOf(TransitionType.ZOOM) }
    var selectedRatio by remember { mutableStateOf(AspectRatio.NINE_SIXTEEN) }

    val pickerLauncher = rememberLauncherForActivityResult(
        contract = ActivityResultContracts.GetMultipleContents()
    ) { uris: List<Uri> ->
        if (uris.isNotEmpty()) {
            selectedPhotos = selectedPhotos + uris.map { it.toString() }
        }
    }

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
                    text = stringResource(R.string.photos_to_video),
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
            // Selected Photos Reel
            item {
                Text(
                    text = "الصور المختارة (${selectedPhotos.size})",
                    color = Color.White,
                    fontWeight = FontWeight.Bold,
                    fontSize = 15.sp
                )

                Spacer(Modifier.height(8.dp))

                LazyRow(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.spacedBy(8.dp)
                ) {
                    itemsIndexed(selectedPhotos) { index, uri ->
                        Box(
                            modifier = Modifier
                                .size(88.dp)
                                .clip(RoundedCornerShape(14.dp))
                                .background(Color.Black)
                        ) {
                            AsyncImage(
                                model = uri,
                                contentDescription = null,
                                contentScale = ContentScale.Crop,
                                modifier = Modifier.fillMaxSize()
                            )

                            IconButton(
                                onClick = {
                                    selectedPhotos = selectedPhotos.filterIndexed { i, _ -> i != index }
                                },
                                modifier = Modifier
                                    .align(Alignment.TopEnd)
                                    .size(24.dp)
                            ) {
                                Icon(Icons.Default.Close, contentDescription = null, tint = Color.White)
                            }
                        }
                    }

                    item {
                        Box(
                            modifier = Modifier
                                .size(88.dp)
                                .clip(RoundedCornerShape(14.dp))
                                .background(Color(0x22FFFFFF))
                                .border(1.dp, AccentPink, RoundedCornerShape(14.dp))
                                .clickable { pickerLauncher.launch("image/*") },
                            contentAlignment = Alignment.Center
                        ) {
                            Icon(Icons.Default.AddPhotoAlternate, contentDescription = null, tint = AccentPink)
                        }
                    }
                }
            }

            // Options: Duration & Transition
            item {
                Card(
                    shape = RoundedCornerShape(20.dp),
                    colors = CardDefaults.cardColors(containerColor = DarkSurface),
                    modifier = Modifier.fillMaxWidth()
                ) {
                    Column(
                        modifier = Modifier.padding(16.dp),
                        verticalArrangement = Arrangement.spacedBy(16.dp)
                    ) {
                        Text(
                            text = "مدة كل صورة: ${durationPerPhoto.toInt()} ثوانٍ",
                            color = Color.White,
                            fontWeight = FontWeight.Bold,
                            fontSize = 14.sp
                        )

                        Slider(
                            value = durationPerPhoto,
                            onValueChange = { durationPerPhoto = it },
                            valueRange = 2f..5f,
                            steps = 2,
                            colors = SliderDefaults.colors(thumbColor = AccentPink, activeTrackColor = AccentPink)
                        )

                        Text("تأثير الانتقال:", color = Color.White, fontWeight = FontWeight.Bold, fontSize = 14.sp)

                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.spacedBy(8.dp)
                        ) {
                            listOf(
                                TransitionType.ZOOM to "تكبير",
                                TransitionType.FADE to "تلاشي",
                                TransitionType.SLIDE to "انزلاق"
                            ).forEach { (type, label) ->
                                Button(
                                    onClick = { selectedTransition = type },
                                    colors = ButtonDefaults.buttonColors(
                                        containerColor = if (selectedTransition == type) AccentPink else Color(0x22FFFFFF)
                                    ),
                                    shape = RoundedCornerShape(12.dp),
                                    modifier = Modifier.weight(1f)
                                ) {
                                    Text(label, fontSize = 12.sp)
                                }
                            }
                        }
                    }
                }
            }

            // Create Button
            item {
                Button(
                    onClick = {
                        val clips = selectedPhotos.mapIndexed { idx, url ->
                            VideoClip(
                                uri = url,
                                title = "Photo #${idx + 1}",
                                durationSeconds = durationPerPhoto,
                                transition = selectedTransition
                            )
                        }
                        val project = VideoProject(
                            title = "ألبوم صور متحرك",
                            aspectRatio = selectedRatio,
                            clips = clips,
                            audioTrack = AudioTrack(title = "Pop Rhythm", genre = "upbeat")
                        )
                        onOpenInEditor(project)
                    },
                    colors = ButtonDefaults.buttonColors(containerColor = AccentPink),
                    shape = RoundedCornerShape(16.dp),
                    modifier = Modifier
                        .fillMaxWidth()
                        .height(54.dp)
                ) {
                    Icon(Icons.Default.PlayArrow, contentDescription = null)
                    Spacer(Modifier.width(8.dp))
                    Text("إنشاء الفيديو والتشغيل فوراً", fontWeight = FontWeight.Bold, fontSize = 16.sp)
                }
            }
        }
    }
}
