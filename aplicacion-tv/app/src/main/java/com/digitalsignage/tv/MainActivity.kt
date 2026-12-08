package com.digitalsignage.tv

import android.os.Bundle
import android.view.WindowManager
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.core.view.WindowCompat
import androidx.core.view.WindowInsetsCompat
import androidx.core.view.WindowInsetsControllerCompat
import androidx.tv.material3.Border
import androidx.tv.material3.Card
import androidx.tv.material3.CardDefaults
import androidx.tv.material3.ExperimentalTvMaterial3Api
import com.digitalsignage.tv.app.service.SignagePlaybackService
import com.digitalsignage.tv.core.common.logging.LogEntry
import com.digitalsignage.tv.core.common.logging.SignageLogger
import com.digitalsignage.tv.core.common.result.AppResult
import com.digitalsignage.tv.core.designsystem.components.SocketStatusBadge
import com.digitalsignage.tv.core.designsystem.components.StatusBadge
import com.digitalsignage.tv.core.designsystem.theme.BrightBlue
import com.digitalsignage.tv.core.designsystem.theme.DeepNavyBackground
import com.digitalsignage.tv.core.designsystem.theme.DigitalSignageTvTheme
import com.digitalsignage.tv.core.designsystem.theme.ElectricCyan
import com.digitalsignage.tv.core.designsystem.theme.SkyGlow
import com.digitalsignage.tv.core.designsystem.theme.StatusOnlineGreen
import com.digitalsignage.tv.core.designsystem.theme.StatusWarningAmber
import com.digitalsignage.tv.core.designsystem.theme.SurfaceBorder
import com.digitalsignage.tv.core.designsystem.theme.SurfaceCard
import com.digitalsignage.tv.core.designsystem.theme.SurfaceCardElevated
import com.digitalsignage.tv.core.designsystem.theme.TextCode
import com.digitalsignage.tv.core.designsystem.theme.TextMuted
import com.digitalsignage.tv.core.designsystem.theme.TextPrimary
import com.digitalsignage.tv.core.designsystem.theme.TextSecondary
import com.digitalsignage.tv.core.storage.AppEnvironment
import com.digitalsignage.tv.core.network.socket.SocketConnectionState
import com.digitalsignage.tv.core.designsystem.theme.StatusErrorRed
import com.digitalsignage.tv.feature.pairing.ui.PlainStatus
import kotlinx.coroutines.launch

class MainActivity : ComponentActivity() {

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)

        // Keep screen on continuously for digital signage
        window.addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON)

        // Set sticky immersive mode
        val windowInsetsController = WindowCompat.getInsetsController(window, window.decorView)
        windowInsetsController.systemBarsBehavior =
            WindowInsetsControllerCompat.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE
        windowInsetsController.hide(WindowInsetsCompat.Type.systemBars())

        // Start foreground service
        SignagePlaybackService.start(this)

        val container = (application as SignageApplication).container

        setContent {
            DigitalSignageTvTheme {
                val coroutineScope = rememberCoroutineScope()
                val isOnline by container.networkMonitor.isOnline.collectAsState(initial = container.networkMonitor.isCurrentlyConnected)
                val socketState by container.socketManager.connectionState.collectAsState()
                val appSettings by container.preferencesDataStore.settingsFlow.collectAsState(
                    initial = com.digitalsignage.tv.core.storage.AppSettings(
                        environment = AppEnvironment.LAN_TEST,
                        customRestUrl = "",
                        customSocketUrl = "",
                        screenOrientation = "LANDSCAPE",
                        isAudioMuted = false,
                        volumeLevel = 100,
                        diagnosticsPin = "0000",
                        lastSyncTimestamp = 0L
                    )
                )

                val deviceIdentity by container.deviceRepository.observeDeviceIdentity().collectAsState(
                    initial = com.digitalsignage.tv.domain.model.DeviceIdentity(
                        hardwareFingerprint = container.hardwareIdProvider.getHardwareFingerprint(),
                        deviceId = null,
                        tenantId = null,
                        deviceName = null,
                        pairingStatus = com.digitalsignage.tv.core.database.entity.PairingStatus.UNPAIRED,
                        hasCredentials = false
                    )
                )

                val pairingViewModel = remember {
                    com.digitalsignage.tv.feature.pairing.viewmodel.PairingViewModel(
                        getDeviceIdentityUseCase = container.getDeviceIdentityUseCase,
                        initiatePairingUseCase = container.initiatePairingUseCase,
                        checkPairingStatusUseCase = container.checkPairingStatusUseCase,
                        validateDeviceSessionUseCase = container.validateDeviceSessionUseCase,
                        unpairDeviceUseCase = container.unpairDeviceUseCase,
                        socketManager = container.socketManager,
                        preferencesDataStore = container.preferencesDataStore,
                        saveCredentialsAction = { deviceId, token, tenantId ->
                            container.deviceRepository.saveDeviceCredentials(deviceId, token, tenantId)
                        }
                    )
                }

                val playerViewModel = remember {
                    com.digitalsignage.tv.feature.player.viewmodel.PlayerViewModel(
                        playerEngine = container.playerEngine,
                        getActivePlaylistUseCase = container.getActivePlaylistUseCase,
                        recordProofOfPlayUseCase = container.recordProofOfPlayUseCase,
                        syncRepository = container.syncRepository,
                        downloadManager = container.downloadManager,
                        telemetryRepository = container.telemetryRepository,
                        socketManager = container.socketManager,
                        preferencesDataStore = container.preferencesDataStore
                    )
                }

                val isScreenStandby by playerViewModel.isScreenStandby.collectAsState()

                LaunchedEffect(isScreenStandby) {
                    if (isScreenStandby) {
                        SignageLogger.i("MainActivity", "Activando reposo de pantalla: apagando brillo y liberando KEEP_SCREEN_ON.")
                        window.clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON)
                        val lp = window.attributes
                        lp.screenBrightness = 0.0f
                        window.attributes = lp
                    } else {
                        SignageLogger.i("MainActivity", "Despertando televisor: restaurando KEEP_SCREEN_ON y brillo normal.")
                        window.addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON)
                        val lp = window.attributes
                        lp.screenBrightness = WindowManager.LayoutParams.BRIGHTNESS_OVERRIDE_NONE
                        window.attributes = lp
                    }
                }

                var showDiagnosticsMenu by remember { mutableStateOf(false) }
                var isLocallyPaired by remember { mutableStateOf(false) }
                val pairingUiState by pairingViewModel.uiState.collectAsState()

                // Listen for backend revocation events in real time
                LaunchedEffect(Unit) {
                    container.socketManager.incomingEvents.collect { event ->
                        if (event is com.digitalsignage.tv.core.network.socket.SocketIncomingEvent.DeviceRevoked) {
                            SignageLogger.w("MainActivity", "DeviceRevoked event received: ${event.reason}")
                            isLocallyPaired = false
                            container.unpairDeviceUseCase(event.reason ?: "Revocado remotamente")
                            pairingViewModel.checkInitialState()
                            showDiagnosticsMenu = false
                        }
                    }
                }

                val isPaired = isLocallyPaired ||
                    pairingUiState is com.digitalsignage.tv.feature.pairing.viewmodel.PairingUiState.Paired ||
                    (deviceIdentity.deviceId != null && deviceIdentity.pairingStatus == com.digitalsignage.tv.core.database.entity.PairingStatus.PAIRED)

                // Monitoreo periódico de sesión activa: Si el servidor o panel revoca la vinculación, regresar al QR
                LaunchedEffect(isPaired) {
                    if (isPaired) {
                        while (true) {
                            kotlinx.coroutines.delay(4000L)
                            val validation = container.validateDeviceSessionUseCase()
                            if (validation is com.digitalsignage.tv.core.common.result.AppResult.Error &&
                                validation.exception is com.digitalsignage.tv.core.common.result.AppException.UnauthorizedError) {
                                SignageLogger.w("MainActivity", "Sesión desvinculada por el servidor/panel. Mostrando pantalla de vinculación...")
                                isLocallyPaired = false
                                pairingViewModel.checkInitialState()
                                showDiagnosticsMenu = false
                                break
                            }
                        }
                    }
                }

                if (!isPaired) {
                    com.digitalsignage.tv.feature.pairing.ui.PairingScreen(
                        viewModel = pairingViewModel,
                        isOnline = isOnline,
                        connectionType = container.networkMonitor.getActiveConnectionType(),
                        socketState = socketState,
                        currentEnvironmentName = appSettings.environment.name,
                        onPairingSuccess = { deviceId ->
                            SignageLogger.i("MainActivity", "Successfully paired as deviceId=$deviceId")
                            isLocallyPaired = true
                            playerViewModel.initializePlayback()
                        }
                    )
                } else {
                    if (!showDiagnosticsMenu) {
                        com.digitalsignage.tv.feature.player.ui.PlayerScreen(
                            viewModel = playerViewModel,
                            onOpenDiagnostics = { showDiagnosticsMenu = true }
                        )
                    } else {
                        InfrastructureDashboardScreen(
                            container = container,
                            onUnpairClicked = {
                                coroutineScope.launch {
                                    isLocallyPaired = false
                                    container.unpairDeviceUseCase("Desvinculado por usuario")
                                    pairingViewModel.checkInitialState()
                                    showDiagnosticsMenu = false
                                }
                            },
                            onCloseDiagnostics = {
                                showDiagnosticsMenu = false
                            }
                        )
                    }
                }
            }
        }
    }
}

@OptIn(ExperimentalTvMaterial3Api::class)
@Composable
fun InfrastructureDashboardScreen(
    container: com.digitalsignage.tv.app.di.AppContainer,
    onUnpairClicked: () -> Unit,
    onCloseDiagnostics: () -> Unit = {}
) {
    val coroutineScope = rememberCoroutineScope()
    val isOnline by container.networkMonitor.isOnline.collectAsState(initial = container.networkMonitor.isCurrentlyConnected)
    val socketState by container.socketManager.connectionState.collectAsState()
    val appSettings by container.preferencesDataStore.settingsFlow.collectAsState(
        initial = com.digitalsignage.tv.core.storage.AppSettings(
            environment = AppEnvironment.LAN_TEST,
            customRestUrl = "",
            customSocketUrl = "",
            screenOrientation = "LANDSCAPE",
            isAudioMuted = false,
            volumeLevel = 100,
            diagnosticsPin = "0000",
            lastSyncTimestamp = 0L
        )
    )

    val deviceIdentity by container.deviceRepository.observeDeviceIdentity().collectAsState(
        initial = com.digitalsignage.tv.domain.model.DeviceIdentity(
            hardwareFingerprint = container.hardwareIdProvider.getHardwareFingerprint(),
            deviceId = null,
            tenantId = null,
            deviceName = null,
            pairingStatus = com.digitalsignage.tv.core.database.entity.PairingStatus.UNPAIRED,
            hasCredentials = false
        )
    )

    var connectionTestResult by remember { mutableStateOf<String?>(null) }
    var isTestingConnection by remember { mutableStateOf(false) }
    var logsVisible by remember { mutableStateOf(false) }
    var recentLogs by remember { mutableStateOf<List<LogEntry>>(emptyList()) }

    // Connect socket when online and credentials exist
    LaunchedEffect(isOnline, appSettings.environment) {
        if (isOnline) {
            val env = container.preferencesDataStore.getResolvedEnvironment()
            container.socketManager.connect(env)
        } else {
            container.socketManager.disconnect()
        }
    }

    Box(
        modifier = Modifier
            .fillMaxSize()
            .background(DxPaper)
            .padding(horizontal = 40.dp, vertical = 28.dp)
    ) {
        Column(
            modifier = Modifier.fillMaxSize(),
            verticalArrangement = Arrangement.SpaceBetween
        ) {
            // Header Bar
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Column {
                    Row(verticalAlignment = Alignment.CenterVertically) {
                        Text(
                            text = "0MEDIA",
                            color = DxInk,
                            fontSize = 26.sp,
                            fontWeight = FontWeight.Black,
                            letterSpacing = 2.sp
                        )
                        Spacer(modifier = Modifier.width(12.dp))
                        Text(
                            text = "Digital Signage OS",
                            color = DxOrange,
                            fontSize = 20.sp,
                            fontWeight = FontWeight.SemiBold
                        )
                    }
                    Text(
                        text = "Infraestructura Android TV & Conectividad Backend",
                        color = DxMuted,
                        fontSize = 13.sp
                    )
                }

                // Status Row (texto plano, sin burbujas)
                Row(
                    horizontalArrangement = Arrangement.spacedBy(22.dp),
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    val connType = container.networkMonitor.getActiveConnectionType()
                    PlainStatus(
                        label = if (isOnline) "Red: $connType" else "Red: Desconectado",
                        color = if (isOnline) StatusOnlineGreen else StatusErrorRed
                    )
                    val (wsLabel, wsColor) = when (socketState) {
                        SocketConnectionState.CONNECTED, SocketConnectionState.AUTHENTICATED -> "WS: Conectado" to StatusOnlineGreen
                        SocketConnectionState.CONNECTING -> "WS: Conectando..." to StatusWarningAmber
                        SocketConnectionState.DISCONNECTED -> "WS: Desconectado" to StatusErrorRed
                        SocketConnectionState.ERROR -> "WS: Error" to StatusErrorRed
                    }
                    PlainStatus(label = wsLabel, color = wsColor)
                    PlainStatus(
                        label = "Env: ${appSettings.environment.name}",
                        color = DxOrange
                    )
                }
            }

            Spacer(modifier = Modifier.height(18.dp))

            // Main Info Content: 2 Columns
            Row(
                modifier = Modifier
                    .weight(1f)
                    .fillMaxWidth(),
                horizontalArrangement = Arrangement.spacedBy(24.dp)
            ) {
                // Column 1: Hardware & Device Identity Card
                Box(
                    modifier = Modifier
                        .weight(1f)
                        .fillMaxHeight()
                        .clip(RoundedCornerShape(18.dp))
                        .background(DxSurface)
                        .border(1.dp, DxLine, RoundedCornerShape(18.dp))
                        .padding(22.dp)
                ) {
                    Column(verticalArrangement = Arrangement.spacedBy(13.dp)) {
                        DxSectionTitle("ESTADO DEL DISPOSITIVO")

                        InfoRow(label = "Hardware Fingerprint", value = deviceIdentity.hardwareFingerprint.take(24) + "...")
                        InfoRow(label = "Modelo", value = container.hardwareIdProvider.getDeviceInfo().model)
                        InfoRow(label = "SO", value = container.hardwareIdProvider.getDeviceInfo().osVersion)
                        InfoRow(label = "Estado de Vinculación", value = deviceIdentity.pairingStatus.name)
                        InfoRow(label = "Device ID", value = deviceIdentity.deviceId ?: "No asignado")
                        InfoRow(label = "Organización / Tenant", value = deviceIdentity.tenantId ?: "No asignado")

                        val env = appSettings.environment
                        val baseUrl = if (env == AppEnvironment.CUSTOM) appSettings.customRestUrl else env.defaultRestUrl
                        InfoRow(label = "URL Backend REST", value = baseUrl)

                        connectionTestResult?.let { result ->
                            Spacer(modifier = Modifier.height(4.dp))
                            Row(verticalAlignment = Alignment.CenterVertically) {
                                val isBad = result.contains("Error") || result.contains("Fallo")
                                Box(
                                    modifier = Modifier
                                        .size(9.dp)
                                        .clip(CircleShape)
                                        .background(if (isBad) DxOrange else StatusOnlineGreen)
                                )
                                Spacer(modifier = Modifier.width(8.dp))
                                Text(
                                    text = result,
                                    color = DxInk,
                                    fontSize = 13.sp,
                                    fontFamily = FontFamily.Monospace
                                )
                            }
                        }
                    }
                }

                // Column 2: Interactive Remote Control Actions or Logs View
                Box(
                    modifier = Modifier
                        .weight(1f)
                        .fillMaxHeight()
                        .clip(RoundedCornerShape(18.dp))
                        .background(DxSurface)
                        .border(1.dp, DxLine, RoundedCornerShape(18.dp))
                        .padding(horizontal = 18.dp, vertical = 16.dp)
                ) {
                    if (logsVisible) {
                        Column {
                            Row(
                                modifier = Modifier.fillMaxWidth(),
                                horizontalArrangement = Arrangement.SpaceBetween,
                                verticalAlignment = Alignment.CenterVertically
                            ) {
                                DxSectionTitle("LOGS EN MEMORIA")
                                Card(
                                    onClick = { logsVisible = false },
                                    colors = CardDefaults.colors(
                                        containerColor = DxInk,
                                        focusedContainerColor = DxOrange
                                    ),
                                    shape = CardDefaults.shape(shape = RoundedCornerShape(99.dp))
                                ) {
                                    Text("Cerrar", modifier = Modifier.padding(horizontal = 16.dp, vertical = 6.dp), color = DxPaper, fontWeight = FontWeight.Bold)
                                }
                            }
                            Spacer(modifier = Modifier.height(10.dp))
                            LazyColumn(modifier = Modifier.fillMaxSize()) {
                                items(recentLogs) { log ->
                                    Text(
                                        text = log.formatted(),
                                        color = if (log.level.name == "ERROR") DxOrange else DxText2,
                                        fontSize = 11.sp,
                                        fontFamily = FontFamily.Monospace,
                                        modifier = Modifier.padding(vertical = 2.dp)
                                    )
                                }
                            }
                        }
                    } else {
                        Column(
                            modifier = Modifier
                                .fillMaxSize()
                                .verticalScroll(rememberScrollState()),
                            verticalArrangement = Arrangement.spacedBy(8.dp)
                        ) {
                            DxSectionTitle("ACCIONES DE INFRAESTRUCTURA (CONTROL REMOTO)")
                            Spacer(modifier = Modifier.height(2.dp))

                            // Action 1: Probar Conexión Backend
                            TvActionCard(
                                title = if (isTestingConnection) "Probando conexión..." else "1. Probar Conexión con Backend REST",
                                description = "Realiza petición HTTP con interceptores al endpoint /api/v1/devices",
                                onClick = {
                                    isTestingConnection = true
                                    coroutineScope.launch {
                                        val res = container.testBackendConnectionUseCase()
                                        connectionTestResult = when (res) {
                                            is AppResult.Success -> "Conexión Exitosa. Latencia: ${res.data} ms"
                                            is AppResult.Error -> "Resultado: ${res.exception.message}"
                                        }
                                        isTestingConnection = false
                                    }
                                }
                            )

                            // Action 2: Conectar / Reconectar Socket.IO
                            TvActionCard(
                                title = "2. Reconectar Socket.IO Manualmente",
                                description = "Fuerza reconexión limpia y reintento de handshake en tiempo real",
                                onClick = {
                                    coroutineScope.launch {
                                        val resolved = container.preferencesDataStore.getResolvedEnvironment()
                                        container.socketManager.connect(resolved)
                                    }
                                }
                            )

                            // Action 3: Alternar Entorno (Dev <-> LAN <-> Prod)
                            TvActionCard(
                                title = "3. Alternar Entorno Backend",
                                description = "Ciclar entre LOCAL_DEV (10.0.2.2), LAN_TEST y PRODUCTION",
                                onClick = {
                                    coroutineScope.launch {
                                        val next = when (appSettings.environment) {
                                            AppEnvironment.LOCAL_DEV -> AppEnvironment.LAN_TEST
                                            AppEnvironment.LAN_TEST -> AppEnvironment.PRODUCTION
                                            AppEnvironment.PRODUCTION -> AppEnvironment.LOCAL_DEV
                                            AppEnvironment.CUSTOM -> AppEnvironment.LOCAL_DEV
                                        }
                                        container.preferencesDataStore.setEnvironment(next)
                                        connectionTestResult = "Entorno cambiado a ${next.name}"
                                    }
                                }
                            )

                            // Action 0: Volver a Pantalla Completa
                            TvActionCard(
                                title = "0. Reanudar Reproducción en Pantalla Completa",
                                description = "Regresa a la transmisión continua de publicidad digital sin detener el motor",
                                onClick = onCloseDiagnostics
                            )

                            // Action 4: Inspeccionar Logs
                            TvActionCard(
                                title = "4. Inspeccionar Logs del Sistema",
                                description = "Muestra el buffer en memoria de los últimos eventos del reproductor",
                                onClick = {
                                    recentLogs = SignageLogger.getRecentLogs()
                                    logsVisible = true
                                }
                            )

                            // Action 5: Desvincular Dispositivo (Reset to Pairing)
                            TvActionCard(
                                title = "5. Desvincular Pantalla (Volver a Vincular)",
                                description = "Elimina credenciales de forma segura y regresa a la pantalla de vinculación QR",
                                onClick = onUnpairClicked
                            )
                        }
                    }
                }
            }

            Spacer(modifier = Modifier.height(14.dp))

            // Footer
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Text(
                    text = "D-Pad Navigation Activa | Android TV SDK 34 | Media3 Ready | Room DB WAL Mode",
                    color = DxMuted,
                    fontSize = 12.sp
                )
                Text(
                    text = "0Media Signage v1.0.0",
                    color = DxText2,
                    fontSize = 12.sp,
                    fontFamily = FontFamily.Monospace
                )
            }
        }
    }
}

// Colores del manual de marca de la landing (menú técnico)
private val DxPaper = Color(0xFFF4F3EF)
private val DxInk = Color(0xFF0A0B0E)
private val DxSurface = Color(0xFFFFFFFF)
private val DxSurfaceHi = Color(0xFFF1EFEA)
private val DxLine = Color(0xFFDCD9D1)
private val DxOrange = Color(0xFFFF8A1F)
private val DxOrangeSoft = Color(0xFFFFF1E3)
private val DxText2 = Color(0xFF56544F)
private val DxMuted = Color(0xFF8B8F99)

@Composable
private fun DxSectionTitle(text: String) {
    Text(
        text = text,
        color = DxOrange,
        fontSize = 13.sp,
        fontWeight = FontWeight.Bold,
        letterSpacing = 1.sp
    )
}

@OptIn(ExperimentalTvMaterial3Api::class)
@Composable
fun TvActionCard(
    title: String,
    description: String,
    onClick: () -> Unit
) {
    Card(
        onClick = onClick,
        colors = CardDefaults.colors(
            containerColor = DxSurfaceHi,
            focusedContainerColor = DxOrangeSoft
        ),
        border = CardDefaults.border(
            border = Border(
                border = androidx.compose.foundation.BorderStroke(1.dp, DxLine),
                shape = RoundedCornerShape(12.dp)
            ),
            focusedBorder = Border(
                border = androidx.compose.foundation.BorderStroke(2.dp, DxOrange),
                shape = RoundedCornerShape(12.dp)
            )
        ),
        scale = CardDefaults.scale(focusedScale = 1.01f),
        shape = CardDefaults.shape(shape = RoundedCornerShape(12.dp)),
        modifier = Modifier.fillMaxWidth()
    ) {
        Column(modifier = Modifier.padding(horizontal = 14.dp, vertical = 9.dp)) {
            Text(text = title, color = DxInk, fontSize = 14.sp, fontWeight = FontWeight.SemiBold, maxLines = 1)
            Spacer(modifier = Modifier.height(2.dp))
            Text(text = description, color = DxText2, fontSize = 11.sp, maxLines = 1)
        }
    }
}

@Composable
fun InfoRow(label: String, value: String) {
    Row(
        modifier = Modifier.fillMaxWidth(),
        horizontalArrangement = Arrangement.SpaceBetween,
        verticalAlignment = Alignment.CenterVertically
    ) {
        Text(text = label, color = DxText2, fontSize = 13.sp)
        Text(
            text = value,
            color = DxInk,
            fontSize = 13.sp,
            fontFamily = FontFamily.Monospace,
            fontWeight = FontWeight.Medium
        )
    }
}
