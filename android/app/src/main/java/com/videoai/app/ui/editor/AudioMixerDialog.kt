package com.videoai.app.ui.editor

import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.compose.ui.window.Dialog
import com.videoai.app.R
import com.videoai.app.model.AudioTrack
import com.videoai.app.theme.AccentPurple
import com.videoai.app.theme.DarkSurface

@Composable
fun AudioMixerDialog(
    currentTrack: AudioTrack?,
    currentVolume: Float,
    onDismiss: () -> Unit,
    onSelectTrack: (AudioTrack?) -> Unit,
    onVolumeChange: (Float) -> Unit
) {
    var volume by remember { mutableStateOf(currentVolume) }
    var selectedGenre by remember { mutableStateOf(currentTrack?.genre ?: "upbeat") }

    Dialog(onDismissRequest = onDismiss) {
        Card(
            shape = RoundedCornerShape(24.dp),
            colors = CardDefaults.cardColors(containerColor = DarkSurface),
            modifier = Modifier.fillMaxWidth()
        ) {
            Column(
                modifier = Modifier.padding(20.dp),
                verticalArrangement = Arrangement.spacedBy(16.dp)
            ) {
                Text(
                    text = stringResource(R.string.sound_control),
                    fontSize = 18.sp,
                    fontWeight = FontWeight.Bold,
                    color = Color.White
                )

                Text("اختر النغمة الموسيقية:", color = Color.LightGray, fontSize = 13.sp)

                listOf(
                    "upbeat" to "Pop Rhythm (تريند حماسي)",
                    "chill" to "Lo-Fi Chill (استرخاء وهدوء)",
                    "cinematic" to "Cinematic Epic (ملحمي تشويقي)"
                ).forEach { (genre, name) ->
                    Button(
                        onClick = {
                            selectedGenre = genre
                            onSelectTrack(AudioTrack(title = name, genre = genre))
                        },
                        colors = ButtonDefaults.buttonColors(
                            containerColor = if (selectedGenre == genre) AccentPurple else Color(0x22FFFFFF)
                        ),
                        shape = RoundedCornerShape(12.dp),
                        modifier = Modifier.fillMaxWidth()
                    ) {
                        Text(name, fontSize = 12.sp)
                    }
                }

                Text("مستوى صوت الموسيقى: ${(volume * 100).toInt()}%", color = Color.LightGray, fontSize = 13.sp)

                Slider(
                    value = volume,
                    onValueChange = {
                        volume = it
                        onVolumeChange(it)
                    },
                    colors = SliderDefaults.colors(
                        thumbColor = AccentPurple,
                        activeTrackColor = AccentPurple
                    )
                )

                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.End
                ) {
                    Button(
                        onClick = onDismiss,
                        colors = ButtonDefaults.buttonColors(containerColor = AccentPurple),
                        shape = RoundedCornerShape(12.dp)
                    ) {
                        Text(stringResource(R.string.done), fontWeight = FontWeight.Bold)
                    }
                }
            }
        }
    }
}
