package com.digitalsignage.tv.feature.pairing.ui

import androidx.compose.animation.AnimatedVisibility
import androidx.compose.animation.core.RepeatMode
import androidx.compose.animation.core.animateFloat
import androidx.compose.animation.core.infiniteRepeatable
import androidx.compose.animation.core.rememberInfiniteTransition
import androidx.compose.animation.core.tween
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxWithConstraints
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.alpha
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.asImageBitmap
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.tv.material3.Border
import androidx.tv.material3.Card
import androidx.tv.material3.CardDefaults
import androidx.tv.material3.ExperimentalTvMaterial3Api
import com.digitalsignage.tv.core.designsystem.components.SocketStatusBadge
import com.digitalsignage.tv.core.designsystem.components.StatusBadge
import com.digitalsignage.tv.core.designsystem.theme.BrightBlue
import com.digitalsignage.tv.core.designsystem.theme.DeepNavyBackground
import com.digitalsignage.tv.core.designsystem.theme.ElectricCyan
import com.digitalsignage.tv.core.designsystem.theme.SkyGlow
import com.digitalsignage.tv.core.designsystem.theme.StatusErrorRed
import com.digitalsignage.tv.core.designsystem.theme.StatusOnlineGreen
import com.digitalsignage.tv.core.designsystem.theme.StatusWarningAmber
import com.digitalsignage.tv.core.designsystem.theme.SurfaceBorder
import com.digitalsignage.tv.core.designsystem.theme.SurfaceCard
import com.digitalsignage.tv.core.designsystem.theme.SurfaceCardElevated
import com.digitalsignage.tv.core.designsystem.theme.TextCode
import com.digitalsignage.tv.core.designsystem.theme.TextMuted
import com.digitalsignage.tv.core.designsystem.theme.TextPrimary
import com.digitalsignage.tv.core.designsystem.theme.TextSecondary
import com.digitalsignage.tv.core.network.socket.SocketConnectionState
import com.digitalsignage.tv.feature.pairing.viewmodel.PairingUiState
import com.digitalsignage.tv.feature.pairing.viewmodel.PairingViewModel

// ---------- Paleta visual Zero Media (solo para esta pantalla) ----------
// Mismo manual de marca de la landing: papel #F4F3EF, tinta #0A0B0E, naranja #FF8A1F
private val ZmPaper = Color(0xFFF4F3EF)
private val ZmInk = Color(0xFF0A0B0E)
private val ZmSurface = Color(0xFFFFFFFF)
private val ZmSurfaceHi = Color(0xFFEAE8E2)
private val ZmLine = Color(0xFFDCD9D1)
private val ZmOrange = Color(0xFFFF8A1F)
private val ZmAmber = Color(0xFFFFB067)
private val ZmCream = Color(0xFF0A0B0E)   // texto principal (tinta)
private val ZmText2 = Color(0xFF56544F)
private val ZmMuted = Color(0xFF8B8F99)

@Composable
fun PairingScreen(
    viewModel: PairingViewModel,
    isOnline: Boolean,
    connectionType: String,
    socketState: SocketConnectionState,
    currentEnvironmentName: String,
    onPairingSuccess: (deviceId: String) -> Unit,
    modifier: Modifier = Modifier
) {
    val uiState by viewModel.uiState.collectAsState()

    // Background gradient with high-end aesthetic
    BoxWithConstraints(
        modifier = modifier
            .fillMaxSize()
            .background(
                Brush.verticalGradient(
                    colors = listOf(ZmPaper, ZmPaper)
                )
            )
    ) {
        val isCompact = maxHeight < 500.dp
        val scrollState = rememberScrollState()

        Column(
            modifier = Modifier
                .fillMaxSize()
                .padding(
                    start = if (isCompact) 24.dp else 64.dp,
                    end = if (isCompact) 24.dp else 64.dp,
                    top = if (isCompact) 12.dp else 36.dp,
                    bottom = if (isCompact) 6.dp else 14.dp
                )
                .then(
                    if (isCompact) Modifier.verticalScroll(scrollState) else Modifier
                ),
            verticalArrangement = if (isCompact) Arrangement.spacedBy(10.dp) else Arrangement.SpaceBetween
        ) {
            // Header Bar
            PairingHeader(
                isOnline = isOnline,
                connectionType = connectionType,
                socketState = socketState,
                environmentName = currentEnvironmentName,
                isCompact = isCompact
            )

            // Main Body Content
            Box(
                modifier = if (isCompact) {
                    Modifier.fillMaxWidth()
                } else {
                    Modifier
                        .weight(1f)
                        .fillMaxWidth()
                },
                contentAlignment = Alignment.Center
            ) {
                when (val state = uiState) {
                    is PairingUiState.CheckingStatus -> {
                        LoadingCard(message = "Verificando identidad del dispositivo...", isCompact = isCompact)
                    }
                    is PairingUiState.LoadingSession -> {
                        LoadingCard(message = "Solicitando nueva sesión de vinculación al servidor...", isCompact = isCompact)
                    }
                    is PairingUiState.Authorizing -> {
                        LoadingCard(message = "¡Autorización recibida! Guardando credenciales seguras...", isCompact = isCompact)
                    }
                    is PairingUiState.Paired -> {
                        androidx.compose.runtime.LaunchedEffect(state.deviceId) {
                            onPairingSuccess(state.deviceId)
                        }
                        PairingSuccessCard(deviceId = state.deviceId, isCompact = isCompact)
                    }
                    is PairingUiState.Expired -> {
                        ExpiredSessionCard(
                            lastCode = state.lastCode,
                            onRenew = { viewModel.requestNewPairingSession() },
                            onCycleEnv = { viewModel.cycleEnvironment() },
                            isCompact = isCompact
                        )
                    }
                    is PairingUiState.Error -> {
                        PairingErrorCard(
                            errorMessage = state.message,
                            onRetry = { viewModel.requestNewPairingSession() },
                            onCycleEnv = { viewModel.cycleEnvironment() },
                            isCompact = isCompact
                        )
                    }
                    is PairingUiState.AwaitingAuthorization -> {
                        AwaitingAuthorizationContent(
                            state = state,
                            isCompact = isCompact,
                            onRenew = { viewModel.requestNewPairingSession() },
                            onCycleEnv = { viewModel.cycleEnvironment() },
                            onStartDemo = { viewModel.forceAuthorizeLocalDemo() }
                        )
                    }
                    is PairingUiState.Idle -> {
                        LoadingCard(message = "Inicializando...", isCompact = isCompact)
                    }
                }
            }

            // Footer
            PairingFooter(isCompact = isCompact)
        }
    }
}

@Composable
fun PairingHeader(
    isOnline: Boolean,
    connectionType: String,
    socketState: SocketConnectionState,
    environmentName: String,
    isCompact: Boolean = false
) {
    Row(
        modifier = Modifier.fillMaxWidth(),
        horizontalArrangement = Arrangement.SpaceBetween,
        verticalAlignment = Alignment.CenterVertically
    ) {
        Row(verticalAlignment = Alignment.CenterVertically) {
            Box(
                modifier = Modifier
                    .size(if (isCompact) 32.dp else 42.dp)
                    .clip(CircleShape)
                    .background(
                        Brush.linearGradient(listOf(ZmAmber, ZmOrange))
                    ),
                contentAlignment = Alignment.Center
            ) {
                Text(
                    text = "0M",
                    color = ZmInk,
                    fontWeight = FontWeight.Black,
                    fontSize = if (isCompact) 15.sp else 20.sp
                )
            }
            Spacer(modifier = Modifier.width(if (isCompact) 8.dp else 14.dp))
            Column {
                Text(
                    text = "0MEDIA DIGITAL SIGNAGE",
                    color = ZmCream,
                    fontSize = if (isCompact) 15.sp else 20.sp,
                    fontWeight = FontWeight.Bold,
                    letterSpacing = if (isCompact) 0.5.sp else 1.sp
                )
                if (!isCompact) {
                    Text(
                        text = "VINCULACIÓN OFICIAL DE DISPOSITIVO",
                        color = ZmMuted,
                        fontSize = 12.sp,
                        letterSpacing = 2.sp
                    )
                }
            }
        }

        Row(
            horizontalArrangement = Arrangement.spacedBy(22.dp),
            verticalAlignment = Alignment.CenterVertically
        ) {
            PlainStatus(
                label = if (isOnline) "Red: $connectionType" else "Sin Internet",
                color = if (isOnline) StatusOnlineGreen else StatusErrorRed
            )
            val (wsLabel, wsColor) = when (socketState) {
                SocketConnectionState.CONNECTED, SocketConnectionState.AUTHENTICATED -> "WS: Conectado" to StatusOnlineGreen
                SocketConnectionState.CONNECTING -> "WS: Conectando..." to StatusWarningAmber
                SocketConnectionState.DISCONNECTED -> "WS: Desconectado" to StatusErrorRed
                SocketConnectionState.ERROR -> "WS: Error" to StatusErrorRed
            }
            PlainStatus(label = wsLabel, color = wsColor)
            if (!isCompact) {
                PlainStatus(
                    label = "Servidor: $environmentName",
                    color = ZmOrange
                )
            }
        }
    }
}

/** Estado sin fondo: solo punto de color y texto */
@Composable
fun PlainStatus(label: String, color: Color) {
    Row(verticalAlignment = Alignment.CenterVertically) {
        Box(
            modifier = Modifier
                .size(9.dp)
                .background(color, CircleShape)
        )
        Spacer(modifier = Modifier.width(8.dp))
        Text(
            text = label,
            color = ZmText2,
            fontSize = 13.sp,
            fontWeight = FontWeight.Medium,
            maxLines = 1,
            softWrap = false
        )
    }
}

@Composable
fun AwaitingAuthorizationContent(
    state: PairingUiState.AwaitingAuthorization,
    isCompact: Boolean = false,
    onRenew: () -> Unit,
    onCycleEnv: () -> Unit,
    onStartDemo: () -> Unit
) {
    Row(
        modifier = Modifier.fillMaxWidth(),
        horizontalArrangement = Arrangement.spacedBy(if (isCompact) 24.dp else 64.dp),
        verticalAlignment = Alignment.CenterVertically
    ) {
        // Left Column: 6-char Manual Code Card, Instructions and Actions
        Column(
            modifier = Modifier
                .weight(if (isCompact) 1.25f else 1.1f)
                .then(if (isCompact) Modifier else Modifier.verticalScroll(rememberScrollState())),
            verticalArrangement = Arrangement.spacedBy(if (isCompact) 8.dp else 14.dp)
        ) {
            // Header Title
            Column(verticalArrangement = Arrangement.spacedBy(if (isCompact) 2.dp else 6.dp)) {
                Text(
                    text = if (isCompact) "Vincular Pantalla con su Cuenta" else "Vincule esta pantalla con su cuenta",
                    color = ZmCream,
                    fontSize = if (isCompact) 18.sp else 28.sp,
                    fontWeight = FontWeight.Bold,
                    lineHeight = if (isCompact) 22.sp else 32.sp
                )
                if (!isCompact) {
                    Text(
                        text = "Siga estos pasos desde su teléfono celular o computadora:",
                        color = ZmText2,
                        fontSize = 15.sp
                    )
                }
            }

            // PROMINENT 6-character Code Display - AT TOP SO IT IS NEVER MISSED
            Column(verticalArrangement = Arrangement.spacedBy(if (isCompact) 4.dp else 8.dp)) {
                Text(
                    text = "CÓDIGO MANUAL DE VINCULACIÓN",
                    color = ZmMuted,
                    fontSize = if (isCompact) 10.sp else 13.sp,
                    fontWeight = FontWeight.Bold,
                    letterSpacing = 2.sp
                )

                Column(
                    verticalArrangement = Arrangement.spacedBy(if (isCompact) 2.dp else 4.dp)
                ) {
                    Box {
                        Text(
                            text = state.formattedCode,
                            color = ZmInk,
                            fontSize = if (isCompact) 30.sp else 52.sp,
                            fontWeight = FontWeight.Black,
                            fontFamily = FontFamily.Monospace,
                            letterSpacing = if (isCompact) 2.sp else 4.sp,
                            maxLines = 1,
                            softWrap = false
                        )
                    }

                    // Countdown timer indicator right beside the code in compact mode
                    CountdownBadge(remainingSeconds = state.remainingSeconds, isCompact = isCompact)
                }
            }

            // Instructions Guide
            if (isCompact) {
                Box(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(vertical = 4.dp)
                ) {
                    Text(
                        text = "💡 En el panel web: Pantallas > Vincular e ingrese este código o escanee el QR.",
                        color = ZmText2,
                        fontSize = 11.sp
                    )
                }
            } else {
                Box(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(top = 4.dp)
                ) {
                    Column(verticalArrangement = Arrangement.spacedBy(6.dp)) {
                        StepItem(number = "1", text = "Ingrese al panel web de administración con su cuenta.")
                        StepItem(number = "2", text = "Navegue a la sección Pantallas > Vincular Dispositivo.")
                        StepItem(number = "3", text = "Escanee el código QR o ingrese el código de seis caracteres.")
                    }
                }
            }

            // Remote / Touch Action Buttons
            Column(verticalArrangement = Arrangement.spacedBy(if (isCompact) 6.dp else 8.dp)) {
                TvButton(
                    text = if (isCompact) "▶️ Ver Anuncios" else "▶️ Iniciar y Ver Anuncios",
                    onClick = onStartDemo,
                    isCompact = isCompact,
                    modifier = Modifier.fillMaxWidth()
                )
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.spacedBy(if (isCompact) 8.dp else 12.dp)
                ) {
                    TvButton(
                        text = "Renovar Código",
                        onClick = onRenew,
                        isSecondary = true,
                        isCompact = isCompact,
                        modifier = Modifier.weight(1f)
                    )
                    TvButton(
                        text = if (isCompact) "Servidor" else "Cambiar Servidor",
                        onClick = onCycleEnv,
                        isSecondary = true,
                        isCompact = isCompact,
                        modifier = Modifier.weight(1f)
                    )
                }
            }
        }

        // Right Column: High-Contrast QR Code Card
        Column(
            modifier = Modifier.weight(if (isCompact) 0.75f else 0.9f),
            horizontalAlignment = Alignment.CenterHorizontally,
            verticalArrangement = Arrangement.spacedBy(if (isCompact) 6.dp else 14.dp)
        ) {
            val qrBoxSize = if (isCompact) 160.dp else 280.dp
            Box(
                modifier = Modifier
                    .size(qrBoxSize)
                    .clip(RoundedCornerShape(if (isCompact) 16.dp else 26.dp))
                    .background(Color.White)
                    .border(
                        1.dp,
                        ZmLine,
                        RoundedCornerShape(if (isCompact) 16.dp else 26.dp)
                    )
                    .padding(if (isCompact) 10.dp else 20.dp),
                contentAlignment = Alignment.Center
            ) {
                if (state.qrBitmap != null) {
                    Image(
                        bitmap = state.qrBitmap.asImageBitmap(),
                        contentDescription = "Código QR de Vinculación",
                        modifier = Modifier.fillMaxSize()
                    )
                } else {
                    CircularProgressIndicator(color = ZmOrange)
                }
            }

            Text(
                text = if (isCompact) "Escanee con la cámara" else "Escanee con la cámara de su teléfono",
                color = ZmText2,
                fontSize = if (isCompact) 12.sp else 16.sp,
                textAlign = TextAlign.Center
            )
        }
    }
}

@Composable
fun CountdownBadge(remainingSeconds: Long, isCompact: Boolean = false) {
    val minutes = remainingSeconds / 60
    val seconds = remainingSeconds % 60
    val timeFormatted = String.format("%02d:%02d", minutes, seconds)
    val isNearExpiry = remainingSeconds < 60

    val color = if (isNearExpiry) StatusWarningAmber else ZmOrange

    Row(
        verticalAlignment = Alignment.CenterVertically,
        modifier = Modifier
            .padding(
                start = 4.dp,
                top = if (isCompact) 2.dp else 4.dp
            )
    ) {
        Box(
            modifier = Modifier
                .size(if (isCompact) 6.dp else 8.dp)
                .background(color, CircleShape)
        )
        Spacer(modifier = Modifier.width(if (isCompact) 6.dp else 10.dp))
        Text(
            text = if (isCompact) "Expira: " else "Tiempo restante: ",
            color = ZmText2,
            fontSize = if (isCompact) 12.sp else 16.sp,
            maxLines = 1,
            softWrap = false
        )
        Text(
            text = timeFormatted,
            color = color,
            fontWeight = FontWeight.Bold,
            fontSize = if (isCompact) 13.sp else 18.sp,
            fontFamily = FontFamily.Monospace,
            maxLines = 1,
            softWrap = false
        )
    }
}

@Composable
fun StepItem(number: String, text: String) {
    Row(verticalAlignment = Alignment.CenterVertically) {
        Box(
            modifier = Modifier
                .width(30.dp),
            contentAlignment = Alignment.Center
        ) {
            Text(
                text = number,
                color = ZmOrange,
                fontSize = 16.sp,
                fontWeight = FontWeight.Bold
            )
        }
        Spacer(modifier = Modifier.width(16.dp))
        Text(
            text = text,
            color = ZmCream,
            fontSize = 15.sp,
            lineHeight = 19.sp
        )
    }
}

@OptIn(ExperimentalTvMaterial3Api::class)
@Composable
fun TvButton(
    text: String,
    onClick: () -> Unit,
    isSecondary: Boolean = false,
    isCompact: Boolean = false,
    modifier: Modifier = Modifier
) {
    val containerColor = if (isSecondary) ZmInk else ZmOrange
    val textColor = if (isSecondary) ZmPaper else ZmInk

    Card(
        onClick = onClick,
        modifier = modifier,
        colors = CardDefaults.colors(
            containerColor = containerColor,
            focusedContainerColor = if (isSecondary) Color(0xFF2A2D35) else ZmAmber
        ),
        border = CardDefaults.border(
            border = Border(
                border = androidx.compose.foundation.BorderStroke(1.dp, if (isSecondary) ZmInk else ZmOrange),
                shape = RoundedCornerShape(99.dp)
            ),
            focusedBorder = Border(
                border = androidx.compose.foundation.BorderStroke(3.dp, ZmOrange),
                shape = RoundedCornerShape(99.dp)
            )
        ),
        shape = CardDefaults.shape(shape = RoundedCornerShape(99.dp))
    ) {
        Box(
            modifier = Modifier
                .fillMaxWidth()
                .padding(
                    horizontal = if (isCompact) 12.dp else 22.dp,
                    vertical = if (isCompact) 7.dp else 10.dp
                ),
            contentAlignment = Alignment.Center
        ) {
            Text(
                text = text,
                color = if (isSecondary) textColor else ZmInk,
                fontSize = if (isCompact) 12.sp else 15.sp,
                fontWeight = FontWeight.Bold,
                maxLines = 1,
                softWrap = false,
                textAlign = TextAlign.Center
            )
        }
    }
}

@Composable
fun LoadingCard(message: String, isCompact: Boolean = false) {
    Box(
        modifier = Modifier
            .clip(RoundedCornerShape(16.dp))
            .background(ZmSurface)
            .border(1.dp, ZmLine, RoundedCornerShape(16.dp))
            .padding(if (isCompact) 20.dp else 40.dp),
        contentAlignment = Alignment.Center
    ) {
        Column(
            horizontalAlignment = Alignment.CenterHorizontally,
            verticalArrangement = Arrangement.spacedBy(if (isCompact) 10.dp else 18.dp)
        ) {
            CircularProgressIndicator(
                color = ZmOrange,
                strokeWidth = 3.dp,
                modifier = Modifier.size(if (isCompact) 36.dp else 48.dp)
            )
            Text(
                text = message,
                color = ZmCream,
                fontSize = if (isCompact) 13.sp else 16.sp,
                fontWeight = FontWeight.Medium
            )
        }
    }
}

@Composable
fun ExpiredSessionCard(
    lastCode: String,
    onRenew: () -> Unit,
    onCycleEnv: () -> Unit,
    isCompact: Boolean = false
) {
    Column(
        modifier = Modifier
            .widthIn(max = if (isCompact) 420.dp else 560.dp)
            .clip(RoundedCornerShape(20.dp))
            .background(ZmSurface)
            .border(1.dp, ZmLine, RoundedCornerShape(20.dp))
            .padding(
                horizontal = if (isCompact) 18.dp else 30.dp,
                vertical = if (isCompact) 16.dp else 24.dp
            ),
        horizontalAlignment = Alignment.CenterHorizontally,
        verticalArrangement = Arrangement.spacedBy(if (isCompact) 6.dp else 10.dp)
    ) {
        Row(verticalAlignment = Alignment.CenterVertically) {
            Box(
                modifier = Modifier
                    .size(8.dp)
                    .background(StatusWarningAmber, CircleShape)
            )
            Spacer(modifier = Modifier.width(8.dp))
            Text(
                text = "CÓDIGO EXPIRADO",
                color = ZmInk,
                fontSize = if (isCompact) 14.sp else 17.sp,
                fontWeight = FontWeight.Bold,
                letterSpacing = 1.5.sp
            )
        }
        Text(
            text = "La sesión temporal del código anterior ($lastCode) ha expirado por motivos de seguridad.",
            color = ZmText2,
            fontSize = if (isCompact) 12.sp else 14.sp,
            lineHeight = if (isCompact) 16.sp else 19.sp,
            textAlign = TextAlign.Center
        )
        Spacer(modifier = Modifier.height(if (isCompact) 2.dp else 6.dp))
        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.spacedBy(if (isCompact) 8.dp else 10.dp)
        ) {
            TvButton(
                text = "Generar Nuevo Código",
                onClick = onRenew,
                isCompact = isCompact,
                modifier = Modifier.weight(1f)
            )
            TvButton(
                text = "Cambiar Servidor",
                onClick = onCycleEnv,
                isSecondary = true,
                isCompact = isCompact,
                modifier = Modifier.weight(1f)
            )
        }
    }
}

@Composable
fun PairingErrorCard(
    errorMessage: String,
    onRetry: () -> Unit,
    onCycleEnv: () -> Unit,
    isCompact: Boolean = false
) {
    Box(
        modifier = Modifier
            .clip(RoundedCornerShape(16.dp))
            .background(ZmSurface)
            .border(1.5.dp, StatusErrorRed, RoundedCornerShape(16.dp))
            .padding(if (isCompact) 20.dp else 40.dp)
    ) {
        Column(
            horizontalAlignment = Alignment.CenterHorizontally,
            verticalArrangement = Arrangement.spacedBy(if (isCompact) 10.dp else 16.dp)
        ) {
            Text(
                text = "ERROR DE CONEXIÓN",
                color = StatusErrorRed,
                fontSize = if (isCompact) 18.sp else 24.sp,
                fontWeight = FontWeight.Bold
            )
            Text(
                text = errorMessage,
                color = ZmText2,
                fontSize = if (isCompact) 12.sp else 15.sp,
                textAlign = TextAlign.Center
            )
            Spacer(modifier = Modifier.height(if (isCompact) 4.dp else 8.dp))
            Row(horizontalArrangement = Arrangement.spacedBy(if (isCompact) 8.dp else 16.dp)) {
                TvButton(text = "Reintentar Conexión", onClick = onRetry, isCompact = isCompact)
                TvButton(text = "Cambiar Servidor / IP", onClick = onCycleEnv, isSecondary = true, isCompact = isCompact)
            }
        }
    }
}

@Composable
fun PairingSuccessCard(deviceId: String, isCompact: Boolean = false) {
    Box(
        modifier = Modifier
            .clip(RoundedCornerShape(16.dp))
            .background(ZmSurface)
            .border(2.dp, StatusOnlineGreen, RoundedCornerShape(16.dp))
            .padding(if (isCompact) 20.dp else 40.dp)
    ) {
        Column(
            horizontalAlignment = Alignment.CenterHorizontally,
            verticalArrangement = Arrangement.spacedBy(if (isCompact) 8.dp else 14.dp)
        ) {
            Text(
                text = "¡DISPOSITIVO VINCULADO CON ÉXITO!",
                color = StatusOnlineGreen,
                fontSize = if (isCompact) 18.sp else 26.sp,
                fontWeight = FontWeight.Black
            )
            Text(
                text = "Identificador asignado: $deviceId",
                color = ZmOrange,
                fontSize = if (isCompact) 12.sp else 15.sp,
                fontFamily = FontFamily.Monospace
            )
            Text(
                text = "Cargando contenido y preparando la lista de reproducción...",
                color = ZmText2,
                fontSize = if (isCompact) 11.sp else 14.sp
            )
        }
    }
}

@Composable
fun PairingFooter(isCompact: Boolean = false) {
    Row(
        modifier = Modifier.fillMaxWidth(),
        horizontalArrangement = Arrangement.SpaceBetween,
        verticalAlignment = Alignment.CenterVertically
    ) {
        Text(
            text = if (isCompact) "Use pantalla táctil o control remoto" else "Navegue usando las flechas y el botón central (OK) de su control remoto",
            color = ZmMuted,
            fontSize = if (isCompact) 10.sp else 12.sp
        )
        Text(
            text = "0Media TV • Zero-Touch Pairing",
            color = ZmMuted,
            fontSize = if (isCompact) 10.sp else 12.sp,
            fontFamily = FontFamily.Monospace
        )
    }
}
