package com.videoai.app.ui.editor

import android.net.Uri
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.CircleShape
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
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import coil.compose.AsyncImage
import com.videoai.app.R
import com.videoai.app.media.VideoExportManager
import com.videoai.app.model.*
import com.videoai.app.theme.*
import kotlinx.coroutines.launch

@Composable
fun VideoEditorScreen(
    project: VideoProject,
    onSaveProject: (VideoProject) -> Unit,
    onBack: () -> Unit
) {
    val context = LocalContext.current
    val coroutineScope = rememberCoroutineScope()
    val exportManager = remember { VideoExportManager(context) }

    var currentProject by remember { mutableStateOf(project) }
    var selectedClipIndex by remember { mutableStateOf<Int?>(null) }
    var isPlaying by remember { mutableStateOf(false) }
    var currentPositionSeconds by remember { mutableStateOf(0f) }

    var showTextDialog by remember { mutableStateOf(false) }
    var showAudioDialog by remember { mutableStateOf(false) }
    var isExporting by remember { mutableStateOf(false) }
    var exportProgress by remember { mutableStateOf(0) }
    var exportResultMsg by remember { mutableStateOf<String?>(null) }

    // Native Android Media Picker contract for images & videos
    val mediaPickerLauncher = rememberLauncherForActivityResult(
        contract = ActivityResultContracts.GetMultipleContents()
    ) { uris: List<Uri> ->
        if (uris.isNotEmpty()) {
            val newClips = uris.mapIndexed { idx, uri ->
                VideoClip(
                    uri = uri.toString(),
                    thumbnailUrl = uri.toString(),
                    title = "Media #${currentProject.clips.size + idx + 1}",
                    durationSeconds = 3.5f,
                    type = ClipType.IMAGE
                )
            }
            val updated = currentProject.copy(clips = currentProject.clips + newClips)
            currentProject = updated
            onSaveProject(updated)
        }
    }

    Scaffold(
        topBar = {
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .background(DarkSurface)
                    .padding(horizontal = 8.dp, vertical = 8.dp),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Row(verticalAlignment = Alignment.CenterVertically) {
                    IconButton(onClick = onBack) {
                        Icon(Icons.Default.ArrowBack, contentDescription = "Back", tint = Color.White)
                    }
                    Text(
                        text = currentProject.title,
                        color = Color.White,
                        fontWeight = FontWeight.Bold,
                        fontSize = 15.sp
                    )
                }

                // Ratio Selector
                Row(
                    modifier = Modifier
                        .clip(RoundedCornerShape(10.dp))
                        .background(Color(0x33FFFFFF))
                        .padding(2.dp)
                ) {
                    AspectRatio.values().forEach { ratio ->
                        val isSelected = currentProject.aspectRatio == ratio
                        Box(
                            modifier = Modifier
                                .clip(RoundedCornerShape(8.dp))
                                .background(if (isSelected) AccentPurple else Color.Transparent)
                                .clickable {
                                    val updated = currentProject.copy(aspectRatio = ratio)
                                    currentProject = updated
                                    onSaveProject(updated)
                                }
                                .padding(horizontal = 8.dp, vertical = 4.dp)
                        ) {
                            Text(
                                text = ratio.label,
                                fontSize = 11.sp,
                                fontWeight = FontWeight.Bold,
                                color = if (isSelected) Color.White else Color.LightGray
                            )
                        }
                    }
                }

                // Export Button
                Button(
                    onClick = {
                        isExporting = true
                        exportProgress = 0
                        coroutineScope.launch {
                            val res = exportManager.exportProject(currentProject) { pct ->
                                exportProgress = pct
                            }
                            isExporting = false
                            exportResultMsg = if (res.isSuccess) "تم تجهيز وحفظ الفيديو بنجاح! 🎉" else "فشل التصدير"
                        }
                    },
                    colors = ButtonDefaults.buttonColors(containerColor = AccentPurple),
                    shape = RoundedCornerShape(12.dp),
                    contentPadding = PaddingValues(horizontal = 12.dp, vertical = 6.dp)
                ) {
                    Icon(Icons.Default.Download, contentDescription = null, modifier = Modifier.size(16.dp))
                    Spacer(Modifier.width(4.dp))
                    Text(stringResource(R.string.export), fontWeight = FontWeight.Bold, fontSize = 12.sp)
                }
            }
        },
        bottomBar = {
            Column {
                // Toolbar options
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .background(DarkBackground)
                        .padding(horizontal = 16.dp, vertical = 6.dp),
                    horizontalArrangement = Arrangement.SpaceAround
                ) {
                    Button(
                        onClick = { mediaPickerLauncher.launch("image/*,video/*") },
                        colors = ButtonDefaults.buttonColors(containerColor = DarkSurface),
                        shape = RoundedCornerShape(12.dp)
                    ) {
                        Icon(Icons.Default.AddPhotoAlternate, contentDescription = null, tint = AccentPurple, modifier = Modifier.size(18.dp))
                        Spacer(Modifier.width(6.dp))
                        Text(stringResource(R.string.add_media), fontSize = 12.sp)
                    }

                    Button(
                        onClick = { showTextDialog = true },
                        colors = ButtonDefaults.buttonColors(containerColor = DarkSurface),
                        shape = RoundedCornerShape(12.dp)
                    ) {
                        Icon(Icons.Default.Title, contentDescription = null, tint = AccentIndigo, modifier = Modifier.size(18.dp))
                        Spacer(Modifier.width(6.dp))
                        Text(stringResource(R.string.text), fontSize = 12.sp)
                    }

                    Button(
                        onClick = { showAudioDialog = true },
                        colors = ButtonDefaults.buttonColors(containerColor = DarkSurface),
                        shape = RoundedCornerShape(12.dp)
                    ) {
                        Icon(Icons.Default.MusicNote, contentDescription = null, tint = AccentPink, modifier = Modifier.size(18.dp))
                        Spacer(Modifier.width(6.dp))
                        Text(stringResource(R.string.music), fontSize = 12.sp)
                    }
                }

                // Timeline
                TimelineComposable(
                    clips = currentProject.clips,
                    selectedClipIndex = selectedClipIndex,
                    currentPositionSeconds = currentPositionSeconds,
                    totalDurationSeconds = currentProject.totalDurationSeconds,
                    onSelectClip = { selectedClipIndex = it },
                    onMoveClip = { from, to -> },
                    onDeleteClip = { idx ->
                        val updatedClips = currentProject.clips.toMutableList().also { it.removeAt(idx) }
                        val updated = currentProject.copy(clips = updatedClips)
                        currentProject = updated
                        selectedClipIndex = null
                        onSaveProject(updated)
                    },
                    onAdjustDuration = { idx, newDur ->
                        val updatedClips = currentProject.clips.toMutableList()
                        updatedClips[idx] = updatedClips[idx].copy(durationSeconds = newDur)
                        val updated = currentProject.copy(clips = updatedClips)
                        currentProject = updated
                        onSaveProject(updated)
                    },
                    onAddMediaClick = { mediaPickerLauncher.launch("image/*,video/*") }
                )
            }
        }
    ) { padding ->
        Box(
            modifier = Modifier
                .fillMaxSize()
                .background(DarkBackground)
                .padding(padding),
            contentAlignment = Alignment.Center
        ) {
            // Video Viewport Canvas with aspect ratio
            Box(
                modifier = Modifier
                    .aspectRatio(currentProject.aspectRatio.ratio)
                    .fillMaxHeight(0.6f)
                    .clip(RoundedCornerShape(20.dp))
                    .background(Color.Black)
                    .border(1.dp, Color(0x33FFFFFF), RoundedCornerShape(20.dp)),
                contentAlignment = Alignment.Center
            ) {
                val activeClip = currentProject.clips.getOrNull(selectedClipIndex ?: 0)
                if (activeClip != null) {
                    AsyncImage(
                        model = activeClip.thumbnailUrl ?: activeClip.uri,
                        contentDescription = null,
                        contentScale = ContentScale.Crop,
                        modifier = Modifier.fillMaxSize()
                    )
                }

                // Text Overlays
                currentProject.textOverlays.forEach { overlay ->
                    Surface(
                        color = Color(0xCC000000),
                        shape = RoundedCornerShape(8.dp),
                        modifier = Modifier
                            .align(Alignment.Center)
                            .offset(y = ((overlay.yPercent - 50f) * 3).dp)
                    ) {
                        Text(
                            text = overlay.text,
                            color = Color.White,
                            fontWeight = FontWeight.Bold,
                            fontSize = 18.sp,
                            modifier = Modifier.padding(horizontal = 12.dp, vertical = 6.dp)
                        )
                    }
                }

                // Play / Pause Overlay Button
                Box(
                    modifier = Modifier
                        .size(56.dp)
                        .clip(CircleShape)
                        .background(Color(0x99000000))
                        .clickable { isPlaying = !isPlaying },
                    contentAlignment = Alignment.Center
                ) {
                    Icon(
                        if (isPlaying) Icons.Default.Pause else Icons.Default.PlayArrow,
                        contentDescription = null,
                        tint = Color.White,
                        modifier = Modifier.size(32.dp)
                    )
                }
            }
        }
    }

    // Dialogs
    if (showTextDialog) {
        TextOverlayDialog(
            onDismiss = { showTextDialog = false },
            onSaveText = { overlay ->
                val updated = currentProject.copy(textOverlays = currentProject.textOverlays + overlay)
                currentProject = updated
                onSaveProject(updated)
            }
        )
    }

    if (showAudioDialog) {
        AudioMixerDialog(
            currentTrack = currentProject.audioTrack,
            currentVolume = currentProject.audioTrack?.volume ?: 0.8f,
            onDismiss = { showAudioDialog = false },
            onSelectTrack = { track ->
                val updated = currentProject.copy(audioTrack = track)
                currentProject = updated
                onSaveProject(updated)
            },
            onVolumeChange = { vol ->
                val updated = currentProject.copy(
                    audioTrack = currentProject.audioTrack?.copy(volume = vol)
                )
                currentProject = updated
                onSaveProject(updated)
            }
        )
    }

    // Export Progress Modal
    if (isExporting) {
        AlertDialog(
            onDismissRequest = {},
            title = { Text("جاري معالجة وتصدير الفيديو...", color = Color.White, fontWeight = FontWeight.Bold) },
            text = {
                Column(
                    horizontalAlignment = Alignment.CenterHorizontally,
                    modifier = Modifier.fillMaxWidth()
                ) {
                    LinearProgressIndicator(
                        progress = { exportProgress / 100f },
                        modifier = Modifier.fillMaxWidth(),
                        color = AccentPurple
                    )
                    Spacer(Modifier.height(8.dp))
                    Text("$exportProgress%", color = Color.LightGray)
                }
            },
            confirmButton = {},
            containerColor = DarkSurface
        )
    }

    exportResultMsg?.let { msg ->
        AlertDialog(
            onDismissRequest = { exportResultMsg = null },
            title = { Text("تم التصدير", color = Color.White) },
            text = { Text(msg, color = Color.LightGray) },
            confirmButton = {
                Button(onClick = { exportResultMsg = null }) {
                    Text("حسناً")
                }
            },
            containerColor = DarkSurface
        )
    }
}
