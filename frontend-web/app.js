// 0Media Digital Signage — Admin Web Panel Logic (v2.3 Real-Time Server Connected)
// Panel con 2 opciones principales: "Pantallas en Vivo"y "Lista de Campañas por Televisor"
// Soporta Videos (.mp4, .webm), Fotos (.png, .jpg, .webp) y GIFs animados (.gif) independientes por TV.
// Conectado al backend local para enviar las fotos directamente al televisor Android TV.

document.addEventListener('DOMContentLoaded', () => {

  // ================= 1. ESTADO DE TELEVISORES =================
 let devices = [];
 let currentUser = null; // Usuario autenticado: { id, username, name, company, role, email, phone }

  // Comprobar si la sesión de panel actual ya vinculó alguna pantalla
 const isSessionPaired = sessionStorage.getItem('0media_admin_session_paired') === 'true';

  // Recuperar estado previo solo de pantallas que estén vinculadas
 try {
 localStorage.removeItem('0media_devices_v4');
 localStorage.removeItem('0media_devices_v3');
 localStorage.removeItem('0media_devices_v2');
  } catch (e) { }
 const cached = localStorage.getItem('0media_devices_v5');
 if (cached) {
 try {
 const parsed = JSON.parse(cached);
 if (Array.isArray(parsed) && parsed.length > 0) {
 devices = parsed.filter(d => d.isPaired);
      }
    } catch (e) { }
  }

 let currentSelectedTvId = devices[0]?.id || null;
 let simulatorTimer = null;
 let currentSimIndex = 0;

  // Variables temporales de subida
 let currentPendingFile = null;
 let currentPendingDataUrl = null;
 let currentDetectedType = "IMAGE";
 let currentDetectedTag = "FOTO PNG";
 let currentDetectedDimensions = null; // { width, height, orientation, label }
 let currentAltFile = null;
 let currentAltDataUrl = null;
 let currentAltType = null;
 let currentAltTag = null;
 let currentAltDimensions = null;

 function formatOrientationLabel(dev) {
   const ori = (dev && dev.orientation === 'PORTRAIT') ? 'PORTRAIT' : 'LANDSCAPE';
   const rot = Number(dev && dev.rotationDegrees) || 0;
   if (ori === 'PORTRAIT') {
     return rot > 0 ? `Vertical 9:16 (${rot}°)` : 'Vertical 9:16';
   }
   return 'Horizontal 16:9';
 }

 function parseOrientationSelectValue(val) {
   const [ori, rotStr] = String(val || 'LANDSCAPE|0').split('|');
   return {
     orientation: ori === 'PORTRAIT' ? 'PORTRAIT' : 'LANDSCAPE',
     rotationDegrees: [0, 90, 180, 270].includes(Number(rotStr)) ? Number(rotStr) : 0
   };
 }

 function formatOrientationSelectValue(dev) {
   const ori = (dev && dev.orientation === 'PORTRAIT') ? 'PORTRAIT' : 'LANDSCAPE';
   const rot = [0, 90, 180, 270].includes(Number(dev && dev.rotationDegrees)) ? Number(dev.rotationDegrees) : 0;
   return ori === 'PORTRAIT' ? `PORTRAIT|${rot}` : 'LANDSCAPE|0';
 }

 function detectMediaDimensions(dataUrl, mediaType) {
   return new Promise((resolve) => {
     if (mediaType === 'VIDEO') {
       const v = document.createElement('video');
       v.preload = 'metadata';
       v.onloadedmetadata = () => {
         const w = v.videoWidth || 0;
         const h = v.videoHeight || 0;
         const orientation = h > w ? 'PORTRAIT' : (w > h ? 'LANDSCAPE' : 'SQUARE');
         const label = orientation === 'PORTRAIT' ? 'Vertical' : (orientation === 'LANDSCAPE' ? 'Horizontal' : 'Cuadrada');
         resolve({ width: w, height: h, orientation, label });
       };
       v.onerror = () => resolve({ width: 0, height: 0, orientation: 'UNKNOWN', label: 'Sin dimensiones' });
       v.src = dataUrl;
     } else {
       const img = new Image();
       img.onload = () => {
         const w = img.naturalWidth || 0;
         const h = img.naturalHeight || 0;
         const orientation = h > w ? 'PORTRAIT' : (w > h ? 'LANDSCAPE' : 'SQUARE');
         const label = orientation === 'PORTRAIT' ? 'Vertical' : (orientation === 'LANDSCAPE' ? 'Horizontal' : 'Cuadrada');
         resolve({ width: w, height: h, orientation, label });
       };
       img.onerror = () => resolve({ width: 0, height: 0, orientation: 'UNKNOWN', label: 'Sin dimensiones' });
       img.src = dataUrl;
     }
   });
 }

  // ================= 2. DECLARACIÓN DE TODOS LOS ELEMENTOS DEL DOM =================
  // Navegación
 const navItems = document.querySelectorAll('.nav-item');
 const viewSections = document.querySelectorAll('.view-section');
 const pageTitle = document.getElementById('page-title');

  // Vista 1: Pantallas en Vivo
 const devicesContainer = document.getElementById('devices-container');
 const btnRefreshDevices = document.getElementById('btn-refresh-devices');
 const statTotalScreens = document.getElementById('stat-total-screens');
 const statOnlineScreens = document.getElementById('stat-online-screens');
 const statTotalAds = document.getElementById('stat-total-ads');
 const badgeScreenCount = document.getElementById('badge-screen-count');
 const badgeCampaignCount = document.getElementById('badge-campaign-count');

  // Vista 2: Campañas / Televisores
 const campaignTvSelect = document.getElementById('campaign-tv-select');
 const tvChipsContainer = document.getElementById('tv-chips-container');
 const tvBannerName = document.getElementById('tv-banner-name');
 const tvBannerMeta = document.getElementById('tv-banner-meta');
 const tvBannerAdCount = document.getElementById('tv-banner-ad-count');
 const tvBannerCycleTime = document.getElementById('tv-banner-cycle-time');
 const tvItemsBadge = document.getElementById('tv-items-badge');
 const simulatorTvTag = document.getElementById('simulator-tv-tag');
 const tvPlaylistItemsContainer = document.getElementById('tv-playlist-items-container');
 const btnPushToTv = document.getElementById('btn-push-to-selected-tv');
 const btnSyncAll = document.getElementById('btn-sync-all');

  // Simulador de TV
 const simulatorMediaContainer = document.getElementById('simulator-media-container');
 const simulatorIndicators = document.getElementById('simulator-indicators');
 const simTimerPill = document.getElementById('sim-timer-pill');
 const btnSimPrev = document.getElementById('btn-sim-prev');
 const btnSimNext = document.getElementById('btn-sim-next');

  // Subida de Archivos Multimedia
 const dropZoneUpload = document.getElementById('drop-zone-upload');
 const btnTriggerUpload = document.getElementById('btn-trigger-upload');
 const mediaFileInput = document.getElementById('media-file-input');

  // Modal de Subida / Configuración de Anuncio
 const uploadModal = document.getElementById('upload-config-modal');
 const btnCloseUploadModal = document.getElementById('btn-close-upload-modal');
 const btnCancelUploadModal = document.getElementById('btn-cancel-upload-modal');
 const formConfirmUpload = document.getElementById('form-confirm-upload');
 const uploadPreviewContainer = document.getElementById('upload-preview-container');
 const inputAdTitle = document.getElementById('input-ad-title');
 const inputAdType = document.getElementById('input-ad-type');
 const inputAdDuration = document.getElementById('input-ad-duration');
 const selectTargetTvModal = document.getElementById('select-target-tv-modal');
 const btnSaveAdToTv = document.getElementById('btn-save-ad-to-tv');

  // Modal de Previsualización Completa
 const previewModal = document.getElementById('preview-modal');
 const btnClosePreviewModal = document.getElementById('btn-close-preview-modal');
 const previewModalTitle = document.getElementById('preview-modal-title');
 const fullMediaViewer = document.getElementById('full-media-viewer');
 const previewMetaRow = document.getElementById('preview-meta-row');

  // Modal de Vinculación de Dispositivos (PIN)
 const pairingModal = document.getElementById('pairing-modal');
 const btnOpenModal = document.getElementById('btn-open-pairing-modal');
 const btnCloseModal = document.getElementById('btn-close-modal');
 const btnCancelModal = document.getElementById('btn-cancel-modal');
 const formPair = document.getElementById('form-pair-device');
 const pinInputs = [
 document.getElementById('pin-0'),
 document.getElementById('pin-1'),
 document.getElementById('pin-2'),
 document.getElementById('pin-3'),
 document.getElementById('pin-4'),
 document.getElementById('pin-5')
  ];

  // Panel de Duración de Publicidad y Tiempos del Carrusel
 const statCycleSeconds = document.getElementById('stat-cycle-seconds');
 const statAvgSeconds = document.getElementById('stat-avg-seconds');
 const globalDurationPills = document.getElementById('global-duration-pills');
 const playlistClientFilters = document.getElementById('playlist-client-filters');
 const clientFilterPills = document.getElementById('client-filter-pills');
 let currentPlaylistClientFilter = 'all';

  // Paleta de Colores Exclusivos por Anunciante (Identidad Visual DOOH)
 const CLIENT_COLOR_PALETTES = [
    { id: 'emerald', border: '#10B981', bg: 'rgba(16, 185, 129, 0.12)', text: '#34D399', badgeBg: 'rgba(16, 185, 129, 0.22)', glow: 'rgba(16, 185, 129, 0.35)' },
    { id: 'purple', border: '#A855F7', bg: 'rgba(168, 85, 247, 0.12)', text: '#C084FC', badgeBg: 'rgba(168, 85, 247, 0.22)', glow: 'rgba(168, 85, 247, 0.35)' },
    { id: 'amber', border: '#F59E0B', bg: 'rgba(245, 158, 11, 0.12)', text: '#FBBF24', badgeBg: 'rgba(245, 158, 11, 0.22)', glow: 'rgba(245, 158, 11, 0.35)' },
    { id: 'rose', border: '#F43F5E', bg: 'rgba(244, 63, 94, 0.12)', text: '#FB7185', badgeBg: 'rgba(244, 63, 94, 0.22)', glow: 'rgba(244, 63, 94, 0.35)' },
    { id: 'cyan', border: '#06B6D4', bg: 'rgba(6, 182, 212, 0.12)', text: '#22D3EE', badgeBg: 'rgba(6, 182, 212, 0.22)', glow: 'rgba(6, 182, 212, 0.35)' },
    { id: 'orange', border: '#F97316', bg: 'rgba(249, 115, 22, 0.12)', text: '#FB923C', badgeBg: 'rgba(249, 115, 22, 0.22)', glow: 'rgba(249, 115, 22, 0.35)' },
    { id: 'indigo', border: '#6366F1', bg: 'rgba(99, 102, 241, 0.12)', text: '#818CF8', badgeBg: 'rgba(99, 102, 241, 0.22)', glow: 'rgba(99, 102, 241, 0.35)' },
    { id: 'teal', border: '#14B8A6', bg: 'rgba(20, 184, 166, 0.12)', text: '#2DD4BF', badgeBg: 'rgba(20, 184, 166, 0.22)', glow: 'rgba(20, 184, 166, 0.35)' },
    { id: 'lime', border: '#84CC16', bg: 'rgba(132, 204, 22, 0.12)', text: '#A3E635', badgeBg: 'rgba(132, 204, 22, 0.22)', glow: 'rgba(132, 204, 22, 0.35)' },
    { id: 'pink', border: '#EC4899', bg: 'rgba(236, 72, 153, 0.12)', text: '#F472B6', badgeBg: 'rgba(236, 72, 153, 0.22)', glow: 'rgba(236, 72, 153, 0.35)' },
  ];
 const DEFAULT_ADMIN_THEME = {
 id: 'blue', border: '#FF8A1F', bg: 'rgba(255, 138, 31, 0.12)', text: '#C2410C', badgeBg: 'rgba(255, 138, 31, 0.22)', glow: 'rgba(255, 138, 31, 0.35)'
  };

 function getClientTheme(item) {
 if (!item) return DEFAULT_ADMIN_THEME;
 const rawName = (item.clientName || '').trim();
 const ownerId = (item.ownerId || '').trim();
 if (!rawName && (!ownerId || ownerId === 'admin')) {
 return DEFAULT_ADMIN_THEME;
    }
 const key = (rawName || ownerId).toLowerCase();
 let hash = 0;
 for (let i = 0; i < key.length; i++) {
 hash = (hash * 31 + key.charCodeAt(i)) >>> 0;
    }
 return CLIENT_COLOR_PALETTES[hash % CLIENT_COLOR_PALETTES.length];
  }

  // Modal de Modificación de Duración de Publicidad
 const durationModal = document.getElementById('duration-modal');
 const btnCloseDurationModal = document.getElementById('btn-close-duration-modal');
 const btnCancelDurationModal = document.getElementById('btn-cancel-duration-modal');
 const formEditDuration = document.getElementById('form-edit-duration');
 const editDurationItemId = document.getElementById('edit-duration-item-id');
 const durationModalThumb = document.getElementById('duration-modal-thumb');
 const durationModalTitle = document.getElementById('duration-modal-title');
 const durationModalMeta = document.getElementById('duration-modal-meta');
 const inputSingleDuration = document.getElementById('input-single-duration');
 const modalDurationPills = document.getElementById('modal-duration-pills');
 const checkApplyDurationAll = document.getElementById('check-apply-duration-all');

  // Toast Container
 const toastContainer = document.getElementById('toast-container');

  // Íconos de línea (sin emojis) para los botones de cada pantalla
 const ZM_SVG = (p) => `<svg width="16"height="16"viewBox="0 0 24 24"fill="none"stroke="currentColor"stroke-width="1.8"stroke-linecap="round"stroke-linejoin="round"aria-hidden="true">${p}</svg>`;
 const ZM_ICONS = {
 power: ZM_SVG('<path d="M12 3v8"/><path d="M6.3 7.3a8 8 0 1 0 11.4 0"/>'),
 settings: ZM_SVG('<circle cx="12"cy="12"r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>'),
 alert: ZM_SVG('<path d="M3 11v2a1 1 0 0 0 1 1h2l5 4V6L6 10H4a1 1 0 0 0-1 1z"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M18.5 5.5a9 9 0 0 1 0 13"/>'),
 sync: ZM_SVG('<path d="M21 12a9 9 0 0 1-15.5 6.2L3 16"/><path d="M3 12a9 9 0 0 1 15.5-6.2L21 8"/><path d="M21 3v5h-5"/><path d="M3 21v-5h5"/>'),
 eye: ZM_SVG('<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12"cy="12"r="3"/>'),
 lock: ZM_SVG('<rect x="4"y="11"width="16"height="10"rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>'),
 up: ZM_SVG('<path d="M6 15l6-6 6 6"/>'),
 down: ZM_SVG('<path d="M6 9l6 6 6-6"/>'),
 zoom: ZM_SVG('<circle cx="11"cy="11"r="7"/><path d="M21 21l-4.3-4.3"/>'),
 trash: ZM_SVG('<path d="M3 6h18"/><path d="M8 6V4h8v2"/><path d="M19 6l-1 14H6L5 6"/><path d="M10 11v6M14 11v6"/>')
  };

  // ================= DISTRIBUCIÓN DEL PANEL (solo cambia la ubicación de elementos existentes) =================
  // - "Vincular Pantalla TV"pasa al encabezado de Pantallas en Vivo
  // - "Desvincular / Pedir Código"pasa al menú lateral, debajo de Publicidad General
  // - El perfil (AD · Administrador · Control Maestro) pasa a la barra superior y al hacer clic muestra "Cerrar Sesión"
  (function reorganizarPanel() {
 const btnPair = document.getElementById('btn-open-pairing-modal');
 const devicesActions = document.querySelector('#view-devices .section-actions');
 if (btnPair && devicesActions) devicesActions.appendChild(btnPair);

 const btnRevoke = document.getElementById('btn-revoke-session');
 const navGlobalAds = document.getElementById('nav-global-ads');
 if (btnRevoke && navGlobalAds) {
 btnRevoke.classList.add('nav-revoke-item');
 navGlobalAds.insertAdjacentElement('afterend', btnRevoke);
    }

 const profile = document.getElementById('sidebar-user-profile');
 const btnLogout = document.getElementById('btn-sidebar-logout');
 const topbarRight = document.querySelector('.topbar-right');
 if (profile && topbarRight) {
 const menu = document.createElement('div');
 menu.className = 'zm-profile-menu';
 menu.id = 'zm-profile-menu';
 const dropdown = document.createElement('div');
 dropdown.className = 'zm-profile-dropdown';
 profile.setAttribute('role', 'button');
 profile.setAttribute('tabindex', '0');
 profile.setAttribute('title', 'Cuenta');
 menu.appendChild(profile);
 if (btnLogout) dropdown.appendChild(btnLogout);
 menu.appendChild(dropdown);
 topbarRight.appendChild(menu);
 const toggle = (e) => {
 e.stopPropagation();
 if (!currentUser) return;
 menu.classList.toggle('open');
      };
 profile.addEventListener('click', toggle);
 profile.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(e); } });
 document.addEventListener('click', (e) => { if (!menu.contains(e.target)) menu.classList.remove('open'); });
 if (btnLogout) btnLogout.addEventListener('click', () => menu.classList.remove('open'));
    }
 const sidebarFooter = document.getElementById('sidebar-footer');
 if (sidebarFooter) sidebarFooter.style.display = 'none';
  })();

  // ================= 3. FUNCIONES DE PERSISTENCIA Y SINCRONIZACIÓN =================
  // Detección multi-host infalible (soporta file://, localhost, 127.0.0.1, LiveServer o IP de red local)
 function getApiCandidateBases() {
 const list = [];
 if (window.location.protocol === 'http:' || window.location.protocol === 'https:') {
 if (window.location.port === '3000') {
 list.push('');
      } else {
 list.push(`http://${window.location.hostname || '127.0.0.1'}:3000`);
      }
    }
 list.push('http://127.0.0.1:3000');
 list.push('http://localhost:3000');
 list.push('http://192.168.110.129:3000');
 return list.filter((v, i, a) => a.indexOf(v) === i);
  }

 let cachedWorkingApiBase = null;

 let cachedPublicScreens = [];

 async function loadPublicScreensForLogin() {
 const loginTvSelect = document.getElementById('login-tv-select');
 const regTvSelect = document.getElementById('reg-tv-select');
 try {
 const res = await fetch('/api/v1/public/screens');
 const data = await res.json();
 if (data.success && Array.isArray(data.screens)) {
 cachedPublicScreens = data.screens;

 if (loginTvSelect) {
 loginTvSelect.innerHTML = '';
 if (data.screens.length === 0) {
 loginTvSelect.innerHTML = '<option value="">(No hay pantallas vinculadas disponibles)</option>';
          } else {
 loginTvSelect.innerHTML = '<option value="">-- Selecciona el Televisor donde anunciarás --</option>';
 data.screens.forEach(s => {
 const opt = document.createElement('option');
 opt.value = s.id;
 opt.textContent = ` ${s.name} (${s.location}) — Tarifa: ${s.tariff} [Cupos: ${s.activeAdsCount}/${s.maxSlots}]`;
 loginTvSelect.appendChild(opt);
            });
          }
        }

 if (regTvSelect) {
 regTvSelect.innerHTML = '';
 if (data.screens.length === 0) {
 regTvSelect.innerHTML = '<option value="">(Aún no hay pantallas en la red, podrás vincularte luego)</option>';
          } else {
 regTvSelect.innerHTML = '<option value="">-- Selecciona una pantalla para vincularte (opcional) --</option>';
 data.screens.forEach(s => {
 const opt = document.createElement('option');
 opt.value = s.id;
 opt.setAttribute('data-location', s.location || 'Ubicación General');
 opt.setAttribute('data-tariff', s.tariff || '$50.00 / mes');
 opt.setAttribute('data-available', s.availableSlots !== undefined ? s.availableSlots : 10);
 opt.setAttribute('data-max', s.maxSlots || 10);
 opt.setAttribute('data-resolution', s.resolution || '1920x1080');
 opt.setAttribute('data-model', s.model || 'Android TV');
 opt.textContent = ` ${s.name} — ${s.location} (${s.tariff})`;
 regTvSelect.appendChild(opt);
            });
          }
        }
      }
    } catch (e) {
 console.warn('No se pudo cargar la lista pública de pantallas:', e);
    }
  }

 function openLoginModal() {
 const modal = document.getElementById('login-modal');
 if (modal) {
 modal.classList.add('open');
 loadPublicScreensForLogin();
 const inputUser = document.getElementById('login-username');
 if (inputUser && !inputUser.value) inputUser.value = 'admin';
 const inputPass = document.getElementById('login-password');
 if (inputPass) {
 if (!inputPass.value) inputPass.value = 'admin';
 setTimeout(() => {
 inputPass.focus();
 inputPass.select();
        }, 150);
      }
    }
  }

 function closeLoginModal() {
 const modal = document.getElementById('login-modal');
 if (modal) modal.classList.remove('open');
  }

 async function apiFetch(endpoint, options = {}) {
 const bases = getApiCandidateBases();
 if (cachedWorkingApiBase && bases.includes(cachedWorkingApiBase)) {
 bases.splice(bases.indexOf(cachedWorkingApiBase), 1);
 bases.unshift(cachedWorkingApiBase);
    }

 const token = localStorage.getItem('0media_auth_token');
 const headers = { ...(options.headers || {}) };
 if (token) {
 headers['Authorization'] = `Bearer ${token}`;
    }

 let lastError = null;
 for (const base of bases) {
 const url = `${base}${endpoint}`;
 try {
 const controller = new AbortController();
 const timeoutId = setTimeout(() => controller.abort(), 8000);
 const fetchOptions = {
          ...options,
 headers: headers,
 signal: controller.signal
        };
        // En http/https usa same-origin para máxima compatibilidad sin bloqueo de CORS
 if (window.location.protocol === 'http:' || window.location.protocol === 'https:') {
 fetchOptions.credentials = 'same-origin';
        }
 const res = await fetch(url, fetchOptions);
 clearTimeout(timeoutId);

 if (res.status === 401 && endpoint !== '/api/v1/admin/login' && endpoint !== '/api/v1/admin/auth-status') {
 if (currentUser) {
 currentUser = null;
 localStorage.removeItem('0media_auth_token');
 // Sesión vencida: volver a la landing para iniciar sesión otra vez
 window.location.replace('/');
 return res;
          }
 return res;
        }

 if (res.ok || res.status < 500) {
 cachedWorkingApiBase = base;
 return res;
        }
      } catch (err) {
 lastError = err;
      }
    }

 throw lastError || new Error("No se pudo conectar con el servidor 0Media en el puerto 3000.");
  }

 function applyUserRoleUI() {
 const roleIcon = document.getElementById('user-role-icon');
 const displayName = document.getElementById('user-display-name');
 const btnPairModal = document.getElementById('btn-open-pairing-modal');
 const btnRevokeSession = document.getElementById('btn-revoke-session');
 const uploadNotice = document.getElementById('upload-client-notice');
 const inputClientName = document.getElementById('input-ad-client-name');
 const inputClientPhone = document.getElementById('input-ad-client-phone');
 const adminNavGroup = document.getElementById('admin-nav-group');
 const userNavGroup = document.getElementById('user-nav-group');
 const sidebarAvatar = document.getElementById('sidebar-user-avatar');
 const sidebarName = document.getElementById('sidebar-user-name');
 const sidebarRole = document.getElementById('sidebar-user-role');

 const logoutButtons = document.querySelectorAll('.btn-logout-action, #btn-sidebar-logout, #btn-admin-logout');

 if (currentUser) {
      // Al loguearse (como Admin o como Usuario), mostrar siempre el botón de cerrar sesión en el sidebar
 logoutButtons.forEach(b => {
 b.style.display = 'inline-flex';
      });

 if (currentUser.role === 'ADMIN') {
 if (roleIcon) roleIcon.textContent = '';
 if (displayName) displayName.textContent = 'Admin Maestro';
 if (sidebarAvatar) sidebarAvatar.textContent = 'AD';
 if (sidebarName) sidebarName.textContent = 'Administrador';
 if (sidebarRole) sidebarRole.textContent = 'Control Maestro 0Media';
 if (adminNavGroup) adminNavGroup.style.display = 'block';
 if (userNavGroup) userNavGroup.style.display = 'none';
 if (btnPairModal) btnPairModal.style.display = 'inline-flex';
 if (btnRevokeSession) btnRevokeSession.style.display = 'inline-flex';
 if (uploadNotice) uploadNotice.style.display = 'none';
 if (inputClientName) {
 inputClientName.value = '0Media Publicidad';
 inputClientName.readOnly = false;
        }
 loadAndRenderApprovals();
 loadAndRenderGlobalAds();
 loadAndRenderQuotes();
      } else {
        // Rol DEVICE_USER o CLIENT: Usuario que quiere poner publicidad en un televisor
 if (roleIcon) roleIcon.textContent = '';
 const tvTitle = currentUser.deviceName || currentUser.company || currentUser.username;
 if (displayName) displayName.textContent = tvTitle;
 if (sidebarAvatar) sidebarAvatar.textContent = (currentUser.username || 'TV').substring(0, 2).toUpperCase();
 if (sidebarName) sidebarName.textContent = tvTitle;
 if (sidebarRole) sidebarRole.textContent = 'Usuario Anunciante';
 if (adminNavGroup) adminNavGroup.style.display = 'none';
 if (userNavGroup) userNavGroup.style.display = 'block';
 if (btnPairModal) btnPairModal.style.display = 'none';
 if (btnRevokeSession) btnRevokeSession.style.display = 'none';
 if (uploadNotice) uploadNotice.style.display = 'block';
 if (inputClientName) {
 inputClientName.value = currentUser.name || currentUser.username || tvTitle;
 inputClientName.readOnly = false;
        }
 if (inputClientPhone && currentUser.phone) {
 inputClientPhone.value = currentUser.phone;
        }
 renderUserPortal();
      }
    } else {
 if (roleIcon) roleIcon.textContent = '';
 if (displayName) displayName.textContent = 'Visitante';
 if (sidebarAvatar) sidebarAvatar.textContent = 'ZM';
 if (sidebarName) sidebarName.textContent = 'Zero Media';
 if (sidebarRole) sidebarRole.textContent = 'Publicidad Digital';
 if (adminNavGroup) adminNavGroup.style.display = 'none';
 if (userNavGroup) userNavGroup.style.display = 'none';
 if (btnPairModal) btnPairModal.style.display = 'none';
 if (btnRevokeSession) btnRevokeSession.style.display = 'none';

      // Ocultar botón de cerrar sesión si no hay usuario autenticado
 logoutButtons.forEach(b => {
 b.style.display = 'none';
      });
    }
  }

 function saveDevices() {
 localStorage.setItem('0media_devices_v5', JSON.stringify(devices));
 renderDevices();
 updateStats();
 renderTvSelector();
 if (currentUser && (currentUser.role === 'DEVICE_USER' || currentUser.role === 'CLIENT')) {
 renderUserPortal();
    }
  }

 let pairingModalDismissed = false;

 async function loadDevicesFromBackend() {
 if (!currentUser) return;
 try {
 const res = await apiFetch('/api/v1/admin/devices');
 const data = await res.json();
 if (data.success && Array.isArray(data.devices)) {
 devices = data.devices;
 if (!devices.some(d => d.id === currentSelectedTvId)) {
 currentSelectedTvId = devices.length > 0 ? devices[0].id : null;
        }

 saveDevices();
      }
    } catch (err) {
 console.log("[ADMIN BACKEND] Usando datos locales en caché.");
    }
  }

 function updateStats() {
 const total = devices.length;
 const online = devices.filter(d => d.status === 'ONLINE').length;
 let totalAds = 0;
 devices.forEach(d => { totalAds += (d.items || []).length; });

 if (statTotalScreens) statTotalScreens.textContent = total;
 if (statOnlineScreens) statOnlineScreens.textContent = online;
 if (statTotalAds) statTotalAds.textContent = `${totalAds} Anuncio${totalAds === 1 ? '' : 's'}`;
 if (badgeScreenCount) badgeScreenCount.textContent = total;
 if (badgeCampaignCount) badgeCampaignCount.textContent = totalAds;
  }

 function showToast(message, borderColor = '#FF8A1F') {
 if (!toastContainer) return;
    // Notificaciones en texto plano (sin emojis)
 message = String(message).replace(/[\p{Extended_Pictographic}\uFE0F\u200D]/gu, '').replace(/\s{2,}/g, ' ').trim();
 const toast = document.createElement('div');
 toast.className = 'toast';
 toast.style.borderColor = borderColor;
 toast.innerHTML = `<span>${message}</span>`;
 toastContainer.appendChild(toast);

 setTimeout(() => {
 toast.style.opacity = '0';
 toast.style.transform = 'translateY(10px)';
 setTimeout(() => toast.remove(), 300);
    }, 4000);
  }

  // ================= 4. NAVEGACIÓN Y RUTAS =================
 const titlesMap = {
 devices: "Pantallas en Vivo — Monitoreo en Tiempo Real",
 approvals: "Bandeja de Aprobación de Publicidades",
 quotes: "Solicitudes de Cotización — Leads Comerciales",
 playlists: "Lista de Campañas — Publicidad por Televisor",
    'global-ads': "Publicidad General — Emisión Prioritaria en Toda la Red",
    'user-portal': "Panel de Anunciante — Mi Pantalla y Publicidad",
    'user-cart': "Mi carrito"
  };

 function switchView(targetView) {
 if (!currentUser) {
 window.location.replace('/');
 return;
    }
 if (!targetView || targetView === 'welcome') {
 targetView = currentUser.role === 'ADMIN' ? 'devices' : 'user-portal';
    }

    // Si es usuario normal de TV o cliente, no permitir ingresar a vistas de admin
 if (currentUser && currentUser.role !== 'ADMIN' && (targetView === 'devices' || targetView === 'approvals' || targetView === 'quotes' || targetView === 'playlists' || targetView === 'global-ads')) {
 targetView = 'user-portal';
    }

    // El carrito es solo del anunciante
 if (currentUser && currentUser.role === 'ADMIN' && targetView === 'user-cart') {
 targetView = 'devices';
    }

 // Si no está autenticado, redirigir a la landing
 if (!currentUser) {
 window.location.replace('/');
 return;
    }

 navItems.forEach(nav => {
 if (nav.getAttribute('data-view') === targetView) {
 nav.classList.add('active');
      } else {
 nav.classList.remove('active');
      }
    });

 viewSections.forEach(section => {
 if (section.id === `view-${targetView}`) {
 section.classList.add('active');
      } else {
 section.classList.remove('active');
      }
    });

 if (pageTitle && titlesMap[targetView]) {
 pageTitle.textContent = titlesMap[targetView];
    }

 if (targetView === 'playlists') {
 renderTvSelector();
    } else if (targetView === 'approvals') {
 loadAndRenderApprovals();
    } else if (targetView === 'quotes') {
 loadAndRenderQuotes();
    } else if (targetView === 'global-ads') {
 loadAndRenderGlobalAds();
    } else if (targetView === 'user-portal') {
 renderUserPortal();
    } else if (targetView === 'user-cart') {
 renderUserCartView();
    }

 if (window.location.hash !== '#' + targetView) {
 window.location.hash = targetView;
    }

    // Asegurar que al cambiar de vista o loguearse, la pantalla inicie siempre en la parte superior absoluta
 window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
 document.documentElement.scrollTop = 0;
 document.body.scrollTop = 0;
 const contentArea = document.querySelector('.content-area');
 if (contentArea) contentArea.scrollTop = 0;
 const mainWrapper = document.querySelector('.main-wrapper');
 if (mainWrapper) mainWrapper.scrollTop = 0;

 requestAnimationFrame(() => {
 window.scrollTo(0, 0);
 document.documentElement.scrollTop = 0;
 document.body.scrollTop = 0;
 if (contentArea) contentArea.scrollTop = 0;
 if (mainWrapper) mainWrapper.scrollTop = 0;
    });
  }

 function handleHash() {
 const hash = window.location.hash.replace('#', '');
 if (hash === 'approvals') {
 switchView('approvals');
    } else if (hash === 'quotes') {
 switchView('quotes');
    } else if (hash === 'playlists') {
 switchView('playlists');
    } else if (hash === 'global-ads') {
 switchView('global-ads');
    } else if (hash === 'user-portal') {
 switchView('user-portal');
    } else if (hash === 'user-cart') {
 switchView('user-cart');
    } else if (hash === 'devices') {
 switchView('devices');
    } else {
 if (!currentUser) {
 window.location.replace('/');
 return;
      }
 switchView(currentUser.role === 'ADMIN' ? 'devices' : 'user-portal');
    }
  }

  // ================= 5. VISTA 1: RENDER DE PANTALLAS EN VIVO =================

 function renderDevices() {
 if (!devicesContainer) return;
    // Antes de limpiar la lista, devolver "Vincular Pantalla TV"al encabezado para no perderlo
 const btnPairKeep = document.getElementById('btn-open-pairing-modal');
 const headerActionsKeep = document.querySelector('#view-devices .section-actions');
 if (btnPairKeep && headerActionsKeep && devicesContainer.contains(btnPairKeep)) headerActionsKeep.appendChild(btnPairKeep);
 devicesContainer.innerHTML = '';

 const pairedDevices = devices.filter(d => d.isPaired);

 if (pairedDevices.length === 0) {
 devicesContainer.innerHTML = `
        <div class="empty-devices-state"style="grid-column: 1 / -1; text-align: center; padding: 48px 24px; background: #F4F3EF; border-radius: 16px; border: 1.5px dashed #8F8C84; max-width: 620px; margin: 30px auto;">
          <h4 style="color: #0A0B0E; font-size: 1.25rem; margin-bottom: 8px;">No hay pantallas vinculadas todavía</h4>
          <p style="color: var(--text-muted); font-size: 0.88rem; line-height: 1.5; margin: 0 auto 20px;">
 Abre la app <strong>0Media Signage</strong> en tu televisor o celular. Verás un <strong>código único de 6 caracteres</strong> en pantalla. Haz clic en el botón de abajo para autorizarla e iniciar el control independiente.
          </p>
          <div class="empty-devices-actions"id="empty-devices-actions"></div>
        </div>
      `;
      // Sin pantallas: el botón "Vincular Pantalla TV"se muestra debajo de este mensaje
 const emptyActions = document.getElementById('empty-devices-actions');
 const btnPairEmpty = document.getElementById('btn-open-pairing-modal');
 if (emptyActions && btnPairEmpty) emptyActions.appendChild(btnPairEmpty);
 return;
    }

    // Con pantallas: el botón vuelve al encabezado, junto a "Refrescar Pantallas"
 const headerActions = document.querySelector('#view-devices .section-actions');
 const btnPairHeader = document.getElementById('btn-open-pairing-modal');
 if (headerActions && btnPairHeader && btnPairHeader.parentElement !== headerActions) headerActions.appendChild(btnPairHeader);

 pairedDevices.forEach(device => {
 const card = document.createElement('div');
 card.className = 'device-card';
 card.id = `card-${device.id}`;

 const isOnline = device.isPaired && device.status === 'ONLINE';
 const firstItem = device.items ? device.items[0] : null;

 let mediaPreviewHtml = '';
 if (!firstItem) {
 mediaPreviewHtml = `
          <div style="display:flex;align-items:center;justify-content:center;height:100%;color:var(--text-muted);font-size:0.9rem;text-align:center;padding:14px;background:#0A0B0E;">
            <div>
              <strong style="color: #FFF;">Sin Anuncios</strong>
              <div style="font-size:0.75rem;margin-top:4px;">Haz clic en 'Editar Publicidad'para subir una foto</div>
            </div>
          </div>
        `;
      } else if (firstItem.mediaType === 'VIDEO' && firstItem.url.endsWith('.mp4')) {
 mediaPreviewHtml = `<video src="${firstItem.url}"autoplay muted loop></video>`;
      } else {
 mediaPreviewHtml = `<img src="${firstItem.url}"alt="${device.name}">`;
      }

 const statusBadgeHtml = (device.isPaired && isOnline) ? `
        <div class="device-status-badge online">
          <span class="status-dot"></span>
 En Línea
        </div>
      ` : `
        <div class="device-status-badge offline"style="background: rgba(245, 158, 11, 0.15); color: #F59E0B; border-color: rgba(245, 158, 11, 0.4);">
          <span class="status-dot"style="background: #F59E0B;"></span>
 Esperando Código
        </div>
      `;

 const isAdmin = currentUser && currentUser.role === 'ADMIN';

 card.innerHTML = `
        <div class="device-card-header">
          <div class="device-card-title-group">
            <div class="device-name">${device.name}</div>
            <div class="device-location">${device.location}</div>
            <div style="display: flex; gap: 6px; margin-top: 6px; flex-wrap: wrap; align-items: center;">
              <span class="device-tariff-badge">${device.tariff || '$50.00 / mes'}</span>
              <span class="device-slots-badge">Cupos: ${(device.items || []).length} / ${device.maxSlots || 10}</span>
              <span class="device-slots-badge"style="background:${device.orientation === 'PORTRAIT' ? 'rgba(255,138,31,0.16)' : 'rgba(15,23,42,0.08)'};color:${device.orientation === 'PORTRAIT' ? '#C2410C' : '#0A0B0E'};border-color:${device.orientation === 'PORTRAIT' ? 'rgba(255,138,31,0.4)' : 'rgba(15,23,42,0.18)'};">${formatOrientationLabel(device)}</span>
              ${device.operatingHours && device.operatingHours.enabled ? `<span class="schedule-pill"title="Horario programado: ${device.operatingHours.turnOnTime} a ${device.operatingHours.turnOffTime}">${device.operatingHours.turnOnTime} - ${device.operatingHours.turnOffTime}</span>` : ''}
              ${isAdmin ? `<span class="device-user-badge"style="font-size:0.75rem; background:rgba(99,102,241,0.18); color:#A5B4FC; padding:2px 8px; border-radius:12px; border:1px solid rgba(99,102,241,0.3);">Acceso: <strong>${device.tvUser || 'Solo Admin'}</strong></span>` : ''}
            </div>
          </div>
          ${statusBadgeHtml}
        </div>

        <div class="device-screen-preview">
          ${mediaPreviewHtml}
          <div class="preview-overlay">
            <span class="preview-format-tag">${firstItem ? (firstItem.mediaTag || firstItem.mediaType) : 'EN ESPERA'}</span>
            <span class="preview-res-tag">${device.resolution.split('@')[0]}</span>
          </div>
        </div>

        <div class="device-current-ad">
          <span class="current-ad-label">Emitiendo:</span>
          <span class="current-ad-title"title="${firstItem ? firstItem.title : 'Esperando asignación'}">${firstItem ? firstItem.title : 'Esperando tu primera foto o video'}</span>
        </div>

        <div class="device-specs-grid">
          <div class="spec-cell">
            <span class="spec-label">IP Red</span>
            <span class="spec-val">${device.ip}</span>
          </div>
          <div class="spec-cell">
            <span class="spec-label">RAM Activa</span>
            <span class="spec-val">${device.ramUsage.split('/')[0].trim()}</span>
          </div>
          <div class="spec-cell">
            <span class="spec-label">Disco Libre</span>
            <span class="spec-val">${device.freeDisk}</span>
          </div>
        </div>

        <div class="device-card-footer">
          <button class="btn btn-primary btn-manage-campaign"data-id="${device.id}"title="Añadir videos, fotos o GIFs a este televisor">
 Publicidad (${device.items.length})
          </button>
          <div class="device-secondary-btns">
            ${isAdmin ? `<button class="btn btn-secondary btn-power-device"data-id="${device.id}"title="Control de Pantalla (Suspender / Despertar)">${ZM_ICONS.power}</button>` : ''}
            ${isAdmin ? `<button class="btn btn-secondary btn-edit-device-settings"data-id="${device.id}"title="Configurar Tarifa, Horarios y Pantalla">${ZM_ICONS.settings}</button>` : ''}
            <button class="btn btn-secondary btn-alert-device"data-id="${device.id}"title="Enviar mensaje de alerta">${ZM_ICONS.alert}</button>
            <button class="btn btn-secondary btn-sync-device"data-id="${device.id}"title="Sincronizar ahora">${ZM_ICONS.sync}</button>
            ${isAdmin ? `<button class="btn btn-danger btn-revoke-device"data-id="${device.id}"title="Desvincular">${ZM_ICONS.trash}</button>` : ''}
          </div>
        </div>
      `;

 devicesContainer.appendChild(card);
    });

    // Delegación y eventos de botones en cada card
 devicesContainer.querySelectorAll('.btn-power-device').forEach(btn => {
 btn.addEventListener('click', async (e) => {
 const id = e.currentTarget.getAttribute('data-id');
 const dev = devices.find(d => d.id === id);
 if (!dev) return;
 const action = confirm(`Control Remoto de Energía para "${dev.name}":\n\n¿Deseas poner en REPOSO (Standby con pantalla apagada) este televisor?\n\n• Aceptar: Enviar orden de REPOSO / APAGAR PANTALLA\n• Cancelar: Volver sin cambios`) ? 'SLEEP_NOW' : null;
 if (!action) {
          // Preguntar si desea despertar
 if (confirm(`¿O deseas DESPERTAR / ENCENDER la pantalla de "${dev.name}"y reanudar la reproducción?`)) {
 try {
 const res = await apiFetch('/api/v1/admin/devices/power-command', {
 method: 'POST',
 headers: { 'Content-Type': 'application/json' },
 body: JSON.stringify({ deviceId: id, action: 'WAKE_NOW' })
              });
 const data = await res.json();
 if (data.success) {
 showToast(` ${data.message}`, '#10B981');
 await loadDevicesFromBackend();
              } else {
 showToast(` ${data.error || 'Error al despertar pantalla'}`, '#EF4444');
              }
            } catch (err) {
 showToast('Error al conectar con el servidor.', '#EF4444');
            }
          }
 return;
        }

 try {
 const res = await apiFetch('/api/v1/admin/devices/power-command', {
 method: 'POST',
 headers: { 'Content-Type': 'application/json' },
 body: JSON.stringify({ deviceId: id, action: 'SLEEP_NOW' })
          });
 const data = await res.json();
 if (data.success) {
 showToast(` ${data.message}`, '#10B981');
 await loadDevicesFromBackend();
          } else {
 showToast(` ${data.error || 'Error al suspender pantalla'}`, '#EF4444');
          }
        } catch (err) {
 showToast('Error al conectar con el servidor.', '#EF4444');
        }
      });
    });

 devicesContainer.querySelectorAll('.btn-edit-device-settings').forEach(btn => {
 btn.addEventListener('click', (e) => {
 const id = e.currentTarget.getAttribute('data-id');
 const dev = devices.find(d => d.id === id);
 if (dev) openDeviceSettingsModal(dev);
      });
    });
 devicesContainer.querySelectorAll('.btn-quick-open-modal').forEach(btn => {
 btn.addEventListener('click', (e) => {
 const code = e.currentTarget.getAttribute('data-code');
 const name = e.currentTarget.getAttribute('data-name');
 openPairingModal(code, name);
      });
    });

 devicesContainer.querySelectorAll('.btn-manage-campaign').forEach(btn => {
 btn.addEventListener('click', (e) => {
 const id = e.currentTarget.getAttribute('data-id');
 currentSelectedTvId = id;
 switchView('playlists');
 const dev = devices.find(d => d.id === id);
 showToast(`Abierta lista de campaña para: "${dev ? dev.name : id}"`);
      });
    });

 devicesContainer.querySelectorAll('.btn-sync-device').forEach(btn => {
 btn.addEventListener('click', () => {
 const dev = devices.find(d => d.id === currentSelectedTvId);
 fetch('/api/v1/devices/sync/manifest').catch(() => { });
 showToast(`Sincronización forzada enviada a "${dev ? dev.name : 'Televisor'}".`);
      });
    });

 devicesContainer.querySelectorAll('.btn-alert-device').forEach(btn => {
 btn.addEventListener('click', (e) => {
 const id = e.currentTarget.getAttribute('data-id');
 const dev = devices.find(d => d.id === id);
 const msg = prompt(`Escribe el mensaje de cintillo urgente para "${dev.name}":`, "¡OFERTA ESPECIAL 2X1 SOLO POR HOY!");
 if (msg) {
 showToast(`Cintillo enviado a ${dev.name}: "${msg}"`, '#FF8A1F');
        }
      });
    });

 devicesContainer.querySelectorAll('.btn-revoke-device').forEach(btn => {
 btn.addEventListener('click', async (e) => {
 const id = e.currentTarget.getAttribute('data-id');
 const dev = devices.find(d => d.id === id);
 if (confirm(`¿Estás seguro de que deseas desvincular "${dev ? dev.name : 'este dispositivo'}"? La pantalla regresará inmediatamente al código QR.`)) {
 try {
 await apiFetch('/api/v1/admin/revoke-pairing', {
 method: 'POST',
 headers: { 'Content-Type': 'application/json' },
 body: JSON.stringify({ deviceId: id })
            });
          } catch (err) { }
 await loadDevicesFromBackend();
 showToast(` "${dev ? dev.name : 'Pantalla'}"desvinculada con éxito.`, '#EF4444');
        }
      });
    });
  }

  // ================= 6. VISTA 2: SELECTOR DE TELEVISOR Y LISTA DE CAMPAÑAS =================
 function renderTvSelector() {
 if (!campaignTvSelect || devices.length === 0) {
 if (campaignTvSelect) campaignTvSelect.innerHTML = '<option value="">(No hay pantallas vinculadas)</option>';
 if (tvChipsContainer) tvChipsContainer.innerHTML = '';
 if (tvBannerName) tvBannerName.textContent = 'Ningún Televisor Seleccionado';
 if (tvBannerMeta) tvBannerMeta.innerHTML = '<span>Vincula una pantalla para comenzar a emitir publicidad</span>';
 if (tvBannerAdCount) tvBannerAdCount.textContent = '0 Activos';
 if (tvBannerCycleTime) tvBannerCycleTime.textContent = '0s';
 if (tvItemsBadge) tvItemsBadge.textContent = '0 en Carrusel';
 if (simulatorTvTag) simulatorTvTag.textContent = 'TV: Sin Pantalla';
 if (tvPlaylistItemsContainer) {
 tvPlaylistItemsContainer.innerHTML = `
          <div style="text-align: center; padding: 50px 20px; background: var(--bg-card); border-radius: 16px; border: 1px dashed var(--border-subtle);">
            <h5 style="color: #0A0B0E; font-size: 1.15rem; margin-bottom: 8px;">No hay pantallas vinculadas todavía</h5>
            <p style="color: var(--text-muted); font-size: 0.88rem; max-width: 480px; margin: 0 auto 18px;">
 Primero vincula tu televisor o celular con su código de 6 caracteres para poder subir fotos y videos a su programación exclusiva.
            </p>
            <button class="btn btn-primary"id="btn-empty-link-screen-pl"style="padding: 10px 20px; font-size: 0.9rem;">
 Vincular Pantalla Ahora
            </button>
          </div>
        `;
 const btnPl = document.getElementById('btn-empty-link-screen-pl');
 if (btnPl) btnPl.addEventListener('click', () => openPairingModal());
      }
 if (simulatorMediaContainer) {
 simulatorMediaContainer.innerHTML = `
          <div style="display:flex;align-items:center;justify-content:center;height:100%;color:var(--text-muted);font-size:0.9rem;text-align:center;padding:20px;">
            <div>
              <strong style="color: #0A0B0E;">Esperando Pantalla</strong>
              <div style="font-size:0.75rem;margin-top:4px;color: #2E3038;">Vincula un dispositivo para ver su emisión aquí</div>
            </div>
          </div>
        `;
      }
 return;
    }

    // 1. Selector desplegable
 campaignTvSelect.innerHTML = '';
 devices.forEach(dev => {
 const opt = document.createElement('option');
 opt.value = dev.id;
 opt.textContent = `${dev.name} (${dev.items.length} anuncios) — ${dev.location}`;
 if (dev.id === currentSelectedTvId) {
 opt.selected = true;
      }
 campaignTvSelect.appendChild(opt);
    });

    // 2. Barra de Chips interactivos
 if (tvChipsContainer) {
 tvChipsContainer.innerHTML = '';
 devices.forEach(dev => {
 const chip = document.createElement('div');
 chip.className = `tv-chip ${dev.id === currentSelectedTvId ? 'active' : ''}`;
 chip.innerHTML = `<span>${dev.name.split('—')[0].trim()}</span> <span style="font-size: 0.72rem; opacity: 0.8; font-family: var(--font-mono);">(${dev.items.length})</span>`;
 chip.addEventListener('click', () => {
 if (currentSelectedTvId !== dev.id) {
 currentPlaylistClientFilter = 'all';
          }
 currentSelectedTvId = dev.id;
 renderTvSelector();
        });
 tvChipsContainer.appendChild(chip);
      });
    }

    // 3. Banner del TV seleccionado
 const currentDevice = devices.find(d => d.id === currentSelectedTvId) || devices[0];
 if (currentDevice) {
 currentSelectedTvId = currentDevice.id;
 campaignTvSelect.value = currentDevice.id;

 if (tvBannerName) tvBannerName.textContent = currentDevice.name;
 if (tvBannerMeta) {
 tvBannerMeta.innerHTML = `
          <span>${currentDevice.location}</span>
          <span>• IP: ${currentDevice.ip}</span>
          <span>• Código de Vinculación: <strong style="color:var(--primary); font-family:var(--font-mono); font-size:1rem;">${currentDevice.pairingCode || 'A7X9K2'}</strong></span>
        `;
      }

 let cycleTime = 0;
 let activeCount = 0;
 currentDevice.items.forEach(item => {
 if (item.isEnabled !== false) {
 cycleTime += (parseInt(item.durationSeconds) || 15);
 activeCount++;
        }
      });

 const avgTime = activeCount > 0 ? Math.round(cycleTime / activeCount) : 0;
 if (tvBannerAdCount) tvBannerAdCount.textContent = `${activeCount} Activos`;
 if (tvBannerCycleTime) tvBannerCycleTime.textContent = `${cycleTime}s`;
 if (tvItemsBadge) tvItemsBadge.textContent = `${activeCount} en Carrusel (${currentDevice.items.length} Totales)`;
 if (simulatorTvTag) simulatorTvTag.textContent = `TV: ${currentDevice.name.split('—')[0].trim()}`;
 if (statCycleSeconds) statCycleSeconds.textContent = `${cycleTime}s`;
 if (statAvgSeconds) statAvgSeconds.textContent = `${avgTime}s`;

      // Resaltar píldora global correspondiente si coincide
 if (globalDurationPills) {
 globalDurationPills.querySelectorAll('.btn-time-pill').forEach(btn => {
 const sec = parseInt(btn.getAttribute('data-seconds'));
 if (sec === avgTime) {
 btn.classList.add('active');
          } else {
 btn.classList.remove('active');
          }
        });
      }

      // 4. Renderizar lista secuencial de anuncios
 renderTvPlaylist(currentDevice);

      // 5. Configurar simulador de TV con los contenidos de este TV
 setupSimulatorForTv(currentDevice);
    }
  }

 function renderTvPlaylist(device) {
 if (!tvPlaylistItemsContainer) return;
 tvPlaylistItemsContainer.innerHTML = '';

 if (device.items.length === 0) {
 if (playlistClientFilters) playlistClientFilters.style.display = 'none';
 tvPlaylistItemsContainer.innerHTML = `
        <div style="text-align: center; padding: 40px; background: var(--bg-card); border-radius: 16px; border: 1px dashed var(--border-subtle);">
          <h5 style="color: #0A0B0E; font-size: 1.1rem; margin-bottom: 6px;">Este televisor no tiene anuncios programados</h5>
          <p style="color: var(--text-muted); font-size: 0.85rem; max-width: 440px; margin: 0 auto 16px;">
 Haz clic en <strong>"Seleccionar Videos o Fotos"</strong> a la izquierda o arrastra tus imágenes para comenzar la transmisión en carrusel en esta pantalla.
          </p>
        </div>
      `;
 return;
    }

    // 1. Agrupación y Mapeo de Anunciantes por Colores Particulares
 const clientMap = new Map();
 device.items.forEach(it => {
 const rawName = (it.clientName || '').trim();
 const ownerId = (it.ownerId || '').trim();
 const displayName = rawName || (ownerId === 'admin' || !ownerId ? 'Institucional / Admin' : `Cliente (${ownerId.substring(0, 6)})`);
 const key = (rawName || ownerId || 'admin').toLowerCase();
 if (!clientMap.has(key)) {
 const theme = getClientTheme(it);
 clientMap.set(key, { key, displayName, theme, count: 0 });
      }
 clientMap.get(key).count++;
    });

    // 2. Renderizar Tira de Filtros y Agrupación por Cliente
 if (playlistClientFilters && clientFilterPills) {
 playlistClientFilters.style.display = 'flex';
 clientFilterPills.innerHTML = '';

      // Botón "Todos"
 const btnAll = document.createElement('button');
 btnAll.type = 'button';
 btnAll.className = `btn-client-filter ${currentPlaylistClientFilter === 'all' ? 'active' : ''}`;
 btnAll.innerHTML = `<span class="client-filter-dot"style="background:#FFF;"></span>Todos <span class="client-filter-count">${device.items.length}</span>`;
 btnAll.addEventListener('click', () => {
 currentPlaylistClientFilter = 'all';
 applyClientFilter();
      });
 clientFilterPills.appendChild(btnAll);

      // Botones por Anunciante con su Color Particular
 clientMap.forEach(cl => {
 const btn = document.createElement('button');
 btn.type = 'button';
 btn.className = `btn-client-filter ${currentPlaylistClientFilter === cl.key ? 'active' : ''}`;
 btn.setAttribute('data-key', cl.key);
 btn.style.borderColor = cl.theme.border + '60';
 if (currentPlaylistClientFilter === cl.key) {
 btn.style.background = cl.theme.bg;
 btn.style.borderColor = cl.theme.border;
 btn.style.color = cl.theme.text;
        }
 btn.innerHTML = `<span class="client-filter-dot"style="background:${cl.theme.border};"></span>${cl.displayName} <span class="client-filter-count"style="background:${cl.theme.badgeBg}; color:${cl.theme.text};">${cl.count}</span>`;
 btn.addEventListener('click', () => {
 currentPlaylistClientFilter = cl.key;
 applyClientFilter();
        });
 clientFilterPills.appendChild(btn);
      });
    }

 function applyClientFilter() {
 const cards = tvPlaylistItemsContainer.querySelectorAll('.playlist-item-card');
 cards.forEach(c => {
 const cKey = c.getAttribute('data-client-key');
 if (currentPlaylistClientFilter === 'all' || cKey === currentPlaylistClientFilter) {
 c.style.display = 'flex';
        } else {
 c.style.display = 'none';
        }
      });

 if (clientFilterPills) {
 clientFilterPills.querySelectorAll('.btn-client-filter').forEach(btn => {
 const k = btn.getAttribute('data-key');
 if (!k && currentPlaylistClientFilter === 'all') {
 btn.classList.add('active');
 btn.style.background = '';
 btn.style.borderColor = '';
 btn.style.color = '';
          } else if (k && k === currentPlaylistClientFilter) {
 btn.classList.add('active');
 const cl = clientMap.get(k);
 if (cl) {
 btn.style.background = cl.theme.bg;
 btn.style.borderColor = cl.theme.border;
 btn.style.color = cl.theme.text;
            }
          } else {
 btn.classList.remove('active');
 btn.style.background = '';
 btn.style.borderColor = '';
 btn.style.color = '';
          }
        });
      }
    }

    // 3. Renderizar cada Anuncio con su Color Particular y Control Individual de Tiempo
 device.items.forEach((item, index) => {
 const card = document.createElement('div');
 const isBlocked = item.isEnabled === false;
 card.className = `playlist-item-card ${isBlocked ? 'is-blocked' : ''}`;

 const theme = getClientTheme(item);
 const clientKey = (item.clientName || item.ownerId || 'admin').toLowerCase();
 card.setAttribute('data-client-key', clientKey);
 card.style.borderLeft = `6px solid ${theme.border}`;
 card.style.background = `linear-gradient(90deg, ${theme.bg} 0%, rgba(24, 32, 47, 0.95) 24%)`;

 const tagClass = item.mediaType === 'VIDEO' ? 'format-video' : (item.mediaType === 'GIF' ? 'format-gif' : 'format-image');
 const itemDur = parseInt(item.durationSeconds) || 15;

 const isAdmin = currentUser && currentUser.role === 'ADMIN';
 const isOwnerOrAdmin = isAdmin || (currentUser && item.ownerId === currentUser.id);

      // Estado de moderación / emisión
 let statusBadgeHtml = '';
 if (item.approvalStatus === 'PENDING') {
 statusBadgeHtml = `<span class="badge-status-pill pending">Pendiente de Aprobación</span>`;
      } else if (item.approvalStatus === 'REJECTED') {
 statusBadgeHtml = `<span class="badge-status-pill rejected"title="${item.rejectionReason || 'Rechazado por administración'}">Rechazado</span>`;
      } else {
 statusBadgeHtml = `<span class="badge-status-pill ${isBlocked ? 'blocked' : 'active'}">${isBlocked ? 'Pausado / Oculto' : 'Al Aire'}</span>`;
      }

      // Vigencia / Contrato
 let contractBadge = '';
 if (item.validTo) {
 const todayStr = new Date().toISOString().split('T')[0];
 const isExpired = todayStr > item.validTo;
 contractBadge = `<span class="badge-contract-dates ${isExpired ? 'expired' : ''}">${item.validFrom ? item.validFrom + 'al ' : 'Hasta '}${item.validTo}${isExpired ? ' (VENCIDO)' : ''}</span>`;
      } else if (item.validFrom) {
 contractBadge = `<span class="badge-contract-dates">Desde ${item.validFrom}</span>`;
      }

      // Fila de moderación para Administrador
 let moderationRowHtml = '';
 if (isAdmin && item.approvalStatus === 'PENDING') {
 moderationRowHtml = `
          <div class="item-moderation-row">
            <button class="btn-approve-ad"data-id="${item.id}"data-tvid="${device.id}">
 Aprobar Anuncio
            </button>
            <button class="btn-reject-ad"data-id="${item.id}"data-tvid="${device.id}">
 Rechazar
            </button>
          </div>
        `;
      }

 const clientLabel = item.clientName || (item.ownerId === 'admin' || !item.ownerId ? 'Institucional' : `Cliente (${item.ownerId.substring(0, 6)})`);

 card.innerHTML = `
        <div class="item-index-badge">#${index + 1}</div>
        <div class="item-thumb-box">
          ${item.mediaType === 'VIDEO' && item.url.endsWith('.mp4') ?
          `<video src="${item.url}"muted style="width:100%;height:100%;object-fit:cover;"></video>` :
          `<img src="${item.url}"alt="${item.title}">`
        }
          <span class="item-thumb-tag">${item.mediaTag || item.mediaType}</span>
        </div>

        <div class="item-info-col">
          <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 5px; flex-wrap: wrap;">
            <div class="item-title-text"style="margin-bottom: 0;">${item.title}</div>
            ${statusBadgeHtml}
            <span class="badge-client-owner"style="background:${theme.badgeBg}; color:${theme.text}; border:1px solid ${theme.border}; box-shadow: 0 0 6px ${theme.glow};">
              <span class="client-color-dot"style="background:${theme.border};"></span>
              ${clientLabel}
            </span>
            <span class="badge-play-count"title="Total de emisiones registradas por la app en la TV">${item.playCount || 0} emisiones</span>
            ${contractBadge}
          </div>

          <div class="item-meta-row">
            <span class="format-pill ${tagClass}"style="font-size: 0.68rem; padding: 2px 8px;">${item.mediaTag || item.mediaType}</span>
            <span>• ${item.sizeText || 'Optimizado'}</span>
            ${item.rejectionReason ? `<span style="color:#F87171;font-size:0.75rem;">• Motivo: ${item.rejectionReason}</span>` : ''}
          </div>

          <!-- Selector de Permanencia por Anuncio: 15 seg, 30 seg, 1 min -->
          <div class="item-duration-row">
            <span class="item-duration-label">Permanencia:</span>
            <div class="duration-preset-pills duration-card-pills"data-idx="${index}">
              <button type="button"class="btn-time-pill mini ${itemDur === 15 ? 'active' : ''}"data-sec="15" ${!isOwnerOrAdmin ? 'disabled' : ''}>15 seg</button>
              <button type="button"class="btn-time-pill mini ${itemDur === 30 ? 'active' : ''}"data-sec="30" ${!isOwnerOrAdmin ? 'disabled' : ''}>30 seg</button>
              <button type="button"class="btn-time-pill mini ${itemDur === 60 ? 'active' : ''}"data-sec="60" ${!isOwnerOrAdmin ? 'disabled' : ''}>1 min</button>
            </div>
          </div>

          ${moderationRowHtml}
        </div>

        <div class="item-actions-col">
          <button class="btn-icon-action btn-toggle-block ${isBlocked ? 'blocked' : 'active'}"data-idx="${index}"title="${isBlocked ? 'Desbloquear: proyectar en el carrusel de la TV' : 'Bloquear: pausar temporalmente de la TV'}" ${!isOwnerOrAdmin ? 'disabled style="opacity:0.3;cursor:not-allowed;"' : ''}>
            ${isBlocked ? ZM_ICONS.lock : ZM_ICONS.eye}
          </button>
          <button class="btn-icon-action btn-move-up"data-idx="${index}"title="Mover hacia arriba" ${index === 0 || !isOwnerOrAdmin ? 'disabled style="opacity:0.3;cursor:default;"' : ''}>${ZM_ICONS.up}</button>
          <button class="btn-icon-action btn-move-down"data-idx="${index}"title="Mover hacia abajo" ${index === device.items.length - 1 || !isOwnerOrAdmin ? 'disabled style="opacity:0.3;cursor:default;"' : ''}>${ZM_ICONS.down}</button>
          <button class="btn-icon-action btn-preview-item"data-idx="${index}"title="Previsualizar en grande">${ZM_ICONS.zoom}</button>
          <button class="btn-icon-action danger btn-delete-item"data-idx="${index}"title="Eliminar anuncio de este televisor" ${!isOwnerOrAdmin ? 'disabled style="opacity:0.3;cursor:not-allowed;"' : ''}>${ZM_ICONS.trash}</button>
        </div>
      `;

 tvPlaylistItemsContainer.appendChild(card);
    });

    // Aplicar estado del filtro por cliente
 applyClientFilter();

    // 4. Ajuste directo de permanencia individual por anuncio: 15 seg, 30 seg, 1 min
 tvPlaylistItemsContainer.querySelectorAll('.duration-card-pills .btn-time-pill').forEach(btn => {
 btn.addEventListener('click', async (e) => {
 const parentPills = e.currentTarget.closest('.duration-card-pills');
 const idx = parseInt(parentPills.getAttribute('data-idx'));
 const item = device.items[idx];
 const newDur = parseInt(e.currentTarget.getAttribute('data-sec')) || 15;
 if (item) {
 parentPills.querySelectorAll('.btn-time-pill').forEach(b => b.classList.remove('active'));
 e.currentTarget.classList.add('active');

 item.durationSeconds = newDur;
 saveDevices();
 updatePlaylistStats(device);

 if (currentSelectedTvId === device.id) {
 updateSimulator(device.items);
          }

 const label = newDur === 60 ? '1 min' : `${newDur} seg`;
 try {
 await apiFetch('/api/v1/devices/update-ad-duration', {
 method: 'POST',
 headers: { 'Content-Type': 'application/json' },
 body: JSON.stringify({ itemId: item.id, durationSeconds: newDur, targetTvId: device.id })
            });
 showToast(` "${item.title}": permanencia cambiada a ${label}.`, '#10B981');
          } catch (err) {
 showToast('No se pudo guardar la duración en el servidor.', '#EF4444');
          }
        }
      });
    });

    // 8. Moderación: Aprobar y Rechazar (Admin)
 tvPlaylistItemsContainer.querySelectorAll('.btn-approve-ad').forEach(btn => {
 btn.addEventListener('click', async (e) => {
 const itemId = e.currentTarget.getAttribute('data-id');
 const targetTvId = e.currentTarget.getAttribute('data-tvid');
 try {
 const res = await apiFetch('/api/v1/devices/approve-ad', {
 method: 'POST',
 headers: { 'Content-Type': 'application/json' },
 body: JSON.stringify({ itemId, targetTvId })
          });
 const data = await res.json();
 if (data.success) {
 showToast('¡Anuncio aprobado y puesto al aire en el televisor!', '#10B981');
 await loadDevicesFromBackend();
          } else {
 showToast(` ${data.error || 'Error al aprobar'}`, '#EF4444');
          }
        } catch (err) {
 showToast('Error al comunicarse con el servidor.', '#EF4444');
        }
      });
    });

 tvPlaylistItemsContainer.querySelectorAll('.btn-reject-ad').forEach(btn => {
 btn.addEventListener('click', async (e) => {
 const itemId = e.currentTarget.getAttribute('data-id');
 const targetTvId = e.currentTarget.getAttribute('data-tvid');
 const reason = prompt("Indica el motivo del rechazo del anuncio (para el cliente):", "El contenido requiere ajustes o comprobante de pago");
 if (reason !== null) {
 try {
 const res = await apiFetch('/api/v1/devices/reject-ad', {
 method: 'POST',
 headers: { 'Content-Type': 'application/json' },
 body: JSON.stringify({ itemId, targetTvId, reason })
            });
 const data = await res.json();
 if (data.success) {
 showToast('Anuncio rechazado y retirado de la emisión.', '#EF4444');
 await loadDevicesFromBackend();
            } else {
 showToast(` ${data.error || 'Error al rechazar'}`, '#EF4444');
            }
          } catch (err) {
 showToast('Error al comunicarse con el servidor.', '#EF4444');
          }
        }
      });
    });

    // 9. Toggle Bloquear / Activar Anuncio
 tvPlaylistItemsContainer.querySelectorAll('.btn-toggle-block').forEach(btn => {
 btn.addEventListener('click', async (e) => {
 const idx = parseInt(e.currentTarget.getAttribute('data-idx'));
 const item = device.items[idx];
 const newStatus = !(item.isEnabled !== false);
 item.isEnabled = newStatus;
 saveDevices();
 renderTvSelector();

 try {
 await apiFetch('/api/v1/devices/toggle-block-ad', {
 method: 'POST',
 headers: { 'Content-Type': 'application/json' },
 body: JSON.stringify({ itemId: item.id, isEnabled: newStatus })
          });
 showToast(newStatus ? ` "${item.title}"activado en el carrusel.` : ` "${item.title}"bloqueado del carrusel.`, newStatus ? '#10B981' : '#F59E0B');
        } catch (err) {
 showToast('No se pudo guardar el cambio en el servidor.', '#EF4444');
        }
      });
    });

    // 10. Mover y Reordenar Posición de Anuncio (Persistencia Completa)
 tvPlaylistItemsContainer.querySelectorAll('.btn-move-up').forEach(btn => {
 btn.addEventListener('click', async (e) => {
 const idx = parseInt(e.currentTarget.getAttribute('data-idx'));
 if (idx > 0) {
 const temp = device.items[idx];
 device.items[idx] = device.items[idx - 1];
 device.items[idx - 1] = temp;
 device.items.forEach((it, i) => { it.orderIndex = i + 1; });
 saveDevices();
 renderTvPlaylist(device);
 if (currentSelectedTvId === device.id) {
 updateSimulator(device.items);
          }
 showToast(`⬆ Movido: "${temp.title}"ahora es #${idx}`, '#FF8A1F');
 try {
 await apiFetch('/api/v1/devices/reorder-items', {
 method: 'POST',
 headers: { 'Content-Type': 'application/json' },
 body: JSON.stringify({
 targetTvId: device.id,
 itemIds: device.items.map(it => it.id)
              })
            });
          } catch (err) {
 console.error('[REORDER ERROR]', err);
          }
        }
      });
    });

 tvPlaylistItemsContainer.querySelectorAll('.btn-move-down').forEach(btn => {
 btn.addEventListener('click', async (e) => {
 const idx = parseInt(e.currentTarget.getAttribute('data-idx'));
 if (idx < device.items.length - 1) {
 const temp = device.items[idx];
 device.items[idx] = device.items[idx + 1];
 device.items[idx + 1] = temp;
 device.items.forEach((it, i) => { it.orderIndex = i + 1; });
 saveDevices();
 renderTvPlaylist(device);
 if (currentSelectedTvId === device.id) {
 updateSimulator(device.items);
          }
 showToast(`⬇ Movido: "${temp.title}"ahora es #${idx + 2}`, '#FF8A1F');
 try {
 await apiFetch('/api/v1/devices/reorder-items', {
 method: 'POST',
 headers: { 'Content-Type': 'application/json' },
 body: JSON.stringify({
 targetTvId: device.id,
 itemIds: device.items.map(it => it.id)
              })
            });
          } catch (err) {
 console.error('[REORDER ERROR]', err);
          }
        }
      });
    });

    // 11. Previsualizar y Eliminar Anuncios
 tvPlaylistItemsContainer.querySelectorAll('.btn-preview-item').forEach(btn => {
 btn.addEventListener('click', (e) => {
 const idx = parseInt(e.currentTarget.getAttribute('data-idx'));
 const item = device.items[idx];
 openPreviewModal(item, device);
      });
    });

 tvPlaylistItemsContainer.querySelectorAll('.btn-delete-item').forEach(btn => {
 btn.addEventListener('click', async (e) => {
 const idx = parseInt(e.currentTarget.getAttribute('data-idx'));
 const item = device.items[idx];
 if (confirm(`¿Eliminar "${item.title}"de la programación de "${device.name}"?`)) {
 device.items.splice(idx, 1);
 device.items.forEach((it, i) => { it.orderIndex = i + 1; });
 saveDevices();
 renderTvPlaylist(device);
 if (currentSelectedTvId === device.id) {
 updateSimulator(device.items);
          }

 try {
 await apiFetch('/api/v1/devices/delete-ad', {
 method: 'POST',
 headers: { 'Content-Type': 'application/json' },
 body: JSON.stringify({ itemId: item.id })
            });
          } catch (err) { }

 showToast(`Anuncio eliminado de ${device.name}.`, '#EF4444');
        }
      });
    });
  }

  // ================= 7. SIMULADOR EN VIVO (Solo contenido activo en carrusel) =================
 function setupSimulatorForTv(device) {
 if (!simulatorMediaContainer || !simulatorIndicators) return;

 if (simulatorTimer) {
 clearInterval(simulatorTimer);
 simulatorTimer = null;
    }

 simulatorMediaContainer.innerHTML = '';
 simulatorIndicators.innerHTML = '';
 currentSimIndex = 0;

    // Solo se proyectan los elementos activos en el carrusel
 const items = (device.items || []).filter(it => it.isEnabled !== false);
 if (items.length === 0) {
 const hasBlocked = (device.items || []).length > 0;
 simulatorMediaContainer.innerHTML = `
        <div style="display:flex;align-items:center;justify-content:center;height:100%;color:var(--text-muted);font-size:1.1rem;text-align:center;padding:20px;">
          <div>
            <strong style="color: #0A0B0E;">${hasBlocked ? 'Todos los anuncios están bloqueados' : 'Carrusel Vacío'}</strong>
            <div style="font-size:0.85rem;margin-top:6px;">${hasBlocked ? 'Desbloquea algún anuncio con el botón del ojo para proyectarlo' : 'Sube fotos o videos para proyectar en esta pantalla'}</div>
          </div>
        </div>
      `;
 if (simTimerPill) simTimerPill.textContent = hasBlocked ? "Carrusel Pausado" : "0 / 0";
 return;
    }

 items.forEach((item, idx) => {
 let el;
 if (item.mediaType === 'VIDEO' && item.url.endsWith('.mp4')) {
 el = document.createElement('video');
 el.src = item.url;
 el.muted = true;
 el.loop = true;
 el.autoplay = true;
      } else {
 el = document.createElement('img');
 el.src = item.url;
 el.alt = item.title;
      }
 el.className = idx === 0 ? 'active' : '';
 simulatorMediaContainer.appendChild(el);

 const dot = document.createElement('div');
 dot.style.width = '10px';
 dot.style.height = '10px';
 dot.style.borderRadius = '50%';
 dot.style.background = idx === 0 ? 'var(--primary)' : 'rgba(255,255,255,0.2)';
 dot.style.transition = 'all 0.3s';
 dot.style.cursor = 'pointer';
 dot.addEventListener('click', () => {
 showSimSlide(idx, items);
      });
 simulatorIndicators.appendChild(dot);
    });

 updateSimPill(0, items, device.items.length);
 startSimLoop(items);
  }

 function showSimSlide(index, items) {
 if (!items || items.length === 0) return;
 const mediaEls = simulatorMediaContainer.querySelectorAll('img, video');
 const dots = simulatorIndicators.children;

 if (mediaEls[currentSimIndex]) mediaEls[currentSimIndex].classList.remove('active');
 if (dots[currentSimIndex]) {
 dots[currentSimIndex].style.background = 'rgba(255,255,255,0.2)';
 dots[currentSimIndex].style.transform = 'scale(1)';
    }

 currentSimIndex = (index + items.length) % items.length;

 if (mediaEls[currentSimIndex]) {
 mediaEls[currentSimIndex].classList.add('active');
 if (mediaEls[currentSimIndex].tagName === 'VIDEO') {
 mediaEls[currentSimIndex].currentTime = 0;
 mediaEls[currentSimIndex].play().catch(() => { });
      }
    }

 if (dots[currentSimIndex]) {
 dots[currentSimIndex].style.background = 'var(--primary)';
 dots[currentSimIndex].style.transform = 'scale(1.3)';
    }

 updateSimPill(currentSimIndex, items);
 scheduleNextSimSlide(items);
  }

 function scheduleNextSimSlide(items) {
 if (simulatorTimer) clearTimeout(simulatorTimer);
 if (!items || items.length <= 1) return;

 const currentItem = items[currentSimIndex];
 const itemSec = Math.max(1, parseInt(currentItem?.durationSeconds, 10) || 15);

 simulatorTimer = setTimeout(() => {
 showSimSlide(currentSimIndex + 1, items);
    }, itemSec * 1000);
  }

 function updateSimPill(idx, items, totalCount = items.length) {
 if (!simTimerPill) return;
 const item = items[idx];
 if (item) {
 const dur = Math.max(1, parseInt(item.durationSeconds, 10) || 15);
 simTimerPill.innerHTML = `Carrusel: <strong>${idx + 1} / ${items.length} activos</strong> (${totalCount} en lista) • <strong>${dur}s</strong>`;
    }
  }

 function startSimLoop(items) {
 if (simulatorTimer) clearTimeout(simulatorTimer);
 if (!items || items.length <= 1) return;
 scheduleNextSimSlide(items);
  }

  // ================= 8. SISTEMA DE SUBIDA MULTIMEDIA (INDIVIDUAL O CARRUSEL MULTI-ARCHIVO) =================
 function readFileAsDataUrl(file) {
 return new Promise((resolve, reject) => {
 const reader = new FileReader();
 reader.onload = (e) => resolve(e.target.result);
 reader.onerror = () => reject(new Error("Error leyendo " + file.name));
 reader.readAsDataURL(file);
    });
  }

 function detectMediaAttributes(file) {
 const mime = (file.type || '').toLowerCase();
 const name = file.name || 'publicidad';
 let type = "IMAGE";
 let tag = "FOTO 4K";
 let defaultDuration = 15;

 if (mime.includes('gif') || name.toLowerCase().endsWith('.gif')) {
 type = "GIF";
 tag = "GIF ANIMADO";
 defaultDuration = 10;
    } else if (mime.includes('video') || name.toLowerCase().endsWith('.mp4') || name.toLowerCase().endsWith('.webm')) {
 type = "VIDEO";
 tag = "VIDEO MP4";
 defaultDuration = 20;
    } else if (name.toLowerCase().endsWith('.png') || mime.includes('png')) {
 type = "IMAGE";
 tag = "FOTO PNG";
 defaultDuration = 15;
    }
 return { type, tag, defaultDuration, title: name.replace(/\.[^/.]+$/, "") };
  }

 async function handleMultipleFilesSelection(files) {
 if (!files || files.length === 0) return;
 const fileList = Array.from(files);

  // Si es 1 solo archivo, abrir el modal de configuración con detección de dimensiones y orientación
 if (fileList.length === 1) {
   const file = fileList[0];
   const meta = detectMediaAttributes(file);
   try {
     const dataUrl = await readFileAsDataUrl(file);
     const dims = await detectMediaDimensions(dataUrl, meta.type);
     currentPendingFile = file;
     currentPendingDataUrl = dataUrl;
     currentDetectedType = meta.type;
     currentDetectedTag = meta.tag;
     currentDetectedDimensions = dims;
     currentAltFile = null;
     currentAltDataUrl = null;
     currentAltType = null;
     currentAltTag = null;
     currentAltDimensions = null;
     if (inputAdDuration) inputAdDuration.value = String(meta.defaultDuration || 15);
     const durPills = document.getElementById('upload-duration-presets');
     if (durPills) {
       durPills.querySelectorAll('.btn-time-pill').forEach(p => {
         p.classList.toggle('active', Number(p.getAttribute('data-dur')) === Number(meta.defaultDuration || 15));
       });
     }
     openUploadModal(meta.title);
     return;
   } catch (err) {
     console.error('[UPLOAD PREP ERROR]', err);
   }
 }

 const targetTv = devices.find(d => d.id === currentSelectedTvId) || devices[0];
 const shouldReplaceAll = false;

 showToast(`Procesando ${fileList.length} archivo(s) para el carrusel...`, '#FF8A1F');

 let successCount = 0;
 for (let i = 0; i < fileList.length; i++) {
 const file = fileList[i];
 const isFirst = i === 0;
 const replaceThis = isFirst ? shouldReplaceAll : false;
 const meta = detectMediaAttributes(file);

 try {
 const dataUrl = await readFileAsDataUrl(file);
 const res = await apiFetch('/api/v1/devices/upload-ad', {
 method: 'POST',
 headers: { 'Content-Type': 'application/json' },
 body: JSON.stringify({
 title: meta.title,
 durationSeconds: meta.defaultDuration,
 targetTvId: targetTv.id,
 mediaType: meta.type,
 mediaTag: meta.tag,
 fileName: file.name,
 dataUrl: dataUrl,
 replacePrevious: replaceThis
          })
        });

 const resData = await res.json();
 if (resData.success && resData.item) {
 if (replaceThis) {
 targetTv.items = [resData.item];
          } else {
 targetTv.items.push(resData.item);
          }
 successCount++;
        }
      } catch (err) {
 console.error(`[UPLOAD ERROR] ${file.name}:`, err);
      }
    }

 if (successCount > 0) {
 saveDevices();
 renderTvSelector();
 setupSimulatorForTv(targetTv);
 showToast(`¡${successCount} archivo(s) añadidos al carrusel con éxito!`, '#10B981');
    } else {
 showToast(`No se pudieron subir los archivos seleccionados.`, '#EF4444');
    }
  }

 function handleFileSelection(file) {
 handleMultipleFilesSelection([file]);
  }

 function updateUploadOrientationFeedback() {
   const alertBox = document.getElementById('upload-orientation-alert');
   const altGroup = document.getElementById('upload-alt-orientation-group');
   const altLabel = document.getElementById('label-ad-alt-file');
   if (!alertBox) return;

   const dim = currentDetectedDimensions || { width: 0, height: 0, orientation: 'UNKNOWN', label: 'Sin dimensiones' };
   const dimText = dim.width > 0 ? `${dim.width}×${dim.height}px (${dim.label})` : dim.label;
   const targetVal = selectTargetTvModal ? selectTargetTvModal.value : currentSelectedTvId;
   const hasPortrait = devices.some(d => d.orientation === 'PORTRAIT');
   const hasLandscape = devices.some(d => d.orientation !== 'PORTRAIT');
   const isMixedAll = targetVal === '__ALL__' && hasPortrait && hasLandscape;

   if (targetVal === '__ALL__') {
     if (isMixedAll) {
       alertBox.style.display = 'block';
       alertBox.style.background = '#FFF7ED';
       alertBox.style.borderColor = '#FDBA74';
       alertBox.style.color = '#9A3412';
       alertBox.innerHTML = `<strong>Archivo detectado:</strong> ${dimText}. Tienes pantallas <strong>Horizontales</strong> y <strong>Verticales</strong> en tu selección. Sube abajo una versión alternativa para la otra orientación (o las pantallas distintas usarán Fit + fondo difuminado).`;
       if (altGroup) altGroup.style.display = 'block';
       if (altLabel) {
         const need = dim.orientation === 'PORTRAIT' ? 'Horizontal (16:9)' : 'Vertical (9:16)';
         altLabel.textContent = `Versión ${need} para las pantallas de esa orientación (opcional):`;
       }
     } else {
       alertBox.style.display = 'block';
       alertBox.style.background = '#F0FDF4';
       alertBox.style.borderColor = '#86EFAC';
       alertBox.style.color = '#166534';
       alertBox.innerHTML = `<strong>Archivo detectado:</strong> ${dimText}. Compatible con todas las pantallas seleccionadas.`;
       if (altGroup) altGroup.style.display = 'none';
     }
     return;
   }

   const dev = devices.find(d => d.id === targetVal) || devices[0];
   const devOri = (dev && dev.orientation === 'PORTRAIT') ? 'PORTRAIT' : 'LANDSCAPE';
   const mismatch = (dim.orientation === 'LANDSCAPE' && devOri === 'PORTRAIT') || (dim.orientation === 'PORTRAIT' && devOri === 'LANDSCAPE');

   if (mismatch) {
     alertBox.style.display = 'block';
     alertBox.style.background = '#FFF7ED';
     alertBox.style.borderColor = '#FDBA74';
     alertBox.style.color = '#9A3412';
     const targetLabel = devOri === 'PORTRAIT' ? 'Vertical (9:16)' : 'Horizontal (16:9)';
     alertBox.innerHTML = `<strong>Atención de proporción:</strong> tu archivo es <strong>${dimText}</strong>, pero "${dev.name}" es <strong>${targetLabel}</strong>. La TV aplicará <em>Fit + fondo difuminado</em> para no cortar tu diseño, o puedes subir una versión ${targetLabel} abajo.`;
     if (altGroup) altGroup.style.display = 'block';
     if (altLabel) altLabel.textContent = `Subir versión ${targetLabel} para "${dev.name}" (opcional):`;
   } else {
     alertBox.style.display = 'block';
     alertBox.style.background = '#F0FDF4';
     alertBox.style.borderColor = '#86EFAC';
     alertBox.style.color = '#166534';
     alertBox.innerHTML = `<strong>Orientación ideal:</strong> ${dimText} coincide con "${dev ? dev.name : 'la pantalla'}" (${formatOrientationLabel(dev)}).`;
     if (altGroup) altGroup.style.display = 'none';
   }
 }

 function openUploadModal(defaultTitle) {
 if (!uploadModal) return;

 if (inputAdTitle) inputAdTitle.value = defaultTitle;
 if (inputAdType) {
 const ext = currentPendingFile?.name ? currentPendingFile.name.split('.').pop().toUpperCase() : 'IMG';
 const dimStr = currentDetectedDimensions && currentDetectedDimensions.width > 0
   ? ` · ${currentDetectedDimensions.width}×${currentDetectedDimensions.height} (${currentDetectedDimensions.label})`
   : '';
 inputAdType.value = `${currentDetectedTag} (.${ext.toLowerCase()})${dimStr}`;
    }

    // Llenar selector con los televisores actuales
 if (selectTargetTvModal) {
 selectTargetTvModal.innerHTML = '';
 if (devices.length > 1) {
   const optAll = document.createElement('option');
   optAll.value = '__ALL__';
   optAll.textContent = `Todas mis pantallas (${devices.length}) — Campaña mixta`;
   selectTargetTvModal.appendChild(optAll);
 }
 devices.forEach(dev => {
 const opt = document.createElement('option');
 opt.value = dev.id;
 opt.textContent = `${dev.name} (${dev.location}) · ${formatOrientationLabel(dev)}`;
 if (dev.id === currentSelectedTvId) {
 opt.selected = true;
        }
 selectTargetTvModal.appendChild(opt);
      });
    }

 const altInput = document.getElementById('input-ad-alt-file');
 const altStatus = document.getElementById('alt-file-status');
 if (altInput) altInput.value = '';
 if (altStatus) altStatus.textContent = '';
 updateUploadOrientationFeedback();

    // Renderizar previsualización en el modal
 if (uploadPreviewContainer) {
 uploadPreviewContainer.innerHTML = '';
 if (currentDetectedType === 'VIDEO') {
 const video = document.createElement('video');
 video.src = currentPendingDataUrl;
 video.controls = true;
 video.autoplay = true;
 video.muted = true;
 video.style.width = '100%';
 video.style.height = '100%';
 video.style.objectFit = 'contain';
 uploadPreviewContainer.appendChild(video);
      } else {
 const img = document.createElement('img');
 img.src = currentPendingDataUrl;
 img.style.width = '100%';
 img.style.height = '100%';
 img.style.objectFit = 'contain';
 uploadPreviewContainer.appendChild(img);
      }
    }

 uploadModal.classList.add('open');
  }

 function closeUploadModal() {
 if (uploadModal) uploadModal.classList.remove('open');
 if (mediaFileInput) mediaFileInput.value = '';
 const altInput = document.getElementById('input-ad-alt-file');
 if (altInput) altInput.value = '';
 currentPendingFile = null;
 currentPendingDataUrl = null;
 currentDetectedDimensions = null;
 currentAltFile = null;
 currentAltDataUrl = null;
 currentAltType = null;
 currentAltTag = null;
 currentAltDimensions = null;
  }

 if (selectTargetTvModal) {
   selectTargetTvModal.addEventListener('change', updateUploadOrientationFeedback);
 }
 const inputAdAltFile = document.getElementById('input-ad-alt-file');
 if (inputAdAltFile) {
   inputAdAltFile.addEventListener('change', async (e) => {
     const file = e.target.files && e.target.files[0];
     const altStatus = document.getElementById('alt-file-status');
     if (!file) {
       currentAltFile = null; currentAltDataUrl = null; currentAltType = null; currentAltTag = null; currentAltDimensions = null;
       if (altStatus) altStatus.textContent = '';
       return;
     }
     const meta = detectMediaAttributes(file);
     const dataUrl = await readFileAsDataUrl(file);
     const dims = await detectMediaDimensions(dataUrl, meta.type);
     currentAltFile = file;
     currentAltDataUrl = dataUrl;
     currentAltType = meta.type;
     currentAltTag = meta.tag;
     currentAltDimensions = dims;
     if (altStatus) {
       altStatus.textContent = `Listo: ${file.name} (${dims.width > 0 ? dims.width + '×' + dims.height + ' · ' : ''}${dims.label})`;
     }
   });
 }

  // ================= 9. MODAL DE PREVISUALIZACIÓN MULTIMEDIA =================
 function openPreviewModal(item, device) {
 if (!previewModal) return;

 if (previewModalTitle) previewModalTitle.textContent = `${item.title} — ${device.name}`;
 if (fullMediaViewer) {
 fullMediaViewer.innerHTML = '';
 if (item.mediaType === 'VIDEO') {
 const vid = document.createElement('video');
 vid.src = item.url;
 vid.controls = true;
 vid.autoplay = true;
 vid.style.width = '100%';
 vid.style.height = '100%';
 vid.style.objectFit = 'contain';
 fullMediaViewer.appendChild(vid);
      } else {
 const img = document.createElement('img');
 img.src = item.url;
 img.style.width = '100%';
 img.style.height = '100%';
 img.style.objectFit = 'contain';
 fullMediaViewer.appendChild(img);
      }
    }

 if (previewMetaRow) {
 previewMetaRow.innerHTML = `
        <span>Tipo: <strong style="color:var(--primary);">${item.mediaTag || item.mediaType}</strong></span>
        <span>Duración: <strong>${item.durationSeconds} segundos</strong></span>
        <span>Televisor: <strong>${device.name}</strong></span>
      `;
    }

 previewModal.classList.add('open');
  }

 function closePreviewModal() {
 if (previewModal) previewModal.classList.remove('open');
 if (fullMediaViewer) fullMediaViewer.innerHTML = '';
  }

  // ================= 10. MODAL DE VINCULACIÓN CON PIN =================
 function openPairingModal(prefillCode = null, prefillName = null) {
 if (!pairingModal) return;
 pairingModalDismissed = false;
 sessionStorage.removeItem('0media_admin_pairing_dismissed');
 pairingModal.classList.add('open');

 if (prefillCode && prefillCode.length >= 6) {
 prefillCode.toUpperCase().split('').forEach((ch, idx) => {
 if (pinInputs[idx]) pinInputs[idx].value = ch;
      });
 if (pinInputs[5]) pinInputs[5].focus();
    } else {
 if (pinInputs[0]) pinInputs[0].focus();
    }

 if (prefillName) {
 const inputName = document.getElementById('input-device-name');
 if (inputName) inputName.value = prefillName;
    }
  }

 function closePairingModal() {
 if (!pairingModal) return;
 pairingModalDismissed = true;
 sessionStorage.setItem('0media_admin_pairing_dismissed', 'true');
 pairingModal.classList.remove('open');
 pinInputs.forEach(input => { if (input) input.value = ''; });
  }

  // ================= 10B. MODAL DE MODIFICACIÓN DE DURACIÓN =================
 let currentEditingItem = null;

 function openDurationModal(item) {
 if (!durationModal || !item) return;
 currentEditingItem = item;

 if (editDurationItemId) editDurationItemId.value = item.id;
 if (durationModalTitle) durationModalTitle.textContent = item.title;
 const currentDevice = devices.find(d => d.id === currentSelectedTvId) || devices[0];
 if (durationModalMeta) durationModalMeta.textContent = `${item.mediaTag || item.mediaType} • ${currentDevice ? currentDevice.name : 'Televisor'}`;

 if (durationModalThumb) {
 if (item.mediaType === 'VIDEO' && item.url.endsWith('.mp4')) {
 durationModalThumb.innerHTML = `<video src="${item.url}"muted style="width:100%;height:100%;object-fit:cover;"></video>`;
      } else {
 durationModalThumb.innerHTML = `<img src="${item.url}"alt="${item.title}"style="width:100%;height:100%;object-fit:cover;">`;
      }
    }

 const currentSec = parseInt(item.durationSeconds) || 15;
 if (inputSingleDuration) inputSingleDuration.value = currentSec;
 if (checkApplyDurationAll) checkApplyDurationAll.checked = false;

    // Actualizar píldora activa en el modal
 updateModalPresetHighlight(currentSec);

 durationModal.classList.add('open');
  }

 function closeDurationModal() {
 if (durationModal) durationModal.classList.remove('open');
 currentEditingItem = null;
  }

 function updateModalPresetHighlight(sec) {
 if (!modalDurationPills) return;
 modalDurationPills.querySelectorAll('.btn-time-pill').forEach(btn => {
 const bSec = parseInt(btn.getAttribute('data-sec'));
 if (bSec === sec) {
 btn.classList.add('active');
      } else {
 btn.classList.remove('active');
      }
    });
  }

  // ================= 11. REGISTRO DE EVENT LISTENERS =================

  // Navegación Sidebar
 navItems.forEach(item => {
 item.addEventListener('click', (e) => {
 const targetView = item.getAttribute('data-view');
 switchView(targetView);
    });
  });

 window.addEventListener('hashchange', handleHash);

  // Refrescar pantallas
 if (btnRefreshDevices) {
 btnRefreshDevices.addEventListener('click', async () => {
 try {
 await apiFetch('/api/v1/devices/sync-now', { method: 'POST' });
      } catch (e) { }
 await loadDevicesFromBackend();
 renderDevices();
 updateStats();
 showToast("Pantallas actualizadas desde el servidor.", '#10B981');
    });
  }

  // Cambio de TV en selector
 if (campaignTvSelect) {
 campaignTvSelect.addEventListener('change', (e) => {
 currentPlaylistClientFilter = 'all';
 currentSelectedTvId = e.target.value;
 renderTvSelector();
    });
  }

  // Controles del Simulador
 if (btnSimPrev) {
 btnSimPrev.addEventListener('click', () => {
 const currentDevice = devices.find(d => d.id === currentSelectedTvId);
 if (currentDevice && currentDevice.items.length > 0) {
 showSimSlide(currentSimIndex - 1, currentDevice.items);
      }
    });
  }

 if (btnSimNext) {
 btnSimNext.addEventListener('click', () => {
 const currentDevice = devices.find(d => d.id === currentSelectedTvId);
 if (currentDevice && currentDevice.items.length > 0) {
 showSimSlide(currentSimIndex + 1, currentDevice.items);
      }
    });
  }

  // --- SUBIDA DE ARCHIVOS ---
 if (mediaFileInput) {
 mediaFileInput.addEventListener('click', () => {
 mediaFileInput.value = ''; // Limpiar para permitir volver a subir el mismo archivo
    });

 mediaFileInput.addEventListener('change', (e) => {
 if (e.target.files && e.target.files.length > 0) {
 handleMultipleFilesSelection(e.target.files);
      }
    });
  }

 if (dropZoneUpload) {
 dropZoneUpload.addEventListener('dragover', (e) => {
 e.preventDefault();
 dropZoneUpload.classList.add('dragover');
    });

 dropZoneUpload.addEventListener('dragleave', () => {
 dropZoneUpload.classList.remove('dragover');
    });

 dropZoneUpload.addEventListener('drop', (e) => {
 e.preventDefault();
 dropZoneUpload.classList.remove('dragover');
 if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
 handleMultipleFilesSelection(e.dataTransfer.files);
      }
    });
  }

  // Eventos del modal de configuración de subida
 if (btnCloseUploadModal) btnCloseUploadModal.addEventListener('click', closeUploadModal);
 if (btnCancelUploadModal) btnCancelUploadModal.addEventListener('click', closeUploadModal);

 if (formConfirmUpload) {
 formConfirmUpload.addEventListener('submit', async (e) => {
 e.preventDefault();

 const title = (inputAdTitle ? inputAdTitle.value.trim() : '') || "Nueva Publicidad";
 const duration = (inputAdDuration ? parseInt(inputAdDuration.value) : 15) || 15;
 const clientName = (document.getElementById('input-ad-client-name')?.value || '').trim() || (currentUser?.company || currentUser?.name || 'Cliente');
 const clientPhone = (document.getElementById('input-ad-client-phone')?.value || '').trim();
 const validFrom = document.getElementById('input-ad-valid-from')?.value || null;
 const validTo = document.getElementById('input-ad-valid-to')?.value || null;
 const targetTvVal = selectTargetTvModal ? selectTargetTvModal.value : currentSelectedTvId;
 const targetDevicesList = targetTvVal === '__ALL__'
   ? devices
   : [devices.find(d => d.id === targetTvVal) || devices[0]].filter(Boolean);
 if (targetDevicesList.length === 0) return;
 const targetTv = targetDevicesList[0];

 if (btnSaveAdToTv) {
 btnSaveAdToTv.disabled = true;
 btnSaveAdToTv.innerHTML = `Subiendo y Transmitiendo...`;
      }

 try {
   let uploadedCount = 0;
   for (const dev of targetDevicesList) {
     const devOri = dev.orientation === 'PORTRAIT' ? 'PORTRAIT' : 'LANDSCAPE';
     const useAlt = Boolean(
       currentAltDataUrl &&
       currentAltDimensions &&
       (currentAltDimensions.orientation === devOri ||
        (targetDevicesList.length === 1 && currentDetectedDimensions && currentDetectedDimensions.orientation !== devOri))
     );
     const payloadFile = useAlt ? currentAltFile : currentPendingFile;
     const payloadDataUrl = useAlt ? currentAltDataUrl : currentPendingDataUrl;
     const payloadType = useAlt ? currentAltType : currentDetectedType;
     const payloadTag = useAlt ? currentAltTag : currentDetectedTag;

     const response = await apiFetch('/api/v1/devices/upload-ad', {
       method: 'POST',
       headers: { 'Content-Type': 'application/json' },
       body: JSON.stringify({
         title: title,
         durationSeconds: duration,
         targetTvId: dev.id,
         mediaType: payloadType,
         mediaTag: payloadTag,
         fileName: payloadFile ? payloadFile.name : 'foto.png',
         dataUrl: payloadDataUrl,
         clientName: clientName,
         clientPhone: clientPhone,
         validFrom: validFrom,
         validTo: validTo,
         replacePrevious: false
       })
     });
     const resData = await response.json();
     if (resData.success && resData.item) {
       dev.items.unshift(resData.item);
       uploadedCount++;
     } else if (targetDevicesList.length === 1) {
       throw new Error(resData.error || "Error al procesar la subida");
     }
   }

   if (uploadedCount > 0) {
     currentSelectedTvId = targetTv.id;
     saveDevices();
     setupSimulatorForTv(targetTv);
     closeUploadModal();
     if (currentUser && (currentUser.role === 'DEVICE_USER' || currentUser.role === 'CLIENT')) {
       showToast(`¡"${title}" enviado a ${uploadedCount} pantalla(s)! En espera de aprobación por el Administrador.`, '#F59E0B');
       renderUserPortal();
     } else {
       showToast(`¡"${title}" publicado en ${uploadedCount} pantalla(s)!`, '#10B981');
       loadAndRenderApprovals();
       loadAndRenderGlobalAds();
     }
   } else {
     throw new Error("No se pudo subir la publicidad a ninguna pantalla.");
   }
      } catch (err) {
 console.warn("[UPLOAD ERROR] Guardando en modo local:", err.message);
 const sizeKb = currentPendingFile ? Math.round(currentPendingFile.size / 1024) : 800;
 const sizeText = sizeKb > 1024 ? `${(sizeKb / 1024).toFixed(1)} MB` : `${sizeKb} KB`;

 const newItem = {
 id: "item-" + Date.now().toString(36),
 title: title,
 mediaType: currentDetectedType,
 mediaTag: currentDetectedTag,
 url: currentPendingDataUrl,
 durationSeconds: duration,
 displayOrder: targetTv.items.length + 1,
 sizeText: `${sizeText} • Adaptado`
        };

 targetTv.items.push(newItem);
 currentSelectedTvId = targetTv.id;
 saveDevices();
 closeUploadModal();
 showToast(`¡"${title}"guardado en la lista del televisor!`, '#10B981');
      } finally {
 if (btnSaveAdToTv) {
 btnSaveAdToTv.disabled = false;
 btnSaveAdToTv.innerHTML = `Añadir Publicidad al Televisor`;
        }
      }
    });
  }

  // Botones de Sincronización y Publicación en TV
 if (btnPushToTv) {
 btnPushToTv.addEventListener('click', async () => {
 try {
 btnPushToTv.disabled = true;
 btnPushToTv.innerHTML = `Enviando al TV...`;
 await apiFetch('/api/v1/devices/sync-now', { method: 'POST' });
 await loadDevicesFromBackend();
 const currentDevice = devices.find(d => d.id === currentSelectedTvId);
 showToast(`¡Sincronización enviada a "${currentDevice ? currentDevice.name : 'el televisor'}"! Actualizará en segundos.`, '#10B981');
      } catch (err) {
 showToast(`No se pudo conectar con el servidor.`, '#EF4444');
      } finally {
 btnPushToTv.disabled = false;
 btnPushToTv.innerHTML = `Publicar y Sincronizar en este TV`;
      }
    });
  }

 if (btnSyncAll) {
 btnSyncAll.addEventListener('click', async () => {
 try {
 btnSyncAll.disabled = true;
 await apiFetch('/api/v1/devices/sync-now', { method: 'POST' });
 await loadDevicesFromBackend();
 showToast(`¡Sincronización global enviada a todas las pantallas!`, '#10B981');
      } catch (err) {
 showToast(`Error al sincronizar.`, '#EF4444');
      } finally {
 btnSyncAll.disabled = false;
      }
    });
  }

  // Botón para borrar todas las fotos de la pantalla
 const btnClearAllTvAds = document.getElementById('btn-clear-all-tv-ads');
 if (btnClearAllTvAds) {
 btnClearAllTvAds.addEventListener('click', async () => {
 if (confirm(`¿Estás seguro de eliminar todas las publicidades asignadas a esta pantalla? El televisor pasará a modo de espera.`)) {
 try {
 btnClearAllTvAds.disabled = true;
 await apiFetch('/api/v1/devices/clear-all-ads', { method: 'POST' });
 const currentDevice = devices.find(d => d.id === currentSelectedTvId);
 if (currentDevice) {
 currentDevice.items = [];
          }
 saveDevices();
 await loadDevicesFromBackend();
 showToast(`Todas las publicidades han sido eliminadas. Televisor en espera.`, '#EF4444');
        } catch (err) {
 showToast(`Error al eliminar publicidades.`, '#EF4444');
        } finally {
 btnClearAllTvAds.disabled = false;
        }
      }
    });
  }

  // Modal de Previsualización
 if (btnClosePreviewModal) btnClosePreviewModal.addEventListener('click', closePreviewModal);

  // Modal de Login (Cierre con X)
 const btnCloseLoginModal = document.getElementById('btn-close-login-modal');
 if (btnCloseLoginModal) btnCloseLoginModal.addEventListener('click', closeLoginModal);

  // Cerrar cualquier modal haciendo clic en el fondo oscuro (backdrop)
 document.querySelectorAll('.modal-backdrop').forEach(backdrop => {
 backdrop.addEventListener('click', (e) => {
 if (e.target === backdrop) {
 backdrop.classList.remove('open');
      }
    });
  });

  // Cerrar cualquier modal abierto al presionar la tecla Escape
 document.addEventListener('keydown', (e) => {
 if (e.key === 'Escape') {
 document.querySelectorAll('.modal-backdrop.open').forEach(modal => {
 modal.classList.remove('open');
      });
    }
  });

  // Modal de Vinculación
 if (btnOpenModal) btnOpenModal.addEventListener('click', openPairingModal);
 if (btnCloseModal) btnCloseModal.addEventListener('click', closePairingModal);
 if (btnCancelModal) btnCancelModal.addEventListener('click', closePairingModal);

 pinInputs.forEach((input, index) => {
 if (!input) return;
 input.addEventListener('input', (e) => {
 const val = e.target.value.toUpperCase();
 input.value = val;
 if (val && index < 5 && pinInputs[index + 1]) {
 pinInputs[index + 1].focus();
      }
    });

 input.addEventListener('keydown', (e) => {
 if (e.key === 'Backspace' && !input.value && index > 0 && pinInputs[index - 1]) {
 pinInputs[index - 1].focus();
      }
    });
  });

 if (formPair) {
 formPair.addEventListener('submit', async (e) => {
 e.preventDefault();
 const pin = pinInputs.map(input => input ? input.value : '').join('').trim().toUpperCase();
 if (pin.length < 6) {
 alert("Por favor ingresa los 6 caracteres del código de vinculación que muestra la pantalla.");
 return;
      }

 const inputName = document.getElementById('input-device-name');
 const inputLocation = document.getElementById('input-device-location');
 const inputTariff = document.getElementById('input-device-tariff');
 const inputMaxSlots = document.getElementById('input-device-max-slots');
 const inputOrientation = document.getElementById('input-device-orientation');
 const inputUser = document.getElementById('input-device-user');
 const inputPass = document.getElementById('input-device-pass');

 const name = (inputName ? inputName.value.trim() : '') || "Mi Pantalla TV";
 const location = (inputLocation ? inputLocation.value.trim() : '') || "Sala Principal";
 const tariff = (inputTariff ? inputTariff.value.trim() : '') || "$50.00 / mes";
 const maxSlots = (inputMaxSlots ? parseInt(inputMaxSlots.value) : 10) || 10;
 const oriData = parseOrientationSelectValue(inputOrientation ? inputOrientation.value : 'LANDSCAPE|0');
 const tvUser = inputUser ? inputUser.value.trim() : '';
 const tvPassword = inputPass ? inputPass.value : '';

      // Autorizar en el backend servidor-local.js
 try {
 const response = await apiFetch('/api/v1/admin/authorize-pairing', {
 method: 'POST',
 headers: { 'Content-Type': 'application/json' },
 body: JSON.stringify({ code: pin, name, location, tariff, maxSlots, orientation: oriData.orientation, rotationDegrees: oriData.rotationDegrees, tvUser, tvPassword })
        });
 const resData = await response.json();
 if (!resData.success) {
 alert(resData.error || `No se encontró ningún dispositivo con el código "${pin}".`);
 return;
        }
 if (resData.device) {
 currentSelectedTvId = resData.device.id;
        }
      } catch (err) {
 alert("Error al conectar con el servidor: " + err.message);
 return;
      }

      // Marcar sesión de navegador como vinculada
 sessionStorage.setItem('0media_admin_session_paired', 'true');

 await loadDevicesFromBackend();
 closePairingModal();

      // Cambiar inmediatamente a la vista de listas de campañas para añadir anuncios
 switchView('playlists');

 showToast(`¡Pantalla "${name}"vinculada con éxito! Inició sin publicidad (0 anuncios). Añade tus fotos o videos.`, '#10B981');
    });
  }


  // Ventana de confirmación con el diseño del panel (reemplaza al cuadro del navegador)
 function zmConfirm({ title, message, note = '', confirmText = 'Aceptar', cancelText = 'Cancelar' }) {
 return new Promise(resolve => {
 const overlay = document.createElement('div');
 overlay.className = 'zm-confirm-overlay';
 overlay.innerHTML = `
        <div class="zm-confirm"role="dialog"aria-modal="true"aria-labelledby="zm-confirm-title">
          <h4 id="zm-confirm-title">${title}</h4>
          <p>${message}</p>
          ${note ? `<p class="zm-confirm-note">${note}</p>` : ''}
          <div class="zm-confirm-actions">
            <button type="button"class="zm-confirm-cancel">${cancelText}</button>
            <button type="button"class="zm-confirm-ok">${confirmText}</button>
          </div>
        </div>`;
 const close = (value) => {
 document.removeEventListener('keydown', onKey);
 overlay.remove();
 resolve(value);
      };
 const onKey = (e) => { if (e.key === 'Escape') close(false); };
 overlay.addEventListener('click', (e) => { if (e.target === overlay) close(false); });
 overlay.querySelector('.zm-confirm-cancel').addEventListener('click', () => close(false));
 overlay.querySelector('.zm-confirm-ok').addEventListener('click', () => close(true));
 document.addEventListener('keydown', onKey);
 document.body.appendChild(overlay);
 overlay.querySelector('.zm-confirm-cancel').focus();
    });
  }

  // Botón en topbar para desvincular / volver a pedir código
 const btnRevokeSession = document.getElementById('btn-revoke-session');
 if (btnRevokeSession) {
 btnRevokeSession.addEventListener('click', async () => {
 const totalVinculadas = (devices || []).filter(d => d.isPaired).length;
 const confirmado = await zmConfirm({
 title: 'Desvincular pantallas',
 message: totalVinculadas > 0
          ? `Se desvincularán <strong>todas las pantallas (${totalVinculadas} ${totalVinculadas === 1 ? 'TV' : 'TVs'})</strong>. Cada televisor dejará de mostrar anuncios y volverá a pedir el código de 6 caracteres o el QR.`
          : 'No hay pantallas vinculadas en este momento. Los televisores volverán a pedir el código de 6 caracteres o el QR.',
 note: 'Tu sesión de administrador no se cierra.',
 confirmText: 'Desvincular',
 cancelText: 'Cancelar'
      });
 if (confirmado) {
 try {
 await apiFetch('/api/v1/admin/revoke-pairing', { method: 'POST' });
        } catch (e) { }
 sessionStorage.removeItem('0media_admin_session_paired');
 devices.forEach(d => {
 d.isPaired = false;
 d.status = 'STANDBY';
        });
 saveDevices();
 openPairingModal();
 showToast('Sesión cerrada. El televisor y el panel vuelven a pedir código o QR.', '#EF4444');
      }
    });
  }

  // Al cerrar la pestaña o el navegador del panel de administración, revocar la sesión
 window.addEventListener('beforeunload', () => {
 sessionStorage.removeItem('0media_admin_session_paired');
 try {
 navigator.sendBeacon('/api/v1/admin/revoke-pairing');
    } catch (e) { }
  });

  // Detección automática al escanear QR (URL: ?code=A7X9K2)
 const urlParams = new URLSearchParams(window.location.search);
 const codeParam = urlParams.get('code');
 if (codeParam && codeParam.length >= 6) {
 codeParam.substring(0, 6).toUpperCase().split('').forEach((ch, idx) => {
 if (pinInputs[idx]) pinInputs[idx].value = ch;
    });
 openPairingModal();
  }

  // --- CONTROL DE DURACIÓN DE PUBLICIDAD ---
  // Modal de Duración
 if (btnCloseDurationModal) btnCloseDurationModal.addEventListener('click', closeDurationModal);
 if (btnCancelDurationModal) btnCancelDurationModal.addEventListener('click', closeDurationModal);

  // Píldoras de selección en el modal de duración: solo 5s, 10s, 15s, 20s, 30s, 45s, 60s
 if (modalDurationPills) {
 modalDurationPills.querySelectorAll('.btn-time-pill').forEach(btn => {
 btn.addEventListener('click', (e) => {
 modalDurationPills.querySelectorAll('.btn-time-pill').forEach(b => b.classList.remove('active'));
 e.currentTarget.classList.add('active');
 const sec = e.currentTarget.getAttribute('data-sec');
 if (inputSingleDuration) inputSingleDuration.value = sec;
      });
    });
  }

  // Guardar duración en modal
 if (formEditDuration) {
 formEditDuration.addEventListener('submit', async (e) => {
 e.preventDefault();
 if (!currentEditingItem) return;

 const newDur = parseInt(inputSingleDuration ? inputSingleDuration.value : 15) || 15;
 const applyToAll = checkApplyDurationAll ? checkApplyDurationAll.checked : false;
 const currentDevice = devices.find(d => d.id === currentSelectedTvId) || devices[0];

 if (applyToAll && currentDevice) {
 currentDevice.items.forEach(it => { it.durationSeconds = newDur; });
      } else if (currentEditingItem) {
 currentEditingItem.durationSeconds = newDur;
      }

 saveDevices();
 closeDurationModal();
 renderTvSelector();

 try {
 await apiFetch('/api/v1/devices/update-ad-duration', {
 method: 'POST',
 headers: { 'Content-Type': 'application/json' },
 body: JSON.stringify({
 itemId: currentEditingItem.id,
 durationSeconds: newDur,
 applyToAll: applyToAll,
 targetTvId: currentDevice ? currentDevice.id : null
          })
        });

 showToast(
 applyToAll ?
            `Duración de ${newDur}s aplicada a TODOS los anuncios y sincronizada en el televisor.` :
            ` "${currentEditingItem.title}": duración actualizada a ${newDur}s y enviada a la TV.`,
          '#10B981'
        );
      } catch (err) {
 showToast('No se pudo guardar la duración en el servidor.', '#EF4444');
      }
    });
  }

  // Píldoras de ajuste global: solo 5s, 10s, 15s, 20s, 30s, 45s, 60s
 if (globalDurationPills) {
 globalDurationPills.querySelectorAll('.btn-time-pill').forEach(btn => {
 btn.addEventListener('click', async (e) => {
 const sec = parseInt(e.currentTarget.getAttribute('data-seconds')) || 15;
 const currentDevice = devices.find(d => d.id === currentSelectedTvId) || devices[0];
 if (!currentDevice) return;

 globalDurationPills.querySelectorAll('.btn-time-pill').forEach(b => b.classList.remove('active'));
 e.currentTarget.classList.add('active');

 currentDevice.items.forEach(it => { it.durationSeconds = sec; });
 saveDevices();
 renderTvSelector();

 try {
 await apiFetch('/api/v1/devices/update-ad-duration', {
 method: 'POST',
 headers: { 'Content-Type': 'application/json' },
 body: JSON.stringify({
 applyToAll: true,
 durationSeconds: sec,
 targetTvId: currentDevice.id
            })
          });
 showToast(`Todos los anuncios ajustados a ${sec}s para "${currentDevice.name}".`, '#38BDF8');
        } catch (err) {
 showToast('Error al aplicar duración global.', '#EF4444');
        }
      });
    });
  }

  // Píldoras de duración en modal de subida de nueva publicidad (upload modal)
 const uploadDurationPresets = document.getElementById('upload-duration-presets');
 if (uploadDurationPresets) {
 uploadDurationPresets.querySelectorAll('.btn-time-pill').forEach(btn => {
 btn.addEventListener('click', (e) => {
 uploadDurationPresets.querySelectorAll('.btn-time-pill').forEach(b => b.classList.remove('active'));
 e.currentTarget.classList.add('active');
 const dur = e.currentTarget.getAttribute('data-dur');
 if (inputAdDuration) inputAdDuration.value = dur;
      });
    });
  }

  // ================= GESTIÓN DE SESIÓN Y LOGIN CON 2 OPCIONES: ADMIN Y USUARIO =================
 const tabLoginAdmin = document.getElementById('tab-login-admin');
 const tabLoginUser = document.getElementById('tab-login-user');
 const sectionUserAuth = document.getElementById('section-user-auth');
 const formAdminLogin = document.getElementById('form-admin-login');
 const formUserLogin = document.getElementById('form-user-login');
 const formUserRegister = document.getElementById('form-user-register');
 const subtabUserLogin = document.getElementById('subtab-user-login');
 const subtabUserRegister = document.getElementById('subtab-user-register');
 const btnSwitchToRegister = document.getElementById('btn-switch-to-register');
 const btnSwitchToLogin = document.getElementById('btn-switch-to-login');
 const loginErrorAlert = document.getElementById('login-error-alert');
 const btnToggleTvDirect = document.getElementById('btn-toggle-tv-direct-login');
 const loginTvSelectWrap = document.getElementById('login-tv-select-wrap');
 const regTvSelect = document.getElementById('reg-tv-select');
 const regTvSpecsPreview = document.getElementById('reg-tv-specs-preview');
 const regSpecLocation = document.getElementById('reg-spec-location');
 const regSpecTariff = document.getElementById('reg-spec-tariff');
 const regSpecSlots = document.getElementById('reg-spec-slots');
 const regSpecResolution = document.getElementById('reg-spec-resolution');

 function showUserLoginForm() {
 if (subtabUserLogin) subtabUserLogin.classList.add('active');
 if (subtabUserRegister) subtabUserRegister.classList.remove('active');
 if (formUserLogin) formUserLogin.style.display = 'block';
 if (formUserRegister) formUserRegister.style.display = 'none';
 if (loginErrorAlert) loginErrorAlert.style.display = 'none';
  }

 function showUserRegisterForm() {
 if (subtabUserRegister) subtabUserRegister.classList.add('active');
 if (subtabUserLogin) subtabUserLogin.classList.remove('active');
 if (formUserRegister) formUserRegister.style.display = 'block';
 if (formUserLogin) formUserLogin.style.display = 'none';
 if (loginErrorAlert) loginErrorAlert.style.display = 'none';
 loadPublicScreensForLogin();
  }

  // Alternar entre pestañas principales de Administrador y Usuario
 if (tabLoginAdmin && tabLoginUser) {
 tabLoginAdmin.addEventListener('click', () => {
 tabLoginAdmin.classList.add('active');
 tabLoginUser.classList.remove('active');
 if (formAdminLogin) formAdminLogin.style.display = 'block';
 if (sectionUserAuth) sectionUserAuth.style.display = 'none';
 if (loginErrorAlert) loginErrorAlert.style.display = 'none';
    });

 tabLoginUser.addEventListener('click', () => {
 tabLoginUser.classList.add('active');
 tabLoginAdmin.classList.remove('active');
 if (formAdminLogin) formAdminLogin.style.display = 'none';
 if (sectionUserAuth) sectionUserAuth.style.display = 'flex';
 showUserLoginForm();
 loadPublicScreensForLogin();
    });
  }

 if (subtabUserLogin) subtabUserLogin.addEventListener('click', showUserLoginForm);
 if (subtabUserRegister) subtabUserRegister.addEventListener('click', showUserRegisterForm);
 if (btnSwitchToRegister) btnSwitchToRegister.addEventListener('click', showUserRegisterForm);
 if (btnSwitchToLogin) btnSwitchToLogin.addEventListener('click', showUserLoginForm);

 if (btnToggleTvDirect && loginTvSelectWrap) {
 btnToggleTvDirect.addEventListener('click', () => {
 const isHidden = loginTvSelectWrap.style.display === 'none';
 loginTvSelectWrap.style.display = isHidden ? 'flex' : 'none';
 btnToggleTvDirect.textContent = isHidden ? 'Ocultar selector de TV' : 'Acceder directo por TV';
    });
  }

  // Actualizar previsualización de especificaciones al elegir pantalla en el registro
 if (regTvSelect) {
 regTvSelect.addEventListener('change', () => {
 const selected = regTvSelect.options[regTvSelect.selectedIndex];
 if (selected && selected.value) {
 if (regSpecLocation) regSpecLocation.textContent = selected.getAttribute('data-location') || 'Ubicación General';
 if (regSpecTariff) regSpecTariff.textContent = selected.getAttribute('data-tariff') || '$50.00 / mes';
 if (regSpecSlots) regSpecSlots.textContent = `${selected.getAttribute('data-available') || '10'} cupos disponibles de ${selected.getAttribute('data-max') || '10'}`;
 if (regSpecResolution) regSpecResolution.textContent = `${selected.getAttribute('data-resolution') || '1920x1080'} • ${selected.getAttribute('data-model') || 'Android TV'}`;
 if (regTvSpecsPreview) regTvSpecsPreview.style.display = 'flex';
      } else {
 if (regTvSpecsPreview) regTvSpecsPreview.style.display = 'none';
      }
    });
  }

  // 1. Enviar formulario de Administrador
 if (formAdminLogin) {
 const inputAdminPass = document.getElementById('login-password');
 if (inputAdminPass) {
      // Al hacer clic o ganar foco, si tiene la contraseña por defecto 'admin', borrarla para no mezclar texto
 inputAdminPass.addEventListener('click', function () {
 if (this.value === 'admin') {
 this.value = '';
        }
      });
 inputAdminPass.addEventListener('focus', function () {
 if (this.value === 'admin') {
 this.value = '';
        }
      });
    }

 formAdminLogin.addEventListener('submit', async (e) => {
 e.preventDefault();
 const usernameInput = document.getElementById('login-username');
 const passwordInput = document.getElementById('login-password');
 const submitBtn = document.getElementById('btn-submit-admin-login');

 const username = usernameInput && usernameInput.value.trim() ? usernameInput.value.trim() : 'admin';
 const password = passwordInput && passwordInput.value ? passwordInput.value : 'admin';

 try {
 if (submitBtn) {
 submitBtn.disabled = true;
 submitBtn.innerHTML = 'Verificando Administrador...';
        }
 if (loginErrorAlert) loginErrorAlert.style.display = 'none';

 const res = await apiFetch('/api/v1/admin/login', {
 method: 'POST',
 headers: { 'Content-Type': 'application/json' },
 body: JSON.stringify({ username, password })
        });

 const data = await res.json();
 if (data.success && data.token) {
 localStorage.setItem('0media_auth_token', data.token);
 localStorage.removeItem('0media_devices_v5');
 devices = [];
 if (data.user) {
 currentUser = data.user;
 applyUserRoleUI();
          }
 if (passwordInput) passwordInput.value = '';
 closeLoginModal();
 showToast(`¡Bienvenido, Administrador!`, '#10B981');
 await loadDevicesFromBackend();
 switchView('devices');
        } else {
 if (loginErrorAlert) {
 loginErrorAlert.innerText = data.error || 'Credenciales de administrador incorrectas.';
 loginErrorAlert.style.display = 'block';
          }
        }
      } catch (err) {
 if (loginErrorAlert) {
 loginErrorAlert.innerText = err.message || 'Error de conexión con el servidor.';
 loginErrorAlert.style.display = 'block';
        }
      } finally {
 if (submitBtn) {
 submitBtn.disabled = false;
 submitBtn.innerHTML = 'Entrar al Panel de Administrador';
        }
      }
    });
  }

  // 2. Enviar formulario de Inicio de Sesión de Usuario Anunciante
 if (formUserLogin) {
 formUserLogin.addEventListener('submit', async (e) => {
 e.preventDefault();
 const clientUserInput = document.getElementById('login-client-username');
 const clientPassInput = document.getElementById('login-client-password');
 const selectTv = document.getElementById('login-tv-select');
 const submitBtn = document.getElementById('btn-submit-user-login');

 const username = clientUserInput ? clientUserInput.value.trim() : '';
 const password = clientPassInput ? clientPassInput.value : '';
 const deviceId = (selectTv && loginTvSelectWrap && loginTvSelectWrap.style.display !== 'none') ? selectTv.value : '';

 if (!username) {
 if (loginErrorAlert) {
 loginErrorAlert.innerText = 'Por favor ingresa tu nombre de usuario o correo.';
 loginErrorAlert.style.display = 'block';
        }
 return;
      }

 try {
 if (submitBtn) {
 submitBtn.disabled = true;
 submitBtn.innerHTML = 'Iniciando sesión...';
        }
 if (loginErrorAlert) loginErrorAlert.style.display = 'none';

 const res = await apiFetch('/api/v1/auth/login', {
 method: 'POST',
 headers: { 'Content-Type': 'application/json' },
 body: JSON.stringify({ username, password, deviceId })
        });

 const data = await res.json();
 if (data.success && data.token) {
 localStorage.setItem('0media_auth_token', data.token);
 localStorage.removeItem('0media_devices_v5');
 devices = [];
 if (data.user) {
 currentUser = data.user;
 applyUserRoleUI();
          }
 if (clientPassInput) clientPassInput.value = '';
 closeLoginModal();
 showToast(`¡Bienvenido, ${currentUser.company || currentUser.name || currentUser.username}!`, '#10B981');
 await loadDevicesFromBackend();
 switchView('user-portal');
        } else {
 if (loginErrorAlert) {
 loginErrorAlert.innerText = data.error || 'Usuario o contraseña incorrectos.';
 loginErrorAlert.style.display = 'block';
          }
        }
      } catch (err) {
 if (loginErrorAlert) {
 loginErrorAlert.innerText = err.message || 'Error de conexión con el servidor.';
 loginErrorAlert.style.display = 'block';
        }
      } finally {
 if (submitBtn) {
 submitBtn.disabled = false;
 submitBtn.innerHTML = 'Iniciar Sesión en Mi Panel';
        }
      }
    });
  }

  // 3. Enviar formulario de Registro de Nuevo Anunciante (Sin APK)
 if (formUserRegister) {
 formUserRegister.addEventListener('submit', async (e) => {
 e.preventDefault();
 const company = (document.getElementById('reg-company')?.value || '').trim();
 const phone = (document.getElementById('reg-phone')?.value || '').trim();
 const username = (document.getElementById('reg-username')?.value || '').trim();
 const password = document.getElementById('reg-password')?.value || '';
 const selectedDeviceId = document.getElementById('reg-tv-select')?.value || '';
 const submitBtn = document.getElementById('btn-submit-user-register');

 if (!username || username.length < 3) {
 if (loginErrorAlert) {
 loginErrorAlert.innerText = 'El nombre de usuario debe tener al menos 3 caracteres.';
 loginErrorAlert.style.display = 'block';
        }
 return;
      }
 if (!password || password.length < 4) {
 if (loginErrorAlert) {
 loginErrorAlert.innerText = 'La contraseña debe tener al menos 4 caracteres.';
 loginErrorAlert.style.display = 'block';
        }
 return;
      }

 try {
 if (submitBtn) {
 submitBtn.disabled = true;
 submitBtn.innerHTML = 'Creando tu cuenta...';
        }
 if (loginErrorAlert) loginErrorAlert.style.display = 'none';

 const res = await apiFetch('/api/v1/auth/register', {
 method: 'POST',
 headers: { 'Content-Type': 'application/json' },
 body: JSON.stringify({
 username,
 password,
 company,
 phone,
 name: company,
 selectedDeviceId
          })
        });

 const data = await res.json();
 if (data.success && data.token) {
 localStorage.setItem('0media_auth_token', data.token);
 localStorage.removeItem('0media_devices_v5');
 devices = [];
 if (data.user) {
 currentUser = data.user;
 applyUserRoleUI();
          }
 closeLoginModal();
 showToast(`¡Bienvenido a 0Media, ${company}! Tu cuenta fue creada exitosamente.`, '#10B981');
 await loadDevicesFromBackend();
 if (selectedDeviceId) currentSelectedTvId = selectedDeviceId;
 switchView('user-portal');
        } else {
 if (loginErrorAlert) {
 loginErrorAlert.innerText = data.error || 'Error al crear la cuenta.';
 loginErrorAlert.style.display = 'block';
          }
        }
      } catch (err) {
 if (loginErrorAlert) {
 loginErrorAlert.innerText = err.message || 'Error de conexión con el servidor.';
 loginErrorAlert.style.display = 'block';
        }
      } finally {
 if (submitBtn) {
 submitBtn.disabled = false;
 submitBtn.innerHTML = 'Crear Cuenta y Empezar a Publicitar';
        }
      }
    });
  }

  // Cerrar Sesión para Administrador y Usuario (Sidebar y Topbar)
 document.querySelectorAll('#btn-sidebar-logout, #btn-admin-logout, .btn-logout-action').forEach(btn => {
 btn.addEventListener('click', async () => {
 try {
 await apiFetch('/api/v1/admin/logout', { method: 'POST' });
      } catch (e) { }
 localStorage.removeItem('0media_auth_token');
 localStorage.removeItem('0media_devices_v5');
 devices = [];
 currentUser = null;
 applyUserRoleUI();
      // Al cerrar sesión se regresa a la landing principal
 window.location.href = '/';
    });
  });


  // ================= BANDEJA DE APROBACIONES PENDIENTES (ADMIN EXCLUSIVO) =================
 const pendingApprovalsContainer = document.getElementById('pending-approvals-container');
 const badgePendingCount = document.getElementById('badge-pending-count');
 const btnRefreshApprovals = document.getElementById('btn-refresh-approvals');

 async function loadAndRenderApprovals() {
 if (!pendingApprovalsContainer) return;
 try {
 const res = await apiFetch('/api/v1/admin/pending-approvals');
 const data = await res.json();
 if (!data.success || !Array.isArray(data.pendingAds)) return;

 const pendingAds = data.pendingAds;
 if (badgePendingCount) {
 badgePendingCount.textContent = String(pendingAds.length);
 badgePendingCount.style.display = pendingAds.length > 0 ? 'inline-block' : 'none';
      }

 pendingApprovalsContainer.innerHTML = '';
 if (pendingAds.length === 0) {
 pendingApprovalsContainer.innerHTML = `
          <div style="grid-column: 1 / -1; text-align: center; padding: 48px 24px; background: #F4F3EF; border-radius: 16px; border: 1.5px dashed #8F8C84; max-width: 600px; margin: 30px auto;">
            <h4 style="color: #0A0B0E; font-size: 1.25rem; margin-bottom: 8px;">¡Bandeja de Aprobaciones al Día!</h4>
            <p style="color: var(--text-muted); font-size: 0.88rem;">
 No hay publicidades pendientes de aprobación en este momento. Cuando un usuario suba un anuncio a cualquiera de tus televisores, llegará aquí de inmediato para que lo revises.
            </p>
          </div>
        `;
 return;
      }

 pendingAds.forEach(ad => {
 const card = document.createElement('div');
 card.className = 'approval-card';
 const isVideo = ad.mediaType === 'VIDEO' || (ad.mimeType && ad.mimeType.startsWith('video/'));
 const mediaHtml = isVideo
          ? `<video src="${ad.remoteUrl || ad.url}"controls style="width:100%;height:100%;object-fit:cover;"></video>`
          : `<img src="${ad.remoteUrl || ad.url}"alt="${ad.title}"style="width:100%;height:100%;object-fit:cover;">`;

 card.innerHTML = `
          <div class="approval-card-preview">
            ${mediaHtml}
            <span style="position:absolute;top:10px;left:10px;background:rgba(0,0,0,0.8);color:#FCD34D;padding:3px 8px;border-radius:6px;font-size:0.75rem;font-weight:700;">
 Pendiente de Aprobación
            </span>
            <span style="position:absolute;bottom:10px;right:10px;background:rgba(0,0,0,0.8);color:#FFF;padding:3px 8px;border-radius:6px;font-size:0.75rem;font-family:var(--font-mono);">
              ${ad.durationSeconds}s
            </span>
          </div>
          <div class="approval-card-body">
            <h4 style="color: #0A0B0E;font-size:1.05rem;margin:0;">${ad.title}</h4>
            <div style="font-size:0.83rem;color:var(--text-muted);display:flex;flex-direction:column;gap:5px;">
              <div><strong>Anunciante:</strong> ${ad.clientName || 'Cliente'}</div>
              ${ad.clientPhone ? `<div><strong>Teléfono:</strong> ${ad.clientPhone}</div>` : ''}
              <div><strong>Televisor de destino:</strong> ${ad.deviceName} (${ad.deviceLocation})</div>
              <div><strong>Tarifa:</strong> ${ad.deviceTariff}</div>
              ${ad.validFrom || ad.validTo ? `<div><strong>Vigencia:</strong> ${ad.validFrom || 'Inmediata'} al ${ad.validTo || 'Indefinida'}</div>` : ''}
            </div>
          </div>
          <div class="approval-card-footer">
            <button class="btn btn-danger btn-admin-reject"data-item-id="${ad.id}"data-tv-id="${ad.deviceId}"data-title="${ad.title}"style="padding:7px 14px;font-size:0.82rem;">
 Rechazar
            </button>
            <button class="btn btn-primary btn-admin-approve"data-item-id="${ad.id}"data-tv-id="${ad.deviceId}"data-title="${ad.title}"style="padding:7px 16px;font-size:0.82rem;background:#10B981;border-color:#10B981;">
 Aprobar Publicidad
            </button>
          </div>
        `;
 pendingApprovalsContainer.appendChild(card);
      });

      // Eventos de botones Aprobar y Rechazar
 pendingApprovalsContainer.querySelectorAll('.btn-admin-approve').forEach(btn => {
 btn.addEventListener('click', async (e) => {
 const itemId = e.currentTarget.getAttribute('data-item-id');
 const targetTvId = e.currentTarget.getAttribute('data-tv-id');
 const title = e.currentTarget.getAttribute('data-title');
 try {
 const res = await apiFetch('/api/v1/devices/approve-ad', {
 method: 'POST',
 headers: { 'Content-Type': 'application/json' },
 body: JSON.stringify({ itemId, targetTvId })
            });
 const resData = await res.json();
 if (resData.success) {
 showToast(`¡"${title}"APROBADO! Ya está proyectándose en vivo en el televisor.`, '#10B981');
 await loadDevicesFromBackend();
 loadAndRenderApprovals();
 loadAndRenderGlobalAds();
            } else {
 showToast(` ${resData.error || 'Error al aprobar'}`, '#EF4444');
            }
          } catch (err) {
 showToast('Error al conectar con el servidor.', '#EF4444');
          }
        });
      });

 pendingApprovalsContainer.querySelectorAll('.btn-admin-reject').forEach(btn => {
 btn.addEventListener('click', async (e) => {
 const itemId = e.currentTarget.getAttribute('data-item-id');
 const targetTvId = e.currentTarget.getAttribute('data-tv-id');
 const title = e.currentTarget.getAttribute('data-title');
 const reason = prompt(`Indica el motivo del rechazo para "${title}":`, "Comprobante de pago pendiente o ajuste de contenido requerido");
 if (reason !== null) {
 try {
 const res = await apiFetch('/api/v1/devices/reject-ad', {
 method: 'POST',
 headers: { 'Content-Type': 'application/json' },
 body: JSON.stringify({ itemId, targetTvId, reason })
              });
 const resData = await res.json();
 if (resData.success) {
 showToast(`Anuncio "${title}"rechazado.`, '#EF4444');
 await loadDevicesFromBackend();
 loadAndRenderApprovals();
 loadAndRenderGlobalAds();
              } else {
 showToast(` ${resData.error || 'Error al rechazar'}`, '#EF4444');
              }
            } catch (err) {
 showToast('Error al conectar con el servidor.', '#EF4444');
            }
          }
        });
      });
    } catch (err) {
 console.warn('Error al cargar aprobaciones:', err);
    }
  }

 if (btnRefreshApprovals) {
 btnRefreshApprovals.addEventListener('click', () => {
 loadAndRenderApprovals();
 showToast('Lista de aprobaciones actualizada.', '#10B981');
    });
  }

  // ================= CATÁLOGO DE DISPOSITIVOS DISPONIBLES (PARA USUARIOS) =================
 const availableDevicesModal = document.getElementById('available-devices-modal');
 const btnCloseAvailableDevicesModal = document.getElementById('btn-close-available-devices-modal');
 const btnCancelAvailableDevices = document.getElementById('btn-cancel-available-devices');
 const availableDevicesList = document.getElementById('available-devices-list');

 function openAvailableDevicesCatalog() {
 if (!availableDevicesModal) return;
 availableDevicesModal.classList.add('open');
 renderAvailableDevicesCatalog();
  }

 function closeAvailableDevicesModal() {
 if (availableDevicesModal) availableDevicesModal.classList.remove('open');
  }

 if (btnCloseAvailableDevicesModal) btnCloseAvailableDevicesModal.addEventListener('click', closeAvailableDevicesModal);
 if (btnCancelAvailableDevices) btnCancelAvailableDevices.addEventListener('click', closeAvailableDevicesModal);

 async function renderAvailableDevicesCatalog() {
 if (!availableDevicesList) return;
 availableDevicesList.innerHTML = '<div style="color:var(--text-muted);text-align:center;padding:24px;">Cargando pantallas disponibles...</div>';

 try {
 const res = await fetch('/api/v1/public/screens');
 const data = await res.json();
 if (data.success && Array.isArray(data.screens)) {
 cachedPublicScreens = data.screens;
 if (data.screens.length === 0) {
 availableDevicesList.innerHTML = `
            <div style="text-align:center;padding:36px 16px;color:var(--text-muted);">
              <div style="font-size:2.5rem;margin-bottom:8px;"></div>
              <h4 style="color: #0A0B0E;margin-bottom:6px;">No hay pantallas activas en este momento</h4>
              <p style="font-size:0.85rem;">El Administrador aún no ha vinculado dispositivos físicos Android TV.</p>
            </div>
          `;
 return;
        }

 availableDevicesList.innerHTML = '';
 const landingCart = getLandingCart();
 data.screens.forEach(s => {
 const isLinked = devices.some(d => d.id === s.id) || (currentUser && Array.isArray(currentUser.assignedDevices) && currentUser.assignedDevices.includes(s.id));
 const isInLandingCart = landingCart ? landingCart.items.some(ci => screenMatchesCartId(s, ci.id)) : false;
 const card = document.createElement('div');
 card.className = 'available-device-card';
 card.innerHTML = `
            <div class="available-device-header">
              <div>
                <h4 class="available-device-title">${s.name} ${isInLandingCart ? '<span style="font-size:0.72rem;padding:2px 8px;border-radius:999px;background:rgba(255, 138, 31,0.2);color: #C2410C;border:1px solid rgba(255, 138, 31,0.4);margin-left:6px;"> En tu carrito</span>' : ''}</h4>
                <div style="font-size:0.84rem;color:var(--text-muted);margin-top:2px;"> ${s.location}</div>
              </div>
              <span class="status-badge status-online"> ${s.status === 'ONLINE' ? 'Transmitiendo en Vivo' : 'Activo'}</span>
            </div>

            <div class="available-device-specs-grid">
              <div class="available-device-spec-item">
                <span class="available-device-spec-label"> Tarifa Comercial</span>
                <span class="available-device-spec-val"style="color: #047857;">${s.tariff || '$50.00 / mes'}</span>
              </div>
              <div class="available-device-spec-item">
                <span class="available-device-spec-label"> Cupos Comerciales</span>
                <span class="available-device-spec-val"style="color: #C2410C;">${s.availableSlots} de ${s.maxSlots} disponibles</span>
              </div>
              <div class="available-device-spec-item">
                <span class="available-device-spec-label"> Resolución</span>
                <span class="available-device-spec-val">${s.resolution || '1920x1080 Full HD'}</span>
              </div>
              <div class="available-device-spec-item">
                <span class="available-device-spec-label"> Tipo de Pantalla</span>
                <span class="available-device-spec-val">${s.model || 'Android TV'}</span>
              </div>
            </div>

            <div class="available-device-footer">
              <span style="font-size:0.75rem;color:var(--text-muted);">Soporta: Fotos JPG/PNG, Videos MP4 y GIFs</span>
              ${isLinked
              ? `<span style="padding:6px 14px;background:rgba(16,185,129,0.15);color: #047857;border:1px solid rgba(16,185,129,0.3);border-radius:6px;font-size:0.82rem;font-weight:600;"> Ya vinculado a esta pantalla</span>`
              : `<button class="btn btn-primary btn-link-device-action"data-id="${s.id}"data-name="${s.name}"style="padding:7px 16px;font-size:0.85rem;background:linear-gradient(135deg,#FF8A1F,#4F46E5);">Vincularme a esta Pantalla</button>`
            }
            </div>
          `;
 availableDevicesList.appendChild(card);
        });

        // Eventos a botones de vincular
 availableDevicesList.querySelectorAll('.btn-link-device-action').forEach(btn => {
 btn.addEventListener('click', async (e) => {
 const deviceId = e.currentTarget.getAttribute('data-id');
 const name = e.currentTarget.getAttribute('data-name');
 try {
 e.currentTarget.disabled = true;
 e.currentTarget.innerHTML = 'Vinculando...';
 const linkRes = await apiFetch('/api/v1/users/link-device', {
 method: 'POST',
 headers: { 'Content-Type': 'application/json' },
 body: JSON.stringify({ deviceId })
              });
 const linkData = await linkRes.json();
 if (linkData.success) {
 showToast(`¡Te has vinculado exitosamente a "${name}"! Ya puedes subir tu publicidad comercial.`, '#10B981');
 closeAvailableDevicesModal();
 currentSelectedTvId = deviceId;
 await loadDevicesFromBackend();
 renderUserPortal();
              } else {
 showToast(` ${linkData.error || 'No se pudo vincular la pantalla.'}`, '#EF4444');
 e.currentTarget.disabled = false;
 e.currentTarget.innerHTML = 'Vincularme a esta Pantalla';
              }
            } catch (err) {
 showToast('Error al comunicarse con el servidor.', '#EF4444');
 e.currentTarget.disabled = false;
 e.currentTarget.innerHTML = 'Vincularme a esta Pantalla';
            }
          });
        });
      }
    } catch (err) {
 availableDevicesList.innerHTML = '<div style="color:#EF4444;text-align:center;padding:20px;">Error al cargar las pantallas disponibles.</div>';
    }
  }

  // ================= PANEL DE USUARIO ANUNCIANTE (PONER PUBLICIDAD) =================
 const userPortalAdsContainer = document.getElementById('user-portal-ads-container');
 const userPortalTvSwitcher = document.getElementById('user-portal-tv-switcher');
 const userPortalTvName = document.getElementById('user-portal-tv-name');
 const userPortalTvLocation = document.getElementById('user-portal-tv-location');
 const userPortalTvTariff = document.getElementById('user-portal-tv-tariff');
 const userPortalTvSlots = document.getElementById('user-portal-tv-slots');
 const btnUserOpenUpload = document.getElementById('btn-user-open-upload');
 const btnUserOpenCatalog = document.getElementById('btn-user-open-catalog');
 const btnRefreshUserAds = document.getElementById('btn-refresh-user-ads');

  // ================= IMPORTACIÓN DE CARRITO DESDE LANDING (zm_cart) =================
 const LANDING_CART_KEY = 'zm_cart';
 const LANDING_SCREEN_KEYWORDS = {
    'p-univ': /universitaria/i,
    'p-centro': /parque|centro/i,
    'p-lourdes': /lourdes/i,
    'p-puerta': /puerta/i,
    'p-mall': /mall|valle/i,
    'p-terminal': /terminal/i
  };
 const LANDING_ITEM_LABELS = {
    'p-univ': 'Pantalla Av. Universitaria',
    'p-centro': 'Pantalla Parque Central',
    'p-lourdes': 'Pantalla Calle Lourdes',
    'p-puerta': 'Pantalla Puerta de la Ciudad',
    'p-mall': 'Pantalla Mall del Valle',
    'p-terminal': 'Pantalla Terminal Terrestre',
    'led-ext': 'LED exterior',
    'led-int': 'LED interior',
    'circuito': 'Circuito completo',
    'totem': 'Tótem LED',
    'valla': 'Valla tradicional',
    'hibrida': 'Valla híbrida',
    'paradero': 'Paraderos',
    'mural': 'Murales',
    'diseno': 'Diseño de anuncio',
    'motion': 'Animación',
    'video': 'Video corto',
    'integral': 'Campaña integral'
  };

 function screenMatchesCartId(screen, cartId) {
 const rx = LANDING_SCREEN_KEYWORDS[cartId];
 if (!rx || !screen) return false;
 return rx.test(`${screen.name || ''} ${screen.location || ''}`);
  }

 function getLandingCart() {
 try {
 const raw = localStorage.getItem(LANDING_CART_KEY);
 if (!raw) return null;
 const parsed = JSON.parse(raw);
 if (!parsed || !Array.isArray(parsed.cart) || parsed.cart.length === 0) return null;
 const weeksMap = parsed.W && typeof parsed.W === 'object' ? parsed.W : {};
 const items = parsed.cart.map(id => ({
 id,
 label: LANDING_ITEM_LABELS[id] || id,
 weeks: Math.max(1, parseInt(weeksMap[id], 10) || 1)
      }));
 return { items, weeksMap };
    } catch (e) {
 return null;
    }
  }

 // ===== Carrito en la barra superior (solo anunciante) =====
 const LANDING_PRICES = {'p-univ':60,'p-centro':70,'p-lourdes':55,'p-puerta':70,'p-mall':65,'p-terminal':55,'led-ext':70,'led-int':50,'circuito':300,'totem':40,'valla':150,'hibrida':200,'paradero':45,'mural':250,'diseno':40,'motion':80,'video':150,'integral':450};
 const LANDING_ONCE = new Set(['mural','diseno','motion','video','integral']);
 const tbMoney = n => 'US$' + Number(n || 0).toFixed(2);
 function setLandingCart(cart, W) {
 try {
 if (!cart.length) localStorage.removeItem(LANDING_CART_KEY);
 else localStorage.setItem(LANDING_CART_KEY, JSON.stringify({ cart, W }));
    } catch (e) {}
  }
 function renderTopbarCart() {
 const wrap = document.getElementById('tb-cart-wrap');
 const nEl = document.getElementById('tb-cart-n');
 if (!wrap || !nEl) return;
 const isClient = currentUser && currentUser.role !== 'ADMIN';
 wrap.style.display = isClient ? '' : 'none';
 if (!isClient) return;
 const cartData = getLandingCart();
 const n = cartData ? cartData.items.length : 0;
 nEl.textContent = n;
 nEl.style.display = n ? '' : 'none';
 const nb = document.getElementById('badge-user-cart'); if (nb) { nb.textContent = n; nb.style.display = n ? '' : 'none'; }
  }
 const LC_IMG = {'p-univ':['zm_av_universitaria.jpg','50% 28%'],'p-centro':['pantalla_centro_loja.jpg','50% 45%'],'p-lourdes':['pantalla_calle_lourdes.jpg'],'p-puerta':['zm_puerta.jpg','50% 64%',1],'p-mall':['promo_retail.jpg','50% 40%'],'p-terminal':['promo_tech.jpg'],'led-ext':['pantalla_centro_loja.jpg'],'led-int':['promo_retail.jpg'],'circuito':['pantalla_calle_lourdes.jpg'],'diseno':['promo_food.jpg'],'motion':['promo_tech.jpg'],'video':['promo_retail.jpg'],'integral':['promo_food.jpg']};
 const LC_META = {'p-univ':['Eje comercial','24/7','Pantalla LED'],'p-centro':['Centro histórico','+52.000 personas al día','65"'],'p-lourdes':['Distrito gourmet','+28.000 personas al día','65" Full HD'],'p-puerta':['Ingreso norte','+48.000 vehículos al día','75"'],'p-mall':['Zona norte · Valle','+48.000 visitas al día','75"'],'p-terminal':['Hub de tránsito','+31.000 personas al día','24/7']};
 const LC_TYPE = {'led-ext':'Pantallas LED','led-int':'Pantallas LED','circuito':'Pantallas LED','totem':'Pantallas LED','valla':'Vallas y paraderos','hibrida':'Vallas y paraderos','paradero':'Vallas y paraderos','mural':'Murales','diseno':'Branding','motion':'Branding','video':'Branding','integral':'Branding'};
 const LC_TRASH = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14"/></svg>';
 function renderUserCartView() {
 const box = document.getElementById('user-cart-view');
 if (!box) return;
 renderTopbarCart();
 const cartData = getLandingCart();
 const items = cartData ? cartData.items : [];
 if (!items.length) {
 box.innerHTML = `
        <div class="qempty">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M3 4h2l2.2 11.2a1.6 1.6 0 001.6 1.3h8.4a1.6 1.6 0 001.6-1.2L20.5 8H6.2"/><circle cx="9.5" cy="20" r="1.3"/><circle cx="17" cy="20" r="1.3"/></svg>
          <h4>Tu carrito está vacío</h4>
          <p>Agrega pantallas o servicios desde la web y aparecerán aquí.</p>
          <a class="btn btn-primary"href="/#pantallas">Ver pantallas</a>
        </div>`;
 return;
    }
 let total = 0;
 const rows = items.map(ci => {
 const once = LANDING_ONCE.has(ci.id);
 const unit = LANDING_PRICES[ci.id] || 0;
 const w = ci.weeks;
 const sub = unit * w;
 total += sub;
 const im = LC_IMG[ci.id];
 const img = im ? `<img src="/landing/assets/${im[0]}" alt="" style="object-position:${im[1] || '50% 50%'};object-fit:${im[2] ? 'contain' : 'cover'}">` : '';
 const m = LC_META[ci.id];
 const meta = m ? `<b>Zona:</b> ${m[0]} · <b>Audiencia:</b> ${m[1]} · <b>Pantalla:</b> ${m[2]}` : `<b>Tipo:</b> ${LC_TYPE[ci.id] || 'Servicio'}`;
 const linked = devices.find(d => screenMatchesCartId(d, ci.id));
 const lbl = once ? (w > 1 ? 'unidades' : 'unidad') : (w > 1 ? 'semanas' : 'semana');
 return `<div class="uc-row" data-id="${escapeHtml(ci.id)}">
          <div class="uc-im">${img}</div>
          <div class="uc-info">
            <h4>${escapeHtml(ci.label)}</h4>
            <span class="uc-ok">${linked ? 'Ya vinculada a tu cuenta' : 'Disponible para tu campaña'}</span>
            <div class="uc-meta">${meta}</div>
            <div class="uc-act">
              <span class="uc-qty"><button type="button" data-uc="dec" aria-label="${w > 1 ? 'Uno menos' : 'Quitar'}">${w > 1 ? '−' : LC_TRASH}</button><span title="${lbl}">${w}</span><button type="button" data-uc="inc" aria-label="Uno más">+</button></span>
              ${w > 1 ? `<button type="button" class="uc-del" data-uc="del" aria-label="Quitar" title="Quitar">${LC_TRASH}</button>` : ''}
              <span class="uc-lbl">${w} ${lbl}</span>
            </div>
          </div>
          <div class="uc-pr">${tbMoney(sub)}<small>${once ? (w > 1 ? tbMoney(unit) + ' c/u' : '') : tbMoney(unit) + ' / semana'}</small></div>
        </div>`;
    }).join('');
 const lblSub = `Subtotal (${items.length} ${items.length > 1 ? 'espacios' : 'espacio'}):`;
 box.innerHTML = `
      <section class="uc-box">
        <div class="uc-h"><div><h2>Carrito</h2><small>${items.length} ${items.length > 1 ? 'elementos' : 'elemento'} traídos desde la web</small></div><span>Precio</span></div>
        ${rows}
        <div class="uc-subt">${lblSub} <b>${tbMoney(total)}</b></div>
      </section>
      <aside class="uc-side">
        <div class="uc-card">
          <div class="uc-stot"><span>${lblSub}</span><b>${tbMoney(total)}</b></div>
          <div id="uc-pay">
            <button type="button" class="btn btn-primary" id="uc-topay">Pagar</button>
          </div>
        </div>
        <div class="uc-card uc-next">
          <h4>Así sigue tu campaña</h4>
          <ol>
            <li><i>1</i><div><b>Confirma y paga</b><small>Con tarjeta o transferencia</small></div></li>
            <li><i>2</i><div><b>Sube tu anuncio</b><small>Foto, video o GIF</small></div></li>
            <li><i>3</i><div><b>Lo revisamos</b><small>En menos de 24 horas</small></div></li>
            <li><i>4</i><div><b>Sale al aire</b><small>Y ves cuántas veces se emitió</small></div></li>
          </ol>
        </div>
        <p class="uc-note">*Precios referenciales. La disponibilidad de cada pantalla se confirma al revisar tu publicidad.</p>
      </aside>`;
 box.querySelectorAll('[data-uc]').forEach(b => b.addEventListener('click', () => {
 const id = b.closest('.uc-row').getAttribute('data-id');
 const cd = getLandingCart(); if (!cd) return;
 let cart = cd.items.map(x => x.id); const W = Object.assign({}, cd.weeksMap);
 const cur = Math.max(1, parseInt(W[id], 10) || 1);
 const act = b.getAttribute('data-uc');
 if (act === 'inc') W[id] = Math.min(52, cur + 1);
 else if (act === 'dec' && cur > 1) W[id] = cur - 1;
 else { cart = cart.filter(x => x !== id); delete W[id]; }
 setLandingCart(cart, W);
 renderUserCartView();
    }));
 const tp = document.getElementById('uc-topay');
 if (tp) tp.addEventListener('click', () => openUserCheckout(items, total));
 const cl = document.getElementById('uc-clear'); if (cl) cl.addEventListener('click', () => { setLandingCart([], {}); renderUserCartView(); showToast('Carrito vaciado.', '#64748B'); });
  }
 function openUserCheckout(items, total) {
 const box = document.getElementById('uc-pay');
 if (!box) return;
 const u = currentUser || {};
 box.innerHTML = `
      <div class="uc-co">
        <h4>Método de pago</h4>
        <label class="uc-opt"><input type="radio" name="uc-method" value="Tarjeta de crédito o débito" checked><span><b>Tarjeta de crédito o débito</b><small>Visa, Mastercard, Diners</small></span></label>
        <label class="uc-opt"><input type="radio" name="uc-method" value="Transferencia bancaria"><span><b>Transferencia bancaria</b><small>Te enviamos los datos de la cuenta</small></span></label>
        <h4>Tus datos de contacto</h4>
        <input class="uc-in" id="uc-email" type="email" placeholder="Correo electrónico" value="${escapeHtml(u.email || '')}">
        <input class="uc-in" id="uc-phone" type="tel" placeholder="Celular" value="${escapeHtml(u.phone || '')}">
        <p class="uc-err" id="uc-err" hidden></p>
        <button type="button" class="btn btn-primary" id="uc-confirm">Confirmar pedido</button>
        <button type="button" class="uc-clear uc-back" id="uc-back">Volver</button>
      </div>`;
 document.getElementById('uc-back').addEventListener('click', renderUserCartView);
 document.getElementById('uc-confirm').addEventListener('click', async (ev) => {
 const btn = ev.currentTarget;
 const email = document.getElementById('uc-email').value.trim();
 const phone = document.getElementById('uc-phone').value.trim();
 const method = (box.querySelector('input[name="uc-method"]:checked') || {}).value || '';
 const err = document.getElementById('uc-err');
 if (!/^\S+@\S+\.\S+$/.test(email) || !phone) { err.textContent = 'Escribe un correo válido y tu celular.'; err.hidden = false; return; }
 err.hidden = true;
 btn.disabled = true; btn.textContent = 'Enviando...';
 const detalle = items.map(ci => `- ${ci.label}: ${ci.weeks} ${LANDING_ONCE.has(ci.id) ? (ci.weeks > 1 ? 'unidades' : 'unidad') : (ci.weeks > 1 ? 'semanas' : 'semana')} (${tbMoney((LANDING_PRICES[ci.id] || 0) * ci.weeks)})`).join('\n');
 try {
 const res = await fetch('/api/v1/public/quotes', {
 method: 'POST',
 headers: { 'Content-Type': 'application/json' },
 body: JSON.stringify({
 nombre: u.name || u.username || 'Anunciante',
 empresa: u.company || '',
 email, telefono: phone,
 servicios: ['Pedido desde el panel', `Pago: ${method}`],
 mensaje: `Pedido del usuario anunciante "${u.username || ''}".\nMétodo de pago: ${method}.\nTotal referencial: ${tbMoney(total)}\n${detalle}`,
 cartItems: items.map(ci => ({ id: ci.id, name: ci.label, weeks: ci.weeks })),
 cartWeeks: (getLandingCart() || {}).weeksMap || {}
          })
        });
 const d = await res.json().catch(() => ({}));
 if (!res.ok || !d.success) throw new Error(d.error || 'No se pudo enviar el pedido.');
 box.innerHTML = `
          <div class="uc-done">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M8 12.5l2.5 2.5L16 9.5"/></svg>
            <b>Pedido enviado</b>
            <small>Te escribiremos a ${escapeHtml(email)} con los pasos para completar el pago (${escapeHtml(method.toLowerCase())}).</small>
          </div>`;
 showToast('Pedido enviado. Te contactaremos para completar el pago.', '#10B981');
      } catch (e) {
 err.textContent = e.message || 'No se pudo enviar el pedido. Intenta de nuevo.'; err.hidden = false;
 btn.disabled = false; btn.textContent = `Confirmar pedido`;
      }
    });
  }
 (function initTopbarCart() {
 const btn = document.getElementById('tb-cart-btn');
 if (btn) btn.addEventListener('click', () => switchView('user-cart'));
  })();

 function renderLandingCartBanner() {
 renderTopbarCart();
 const banner = document.getElementById('user-cart-import-banner');
 if (!banner) return;
 const cartData = getLandingCart();
 if (!cartData) {
 banner.style.display = 'none';
 banner.innerHTML = '';
 return;
    }

 const matchedLinked = [];
 cartData.items.forEach(ci => {
 const found = devices.find(d => screenMatchesCartId(d, ci.id));
 if (found && !matchedLinked.some(m => m.id === found.id)) {
 matchedLinked.push(found);
      }
    });

 if (matchedLinked.length > 0 && (!currentSelectedTvId || !matchedLinked.some(m => m.id === currentSelectedTvId))) {
 currentSelectedTvId = matchedLinked[0].id;
    }

 const chipsHtml = cartData.items.map(ci => {
 const linkedTv = devices.find(d => screenMatchesCartId(d, ci.id));
 const badge = linkedTv ? ` <span style="color: #047857;font-weight:700;">(✓ ${linkedTv.name})</span>` : '';
 return `<span style="display:inline-flex;align-items:center;gap:6px;padding:6px 11px;border-radius:8px;background:#FFFFFF;border:1.5px solid #FF8A1F;color:#0A0B0E;font-size:0.82rem;"> <strong>${ci.label}</strong> · ${ci.weeks} sem.${badge}</span>`;
    }).join('');

 banner.style.display = 'block';
 banner.innerHTML = `
      <div style="background:linear-gradient(135deg, #FFF4ED, #FFFFFF); border:1px solid rgba(255, 138, 31,0.4); border-radius:14px; padding:16px 18px; display:flex; flex-direction:column; gap:12px;">
        <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:12px; flex-wrap:wrap;">
          <div>
            <div style="font-size:0.75rem; text-transform:uppercase; letter-spacing:0.06em; color: #C2410C; font-weight:700;"> Selección importada desde la web</div>
            <div style="font-size:0.95rem; color: #0A0B0E; font-weight:600; margin-top:2px;">
              ${matchedLinked.length > 0
                ? `Preseleccionamos "${matchedLinked[0].name}"para tu campaña.`
                : 'Elige o vincúlate a las pantallas disponibles del catálogo para subir tu anuncio.'}
            </div>
          </div>
          <div style="display:flex; gap:8px; align-items:center; flex-wrap:wrap;">
            <button type="button"class="btn btn-primary"id="btn-cart-open-catalog"style="padding:7px 14px; font-size:0.82rem;"> Ver en Catálogo</button>
            <button type="button"class="btn btn-secondary"id="btn-cart-dismiss"style="padding:7px 12px; font-size:0.82rem;">✕ Descartar</button>
          </div>
        </div>
        <div style="display:flex; gap:8px; flex-wrap:wrap;">${chipsHtml}</div>
      </div>
    `;

 const btnCat = document.getElementById('btn-cart-open-catalog');
 if (btnCat) btnCat.addEventListener('click', openAvailableDevicesCatalog);
 const btnDis = document.getElementById('btn-cart-dismiss');
 if (btnDis) {
 btnDis.addEventListener('click', () => {
 localStorage.removeItem(LANDING_CART_KEY);
 renderLandingCartBanner();
 showToast('Selección de carrito descartada.', '#64748B');
      });
    }
  }

 function renderUserPortal() {
 if (!userPortalAdsContainer) return;

 renderLandingCartBanner();

    // Selector horizontal de pantallas si el usuario tiene más de 1 pantalla vinculada
 if (devices.length > 1) {
 if (userPortalTvSwitcher) {
 userPortalTvSwitcher.style.display = 'flex';
 userPortalTvSwitcher.innerHTML = '';
 devices.forEach(dev => {
 const chip = document.createElement('button');
 chip.className = `tv-switcher-chip ${dev.id === currentSelectedTvId ? 'active' : ''}`;
 chip.innerHTML = `${dev.name}`;
 chip.addEventListener('click', () => {
 currentSelectedTvId = dev.id;
 renderUserPortal();
          });
 userPortalTvSwitcher.appendChild(chip);
        });

        // Chip para vincular otra pantalla adicional
 const addChip = document.createElement('button');
 addChip.className = 'tv-switcher-chip chip-add-new';
 addChip.innerHTML = 'Vincular otra pantalla';
 addChip.addEventListener('click', openAvailableDevicesCatalog);
 userPortalTvSwitcher.appendChild(addChip);
      }
    } else {
 if (userPortalTvSwitcher) userPortalTvSwitcher.style.display = 'none';
    }

    // Identificar el televisor activo
 let myDevice = devices.find(d => d.id === currentSelectedTvId);
 if (!myDevice && devices.length > 0) {
 myDevice = devices[0];
 currentSelectedTvId = myDevice.id;
    }

 if (!myDevice) {
 if (userPortalTvName) userPortalTvName.textContent = 'Ninguna pantalla vinculada';
 if (userPortalTvLocation) userPortalTvLocation.textContent = 'Vincúlate a un televisor para comenzar a proyectar tus anuncios.';
 if (userPortalTvTariff) userPortalTvTariff.textContent = 'Tarifas según pantalla';
 if (userPortalTvSlots) userPortalTvSlots.textContent = 'Elige un cupo';
 { const ch = document.getElementById('user-portal-tv-chips'); if (ch) ch.style.display = 'none'; }
 { const st = document.getElementById('user-portal-tv-status'); if (st) st.style.display = 'none'; const oc = document.getElementById('btn-user-open-catalog'); if (oc) oc.textContent = 'Elegir una pantalla'; }
 userPortalAdsContainer.innerHTML = `
        <div class="qempty">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="4" width="20" height="13" rx="2"/><path d="M8 21h8M12 17v4"/></svg>
          <h4>Aún no tienes una pantalla</h4>
          <p>Elige una pantalla de nuestra red para ver su ubicación, tarifa y cupos, y empezar a subir tus fotos, videos o GIFs.</p>
          <button class="btn btn-primary"id="btn-user-catalog-empty">Elegir una pantalla</button>
        </div>
      `;
 const btnEmpty = document.getElementById('btn-user-catalog-empty');
 if (btnEmpty) btnEmpty.addEventListener('click', openAvailableDevicesCatalog);
 return;
    }

 if (userPortalTvName) userPortalTvName.textContent = myDevice.name;
 { const ch = document.getElementById('user-portal-tv-chips'); if (ch) ch.style.display = ''; }
 { const st = document.getElementById('user-portal-tv-status'); if (st) st.style.display = ''; const oc = document.getElementById('btn-user-open-catalog'); if (oc) oc.textContent = 'Vincularme a otra pantalla'; }
 if (userPortalTvLocation) userPortalTvLocation.textContent = `${myDevice.location || ''} · ${formatOrientationLabel(myDevice)}`;
 if (userPortalTvTariff) userPortalTvTariff.textContent = `Tarifa: ${myDevice.tariff || '$50.00 / mes'}`;
 const activeAdsCount = (myDevice.items || []).filter(x => x.isEnabled !== false && x.approvalStatus === 'APPROVED').length;
 if (userPortalTvSlots) userPortalTvSlots.textContent = `Cupos: ${activeAdsCount} / ${myDevice.maxSlots || 10} ocupados`;

    // FILTRO ESTRICTO: Cada usuario SOLO ve las publicidades que él mismo sube
 const allDeviceItems = myDevice.items || [];
 const items = allDeviceItems.filter(item => {
 if (!currentUser) return false;
 if (currentUser.role === 'ADMIN') return true;
 const uid = (currentUser.id || '').toLowerCase().trim();
 const uname = (currentUser.username || '').toLowerCase().trim();
 const ucomp = (currentUser.company || '').toLowerCase().trim();
 const uName = (currentUser.name || '').toLowerCase().trim();

 const itOwnerId = (item.ownerId || '').toLowerCase().trim();
 const itOwnerUser = (item.ownerUsername || '').toLowerCase().trim();
 const itClientName = (item.clientName || '').toLowerCase().trim();

 if (itOwnerId && (itOwnerId === uid || itOwnerId === uname)) return true;
 if (itOwnerUser && itOwnerUser === uname) return true;
 if (itClientName && (itClientName === uname || (ucomp && itClientName === ucomp) || (uName && itClientName === uName))) return true;
 return false;
    });

 userPortalAdsContainer.innerHTML = '';

 if (items.length === 0) {
 userPortalAdsContainer.innerHTML = `
        <div class="qempty">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="M17 8l-5-5-5 5"/><path d="M12 3v12"/></svg>
          <h4>Aún no subes publicidad aquí</h4>
          <p>Sube tu primera foto, video o GIF para que se vea en "${escapeHtml(myDevice.name)}".</p>
          <button class="btn btn-primary"id="btn-user-trigger-upload">Subir mi primera publicidad</button>
        </div>
      `;
 const triggerBtn = document.getElementById('btn-user-trigger-upload');
 if (triggerBtn && mediaFileInput) {
 triggerBtn.addEventListener('click', () => {
 currentSelectedTvId = myDevice.id;
 if (selectTargetTvModal) selectTargetTvModal.value = myDevice.id;
 mediaFileInput.click();
        });
      }
 return;
    }

 items.forEach(item => {
 const card = document.createElement('div');
 card.className = 'user-ad-card';

 let statusBadge = '';
 let statusDesc = '';
 if (item.approvalStatus === 'PENDING') {
 statusBadge = '<span class="user-ad-status-badge badge-status-pending">En revisión</span>';
 statusDesc = '<div class="uad-desc">Lo estamos revisando antes de ponerlo al aire.</div>';
      } else if (item.approvalStatus === 'REJECTED') {
 statusBadge = '<span class="user-ad-status-badge badge-status-rejected">Rechazado</span>';
 statusDesc = `<div class="uad-desc bad">Motivo: ${item.rejectionReason || 'Contenido no aprobado.'}</div>`;
      } else {
 statusBadge = item.isEnabled !== false
          ? '<span class="user-ad-status-badge badge-status-approved">Al aire</span>'
          : '<span class="user-ad-status-badge badge-status-paused">En pausa</span>';
 statusDesc = `<div class="uad-desc"><strong>${item.playCount || 0}</strong> veces al aire en esta pantalla</div>`;
      }

 const isVideo = item.mediaType === 'VIDEO' || (item.mimeType && item.mimeType.startsWith('video/'));
 const mediaHtml = isVideo
        ? `<video src="${item.remoteUrl || item.url}"muted style="width:100%;height:100%;object-fit:cover;"></video>`
        : `<img src="${item.remoteUrl || item.url}"alt="${item.title}"style="width:100%;height:100%;object-fit:cover;">`;

 card.innerHTML = `
        <div class="user-ad-card-preview">
          ${mediaHtml}
          <span style="position:absolute;bottom:8px;right:8px;background:rgba(0,0,0,0.8);color:#FFF;padding:2px 7px;border-radius:4px;font-size:0.72rem;font-family:var(--font-mono);">
             ${item.durationSeconds}s
          </span>
        </div>
        <div class="user-ad-card-body">
          <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px;">
            <h4 class="uad-t">${item.title}</h4>
            ${statusBadge}
          </div>
          ${statusDesc}
          ${item.validFrom || item.validTo ? `<div class="uad-date">Vigencia: ${item.validFrom || 'Inmediata'} al ${item.validTo || 'Indefinida'}</div>` : ''}
        </div>
        <div class="uad-foot">
          ${item.approvalStatus === 'APPROVED' ? `
            <button class="btn btn-secondary btn-user-toggle-pause"data-id="${item.id}"style="padding:6px 12px;font-size:0.8rem;">
              <span>${item.isEnabled !== false ? 'Pausar' : 'Activar'}</span>
            </button>
          ` : '<div></div>'}
          <button class="qc-del btn-user-delete-ad"data-id="${item.id}"data-title="${item.title}">
 Eliminar
          </button>
        </div>
      `;
 userPortalAdsContainer.appendChild(card);
    });

    // Eventos de pausar y eliminar en portal de usuario
 userPortalAdsContainer.querySelectorAll('.btn-user-toggle-pause').forEach(btn => {
 btn.addEventListener('click', async (e) => {
 const itemId = e.currentTarget.getAttribute('data-id');
 try {
 const res = await apiFetch('/api/v1/devices/toggle-block-ad', {
 method: 'POST',
 headers: { 'Content-Type': 'application/json' },
 body: JSON.stringify({ itemId, targetTvId: myDevice.id })
          });
 const resData = await res.json();
 if (resData.success) {
 showToast(`Estado de anuncio actualizado.`, '#10B981');
 await loadDevicesFromBackend();
 renderUserPortal();
          }
        } catch (err) {
 showToast('Error al actualizar anuncio.', '#EF4444');
        }
      });
    });

 userPortalAdsContainer.querySelectorAll('.btn-user-delete-ad').forEach(btn => {
 btn.addEventListener('click', async (e) => {
 const itemId = e.currentTarget.getAttribute('data-id');
 const title = e.currentTarget.getAttribute('data-title');
 if (confirm(`¿Estás seguro de que deseas eliminar tu publicidad "${title}"?`)) {
 try {
 const res = await apiFetch('/api/v1/devices/delete-ad', {
 method: 'POST',
 headers: { 'Content-Type': 'application/json' },
 body: JSON.stringify({ itemId, targetTvId: myDevice.id })
            });
 const resData = await res.json();
 if (resData.success) {
 showToast(` "${title}"eliminado.`, '#EF4444');
 await loadDevicesFromBackend();
 renderUserPortal();
            }
          } catch (err) {
 showToast('Error al eliminar anuncio.', '#EF4444');
          }
        }
      });
    });
  }

 if (btnUserOpenUpload && mediaFileInput) {
 btnUserOpenUpload.addEventListener('click', () => {
 if (selectTargetTvModal && currentSelectedTvId) {
 selectTargetTvModal.value = currentSelectedTvId;
      }
 mediaFileInput.click();
    });
  }

 if (btnUserOpenCatalog) {
 btnUserOpenCatalog.addEventListener('click', openAvailableDevicesCatalog);
  }

 if (btnRefreshUserAds) {
 btnRefreshUserAds.addEventListener('click', async () => {
 await loadDevicesFromBackend();
 renderUserPortal();
 showToast('Publicidades actualizadas.', '#10B981');
    });
  }

 async function checkAuthOnStartup() {
 try {
 const res = await apiFetch('/api/v1/admin/auth-status');
 const data = await res.json();
 if (data.isAuthenticated && data.user) {
 currentUser = data.user;
 applyUserRoleUI();
 await loadDevicesFromBackend();
 if (window.location.hash) {
 handleHash();
        } else {
 switchView(currentUser.role === 'ADMIN' ? 'devices' : 'user-portal');
        }
      } else {
 currentUser = null;
 localStorage.removeItem('0media_auth_token');
 // Sin sesión: el panel no se muestra, se vuelve a la landing (ahí está el login)
 window.location.replace('/');
 return;
      }
    } catch (e) {
 currentUser = null;
 localStorage.removeItem('0media_auth_token');
 window.location.replace('/');
    }
  }

  // ================= CONFIGURACIÓN DE PANTALLA Y TARIFAS (ADMIN) =================
 const deviceSettingsModal = document.getElementById('device-settings-modal');
 const btnCloseDeviceSettingsModal = document.getElementById('btn-close-device-settings-modal');
 const btnCancelDeviceSettings = document.getElementById('btn-cancel-device-settings');
 const formDeviceSettings = document.getElementById('form-device-settings');
 const editDeviceSettingsId = document.getElementById('edit-device-settings-id');
 const editDeviceName = document.getElementById('edit-device-name');
 const editDeviceLocation = document.getElementById('edit-device-location');
 const editDeviceTariff = document.getElementById('edit-device-tariff');
 const editDeviceMaxSlots = document.getElementById('edit-device-max-slots');
 const editDeviceOrientation = document.getElementById('edit-device-orientation');
 const editDeviceUser = document.getElementById('edit-device-user');
 const editDevicePass = document.getElementById('edit-device-pass');
 const editOperatingHoursEnabled = document.getElementById('edit-operating-hours-enabled');
 const editTurnOnTime = document.getElementById('edit-turn-on-time');
 const editTurnOffTime = document.getElementById('edit-turn-off-time');
 const editScheduleDays = document.getElementById('edit-schedule-days');
 const operatingHoursFields = document.getElementById('operating-hours-fields');

 if (editScheduleDays) {
 editScheduleDays.querySelectorAll('.day-chip').forEach(chip => {
 chip.addEventListener('click', () => {
 chip.classList.toggle('active');
      });
    });
  }

 if (editOperatingHoursEnabled && operatingHoursFields) {
 editOperatingHoursEnabled.addEventListener('change', () => {
 operatingHoursFields.style.opacity = editOperatingHoursEnabled.checked ? '1' : '0.45';
 operatingHoursFields.style.pointerEvents = editOperatingHoursEnabled.checked ? 'auto' : 'none';
    });
  }

 function openDeviceSettingsModal(dev) {
 if (!deviceSettingsModal || !dev) return;
 if (editDeviceSettingsId) editDeviceSettingsId.value = dev.id;
 if (editDeviceName) editDeviceName.value = dev.name || '';
 if (editDeviceLocation) editDeviceLocation.value = dev.location || '';
 if (editDeviceTariff) editDeviceTariff.value = dev.tariff || '$50.00 / mes';
 if (editDeviceMaxSlots) editDeviceMaxSlots.value = dev.maxSlots || 10;
 if (editDeviceOrientation) editDeviceOrientation.value = formatOrientationSelectValue(dev);
 if (editDeviceUser) editDeviceUser.value = dev.tvUser || '';
 if (editDevicePass) editDevicePass.value = '';

 const oh = dev.operatingHours || { enabled: false, turnOnTime: '08:00', turnOffTime: '22:00', activeDays: [1, 2, 3, 4, 5, 6, 7] };
 if (editOperatingHoursEnabled) {
 editOperatingHoursEnabled.checked = Boolean(oh.enabled);
 if (operatingHoursFields) {
 operatingHoursFields.style.opacity = oh.enabled ? '1' : '0.45';
 operatingHoursFields.style.pointerEvents = oh.enabled ? 'auto' : 'none';
      }
    }
 if (editTurnOnTime) editTurnOnTime.value = oh.turnOnTime || '08:00';
 if (editTurnOffTime) editTurnOffTime.value = oh.turnOffTime || '22:00';

 const activeDays = Array.isArray(oh.activeDays) && oh.activeDays.length > 0 ? oh.activeDays : [1, 2, 3, 4, 5, 6, 7];
 if (editScheduleDays) {
 editScheduleDays.querySelectorAll('.day-chip').forEach(chip => {
 const dayNum = parseInt(chip.getAttribute('data-day'), 10);
 if (activeDays.includes(dayNum)) {
 chip.classList.add('active');
        } else {
 chip.classList.remove('active');
        }
      });
    }

 deviceSettingsModal.classList.add('open');
  }

 function closeDeviceSettingsModal() {
 if (deviceSettingsModal) deviceSettingsModal.classList.remove('open');
  }

 if (btnCloseDeviceSettingsModal) btnCloseDeviceSettingsModal.addEventListener('click', closeDeviceSettingsModal);
 if (btnCancelDeviceSettings) btnCancelDeviceSettings.addEventListener('click', closeDeviceSettingsModal);

 if (formDeviceSettings) {
 formDeviceSettings.addEventListener('submit', async (e) => {
 e.preventDefault();
 const deviceId = editDeviceSettingsId ? editDeviceSettingsId.value : null;
 const name = (editDeviceName ? editDeviceName.value.trim() : '') || 'Pantalla TV';
 const location = (editDeviceLocation ? editDeviceLocation.value.trim() : '') || 'Ubicación';
 const tariff = (editDeviceTariff ? editDeviceTariff.value.trim() : '') || '$50.00 / mes';
 const maxSlots = (editDeviceMaxSlots ? parseInt(editDeviceMaxSlots.value) : 10) || 10;
 const oriData = parseOrientationSelectValue(editDeviceOrientation ? editDeviceOrientation.value : 'LANDSCAPE|0');
 const tvUser = editDeviceUser ? editDeviceUser.value.trim() : '';
 const tvPassword = editDevicePass ? editDevicePass.value : '';

 const activeDays = [];
 if (editScheduleDays) {
 editScheduleDays.querySelectorAll('.day-chip.active').forEach(c => {
 activeDays.push(parseInt(c.getAttribute('data-day'), 10));
        });
      }
 const operatingHours = {
 enabled: editOperatingHoursEnabled ? editOperatingHoursEnabled.checked : false,
 turnOnTime: editTurnOnTime ? editTurnOnTime.value : '08:00',
 turnOffTime: editTurnOffTime ? editTurnOffTime.value : '22:00',
 activeDays: activeDays.length > 0 ? activeDays : [1, 2, 3, 4, 5, 6, 7]
      };

 if (!deviceId) return;
 try {
 const res = await apiFetch('/api/v1/admin/update-device-settings', {
 method: 'POST',
 headers: { 'Content-Type': 'application/json' },
 body: JSON.stringify({ deviceId, name, location, tariff, maxSlots, orientation: oriData.orientation, rotationDegrees: oriData.rotationDegrees, tvUser, tvPassword, operatingHours })
        });
 const data = await res.json();
 if (data.success) {
 showToast(`Configuración y horario guardados para "${name}".`, '#10B981');
 closeDeviceSettingsModal();
 await loadDevicesFromBackend();
        } else {
 showToast(` ${data.error || 'Error al actualizar'}`, '#EF4444');
        }
      } catch (err) {
 showToast('Error al conectar con el servidor.', '#EF4444');
      }
    });
  }

  // ================= 11.5 PUBLICIDAD GENERAL DE ADMINISTRACIÓN =================
 const badgeGlobalAdsCount = document.getElementById('badge-global-ads-count');
 const globalAdsContainer = document.getElementById('global-ads-container');
 const globalAdsScreenCount = document.getElementById('global-ads-screen-count');
 const globalAdsTotalCount = document.getElementById('global-ads-total-count');
 const btnRefreshGlobalAds = document.getElementById('btn-refresh-global-ads');
 const formUploadGlobalAd = document.getElementById('form-upload-global-ad');
 const globalMediaFileInput = document.getElementById('global-media-file-input');
 const globalDropZoneUpload = document.getElementById('global-drop-zone-upload');
 const globalUploadPrompt = document.getElementById('global-upload-prompt');
 const globalUploadPreview = document.getElementById('global-upload-preview');
 const globalPreviewImg = document.getElementById('global-preview-img');
 const globalPreviewVid = document.getElementById('global-preview-vid');
 const btnRemoveGlobalPreview = document.getElementById('btn-remove-global-preview');
 const inputGlobalAdTitle = document.getElementById('input-global-ad-title');
 const inputGlobalAdDuration = document.getElementById('input-global-ad-duration');
 const globalDurationPresets = document.getElementById('global-duration-presets');
 const btnSubmitGlobalAd = document.getElementById('btn-submit-global-ad');
 const globalUploadTvCoverage = document.getElementById('global-upload-tv-coverage');
 const checkAllDevicesGlobal = document.getElementById('check-all-devices-global');
 const globalDevicesSelectorBar = document.getElementById('global-devices-selector-bar');
 const globalDevicesHelpText = document.getElementById('global-devices-help-text');

 let globalSelectedDeviceIds = new Set();
 let globalPendingFile = null;
 let globalPendingDataUrl = null;
 let globalDetectedType = 'IMAGE';
 let globalDetectedTag = 'FOTO 4K';

 function renderGlobalDevicesBar() {
 if (!globalDevicesSelectorBar) return;
 const pairedDevs = (devices || []).filter(d => d.isPaired);
 globalDevicesSelectorBar.innerHTML = '';

 if (pairedDevs.length === 0) {
 globalDevicesSelectorBar.innerHTML = `
        <div style="font-size: 0.8rem; color: var(--text-muted); padding: 8px 4px;">
 No hay televisores vinculados activos en este momento.
        </div>
      `;
 updateGlobalDevicesBarUI();
 return;
    }

 if (checkAllDevicesGlobal && checkAllDevicesGlobal.checked) {
 globalSelectedDeviceIds = new Set(pairedDevs.map(d => d.id));
    }

 pairedDevs.forEach(dev => {
 const chip = document.createElement('div');
 const isSelected = Boolean(checkAllDevicesGlobal && checkAllDevicesGlobal.checked) || globalSelectedDeviceIds.has(dev.id);
 chip.className = `global-device-chip ${isSelected ? 'selected' : ''}`;
 chip.setAttribute('data-device-id', dev.id);

 chip.innerHTML = `
        <div class="chip-check">${isSelected ? '✓' : ''}</div>
        <div class="chip-info">
          <span class="chip-name">${dev.name}</span>
          <span class="chip-loc">${dev.location || 'Pantalla TV'}</span>
        </div>
      `;

 chip.addEventListener('click', () => {
 if (checkAllDevicesGlobal && checkAllDevicesGlobal.checked) {
 checkAllDevicesGlobal.checked = false;
          // Al hacer clic en un dispositivo específico, se selecciona únicamente ese
 globalSelectedDeviceIds = new Set([dev.id]);
        } else {
 if (globalSelectedDeviceIds.has(dev.id)) {
 globalSelectedDeviceIds.delete(dev.id);
          } else {
 globalSelectedDeviceIds.add(dev.id);
          }
 if (globalSelectedDeviceIds.size === pairedDevs.length && pairedDevs.length > 0) {
 if (checkAllDevicesGlobal) checkAllDevicesGlobal.checked = true;
          }
        }
 updateGlobalDevicesBarUI();
      });

 globalDevicesSelectorBar.appendChild(chip);
    });

 updateGlobalDevicesBarUI();
  }

 function updateGlobalDevicesBarUI() {
 const pairedDevs = (devices || []).filter(d => d.isPaired);
 const isAll = Boolean(checkAllDevicesGlobal && checkAllDevicesGlobal.checked);

 if (globalDevicesSelectorBar) {
 globalDevicesSelectorBar.querySelectorAll('.global-device-chip').forEach(chip => {
 const devId = chip.getAttribute('data-device-id');
 const isSelected = isAll || globalSelectedDeviceIds.has(devId);
 if (isSelected) {
 chip.classList.add('selected');
 const checkEl = chip.querySelector('.chip-check');
 if (checkEl) checkEl.textContent = '✓';
        } else {
 chip.classList.remove('selected');
 const checkEl = chip.querySelector('.chip-check');
 if (checkEl) checkEl.textContent = '';
        }
      });
    }

    // Actualizar texto de cobertura
 if (globalUploadTvCoverage) {
 if (isAll) {
 globalUploadTvCoverage.textContent = `Todas las Pantallas Vinculadas (${pairedDevs.length} TVs)`;
 globalUploadTvCoverage.style.color = '#6EE7B7';
      } else if (globalSelectedDeviceIds.size > 0) {
 const selectedNames = pairedDevs.filter(d => globalSelectedDeviceIds.has(d.id)).map(d => d.name);
 const namesText = selectedNames.length <= 2 ? ` (${selectedNames.join(', ')})` : ` (${selectedNames.length} TVs)`;
 globalUploadTvCoverage.textContent = `${globalSelectedDeviceIds.size} de ${pairedDevs.length} Pantallas Seleccionadas${namesText}`;
 globalUploadTvCoverage.style.color = '#C2410C';
      } else {
 globalUploadTvCoverage.textContent = 'Ninguna pantalla seleccionada (elige al menos una)';
 globalUploadTvCoverage.style.color = '#FCA5A5';
      }
    }

    // Actualizar texto del botón de subida
 if (btnSubmitGlobalAd && !btnSubmitGlobalAd.disabled) {
 if (isAll) {
 btnSubmitGlobalAd.innerHTML = `Publicar en Todos los Dispositivos`;
      } else if (globalSelectedDeviceIds.size > 0) {
 btnSubmitGlobalAd.innerHTML = `Publicar en ${globalSelectedDeviceIds.size} Dispositivo(s) Seleccionado(s)`;
      } else {
 btnSubmitGlobalAd.innerHTML = `Selecciona al menos un dispositivo`;
      }
    }
  }

 if (checkAllDevicesGlobal) {
 checkAllDevicesGlobal.addEventListener('change', () => {
 const pairedDevs = (devices || []).filter(d => d.isPaired);
 if (checkAllDevicesGlobal.checked) {
 globalSelectedDeviceIds = new Set(pairedDevs.map(d => d.id));
      } else {
 globalSelectedDeviceIds.clear();
      }
 updateGlobalDevicesBarUI();
    });
  }

 function resetGlobalAdForm() {
 globalPendingFile = null;
 globalPendingDataUrl = null;
 if (inputGlobalAdTitle) inputGlobalAdTitle.value = '';
 if (globalMediaFileInput) globalMediaFileInput.value = '';
 if (globalUploadPreview) globalUploadPreview.style.display = 'none';
 if (globalUploadPrompt) globalUploadPrompt.style.display = 'block';
 if (globalPreviewImg) {
 globalPreviewImg.style.display = 'none';
 globalPreviewImg.src = '';
    }
 if (globalPreviewVid) {
 globalPreviewVid.style.display = 'none';
 globalPreviewVid.src = '';
    }
 if (inputGlobalAdDuration) inputGlobalAdDuration.value = '15';
 if (globalDurationPresets) {
 globalDurationPresets.querySelectorAll('.btn-time-pill').forEach(btn => {
 if (btn.getAttribute('data-dur') === '15') btn.classList.add('active');
 else btn.classList.remove('active');
      });
    }
 if (checkAllDevicesGlobal) checkAllDevicesGlobal.checked = true;
 globalSelectedDeviceIds.clear();
 renderGlobalDevicesBar();
  }

 function handleGlobalFileSelect(file) {
 if (!file) return;
 const isImage = file.type.startsWith('image/');
 const isVideo = file.type.startsWith('video/');
 if (!isImage && !isVideo) {
 showToast('Formato no compatible. Por favor sube una imagen, video MP4 o GIF animado.', '#EF4444');
 return;
    }

 globalPendingFile = file;
 const ext = file.name.split('.').pop().toLowerCase();
 if (file.type === 'image/gif' || ext === 'gif') {
 globalDetectedType = 'GIF';
 globalDetectedTag = 'GIF ANIMADO';
    } else if (isVideo || ext === 'mp4' || ext === 'webm') {
 globalDetectedType = 'VIDEO';
 globalDetectedTag = 'VIDEO MP4';
    } else {
 globalDetectedType = 'IMAGE';
 globalDetectedTag = ext === 'png' ? 'FOTO PNG' : 'FOTO 4K';
    }

 if (inputGlobalAdTitle && !inputGlobalAdTitle.value.trim()) {
 inputGlobalAdTitle.value = file.name.replace(/\.[^/.]+$/, "").replace(/[-_]/g, ' ');
    }

 const reader = new FileReader();
 reader.onload = (e) => {
 globalPendingDataUrl = e.target.result;
 if (globalUploadPrompt) globalUploadPrompt.style.display = 'none';
 if (globalUploadPreview) globalUploadPreview.style.display = 'block';

 if (globalDetectedType === 'VIDEO') {
 if (globalPreviewImg) globalPreviewImg.style.display = 'none';
 if (globalPreviewVid) {
 globalPreviewVid.style.display = 'block';
 globalPreviewVid.src = globalPendingDataUrl;
 globalPreviewVid.play().catch(() => { });
        }
      } else {
 if (globalPreviewVid) globalPreviewVid.style.display = 'none';
 if (globalPreviewImg) {
 globalPreviewImg.style.display = 'block';
 globalPreviewImg.src = globalPendingDataUrl;
        }
      }
    };
 reader.readAsDataURL(file);
  }

 if (globalDropZoneUpload) {
 globalDropZoneUpload.addEventListener('click', (e) => {
 if (e.target && e.target.id === 'btn-remove-global-preview') return;
 if (globalMediaFileInput) globalMediaFileInput.click();
    });

 globalDropZoneUpload.addEventListener('dragover', (e) => {
 e.preventDefault();
 globalDropZoneUpload.style.borderColor = '#FF8A1F';
 globalDropZoneUpload.style.background = 'rgba(255, 138, 31, 0.1)';
    });

 globalDropZoneUpload.addEventListener('dragleave', () => {
 globalDropZoneUpload.style.borderColor = 'rgba(255, 138, 31, 0.4)';
 globalDropZoneUpload.style.background = '#F4F3EF';
    });

 globalDropZoneUpload.addEventListener('drop', (e) => {
 e.preventDefault();
 globalDropZoneUpload.style.borderColor = 'rgba(255, 138, 31, 0.4)';
 globalDropZoneUpload.style.background = '#F4F3EF';
 if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
 handleGlobalFileSelect(e.dataTransfer.files[0]);
      }
    });
  }

 if (globalMediaFileInput) {
 globalMediaFileInput.addEventListener('change', (e) => {
 if (e.target.files && e.target.files.length > 0) {
 handleGlobalFileSelect(e.target.files[0]);
      }
    });
  }

 if (btnRemoveGlobalPreview) {
 btnRemoveGlobalPreview.addEventListener('click', (e) => {
 e.stopPropagation();
 resetGlobalAdForm();
    });
  }

 if (globalDurationPresets) {
 globalDurationPresets.querySelectorAll('.btn-time-pill').forEach(btn => {
 btn.addEventListener('click', () => {
 globalDurationPresets.querySelectorAll('.btn-time-pill').forEach(b => b.classList.remove('active'));
 btn.classList.add('active');
 const dur = btn.getAttribute('data-dur') || '15';
 if (inputGlobalAdDuration) inputGlobalAdDuration.value = dur;
      });
    });
  }

 if (formUploadGlobalAd) {
 formUploadGlobalAd.addEventListener('submit', async (e) => {
 e.preventDefault();
 if (!globalPendingDataUrl) {
 showToast('Por favor selecciona una imagen, video o GIF para publicar.', '#EF4444');
 return;
      }

 const pairedDevs = (devices || []).filter(d => d.isPaired);
 const isAll = Boolean(checkAllDevicesGlobal && checkAllDevicesGlobal.checked);
 if (!isAll && globalSelectedDeviceIds.size === 0) {
 showToast('Debes seleccionar al menos un televisor de destino o marcar "En todos los dispositivos".', '#EF4444');
 return;
      }

 const selectedIds = isAll ? ['ALL'] : Array.from(globalSelectedDeviceIds);
 const title = (inputGlobalAdTitle ? inputGlobalAdTitle.value.trim() : '') || 'Publicidad General 0Media';
 const duration = (inputGlobalAdDuration ? parseInt(inputGlobalAdDuration.value, 10) : 15) || 15;

 if (btnSubmitGlobalAd) {
 btnSubmitGlobalAd.disabled = true;
 btnSubmitGlobalAd.innerHTML = `Transmitiendo con prioridad...`;
      }

 try {
 const res = await apiFetch('/api/v1/devices/upload-ad', {
 method: 'POST',
 headers: { 'Content-Type': 'application/json' },
 body: JSON.stringify({
 title: title,
 durationSeconds: duration,
 targetTvId: isAll ? 'ALL' : (selectedIds.length === 1 ? selectedIds[0] : 'ALL'),
 targetTvIds: selectedIds,
 allDevices: isAll,
 isGlobal: isAll,
 isPriority: true,
 mediaType: globalDetectedType,
 mediaTag: globalDetectedTag,
 fileName: globalPendingFile ? globalPendingFile.name : 'publicidad_general.png',
 dataUrl: globalPendingDataUrl,
 clientName: 'Administrador (0Media)'
          })
        });

 const data = await res.json();
 if (data.success) {
 const successMsg = isAll
            ? `¡Publicidad General "${title}"transmitiéndose en TODOS los televisores!`
            : `¡Publicidad General "${title}"transmitiéndose en ${selectedIds.length} televisor(es) seleccionado(s)!`;
 showToast(successMsg, '#10B981');
 resetGlobalAdForm();
 await loadDevicesFromBackend();
 await loadAndRenderGlobalAds();
        } else {
 showToast(`Error: ${data.error || 'No se pudo subir la publicidad general.'}`, '#EF4444');
        }
      } catch (err) {
 showToast('Error al conectar con el servidor.', '#EF4444');
      } finally {
 if (btnSubmitGlobalAd) {
 btnSubmitGlobalAd.disabled = false;
 updateGlobalDevicesBarUI();
        }
      }
    });
  }

 if (btnRefreshGlobalAds) {
 btnRefreshGlobalAds.addEventListener('click', async () => {
 showToast('Actualizando estado de la red...', '#FF8A1F');
 await loadDevicesFromBackend();
 await loadAndRenderGlobalAds();
    });
  }

 async function loadAndRenderGlobalAds() {
 renderGlobalDevicesBar();
 if (!globalAdsContainer) return;

 let globalAds = [];
 let totalPaired = devices.filter(d => d.isPaired).length;

 try {
 const res = await apiFetch('/api/v1/admin/global-ads');
 const data = await res.json();
 if (data.success && Array.isArray(data.globalAds)) {
 globalAds = data.globalAds;
 if (data.totalPairedDevices !== undefined) totalPaired = data.totalPairedDevices;
      }
    } catch (e) {
      // Fallback local desde devices
 const seen = new Set();
 devices.forEach(d => {
        (d.items || []).forEach(it => {
 if ((it.isGlobal || it.ownerId === 'admin') && !seen.has(it.id)) {
 seen.add(it.id);
 globalAds.push({ ...it, activeDevicesCount: totalPaired, totalPairedDevices: totalPaired });
          }
        });
      });
    }

 if (globalAdsScreenCount) globalAdsScreenCount.textContent = totalPaired;
 if (globalAdsTotalCount) globalAdsTotalCount.textContent = globalAds.length;
 updateGlobalDevicesBarUI();

 if (badgeGlobalAdsCount) {
 if (globalAds.length > 0) {
 badgeGlobalAdsCount.textContent = globalAds.length;
 badgeGlobalAdsCount.style.display = 'inline-block';
      } else {
 badgeGlobalAdsCount.style.display = 'none';
      }
    }

 globalAdsContainer.innerHTML = '';

 if (globalAds.length === 0) {
 globalAdsContainer.innerHTML = `
        <div style="grid-column: 1 / -1; background: var(--bg-card); border: 1px dashed rgba(255, 138, 31, 0.3); border-radius: 14px; padding: 48px 20px; text-align: center;">
          <h4 style="color: #0A0B0E; font-size: 1.2rem; margin-bottom: 6px;">No hay Publicidades Generales activas</h4>
          <p style="color: var(--text-muted); font-size: 0.88rem; max-width: 520px; margin: 0 auto 16px;">
 Sube un video, foto o GIF en el formulario superior para emitirlo simultáneamente en todos los televisores vinculados con máxima prioridad.
          </p>
        </div>
      `;
 return;
    }

 globalAds.forEach(ad => {
 const card = document.createElement('div');
 card.className = 'global-ad-card';

 const isVideo = ad.mediaType === 'VIDEO' || (ad.mimeType && ad.mimeType.startsWith('video/')) || (ad.url && ad.url.endsWith('.mp4'));
 const mediaHtml = isVideo
        ? `<video src="${ad.url || ad.remoteUrl}"muted loop onmouseover="this.play()"onmouseout="this.pause()"playsinline></video>`
        : `<img src="${ad.url || ad.remoteUrl}"alt="${ad.title}"loading="lazy">`;

 const durationSec = ad.durationSeconds || 15;
 const isPaused = ad.isEnabled === false;

 card.innerHTML = `
        <div class="global-ad-card-preview">
          ${mediaHtml}
          <span style="position: absolute; top: 10px; left: 10px; background: rgba(0,0,0,0.8); color: #FFB366; padding: 3px 8px; border-radius: 6px; font-size: 0.72rem; font-weight: 700; border: 1px solid rgba(255,138,31,0.45);">
 Admin
          </span>
          <span style="position: absolute; top: 10px; right: 10px; background: rgba(16, 185, 129, 0.85); color: #FFF; padding: 3px 8px; border-radius: 6px; font-size: 0.72rem; font-weight: 700;">
 Prioridad #1
          </span>
          <span style="position: absolute; bottom: 10px; right: 10px; background: rgba(0,0,0,0.8); color: #FFF; padding: 3px 8px; border-radius: 6px; font-size: 0.72rem; font-family: var(--font-mono);">
            ${durationSec}s
          </span>
        </div>

        <div class="global-ad-card-body">
          <div style="display: flex; align-items: flex-start; justify-content: space-between; gap: 8px;">
            <h4 style="color: #0A0B0E; font-size: 1.05rem; margin: 0; line-height: 1.3;">${ad.title}</h4>
            <span style="font-size: 0.72rem; padding: 3px 8px; border-radius: 12px; font-weight: 700; ${isPaused ? 'background: #E1E0DA; color: #2E3038;' : 'background: #ECFDF5; color: #047857;'}">
              ${isPaused ? 'En Pausa' : 'Al Aire'}
            </span>
          </div>

          <div style="font-size: 0.82rem; color: var(--text-muted); display: flex; flex-direction: column; gap: 4px;">
            <div>Cobertura: <strong style="color: #047857;">${ad.isAllDevices || ad.activeDevicesCount >= totalPaired ? `Todas las Pantallas (${totalPaired} TVs)` : `${ad.activeDevicesCount} Pantalla(s)${ad.targetDeviceNames && ad.targetDeviceNames.length ? ' (' + ad.targetDeviceNames.join(', ') + ')' : ''}`}</strong></div>
            <div>Reproducción: <strong style="color: #B45309;">Al inicio del carrusel en cada TV</strong></div>
          </div>

          <!-- Modificar Duración Rápida -->
          <div style="margin-top: 4px;">
            <div style="font-size: 0.74rem; color: var(--text-muted); margin-bottom: 5px;">Duración en cada pantalla:</div>
            <div class="duration-preset-pills"style="gap: 6px;">
              <button type="button"class="btn-time-pill ${durationSec === 15 ? 'active' : ''} btn-change-global-dur"data-id="${ad.id}"data-dur="15">15 seg</button>
              <button type="button"class="btn-time-pill ${durationSec === 30 ? 'active' : ''} btn-change-global-dur"data-id="${ad.id}"data-dur="30">30 seg</button>
              <button type="button"class="btn-time-pill ${durationSec === 60 ? 'active' : ''} btn-change-global-dur"data-id="${ad.id}"data-dur="60">1 min</button>
            </div>
          </div>

          <div class="global-ad-actions-row">
            <button class="btn btn-secondary btn-toggle-global-ad"data-id="${ad.id}"data-enabled="${ad.isEnabled !== false}"style="flex: 1; padding: 7px 10px; font-size: 0.8rem; justify-content: center; gap: 6px;">
              ${isPaused ? 'Reanudar Red' : 'Pausar Red'}
            </button>
            <button class="btn btn-secondary btn-delete-global-ad"data-id="${ad.id}"data-title="${ad.title}"style="padding: 7px 12px; font-size: 0.8rem; border-color: rgba(239, 68, 68, 0.4); color: #EF4444;"title="Eliminar de todos los televisores">
              ${ZM_ICONS.trash}
            </button>
          </div>
        </div>
      `;

      // Event listeners para la tarjeta
 card.querySelectorAll('.btn-change-global-dur').forEach(btn => {
 btn.addEventListener('click', async () => {
 const newDur = parseInt(btn.getAttribute('data-dur'), 10);
 try {
 await apiFetch('/api/v1/devices/update-ad-duration', {
 method: 'POST',
 headers: { 'Content-Type': 'application/json' },
 body: JSON.stringify({ itemId: ad.id, durationSeconds: newDur, targetTvId: 'ALL' })
            });
 showToast(`Duración cambiada a ${newDur}s en toda la red de televisores.`, '#10B981');
 await loadDevicesFromBackend();
 await loadAndRenderGlobalAds();
          } catch (e) {
 showToast('No se pudo cambiar la duración.', '#EF4444');
          }
        });
      });

 const btnToggle = card.querySelector('.btn-toggle-global-ad');
 if (btnToggle) {
 btnToggle.addEventListener('click', async () => {
 try {
 const nextState = ad.isEnabled === false;
 await apiFetch('/api/v1/devices/toggle-block-ad', {
 method: 'POST',
 headers: { 'Content-Type': 'application/json' },
 body: JSON.stringify({ itemId: ad.id, isEnabled: nextState, targetTvId: 'ALL' })
            });
 showToast(`Publicidad ${nextState ? 'activada' : 'pausada'} en toda la red.`, '#FF8A1F');
 await loadDevicesFromBackend();
 await loadAndRenderGlobalAds();
          } catch (e) {
 showToast('Error al cambiar estado en la red.', '#EF4444');
          }
        });
      }

 const btnDelete = card.querySelector('.btn-delete-global-ad');
 if (btnDelete) {
 btnDelete.addEventListener('click', async () => {
 if (confirm(`¿Estás seguro de eliminar "${ad.title}"de TODOS los televisores vinculados?`)) {
 try {
 await apiFetch('/api/v1/devices/delete-ad', {
 method: 'POST',
 headers: { 'Content-Type': 'application/json' },
 body: JSON.stringify({ itemId: ad.id, targetTvId: 'ALL' })
              });
 showToast(` "${ad.title}"eliminado de toda la red.`, '#10B981');
 await loadDevicesFromBackend();
 await loadAndRenderGlobalAds();
            } catch (e) {
 showToast('Error al eliminar anuncio de la red.', '#EF4444');
            }
          }
        });
      }

 globalAdsContainer.appendChild(card);
    });
  }

  // ================= 11.5 BANDEJA DE COTIZACIONES (SOLO ADMIN) =================
 function escapeHtml(str) {
 return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

 const quotesContainer = document.getElementById('quotes-container');
 const badgeQuotesCount = document.getElementById('badge-quotes-count');
 const btnRefreshQuotes = document.getElementById('btn-refresh-quotes');

 if (btnRefreshQuotes) {
 btnRefreshQuotes.addEventListener('click', () => {
 loadAndRenderQuotes();
 showToast('Cotizaciones actualizadas.', '#10B981');
    });
  }

 async function loadAndRenderQuotes() {
 if (!currentUser || currentUser.role !== 'ADMIN') return;
 try {
 const res = await apiFetch('/api/v1/admin/quotes');
 const data = await res.json();
 if (!data.success) return;

 const list = Array.isArray(data.quotes) ? data.quotes : [];
 const pendingCount = Number(data.pendingCount || 0);

 if (badgeQuotesCount) {
 if (pendingCount > 0) {
 badgeQuotesCount.textContent = pendingCount;
 badgeQuotesCount.style.display = 'inline-block';
        } else {
 badgeQuotesCount.style.display = 'none';
        }
      }

 if (!quotesContainer) return;
 quotesContainer.innerHTML = '';

 const qsSet = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
 qsSet('qs-total', list.length);
 qsSet('qs-pending', list.filter(q => (q.status || 'PENDING') === 'PENDING').length);
 qsSet('qs-contacted', list.filter(q => q.status === 'CONTACTED').length);
 qsSet('qs-closed', list.filter(q => q.status === 'CLOSED').length);

 if (list.length === 0) {
 quotesContainer.innerHTML = `
          <div class="qempty">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M22 12h-6l-2 3h-4l-2-3H2"/><path d="M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z"/></svg>
            <h4>Aún no hay solicitudes</h4>
            <p>Cuando alguien llene el formulario de cotización en la landing, su solicitud aparecerá aquí.</p>
          </div>
        `;
 return;
      }

 const statusBadgeMap = {
 PENDING: { label: 'Pendiente', cls: 'pend' },
 CONTACTED: { label: 'Contactada', cls: 'cont' },
 CLOSED: { label: 'Cerrada', cls: 'done' }
      };

 list.forEach(q => {
 const st = statusBadgeMap[q.status] || statusBadgeMap.PENDING;
 const dateStr = q.createdAt ? new Date(q.createdAt).toLocaleString('es-EC', { dateStyle: 'medium', timeStyle: 'short' }) : '';
 const place = [q.ciudad, q.provincia].filter(Boolean).join(', ');
 const svcs = Array.isArray(q.servicios) && q.servicios.length ? q.servicios : [];
 const cart = Array.isArray(q.cartItems) ? q.cartItems : [];
 const ini = String(q.nombre || '?').trim().split(/\s+/).slice(0, 2).map(w => w[0] || '').join('').toUpperCase();

 const card = document.createElement('article');
 card.className = 'qcard';
 card.innerHTML = `
          <header class="qc-h">
            <span class="qc-av">${escapeHtml(ini)}</span>
            <div class="qc-who">
              <h4>${escapeHtml(q.nombre)}${q.empresa ? `<small>${escapeHtml(q.empresa)}</small>` : ''}</h4>
              <span class="qc-meta">${escapeHtml(dateStr)}${place ? ' · ' + escapeHtml(place) : ''}</span>
            </div>
            <span class="qc-st ${st.cls}">${st.label}</span>
          </header>
          <div class="qc-contact">
            <a href="mailto:${escapeHtml(q.email)}">${escapeHtml(q.email)}</a>
            ${q.telefono ? `<a href="tel:${escapeHtml(q.telefono)}">${escapeHtml(q.telefono)}</a>` : ''}
          </div>
          <div class="qc-tags">
            <span class="qc-lbl">Interés</span>
            ${svcs.length ? svcs.map(s => `<span class="qc-tag">${escapeHtml(s)}</span>`).join('') : '<span class="qc-none">Por definir</span>'}
          </div>
          ${cart.length ? `<div class="qc-tags"><span class="qc-lbl">Carrito</span>${cart.map(c => `<span class="qc-tag alt">${escapeHtml(c.name || c.id)} · ${c.weeks || 1} sem.</span>`).join('')}</div>` : ''}
          ${q.mensaje ? `<p class="qc-msg">${escapeHtml(q.mensaje)}</p>` : ''}
          <footer class="qc-act">
            ${q.status !== 'CONTACTED' ? `<button type="button"class="btn btn-secondary btn-quote-status"data-id="${q.id}"data-status="CONTACTED">Marcar contactada</button>` : ''}
            ${q.status !== 'CLOSED' ? `<button type="button"class="btn btn-primary btn-quote-status"data-id="${q.id}"data-status="CLOSED">Cerrar</button>` : ''}
            <button type="button"class="qc-del btn-quote-delete"data-id="${q.id}">Eliminar</button>
          </footer>
        `;
 quotesContainer.appendChild(card);
      });

 quotesContainer.querySelectorAll('.btn-quote-status').forEach(btn => {
 btn.addEventListener('click', async (e) => {
 const id = e.currentTarget.getAttribute('data-id');
 const status = e.currentTarget.getAttribute('data-status');
 try {
 const r = await apiFetch('/api/v1/admin/quotes/status', {
 method: 'POST',
 headers: { 'Content-Type': 'application/json' },
 body: JSON.stringify({ id, status })
            });
 const d = await r.json();
 if (d.success) {
 showToast('Estado de cotización actualizado.', '#10B981');
 loadAndRenderQuotes();
            }
          } catch (err) {
 showToast('Error al actualizar cotización.', '#EF4444');
          }
        });
      });

 quotesContainer.querySelectorAll('.btn-quote-delete').forEach(btn => {
 btn.addEventListener('click', async (e) => {
 const id = e.currentTarget.getAttribute('data-id');
 if (!confirm('¿Eliminar esta solicitud de cotización?')) return;
 try {
 const r = await apiFetch('/api/v1/admin/quotes/delete', {
 method: 'POST',
 headers: { 'Content-Type': 'application/json' },
 body: JSON.stringify({ id })
            });
 const d = await r.json();
 if (d.success) {
 showToast('Cotización eliminada.', '#64748B');
 loadAndRenderQuotes();
            }
          } catch (err) {
 showToast('Error al eliminar cotización.', '#EF4444');
          }
        });
      });
    } catch (err) {
 console.error('[QUOTES LOAD ERROR]:', err);
    }
  }

  // ================= 12. INICIALIZACIÓN COMPLETA =================
  // Reloj Maestro de Emisión DOOH
 const clockEl = document.getElementById('master-clock-time');
 if (clockEl) {
 const updateMasterClock = () => {
 const now = new Date();
 clockEl.textContent = now.toLocaleTimeString('es-EC', { hour12: false });
    };
 updateMasterClock();
 setInterval(updateMasterClock, 1000);
  }

  // 1. Inicializar UI base y comprobar autenticación en el servidor
 applyUserRoleUI();

  // 2. Comprobar autenticación en el servidor (sin asumir sesión activa previa)
 checkAuthOnStartup();

  // 3. Monitoreo periódico en segundo plano solo cuando haya un usuario autenticado
 setInterval(() => {
 if (currentUser) {
 loadDevicesFromBackend();
    }
  }, 3500);

});
