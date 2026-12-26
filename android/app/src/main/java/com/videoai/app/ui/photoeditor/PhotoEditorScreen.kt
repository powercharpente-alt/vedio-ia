package com.videoai.app.ui.photoeditor

import android.net.Uri
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.gestures.detectDragGestures
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import coil.compose.AsyncImage
import com.videoai.app.R
import com.videoai.app.model.ClipType
import com.videoai.app.model.VideoClip
import com.videoai.app.model.VideoProject
import com.videoai.app.theme.*

@Composable
fun PhotoEditorScreen(
    onSendToVideoEditor: (VideoProject) -> Unit,
    onBack: () -> Unit
) {
    var imageUri by remember { mutableStateOf("https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=800&q=80") }
    var activeTool by remember { mutableStateOf<String?>(null) }
    var erasePoints by remember { mutableStateOf<List<Offset>>(emptyList()) }
    var isProcessing by remember { mutableStateOf(false) }
    var successToast by remember { mutableStateOf<String?>(null) }

    val imagePicker = rememberLauncherForActivityResult(
        contract = ActivityResultContracts.GetContent()
    ) { uri: Uri? ->
        uri?.let { imageUri = it.toString() }
    }

    Scaffold(
        topBar = {
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .background(DarkSurface)
                    .padding(8.dp),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Row(verticalAlignment = Alignment.CenterVertically) {
                    IconButton(onClick = onBack) {
                        Icon(Icons.Default.ArrowBack, contentDescription = "Back", tint = Color.White)
                    }
                    Text(
                        text = stringResource(R.string.edit_photo),
                        color = Color.White,
                        fontWeight = FontWeight.Bold,
                        fontSize = 17.sp
                    )
                }

                Button(
                    onClick = { imagePicker.launch("image/*") },
                    colors = ButtonDefaults.buttonColors(containerColor = Color(0x33FFFFFF)),
                    shape = RoundedCornerShape(12.dp)
                ) {
                    Icon(Icons.Default.Upload, contentDescription = null, modifier = Modifier.size(16.dp))
                    Spacer(Modifier.width(4.dp))
                    Text("رفع صورة", fontSize = 12.sp)
                }
            }
        },
        containerColor = DarkBackground
    ) { padding ->
        Column(
            modifier = Modifier
                .fillMaxSize()
                .padding(padding)
                .padding(16.dp),
            verticalArrangement = Arrangement.spacedBy(16.dp)
        ) {
            // Photo Viewport with Canvas overlay for Magic Eraser touch
            Box(
                modifier = Modifier
                    .fillMaxWidth()
                    .weight(1f)
                    .clip(RoundedCornerShape(20.dp))
                    .background(Color.Black),
                contentAlignment = Alignment.Center
            ) {
                AsyncImage(
                    model = imageUri,
                    contentDescription = null,
                    contentScale = ContentScale.Fit,
                    modifier = Modifier.fillMaxSize()
                )

                if (activeTool == "eraser") {
                    Canvas(
                        modifier = Modifier
                            .fillMaxSize()
                            .pointerInput(Unit) {
                                detectDragGestures { change, _ ->
                                    erasePoints = erasePoints + change.position
                                }
                            }
                    ) {
                        erasePoints.forEach { pt ->
                            drawCircle(
                                color = Color(0x66EC4899),
                                radius = 24.dp.toPx(),
                                center = pt
                            )
                        }
                    }
                }

                if (isProcessing) {
                    Box(
                        modifier = Modifier
                            .fillMaxSize()
                            .background(Color(0x99000000)),
                        contentAlignment = Alignment.Center
                    ) {
                        CircularProgressIndicator(color = AccentTeal)
                    }
                }
            }

            // AI Action Buttons
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.spacedBy(8.dp)
            ) {
                Button(
                    onClick = {
                        isProcessing = true
                        activeTool = "remove_bg"
                        // Simulate background removal
                        isProcessing = false
                        successToast = "تمت إزالة وتفريغ الخلفية بنجاح!"
                    },
                    colors = ButtonDefaults.buttonColors(
                        containerColor = if (activeTool == "remove_bg") AccentTeal else DarkSurface
                    ),
                    shape = RoundedCornerShape(14.dp),
                    modifier = Modifier.weight(1f)
                ) {
                    Text("إزالة الخلفية", fontSize = 11.sp, fontWeight = FontWeight.Bold)
                }

                Button(
                    onClick = {
                        isProcessing = true
                        activeTool = "enhance"
                        isProcessing = false
                        successToast = "تم تحسين الدقة ووضوح HDR!"
                    },
                    colors = ButtonDefaults.buttonColors(
                        containerColor = if (activeTool == "enhance") AccentTeal else DarkSurface
                    ),
                    shape = RoundedCornerShape(14.dp),
                    modifier = Modifier.weight(1f)
                ) {
                    Text("تحسين الصورة", fontSize = 11.sp, fontWeight = FontWeight.Bold)
                }

                Button(
                    onClick = {
                        activeTool = if (activeTool == "eraser") null else "eraser"
                        if (activeTool == "eraser") {
                            successToast = "مرر بإصبعك على العنصر الذي تريد إزالته"
                        }
                    },
                    colors = ButtonDefaults.buttonColors(
                        containerColor = if (activeTool == "eraser") AccentPink else DarkSurface
                    ),
                    shape = RoundedCornerShape(14.dp),
                    modifier = Modifier.weight(1f)
                ) {
                    Text("ممحاة سحرية", fontSize = 11.sp, fontWeight = FontWeight.Bold)
                }
            }

            // Footer Send to Video Editor Button
            Button(
                onClick = {
                    val project = VideoProject(
                        title = "فيديو من صورة معدلة",
                        clips = listOf(
                            VideoClip(
                                uri = imageUri,
                                durationSeconds = 4f,
                                type = ClipType.IMAGE
                            )
                        )
                    )
                    onSendToVideoEditor(project)
                },
                colors = ButtonDefaults.buttonColors(containerColor = AccentTeal),
                shape = RoundedCornerShape(16.dp),
                modifier = Modifier
                    .fillMaxWidth()
                    .height(50.dp)
            ) {
                Icon(Icons.Default.MovieCreation, contentDescription = null)
                Spacer(Modifier.width(8.dp))
                Text(stringResource(R.string.send_to_video_editor), fontWeight = FontWeight.Bold)
            }
        }
    }
}
