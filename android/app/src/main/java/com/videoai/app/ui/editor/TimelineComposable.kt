package com.videoai.app.ui.editor

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.itemsIndexed
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.*
import androidx.compose.material3.*
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import coil.compose.AsyncImage
import com.videoai.app.R
import com.videoai.app.model.VideoClip
import com.videoai.app.theme.AccentPurple
import com.videoai.app.theme.DarkSurface

@Composable
fun TimelineComposable(
    clips: List<VideoClip>,
    selectedClipIndex: Int?,
    currentPositionSeconds: Float,
    totalDurationSeconds: Float,
    onSelectClip: (Int) -> Unit,
    onMoveClip: (from: Int, to: Int) -> Unit,
    onDeleteClip: (Int) -> Unit,
    onAdjustDuration: (Int, Float) -> Unit,
    onAddMediaClick: () -> Unit
) {
    Column(
        modifier = Modifier
            .fillMaxWidth()
            .background(DarkSurface)
            .padding(vertical = 12.dp, horizontal = 16.dp),
        verticalArrangement = Arrangement.spacedBy(10.dp)
    ) {
        // Scrubber / Time display
        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically
        ) {
            Text(
                text = String.format("%.1fs / %.1fs", currentPositionSeconds, totalDurationSeconds),
                color = Color.White,
                fontSize = 12.sp,
                fontWeight = FontWeight.Bold,
                fontFamily = FontFamily.Monospace
            )

            if (selectedClipIndex != null && selectedClipIndex in clips.indices) {
                val clip = clips[selectedClipIndex]
                Row(
                    horizontalArrangement = Arrangement.spacedBy(4.dp),
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    IconButton(
                        onClick = { onAdjustDuration(selectedClipIndex, (clip.durationSeconds - 0.5f).coerceAtLeast(1f)) },
                        modifier = Modifier.size(28.dp)
                    ) {
                        Icon(Icons.Default.Remove, contentDescription = null, tint = Color.LightGray)
                    }

                    Text(
                        text = "${clip.durationSeconds}s",
                        color = AccentPurple,
                        fontSize = 12.sp,
                        fontWeight = FontWeight.Bold
                    )

                    IconButton(
                        onClick = { onAdjustDuration(selectedClipIndex, clip.durationSeconds + 0.5f) },
                        modifier = Modifier.size(28.dp)
                    ) {
                        Icon(Icons.Default.Add, contentDescription = null, tint = Color.LightGray)
                    }

                    IconButton(
                        onClick = { onDeleteClip(selectedClipIndex) },
                        modifier = Modifier.size(28.dp)
                    ) {
                        Icon(Icons.Default.Delete, contentDescription = "حذف", tint = Color(0xFFF43F5E))
                    }
                }
            }
        }

        // Clips Reel
        LazyRow(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.spacedBy(8.dp),
            verticalAlignment = Alignment.CenterVertically
        ) {
            itemsIndexed(clips) { index, clip ->
                val isSelected = selectedClipIndex == index
                Box(
                    modifier = Modifier
                        .height(72.dp)
                        .width((clip.durationSeconds * 25).coerceIn(70f, 130f).dp)
                        .clip(RoundedCornerShape(12.dp))
                        .background(Color.Black)
                        .border(
                            width = if (isSelected) 2.dp else 1.dp,
                            color = if (isSelected) AccentPurple else Color(0x33FFFFFF),
                            shape = RoundedCornerShape(12.dp)
                        )
                        .clickable { onSelectClip(index) }
                ) {
                    AsyncImage(
                        model = clip.thumbnailUrl ?: clip.uri,
                        contentDescription = clip.title,
                        contentScale = ContentScale.Crop,
                        modifier = Modifier.fillMaxSize()
                    )

                    Surface(
                        color = Color(0xCC000000),
                        shape = RoundedCornerShape(4.dp),
                        modifier = Modifier
                            .align(Alignment.BottomEnd)
                            .padding(4.dp)
                    ) {
                        Text(
                            text = "${clip.durationSeconds}s",
                            color = Color.White,
                            fontSize = 9.sp,
                            fontWeight = FontWeight.Bold,
                            modifier = Modifier.padding(horizontal = 4.dp, vertical = 1.dp)
                        )
                    }
                }
            }

            item {
                Box(
                    modifier = Modifier
                        .size(72.dp)
                        .clip(RoundedCornerShape(12.dp))
                        .background(Color(0x1AFFFFFF))
                        .border(1.dp, Color(0x33A855F7), RoundedCornerShape(12.dp))
                        .clickable(onClick = onAddMediaClick),
                    contentAlignment = Alignment.Center
                ) {
                    Column(horizontalAlignment = Alignment.CenterHorizontally) {
                        Icon(Icons.Default.Add, contentDescription = null, tint = AccentPurple, modifier = Modifier.size(24.dp))
                        Text(stringResource(R.string.add_media), fontSize = 10.sp, color = Color.White)
                    }
                }
            }
        }
    }
}
