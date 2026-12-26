const EXERCISE_CATALOG = [
      { id: 'incline_db', name: 'Press Inclinado con Mancuernas', muscle: 'Pecho', equip: 'Mancuernas', prev: '22.5kg x 10', defaultKg: 22.5, defaultReps: 10 },
      { id: 'bench_bar', name: 'Press de Banca con Barra', muscle: 'Pecho', equip: 'Barra', prev: '70kg x 10', defaultKg: 70, defaultReps: 10 },
      { id: 'chest_fly', name: 'Aperturas en Máquina (Contractora)', muscle: 'Pecho', equip: 'Máquina', prev: '50kg x 12', defaultKg: 50, defaultReps: 12 },
      { id: 'cable_cross', name: 'Cruce de Poleas', muscle: 'Pecho', equip: 'Polea', prev: '20kg x 12', defaultKg: 20, defaultReps: 12 },
      { id: 'seated_row', name: 'Remo en Polea Baja (Gironda)', muscle: 'Espalda', equip: 'Polea', prev: '60kg x 10', defaultKg: 60, defaultReps: 10 },
      { id: 'lat_pull', name: 'Jalón al Pecho en Polea', muscle: 'Espalda', equip: 'Polea', prev: '60kg x 10', defaultKg: 60, defaultReps: 10 },
      { id: 'pull_ups', name: 'Dominadas (Pull-ups)', muscle: 'Espalda', equip: 'Peso Corporal', prev: '76kg x 10', defaultKg: 76, defaultReps: 10 },
      { id: 'bar_row', name: 'Remo con Barra', muscle: 'Espalda', equip: 'Barra', prev: '65kg x 8', defaultKg: 65, defaultReps: 8 },
      { id: 'rear_delt', name: 'Pájaros / Posterior en Máquina', muscle: 'Hombros', equip: 'Máquina', prev: '66kg x 10', defaultKg: 66, defaultReps: 10 },
      { id: 'shoulder_press', name: 'Press Militar con Mancuernas', muscle: 'Hombros', equip: 'Mancuernas', prev: '24kg x 10', defaultKg: 24, defaultReps: 10 },
      { id: 'lat_raise', name: 'Elevaciones Laterales', muscle: 'Hombros', equip: 'Mancuernas', prev: '12kg x 12', defaultKg: 12, defaultReps: 12 },
      { id: 'squat_bar', name: 'Sentadilla Libre con Barra', muscle: 'Piernas', equip: 'Barra', prev: '90kg x 8', defaultKg: 90, defaultReps: 8 },
      { id: 'bulgarian', name: 'Sentadilla Búlgara', muscle: 'Piernas', equip: 'Mancuernas', prev: '20kg x 10', defaultKg: 20, defaultReps: 10 },
      { id: 'leg_curl', name: 'Curl Femoral Sentado', muscle: 'Piernas', equip: 'Máquina', prev: '55kg x 12', defaultKg: 55, defaultReps: 12 },
      { id: 'leg_press', name: 'Prensa de Piernas 45º', muscle: 'Piernas', equip: 'Máquina', prev: '160kg x 10', defaultKg: 160, defaultReps: 10 },
      { id: 'calf_raise', name: 'Elevación de Gemelos', muscle: 'Piernas', equip: 'Máquina', prev: '50kg x 15', defaultKg: 50, defaultReps: 15 },
      { id: 'hammer_curl', name: 'Curl Martillo con Mancuernas', muscle: 'Brazos', equip: 'Mancuernas', prev: '16kg x 10', defaultKg: 16, defaultReps: 10 },
      { id: 'tricep_rope', name: 'Extensión de Tríceps en Polea', muscle: 'Brazos', equip: 'Polea', prev: '25kg x 12', defaultKg: 25, defaultReps: 12 },
      { id: 'bicep_bar', name: 'Curl de Bíceps con Barra Z', muscle: 'Brazos', equip: 'Barra Z', prev: '32.5kg x 10', defaultKg: 32.5, defaultReps: 10 },
      { id: 'bench_db', name: 'Press de Banca con Mancuernas', muscle: 'Pecho', equip: 'Mancuernas', prev: 'Sin historial', defaultKg: 0, defaultReps: 10 },
      { id: 'incline_bar', name: 'Press Inclinado con Barra', muscle: 'Pecho', equip: 'Barra', prev: 'Sin historial', defaultKg: 0, defaultReps: 10 },
      { id: 'chest_press_machine', name: 'Press de Pecho en Máquina', muscle: 'Pecho', equip: 'Máquina', prev: 'Sin historial', defaultKg: 0, defaultReps: 10 },
      { id: 'push_up', name: 'Flexiones', muscle: 'Pecho', equip: 'Peso Corporal', prev: 'Sin historial', defaultKg: 0, defaultReps: 10 },
      { id: 'low_cable_fly', name: 'Aperturas en Polea Baja', muscle: 'Pecho', equip: 'Polea', prev: 'Sin historial', defaultKg: 0, defaultReps: 10 },
      { id: 'one_arm_db_row', name: 'Remo con Mancuerna a una Mano', muscle: 'Espalda', equip: 'Mancuernas', prev: 'Sin historial', defaultKg: 0, defaultReps: 10 },
      { id: 'chest_supported_row', name: 'Remo con Pecho Apoyado', muscle: 'Espalda', equip: 'Máquina', prev: 'Sin historial', defaultKg: 0, defaultReps: 10 },
      { id: 'straight_arm_pulldown', name: 'Jalón con Brazos Rectos', muscle: 'Espalda', equip: 'Polea', prev: 'Sin historial', defaultKg: 0, defaultReps: 10 },
      { id: 'face_pull', name: 'Face Pull', muscle: 'Espalda', equip: 'Polea', prev: 'Sin historial', defaultKg: 0, defaultReps: 10 },
      { id: 'deadlift', name: 'Peso Muerto', muscle: 'Espalda', equip: 'Barra', prev: 'Sin historial', defaultKg: 0, defaultReps: 8 },
      { id: 'romanian_deadlift', name: 'Peso Muerto Rumano', muscle: 'Piernas', equip: 'Barra', prev: 'Sin historial', defaultKg: 0, defaultReps: 10 },
      { id: 'leg_extension', name: 'Extensión de Cuádriceps', muscle: 'Piernas', equip: 'Máquina', prev: 'Sin historial', defaultKg: 0, defaultReps: 12 },
      { id: 'hip_thrust', name: 'Hip Thrust', muscle: 'Piernas', equip: 'Barra', prev: 'Sin historial', defaultKg: 0, defaultReps: 10 },
      { id: 'goblet_squat', name: 'Sentadilla Goblet', muscle: 'Piernas', equip: 'Mancuernas', prev: 'Sin historial', defaultKg: 0, defaultReps: 10 },
      { id: 'hack_squat', name: 'Sentadilla Hack', muscle: 'Piernas', equip: 'Máquina', prev: 'Sin historial', defaultKg: 0, defaultReps: 10 },
      { id: 'adductor_machine', name: 'Aductores en Máquina', muscle: 'Piernas', equip: 'Máquina', prev: 'Sin historial', defaultKg: 0, defaultReps: 12 },
      { id: 'seated_calf_raise', name: 'Elevación de Gemelos Sentado', muscle: 'Piernas', equip: 'Máquina', prev: 'Sin historial', defaultKg: 0, defaultReps: 12 },
      { id: 'arnold_press', name: 'Press Arnold', muscle: 'Hombros', equip: 'Mancuernas', prev: 'Sin historial', defaultKg: 0, defaultReps: 10 },
      { id: 'front_raise', name: 'Elevaciones Frontales', muscle: 'Hombros', equip: 'Mancuernas', prev: 'Sin historial', defaultKg: 0, defaultReps: 12 },
      { id: 'cable_lateral_raise', name: 'Elevación Lateral en Polea', muscle: 'Hombros', equip: 'Polea', prev: 'Sin historial', defaultKg: 0, defaultReps: 12 },
      { id: 'preacher_curl', name: 'Curl Predicador', muscle: 'Brazos', equip: 'Máquina', prev: 'Sin historial', defaultKg: 0, defaultReps: 10 },
      { id: 'incline_db_curl', name: 'Curl Inclinado con Mancuernas', muscle: 'Brazos', equip: 'Mancuernas', prev: 'Sin historial', defaultKg: 0, defaultReps: 10 },
      { id: 'overhead_tricep_extension', name: 'Extensión de Tríceps sobre la Cabeza', muscle: 'Brazos', equip: 'Polea', prev: 'Sin historial', defaultKg: 0, defaultReps: 10 },
      { id: 'skull_crusher', name: 'Extensión de Tríceps Tumbado', muscle: 'Brazos', equip: 'Barra Z', prev: 'Sin historial', defaultKg: 0, defaultReps: 10 },
      { id: 'close_grip_bench', name: 'Press de Banca con Agarre Cerrado', muscle: 'Brazos', equip: 'Barra', prev: 'Sin historial', defaultKg: 0, defaultReps: 10 }
    ];

    function getRoundExerciseAvatar(muscle) {
      const colors = { Pecho: '#10b981', Espalda: '#3b82f6', Piernas: '#f59e0b', Hombros: '#8b5cf6', Brazos: '#ec4899' };
      const c = colors[muscle] || '#10b981';
      return `
        <div class="w-10 h-10 rounded-xl bg-slate-900 border border-slate-700 flex items-center justify-center shrink-0">
          <svg viewBox="0 0 40 40" class="w-6 h-6">
            <circle cx="20" cy="11" r="4" fill="#e2e8f0"/>
            <rect x="14" y="16" width="12" height="12" rx="3" fill="${c}"/>
            <line x1="8" y1="20" x2="32" y2="20" stroke="#94a3b8" stroke-width="3" stroke-linecap="round"/>
          </svg>
        </div>
      `;
    }

    function getAnatomyBodyMapSVG(activeMuscles = ['Pecho']) {
      const hasChest = activeMuscles.some(m => ['Pecho'].includes(m));
      const hasBack = activeMuscles.some(m => ['Espalda'].includes(m));
      const hasLegs = activeMuscles.some(m => ['Piernas'].includes(m));
      const hasShoulders = activeMuscles.some(m => ['Hombros'].includes(m));
      const hasArms = activeMuscles.some(m => ['Brazos', 'Hombros'].includes(m));
      const hi = '#10b981';
      const hi2 = '#06b6d4';
      const base = '#1e293b';
      const glow = (active, color='#10b981') => active ? color : base;
      return `
        <svg viewBox="0 0 90 155" class="w-full h-auto max-h-32" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <radialGradient id="chestGrad" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="${hasChest ? hi : base}"/><stop offset="100%" stop-color="${hasChest ? '#059669' : base}"/></radialGradient>
            <radialGradient id="armGrad" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="${hasArms ? hi2 : base}"/><stop offset="100%" stop-color="${hasArms ? '#0284c7' : base}"/></radialGradient>
            <radialGradient id="legGrad" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="${hasLegs ? '#f59e0b' : base}"/><stop offset="100%" stop-color="${hasLegs ? '#d97706' : base}"/></radialGradient>
          </defs>
          <!-- Cabeza -->
          <circle cx="45" cy="13" r="9" fill="#475569" stroke="#64748b" stroke-width="1"/>
          <!-- Cuello -->
          <rect x="41" y="22" width="8" height="6" rx="2" fill="#334155"/>
          <!-- Hombros -->
          <ellipse cx="28" cy="32" rx="8" ry="5" fill="${glow(hasShoulders, '#8b5cf6')}"/>
          <ellipse cx="62" cy="32" rx="8" ry="5" fill="${glow(hasShoulders, '#8b5cf6')}"/>
          <!-- Brazos superiores -->
          <rect x="18" y="30" width="9" height="26" rx="4" fill="url(#armGrad)"/>
          <rect x="63" y="30" width="9" height="26" rx="4" fill="url(#armGrad)"/>
          <!-- Brazos inferiores -->
          <rect x="17" y="57" width="8" height="22" rx="4" fill="${glow(hasArms, '#0ea5e9')}"/>
          <rect x="65" y="57" width="8" height="22" rx="4" fill="${glow(hasArms, '#0ea5e9')}"/>
          <!-- Torso pecho -->
          <rect x="30" y="27" width="30" height="20" rx="5" fill="url(#chestGrad)"/>
          <!-- Abs -->
          <rect x="33" y="48" width="24" height="22" rx="4" fill="${glow(hasBack && hasChest, '#0f766e')}" opacity="0.6"/>
          <!-- Línea central abs -->
          <line x1="45" y1="48" x2="45" y2="70" stroke="#0f172a" stroke-width="1.5" opacity="0.5"/>
          <!-- Cintura -->
          <rect x="33" y="70" width="24" height="8" rx="3" fill="#334155"/>
          <!-- Pierna izquierda cuadriceps -->
          <rect x="30" y="79" width="13" height="34" rx="6" fill="url(#legGrad)"/>
          <!-- Pierna derecha cuadriceps -->
          <rect x="47" y="79" width="13" height="34" rx="6" fill="url(#legGrad)"/>
          <!-- Espinillas -->
          <rect x="31" y="113" width="11" height="22" rx="5" fill="${glow(hasLegs, '#b45309')}"/>
          <rect x="48" y="113" width="11" height="22" rx="5" fill="${glow(hasLegs, '#b45309')}"/>
          <!-- Pies -->
          <ellipse cx="36" cy="136" rx="7" ry="4" fill="#1e293b"/>
          <ellipse cx="54" cy="136" rx="7" ry="4" fill="#1e293b"/>
          <!-- Indicadores brillantes si está activo -->
          ${hasChest ? '<circle cx="45" cy="36" r="3" fill="#10b981" opacity="0.8"><animate attributeName="opacity" values="0.4;1;0.4" dur="2s" repeatCount="indefinite"/></circle>' : ''}
          ${hasLegs ? '<circle cx="37" cy="96" r="2.5" fill="#f59e0b" opacity="0.8"><animate attributeName="opacity" values="0.4;1;0.4" dur="1.8s" repeatCount="indefinite"/></circle>' : ''}
          ${hasArms ? '<circle cx="23" cy="43" r="2" fill="#06b6d4" opacity="0.8"><animate attributeName="opacity" values="0.4;1;0.4" dur="1.5s" repeatCount="indefinite"/></circle>' : ''}
        </svg>
      `;
    }


    const SafeStorage = {
      get(k) { try { return localStorage.getItem(k); } catch(e) { return null; } },
      set(k, v) { try { localStorage.setItem(k, v); } catch(e) {} },
      remove(k) { try { localStorage.removeItem(k); } catch(e) {} }
    };

    const STORAGE_KEY = 'LIFEOS_PRO_V55_STUDIO';
    const USER_STORAGE_PREFIX = `${STORAGE_KEY}_USER_`;
    function getTodayISO() { return new Date().toISOString().split('T')[0]; }
    function getCareNotificationDate() {
      const date = new URLSearchParams(window.location.search).get('careDate');
      if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date)) return '';
      const parsed = new Date(`${date}T12:00:00`);
      const [year, month, day] = date.split('-').map(Number);
      return parsed.getFullYear() === year && parsed.getMonth() + 1 === month && parsed.getDate() === day
        ? date
        : '';
    }
    let currentDate = getCareNotificationDate() || getTodayISO();
    let currentAppMode = 'ALL';
    let currentActiveTab = 'home';
    let currentAuthSession = null;
    let dailyLogSaveTimer = null;
    let familyState = { household: null, members: [], preferences: null };
    let familyActivityFeed = [];
    let shoppingItemsRealtimeChannel = null;
    let shoppingItemsRealtimeUserId = null;
    let familyCareRealtimeChannel = null;
    let familyCareRealtimeUserId = null;

    let appState = {
      workoutCount: 0,
      profile: { weightKg: 76.5, heightCm: 178 },
      routines: [
        { id: 'pecho_esp', title: '🔥 Día de Pecho y Espalda', exerciseIds: ['incline_db', 'seated_row', 'lat_pull', 'chest_fly', 'rear_delt'] },
        { id: 'arm_day', title: '💪 Día de Brazo y Hombro', exerciseIds: ['hammer_curl', 'tricep_rope', 'shoulder_press', 'bicep_bar'] },
        { id: 'leg_day', title: '🦵 Día de Pierna Completa', exerciseIds: ['leg_curl', 'bulgarian', 'squat_bar', 'calf_raise'] }
      ],
      shoppingList: [],
      workoutFeed: [],
      days: {}
    };

    // IMPORTANTE: DÍA VACÍO SIEMPRE EMPIEZA EN 0 PASOS (CORREGIDO)
    function createEmptyDay() {
      return {
        turkeys: { fedMorning: false, morningTime: '', waterGiven: false, waterTime: '', fedEvening: false, eveningTime: '' },
        animalTasks: { pavos: {}, gatos: {} },
        careProfiles: [],
        studyMinutes: 0,
        carMinutes: 0,
        steps: 0,
        bikeKm: 0,
        bikeMinutes: 0,
        bikeRoutes: [], // Guarda { id, date, name, km, mins, avgSpeed, maxSpeed, segments: [{pts, color, speed}] }
        ghostMode: false,
        meals: [],
        expenses: [],
        mood: '😄',
        journal: ''
      };
    }

    function getDayData(dateStr = currentDate) {
      if (!appState.days[dateStr]) appState.days[dateStr] = createEmptyDay();
      return appState.days[dateStr];
    }

    function saveToStorage() {
      SafeStorage.set(getUserStorageKey(), JSON.stringify(appState));
      refreshCurrentActiveView();
      queueDailyLogSync();
    }

    const FAMILY_SHARING_OPTIONS = [
      ['workouts', 'Entrenamientos'],
      ['streaks', 'Rachas'],
      ['steps', 'Pasos'],
      ['challenges', 'Retos familiares'],
      ['bike_routes', 'Rutas GPS'],
      ['strength_progress', 'Progreso de fuerza'],
      ['care', 'Cuidados'],
      ['shopping', 'Lista de la compra'],
      ['journal', 'Diario'],
      ['expenses', 'Gastos']
    ];

    function setCarePushStatus(message, tone = 'info') {
      const status = document.getElementById('carePushStatus');
      if (!status) return;
      status.textContent = message;
      status.dataset.tone = tone;
    }

    function decodeVapidPublicKey(value) {
      const base64 = value.replace(/-/g, '+').replace(/_/g, '/');
      const padded = base64 + '='.repeat((4 - base64.length % 4) % 4);
      return Uint8Array.from(atob(padded), character => character.charCodeAt(0));
    }

    async function refreshCarePushControls() {
      const button = document.getElementById('carePushToggle');
      if (!button) return;
      button.disabled = true;
      button.dataset.subscribed = 'false';

      if (!currentAuthSession?.user) {
        button.textContent = 'Inicia sesión';
        setCarePushStatus('Inicia sesión para activar avisos familiares.');
        return;
      }
      if (!familyState.household) {
        button.textContent = 'Configura tu hogar';
        setCarePushStatus('Crea o únete a un hogar para recibir avisos de la familia.');
        return;
      }
      if (
        !window.isSecureContext
        || window.location.protocol === 'file:'
        || !('serviceWorker' in navigator)
        || !('PushManager' in window)
        || !('Notification' in window)
      ) {
        button.textContent = 'No disponible';
        setCarePushStatus('Las notificaciones requieren una web publicada con HTTPS y un navegador compatible.', 'error');
        return;
      }
      const isAppleMobile = /iPhone|iPad|iPod/i.test(navigator.userAgent)
        || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
      const isInstalled = navigator.standalone === true
        || window.matchMedia('(display-mode: standalone)').matches;
      if (isAppleMobile && !isInstalled) {
        button.textContent = 'Añadir a inicio';
        setCarePushStatus('En iPhone o iPad, añade primero LifeOS a la pantalla de inicio y ábrelo desde su icono.', 'error');
        return;
      }
      if (!(window.LIFEOS_PUSH_VAPID_PUBLIC_KEY || '').trim()) {
        button.textContent = 'Avisos no configurados';
        setCarePushStatus('Falta configurar la clave pública de notificaciones para este sitio.', 'error');
        return;
      }
      if (Notification.permission === 'denied') {
        button.textContent = 'Permiso bloqueado';
        setCarePushStatus('Activa las notificaciones de LifeOS desde los ajustes del navegador o del teléfono.', 'error');
        return;
      }

      try {
        const registration = await navigator.serviceWorker.register('./service-worker.js?v=20261203-1945', { scope: './' });
        const subscription = await registration.pushManager.getSubscription();
        button.dataset.subscribed = subscription ? 'true' : 'false';
        button.textContent = subscription ? 'Desactivar avisos' : 'Activar avisos familiares';
        button.disabled = false;
        if (subscription) {
          setCarePushStatus('Este dispositivo está preparado para recibir avisos cuando otro familiar complete una tarea.');
        } else {
          setCarePushStatus('Actívalos en cada móvil de la familia. No hace falta dejar LifeOS abierto.');
        }
      } catch (error) {
        console.error('Could not prepare family push notifications.', error);
        button.textContent = 'No disponible';
        setCarePushStatus(`No se pudo preparar este dispositivo: ${error.message}`, 'error');
      }
    }

    async function toggleCarePushNotifications() {
      const button = document.getElementById('carePushToggle');
      if (!button || button.disabled) return;

      const isSubscribed = button.dataset.subscribed === 'true';
      let permissionRequest = null;
      if (!isSubscribed && Notification.permission === 'default') {
        permissionRequest = Notification.requestPermission();
      }

      button.disabled = true;
      try {
        const registration = await navigator.serviceWorker.ready;
        const existingSubscription = await registration.pushManager.getSubscription();
        if (isSubscribed && existingSubscription) {
          const { error } = await lifeosSupabase.functions.invoke('family-care-push', {
            body: { action: 'unsubscribe', endpoint: existingSubscription.endpoint }
          });
          if (error) throw error;
          await existingSubscription.unsubscribe();
          setCarePushStatus('Avisos desactivados en este dispositivo.');
        } else {
          const permission = permissionRequest ? await permissionRequest : Notification.permission;
          if (permission !== 'granted') {
            setCarePushStatus('No se concedió permiso para mostrar notificaciones.', 'error');
            await refreshCarePushControls();
            return;
          }

          const publicKey = window.LIFEOS_PUSH_VAPID_PUBLIC_KEY.trim();
          const subscription = existingSubscription || await registration.pushManager.subscribe({
            userVisibleOnly: true,
            applicationServerKey: decodeVapidPublicKey(publicKey)
          });
          const { error } = await lifeosSupabase.functions.invoke('family-care-push', {
            body: { action: 'subscribe', subscription: subscription.toJSON() }
          });
          if (error) {
            if (!existingSubscription) await subscription.unsubscribe();
            throw error;
          }
          setCarePushStatus('Avisos familiares activados en este dispositivo.');
        }
      } catch (error) {
        console.error('Could not update family push subscription.', error);
        setCarePushStatus(`No se pudo cambiar la suscripción: ${error.message}`, 'error');
      } finally {
        await refreshCarePushControls();
      }
    }

    async function notifyFamilyCareTaskCompleted(taskId, taskDate) {
      try {
        const { data, error } = await lifeosSupabase.functions.invoke('family-care-push', {
          body: { action: 'task_completed', taskId, taskDate }
        });
        if (error) {
          console.error('Could not send family care notification.', error);
          setCarePushStatus(`La tarea se guardó, pero no se pudo enviar el aviso: ${error.message}`, 'error');
          return;
        }
        setCarePushStatus(data?.message || `Aviso enviado a ${data?.sent || 0} dispositivo(s).`, data?.sent ? 'info' : 'error');
      } catch (error) {
        console.error('Could not send family care notification.', error);
        setCarePushStatus(`La tarea se guardó, pero no se pudo enviar el aviso: ${error.message}`, 'error');
      }
    }

    function showFamilyFeedback(message, tone = 'info') {
      const box = document.getElementById('familyFeedback');
      if (!box) return;
      box.textContent = message;
      box.className = `rounded-xl p-3 text-xs leading-relaxed ${
        tone === 'error'
          ? 'bg-rose-500/10 border border-rose-500/30 text-rose-200'
          : 'bg-cyan-500/10 border border-cyan-500/30 text-cyan-200'
      }`;
    }

    function openFamilyModal() {
      if (!currentAuthSession?.user) {
        openAuthModal();
        return;
      }
      document.getElementById('familyModal')?.classList.replace('hidden', 'flex');
      loadFamilyState();
    }

    function closeFamilyModal() {
      document.getElementById('familyModal')?.classList.replace('flex', 'hidden');
    }

    function renderHomeFamilySummary() {
      const status = document.getElementById('homeFamilyStatus');
      const sub = document.getElementById('homeFamilySub');
      if (!status || !sub) return;
      if (!familyState.household) {
        status.textContent = 'Configura tu hogar';
        sub.textContent = 'Comparte solo lo que tú decidas';
        return;
      }
      status.textContent = `${familyState.household.name} · ${familyState.members.length} miembro${familyState.members.length === 1 ? '' : 's'}`;
      sub.textContent = 'Privacidad configurada por ti';
    }

    function renderFamilyActivityFeed() {
      const box = document.getElementById('familyActivityFeed');
      if (!box) return;
      if (!familyState.household) {
        box.innerHTML = '<p class="text-xs text-slate-500 italic">Crea o únete a un hogar para ver actividad familiar.</p>';
        return;
      }
      if (familyActivityFeed.length === 0) {
        box.innerHTML = '<p class="text-xs text-slate-500 italic">Todavía no hay actividad compartida por tu familia.</p>';
        return;
      }
      box.innerHTML = familyActivityFeed.map(activity => {
        const isWorkout = activity.activity_type === 'workout';
        const detail = activity.details || {};
        return `
          <div class="studio-card rounded-2xl p-3 flex items-center justify-between gap-3">
            <div class="min-w-0">
              <span class="text-[10px] font-bold uppercase ${isWorkout ? 'text-emerald-300' : 'text-cyan-300'}">${isWorkout ? '🏋️ Entrenamiento' : '🚴 Ruta en bici'}</span>
              <h4 class="text-xs font-extrabold text-white truncate">${activity.title}</h4>
              <p class="text-[10px] text-slate-400">${activity.display_name} · ${formatHumanDate(activity.activity_date)}</p>
              ${isWorkout && Array.isArray(detail.exercises) ? `
                <div class="mt-1 space-y-0.5">
                  ${detail.exercises.slice(0, 4).map(set => `<p class="text-[10px] text-slate-300 truncate">✓ ${set.name} · ${set.weight_kg}kg x ${set.reps}</p>`).join('')}
                </div>
              ` : ''}
            </div>
            <div class="text-right shrink-0">
              <strong class="block text-sm font-mono ${isWorkout ? 'text-emerald-300' : 'text-cyan-300'}">${isWorkout ? `${Number(activity.metric || 0).toLocaleString()} kg` : `${Number(activity.metric || 0).toFixed(1)} km`}</strong>
              <span class="text-[10px] text-slate-500">${Number(activity.duration_minutes || 0)} min${isWorkout && detail.sets_count ? ` · ${detail.sets_count} series` : ''}</span>
            </div>
          </div>
        `;
      }).join('');
    }

    async function loadFamilyActivityFeed() {
      if (!currentAuthSession?.user || !familyState.household) {
        familyActivityFeed = [];
        renderFamilyActivityFeed();
        return;
      }
      const { data, error } = await lifeosSupabase.rpc('get_household_activity_feed', { limit_count: 30 });
      if (error) {
        setAuthFeedback(`No se pudo cargar la actividad familiar: ${error.message}`, 'error', true);
        return;
      }
      familyActivityFeed = data || [];
      renderFamilyActivityFeed();
    }

    function renderFamilyOptions() {
      const box = document.getElementById('familySharingOptions');
      if (!box) return;
      const preferences = familyState.preferences || {};
      box.innerHTML = FAMILY_SHARING_OPTIONS.map(([key, label]) => `
        <label class="flex items-center justify-between gap-2 rounded-xl bg-slate-900 border border-slate-800 px-3 py-2 cursor-pointer">
          <span class="text-[11px] text-slate-200">${label}</span>
          <input type="checkbox" ${preferences[key] ? 'checked' : ''} onchange="updateFamilyPreference('${key}', this.checked)" class="accent-cyan-400">
        </label>
      `).join('');
    }

    async function loadFamilyState() {
      if (!currentAuthSession?.user) return;
      const userId = currentAuthSession.user.id;
      const { data: membership, error: membershipError } = await lifeosSupabase
        .from('household_members')
        .select('household_id, role')
        .eq('user_id', userId)
        .maybeSingle();
      if (membershipError) {
        showFamilyFeedback(`No se pudo cargar el hogar: ${membershipError.message}`, 'error');
        return;
      }
      if (!membership) {
        familyState = { household: null, members: [], preferences: null };
        document.getElementById('familySetupPanel')?.classList.remove('hidden');
        document.getElementById('familyDetailsPanel')?.classList.add('hidden');
        renderHomeFamilySummary();
        renderFamilyActivityFeed();
        await refreshCarePushControls();
        return;
      }
      const [{ data: household, error: householdError }, { data: members, error: membersError }, { data: preferences, error: preferencesError }] = await Promise.all([
        lifeosSupabase.from('households').select('id, name, invite_code, owner_id').eq('id', membership.household_id).single(),
        lifeosSupabase.from('household_members').select('user_id, role, joined_at').eq('household_id', membership.household_id).order('joined_at'),
        lifeosSupabase.from('sharing_preferences').select('*').eq('user_id', userId).maybeSingle()
      ]);
      const error = householdError || membersError || preferencesError;
      if (error) {
        showFamilyFeedback(`No se pudo cargar la configuración familiar: ${error.message}`, 'error');
        return;
      }
      const memberIds = (members || []).map(member => member.user_id);
      const { data: profiles, error: profilesError } = await lifeosSupabase
        .from('profiles')
        .select('id, username, display_name')
        .in('id', memberIds);
      if (profilesError) {
        showFamilyFeedback(`No se pudieron cargar los nombres de la familia: ${profilesError.message}`, 'error');
        return;
      }
      const profilesById = new Map((profiles || []).map(profile => [profile.id, profile]));
      familyState = { household, members: members || [], preferences: preferences || {} };
      document.getElementById('familySetupPanel')?.classList.add('hidden');
      document.getElementById('familyDetailsPanel')?.classList.remove('hidden');
      document.getElementById('familyInviteCode').textContent = household.invite_code;
      document.getElementById('familyMembersList').innerHTML = (members || []).map(member => {
        const profile = profilesById.get(member.user_id);
        const memberName = member.user_id === userId
          ? 'Tú'
          : profile?.display_name || (profile?.username ? `@${profile.username}` : 'Miembro de la familia');
        return `<div class="flex items-center justify-between gap-2 rounded-lg bg-slate-900 px-3 py-2 text-[11px]"><span class="text-slate-300 truncate">${memberName}</span><span class="text-cyan-300 shrink-0">${member.role === 'owner' ? 'Propietario' : 'Miembro'}</span></div>`;
      }).join('');
      renderFamilyOptions();
      renderHomeFamilySummary();
      await loadFamilyActivityFeed();
      await refreshCarePushControls();
    }

    async function createFamilyHousehold() {
      const name = document.getElementById('familyNameInput')?.value.trim() || 'Mi hogar';
      const { data, error } = await lifeosSupabase.rpc('create_household', { household_name: name });
      if (error) {
        showFamilyFeedback(`No se pudo crear el hogar: ${error.message}`, 'error');
        return;
      }
      showFamilyFeedback('Hogar creado. Comparte el código con tu familia.');
      await loadFamilyState();
      await loadFamilyActivityFeed();
    }

    async function joinFamilyHousehold() {
      const code = document.getElementById('familyCodeInput')?.value.trim().toUpperCase();
      if (!/^FAM-[A-Z0-9]{6}$/.test(code)) {
        showFamilyFeedback('Escribe un código válido con formato FAM-XXXXXX.', 'error');
        return;
      }
      const { error } = await lifeosSupabase.rpc('join_household_by_code', { input_code: code });
      if (error) {
        showFamilyFeedback(`No se pudo unir al hogar: ${error.message}`, 'error');
        return;
      }
      showFamilyFeedback('Te has unido al hogar correctamente.');
      await loadFamilyState();
      await loadFamilyActivityFeed();
    }

    async function updateFamilyPreference(key, value) {
      if (!currentAuthSession?.user || !familyState.household) return;
      familyState.preferences = { ...(familyState.preferences || {}), [key]: value };
      const { error } = await lifeosSupabase
        .from('sharing_preferences')
        .upsert({ user_id: currentAuthSession.user.id, household_id: familyState.household.id, [key]: value }, { onConflict: 'user_id' });
      if (error) {
        familyState.preferences[key] = !value;
        renderFamilyOptions();
        showFamilyFeedback(`No se pudo guardar la privacidad: ${error.message}`, 'error');
      }
    }

    async function copyFamilyCode() {
      const code = familyState.household?.invite_code;
      if (!code) return;
      try {
        await navigator.clipboard.writeText(code);
        showFamilyFeedback('Código copiado.');
      } catch (error) {
        showFamilyFeedback(`No se pudo copiar el código: ${error.message}`, 'error');
      }
    }

    async function leaveFamilyHousehold() {
      if (!currentAuthSession?.user || !familyState.household) return;
      const { error } = await lifeosSupabase
        .from('household_members')
        .delete()
        .eq('household_id', familyState.household.id)
        .eq('user_id', currentAuthSession.user.id);
      if (error) {
        showFamilyFeedback(`No se pudo salir del hogar: ${error.message}`, 'error');
        return;
      }
      familyState = { household: null, members: [], preferences: null };
      await loadFamilyState();
      await loadFamilyActivityFeed();
      renderHomeFamilySummary();
    }

    function getUserStorageKey() {
      return currentAuthSession?.user
        ? `${USER_STORAGE_PREFIX}${currentAuthSession.user.id}`
        : STORAGE_KEY;
    }

    function loadFromStorage() {
      const raw = SafeStorage.get(STORAGE_KEY);
      if (raw) {
        try { appState = Object.assign(appState, JSON.parse(raw)); } catch(e) {}
      }
      if (!Array.isArray(appState.shoppingList)) appState.shoppingList = [];
      if (!Array.isArray(appState.workoutFeed)) appState.workoutFeed = [];
    }

    function switchToUserStorage(session) {
      if (!session?.user) return;
      const userStorageKey = `${USER_STORAGE_PREFIX}${session.user.id}`;
      const userRaw = SafeStorage.get(userStorageKey);
      if (userRaw) {
        try {
          appState = Object.assign(appState, JSON.parse(userRaw));
        } catch (error) {
          setAuthFeedback(`No se pudieron cargar tus datos locales: ${error.message}`, 'error', true);
        }
      } else {
        const sharedRaw = SafeStorage.get(STORAGE_KEY);
        if (sharedRaw) {
          try {
            SafeStorage.set(userStorageKey, sharedRaw);
            SafeStorage.remove(STORAGE_KEY);
          } catch (error) {
            setAuthFeedback(`No se pudieron migrar tus datos locales: ${error.message}`, 'error', true);
          }
        } else {
          appState.days = {};
          appState.shoppingList = [];
          appState.workoutFeed = [];
          appState.workoutCount = 0;
        }
      }
      SafeStorage.set(userStorageKey, JSON.stringify(appState));
      refreshCurrentActiveView();
    }

    function getDailyLogPayload(dateStr = currentDate) {
      const day = getDayData(dateStr);
      return {
        user_id: currentAuthSession.user.id,
        log_date: dateStr,
        steps: Math.max(0, Number(day.steps) || 0),
        study_minutes: Math.max(0, Number(day.studyMinutes) || 0),
        car_minutes: Math.max(0, Number(day.carMinutes) || 0),
        mood: day.mood || null,
        journal: day.journal || '',
        ghost_mode: !!day.ghostMode
      };
    }

    function queueDailyLogSync() {
      if (!currentAuthSession?.user) return;
      clearTimeout(dailyLogSaveTimer);
      dailyLogSaveTimer = setTimeout(() => {
        saveDailyLogToSupabase(currentDate);
      }, 400);
    }

    async function saveDailyLogToSupabase(dateStr) {
      if (!currentAuthSession?.user) return;
      const payload = getDailyLogPayload(dateStr);
      const { error } = await lifeosSupabase
        .from('daily_logs')
        .upsert(payload, { onConflict: 'user_id,log_date' });

      if (error) {
        setAuthFeedback(`No se pudo sincronizar el día: ${error.message}`, 'error', true);
      }
    }

    async function loadDailyLogFromSupabase(dateStr = currentDate) {
      if (!currentAuthSession?.user) return;
      const { data, error } = await lifeosSupabase
        .from('daily_logs')
        .select('log_date, steps, study_minutes, car_minutes, mood, journal, ghost_mode')
        .eq('user_id', currentAuthSession.user.id)
        .eq('log_date', dateStr)
        .maybeSingle();

      if (error) {
        setAuthFeedback(`No se pudo cargar el día: ${error.message}`, 'error', true);
        return;
      }
      if (!data) return;

      const day = getDayData(dateStr);
      day.steps = data.steps;
      day.studyMinutes = data.study_minutes;
      day.carMinutes = data.car_minutes;
      day.mood = data.mood || '😄';
      day.journal = data.journal || '';
      day.ghostMode = !!data.ghost_mode;
      SafeStorage.set(getUserStorageKey(), JSON.stringify(appState));
      refreshCurrentActiveView();
    }

    async function syncWorkoutToSupabase(workout, exercises) {
      if (!currentAuthSession?.user || workout.supabaseId) return;

      const { data: createdWorkout, error: workoutError } = await lifeosSupabase
        .from('workouts')
        .insert({
          user_id: currentAuthSession.user.id,
          workout_date: workout.date,
          title: workout.title,
          duration_minutes: Number.parseInt(workout.duration, 10) || 0,
          volume_kg: Number(workout.volumeKg) || 0,
          sets_count: Number(workout.setsCount) || 0,
          notes: workout.note || '',
          photo_url: null
        })
        .select('id')
        .single();

      if (workoutError) {
        setAuthFeedback(`No se pudo sincronizar el entrenamiento: ${workoutError.message}`, 'error', true);
        return;
      }

      const sets = exercises.flatMap(exercise => exercise.sets
        .filter(set => set.done)
        .map((set, index) => ({
          workout_id: createdWorkout.id,
          exercise_name: exercise.name,
          muscle: exercise.muscle || null,
          set_number: index + 1,
          weight_kg: Math.max(0, Number(set.kg) || 0),
          reps: Math.max(0, Number(set.reps) || 0),
          completed: true
        })));

      if (sets.length > 0) {
        const { error: setsError } = await lifeosSupabase
          .from('workout_sets')
          .insert(sets);
        if (setsError) {
          setAuthFeedback(`El entrenamiento se guardó, pero no sus series: ${setsError.message}`, 'error', true);
          return;
        }
      }

      workout.supabaseId = createdWorkout.id;
      SafeStorage.set(getUserStorageKey(), JSON.stringify(appState));
      setAuthFeedback('Entrenamiento sincronizado correctamente.', 'info', true);
    }

    async function loadWorkoutsFromSupabase() {
      if (!currentAuthSession?.user) return;

      const { data, error } = await lifeosSupabase
        .from('workouts')
        .select('id, workout_date, title, duration_minutes, volume_kg, sets_count, notes, photo_url, workout_sets(exercise_name, muscle, set_number, weight_kg, reps, completed)')
        .eq('user_id', currentAuthSession.user.id)
        .order('workout_date', { ascending: false });

      if (error) {
        setAuthFeedback(`No se pudo cargar el historial de entrenamientos: ${error.message}`, 'error', true);
        return;
      }

      const remoteWorkouts = data.map(workout => {
        const setsByExercise = new Map();
        const workoutSets = Array.isArray(workout.workout_sets) ? workout.workout_sets : [];
        workoutSets
          .filter(set => set.completed !== false)
          .sort((a, b) => (Number(a.set_number) || 0) - (Number(b.set_number) || 0))
          .forEach(set => {
            const name = set.exercise_name || 'Ejercicio';
            if (!setsByExercise.has(name)) setsByExercise.set(name, []);
            setsByExercise.get(name).push({
              kg: Number(set.weight_kg) || 0,
              reps: Number(set.reps) || 0
            });
          });
        const catalog = typeof getExerciseCatalog === 'function' ? getExerciseCatalog() : [];
        const exerciseDetails = [...setsByExercise.entries()].map(([name, sets]) => ({
          id: catalog.find(exercise => exercise.name === name)?.id || '',
          name,
          muscle: workoutSets.find(set => set.exercise_name === name)?.muscle || '',
          sets
        }));
        const summaryLines = exerciseDetails.map(exercise => {
          const bestKg = Math.max(...exercise.sets.map(set => set.kg), 0);
          return `${exercise.sets.length}x ${exercise.name} (${bestKg}kg)`;
        });
        return {
          id: `supabase-${workout.id}`,
          supabaseId: workout.id,
          user: 'Tú',
          date: workout.workout_date,
          title: workout.title,
          duration: `${workout.duration_minutes || 0}min`,
          volumeKg: Number(workout.volume_kg) || 0,
          setsCount: workout.sets_count || 0,
          muscles: [...new Set(exerciseDetails.map(exercise => exercise.muscle).filter(Boolean))],
          summaryLines,
          exerciseDetails,
          note: workout.notes || '',
          photoUrl: workout.photo_url || '',
          likes: 1
        };
      });

      const localRemoteIds = new Set(appState.workoutFeed.map(workout => workout.supabaseId).filter(Boolean));
      appState.workoutFeed.push(...remoteWorkouts.filter(workout => !localRemoteIds.has(workout.supabaseId)));
      SafeStorage.set(getUserStorageKey(), JSON.stringify(appState));
      refreshCurrentActiveView();
    }

    async function syncExpenseToSupabase(expense, dateStr = currentDate) {
      if (!currentAuthSession?.user || expense.supabaseId) return;
      const { data, error } = await lifeosSupabase
        .from('expenses')
        .insert({
          user_id: currentAuthSession.user.id,
          expense_date: dateStr,
          description: expense.desc,
          amount: Math.max(0, Number(expense.amount) || 0)
        })
        .select('id')
        .single();

      if (error) {
        setAuthFeedback(`No se pudo sincronizar el gasto: ${error.message}`, 'error', true);
        return;
      }
      expense.supabaseId = data.id;
      SafeStorage.set(getUserStorageKey(), JSON.stringify(appState));
    }

    async function loadExpensesFromSupabase() {
      if (!currentAuthSession?.user) return;
      const { data, error } = await lifeosSupabase
        .from('expenses')
        .select('id, expense_date, description, amount')
        .eq('user_id', currentAuthSession.user.id)
        .order('expense_date', { ascending: false });

      if (error) {
        setAuthFeedback(`No se pudieron cargar los gastos: ${error.message}`, 'error', true);
        return;
      }

      const knownIds = new Set(Object.values(appState.days)
        .flatMap(day => day.expenses || [])
        .map(expense => expense.supabaseId)
        .filter(Boolean));
      data.forEach(expense => {
        if (knownIds.has(expense.id)) return;
        const day = getDayData(expense.expense_date);
        day.expenses.push({
          id: `supabase-${expense.id}`,
          supabaseId: expense.id,
          amount: Number(expense.amount) || 0,
          desc: expense.description
        });
      });
      SafeStorage.set(getUserStorageKey(), JSON.stringify(appState));
      refreshCurrentActiveView();
    }

    async function syncShoppingItemToSupabase(item) {
      if (!currentAuthSession?.user || item.supabaseId) return;
      const { data, error } = await lifeosSupabase
        .from('shopping_items')
        .insert({
          user_id: currentAuthSession.user.id,
          household_id: familyState.household?.id || null,
          text: item.text,
          done: !!item.done,
          done_at: item.doneAt ? new Date(item.doneAt).toISOString() : null
        })
        .select('id')
        .single();

      if (error) {
        setAuthFeedback(`No se pudo sincronizar la compra: ${error.message}`, 'error', true);
        return;
      }
      item.supabaseId = data.id;
      SafeStorage.set(getUserStorageKey(), JSON.stringify(appState));
    }

    async function updateShoppingItemInSupabase(item) {
      if (!currentAuthSession?.user || !item.supabaseId) return;
      const { error } = await lifeosSupabase
        .from('shopping_items')
        .update({
          text: item.text,
          done: !!item.done,
          done_at: item.doneAt ? new Date(item.doneAt).toISOString() : null
        })
        .eq('id', item.supabaseId);
      if (error) setAuthFeedback(`No se pudo actualizar la compra: ${error.message}`, 'error', true);
    }

    async function deleteShoppingItemFromSupabase(item) {
      if (!currentAuthSession?.user || !item.supabaseId) return true;
      const { error } = await lifeosSupabase
        .from('shopping_items')
        .delete()
        .eq('id', item.supabaseId);
      if (error) {
        setAuthFeedback(`No se pudo eliminar la compra: ${error.message}`, 'error', true);
        return false;
      }
      return true;
    }

    function mapSupabaseShoppingItem(item) {
      return {
        id: `supabase-${item.id}`,
        supabaseId: item.id,
        ownerId: item.user_id,
        householdId: item.household_id,
        text: item.text,
        done: item.done,
        doneAt: item.done_at ? Date.parse(item.done_at) : 0
      };
    }

    function findPendingLocalShoppingItem(remoteItem) {
      if (remoteItem.ownerId !== currentAuthSession?.user?.id) return null;
      return appState.shoppingList.find(item =>
        !item.supabaseId && item.text === remoteItem.text
      );
    }

    function applyShoppingItemsRealtimeChange(payload) {
      const row = payload.eventType === 'DELETE' ? payload.old : payload.new;
      if (!row?.id) return;

      if (payload.eventType === 'DELETE') {
        const remainingItems = appState.shoppingList.filter(item => item.supabaseId !== row.id);
        if (remainingItems.length === appState.shoppingList.length) return;
        appState.shoppingList = remainingItems;
      } else {
        const remoteItem = mapSupabaseShoppingItem(row);
        const existingItem = appState.shoppingList.find(item => item.supabaseId === remoteItem.supabaseId);
        if (existingItem) {
          Object.assign(existingItem, remoteItem);
        } else {
          const pendingLocalItem = findPendingLocalShoppingItem(remoteItem);
          if (pendingLocalItem) Object.assign(pendingLocalItem, remoteItem);
          else appState.shoppingList.unshift(remoteItem);
        }
      }

      SafeStorage.set(getUserStorageKey(), JSON.stringify(appState));
      refreshCurrentActiveView();
      scheduleShopCleanup();
    }

    function stopShoppingItemsRealtime() {
      if (!shoppingItemsRealtimeChannel) return;
      lifeosSupabase.removeChannel(shoppingItemsRealtimeChannel);
      shoppingItemsRealtimeChannel = null;
      shoppingItemsRealtimeUserId = null;
    }

    function subscribeToShoppingItemsRealtime() {
      const userId = currentAuthSession?.user?.id;
      if (!userId) {
        stopShoppingItemsRealtime();
        return;
      }
      if (shoppingItemsRealtimeChannel && shoppingItemsRealtimeUserId === userId) return;
      stopShoppingItemsRealtime();
      shoppingItemsRealtimeUserId = userId;
      shoppingItemsRealtimeChannel = lifeosSupabase
        .channel(`shopping-items-${userId}`)
        .on('postgres_changes', {
          event: '*',
          schema: 'public',
          table: 'shopping_items'
        }, payload => {
          if (currentAuthSession?.user?.id === userId) applyShoppingItemsRealtimeChange(payload);
        })
        .subscribe(status => {
          if (currentAuthSession?.user?.id !== userId) return;
          if (status === 'SUBSCRIBED') loadShoppingItemsFromSupabase(false);
          if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT') {
            setAuthFeedback('No se pudo mantener la lista de la compra en tiempo real.', 'error', true);
          }
        });
    }

    async function loadShoppingItemsFromSupabase(subscribeRealtime = true) {
      if (!currentAuthSession?.user) {
        stopShoppingItemsRealtime();
        return;
      }
      const { data, error } = await lifeosSupabase
        .from('shopping_items')
        .select('id, user_id, household_id, text, done, done_at')
        .order('created_at', { ascending: false });

      if (error) {
        setAuthFeedback(`No se pudo cargar la lista de la compra: ${error.message}`, 'error', true);
        return;
      }

      const remoteItems = data.map(mapSupabaseShoppingItem);
      const remoteById = new Map(remoteItems.map(item => [item.supabaseId, item]));
      appState.shoppingList = appState.shoppingList
        .filter(item => !item.supabaseId || remoteById.has(item.supabaseId))
        .map(item => item.supabaseId ? { ...item, ...remoteById.get(item.supabaseId) } : item);
      const localIds = new Set(appState.shoppingList.map(item => item.supabaseId).filter(Boolean));
      remoteItems.forEach(item => {
        if (localIds.has(item.supabaseId)) return;
        const pendingLocalItem = findPendingLocalShoppingItem(item);
        if (pendingLocalItem) Object.assign(pendingLocalItem, item);
        else appState.shoppingList.push(item);
        localIds.add(item.supabaseId);
      });
      SafeStorage.set(getUserStorageKey(), JSON.stringify(appState));
      refreshCurrentActiveView();
      scheduleShopCleanup();
      if (subscribeRealtime) subscribeToShoppingItemsRealtime();
    }

    async function syncAnimalTasksToSupabase(day, dateStr = currentDate) {
      if (!currentAuthSession?.user) return;
      ensureAnimalTasks(day);
      const rows = ['pavos', 'gatos'].flatMap(animalType =>
        ['fedMorning', 'waterGiven', 'fedEvening'].map(taskKey => {
          const completed = !!day.animalTasks[animalType][taskKey];
          return {
            user_id: currentAuthSession.user.id,
            task_date: dateStr,
            animal_type: animalType,
            task_key: taskKey,
            completed,
            completed_at: completed ? new Date().toISOString() : null
          };
        })
      );
      const { error } = await lifeosSupabase
        .from('animal_tasks')
        .upsert(rows, { onConflict: 'user_id,task_date,animal_type,task_key' });
      if (error) setAuthFeedback(`No se pudieron sincronizar las tareas: ${error.message}`, 'error', true);
    }

    async function loadAnimalTasksFromSupabase() {
      if (!currentAuthSession?.user) return;
      const { data, error } = await lifeosSupabase
        .from('animal_tasks')
        .select('task_date, animal_type, task_key, completed')
        .eq('user_id', currentAuthSession.user.id);

      if (error) {
        setAuthFeedback(`No se pudieron cargar las tareas: ${error.message}`, 'error', true);
        return;
      }
      data.forEach(task => {
        const day = getDayData(task.task_date);
        ensureAnimalTasks(day);
        day.animalTasks[task.animal_type][task.task_key] = !!task.completed;
        if (task.animal_type === 'pavos') syncPavosToTurkeys(day);
      });
      SafeStorage.set(getUserStorageKey(), JSON.stringify(appState));
      refreshCurrentActiveView();
    }

    async function syncCareProfileToSupabase(profile, dateStr = currentDate) {
      if (!currentAuthSession?.user || !profile) return false;
      const userId = currentAuthSession.user.id;
      const profilePayload = {
        name: profile.name,
        emoji: profile.emoji || '🐾',
        care_type: profile.type || 'other',
        household_id: profile.householdId || familyState.household?.id || null
      };
      let profileId = profile.supabaseId;
      if (profileId) {
        const { error } = await lifeosSupabase.from('care_profiles').update(profilePayload).eq('id', profileId);
        if (error) {
          setAuthFeedback(`No se pudo actualizar el cuidado: ${error.message}`, 'error', true);
          return false;
        }
      } else {
        const { data, error } = await lifeosSupabase
          .from('care_profiles')
          .insert({ ...profilePayload, user_id: userId })
          .select('id')
          .single();
        if (error) {
          setAuthFeedback(`No se pudo guardar el cuidado: ${error.message}`, 'error', true);
          return false;
        }
        profileId = data.id;
        profile.supabaseId = profileId;
      }

      const taskRows = (profile.tasks || []).map(task => ({
        profile_id: profileId,
        user_id: profile.ownerId || profile.userId || userId,
        household_id: profile.householdId || familyState.household?.id || null,
        task_date: dateStr,
        label: task.label,
        completed: !!task.completed,
        completed_at: task.completed ? (task.completedAt || new Date().toISOString()) : null
      }));
      if (taskRows.length > 0) {
        const { data, error } = await lifeosSupabase
          .from('care_tasks')
          .upsert(taskRows, { onConflict: 'profile_id,task_date,label' })
          .select('id, label');
        if (error) {
          setAuthFeedback(`No se pudieron sincronizar las tareas de cuidado: ${error.message}`, 'error', true);
          return false;
        }
        (data || []).forEach(remoteTask => {
          const localTask = profile.tasks.find(task => task.label === remoteTask.label);
          if (localTask) localTask.supabaseId = remoteTask.id;
        });
      }
      SafeStorage.set(getUserStorageKey(), JSON.stringify(appState));
      return true;
    }

    async function loadCareProfilesFromSupabase(dateStr = currentDate, subscribeRealtime = true) {
      if (!currentAuthSession?.user) return;
      const userId = currentAuthSession.user.id;
      const { data: profiles, error: profilesError } = await lifeosSupabase
        .from('care_profiles')
        .select('id, user_id, household_id, name, emoji, care_type')
        .order('created_at', { ascending: true });
      if (profilesError) {
        setAuthFeedback(`No se pudieron cargar los cuidados: ${profilesError.message}`, 'error', true);
        return;
      }
      const profileIds = (profiles || []).map(profile => profile.id);
      let tasks = [];
      if (profileIds.length > 0) {
        const { data, error: tasksError } = await lifeosSupabase
          .from('care_tasks')
          .select('id, profile_id, user_id, household_id, task_date, label, completed, completed_at, created_at')
          .in('profile_id', profileIds);
        if (tasksError) {
          setAuthFeedback(`No se pudieron cargar las tareas de cuidado: ${tasksError.message}`, 'error', true);
          return;
        }
        tasks = data || [];
      }
      const localProfiles = Array.isArray(appState.careProfiles) ? appState.careProfiles : [];
      const localByRemoteId = new Map(localProfiles.filter(profile => profile.supabaseId).map(profile => [profile.supabaseId, profile]));
      appState.careProfiles = (profiles || []).map(remoteProfile => {
        const local = localByRemoteId.get(remoteProfile.id);
        const remoteTasksByLabel = new Map();
        tasks
          .filter(task => task.profile_id === remoteProfile.id)
          .sort((a, b) => String(a.created_at || '').localeCompare(String(b.created_at || '')))
          .forEach(task => {
            const key = task.label.trim().toLowerCase();
            const existing = remoteTasksByLabel.get(key);
            if (!existing || task.task_date === dateStr || task.created_at >= existing.created_at) {
              remoteTasksByLabel.set(key, task);
            }
          });
        const remoteTasks = [...remoteTasksByLabel.values()];
        const localTasks = local?.tasks || [];
        return {
          id: local?.id || `care-${remoteProfile.id}`,
          supabaseId: remoteProfile.id,
          ownerId: remoteProfile.user_id,
          householdId: remoteProfile.household_id,
          name: remoteProfile.name,
          emoji: remoteProfile.emoji,
          type: remoteProfile.care_type,
          tasks: remoteTasks.map(remoteTask => {
            const localTask = localTasks.find(task => task.supabaseId === remoteTask.id || task.label === remoteTask.label);
            const todayTask = tasks.find(task =>
              task.profile_id === remoteProfile.id
              && task.task_date === dateStr
              && task.label.trim().toLowerCase() === remoteTask.label.trim().toLowerCase()
            );
            return {
              id: localTask?.id || `task-${remoteTask.id}`,
              supabaseId: todayTask?.id || remoteTask.id,
              ownerId: remoteTask.user_id,
              householdId: remoteTask.household_id,
              label: remoteTask.label,
              completed: !!todayTask?.completed,
              completedAt: todayTask?.completed_at || ''
            };
          })
        };
      });
      SafeStorage.set(getUserStorageKey(), JSON.stringify(appState));
      refreshCurrentActiveView();
      if (subscribeRealtime) subscribeToFamilyCareRealtime();
    }

    function persistRealtimeCareChanges() {
      SafeStorage.set(getUserStorageKey(), JSON.stringify(appState));
      refreshCurrentActiveView();
    }

    function applyCareTaskRealtimeChange(payload) {
      const row = payload.eventType === 'DELETE' ? payload.old : payload.new;
      if (!row?.id) return;

      if (payload.eventType === 'DELETE') {
        let changed = false;
        appState.careProfiles.forEach(profile => {
          const taskCount = profile.tasks.length;
          profile.tasks = profile.tasks.filter(task => task.supabaseId !== row.id);
          if (profile.tasks.length !== taskCount) changed = true;
        });
        if (changed) persistRealtimeCareChanges();
        return;
      }

      if (row.task_date !== currentDate) return;
      const profile = appState.careProfiles.find(item => item.supabaseId === row.profile_id);
      if (!profile) {
        loadCareProfilesFromSupabase();
        return;
      }
      let task = profile.tasks.find(item => item.supabaseId === row.id || item.label === row.label);
      if (!task) {
        task = { id: `task-${row.id}`, label: row.label };
        profile.tasks.push(task);
      }
      task.supabaseId = row.id;
      task.ownerId = row.user_id;
      task.householdId = row.household_id;
      task.completed = !!row.completed;
      task.completedAt = row.completed_at || '';
      persistRealtimeCareChanges();
    }

    function stopFamilyCareRealtime() {
      if (!familyCareRealtimeChannel) return;
      lifeosSupabase.removeChannel(familyCareRealtimeChannel);
      familyCareRealtimeChannel = null;
      familyCareRealtimeUserId = null;
    }

    function subscribeToFamilyCareRealtime() {
      const userId = currentAuthSession?.user?.id;
      if (!userId) {
        stopFamilyCareRealtime();
        return;
      }
      if (familyCareRealtimeChannel && familyCareRealtimeUserId === userId) return;
      stopFamilyCareRealtime();
      familyCareRealtimeUserId = userId;
      familyCareRealtimeChannel = lifeosSupabase
        .channel(`family-care-${userId}`)
        .on('postgres_changes', {
          event: '*',
          schema: 'public',
          table: 'care_tasks'
        }, payload => {
          if (currentAuthSession?.user?.id === userId) applyCareTaskRealtimeChange(payload);
        })
        .on('postgres_changes', {
          event: '*',
          schema: 'public',
          table: 'care_profiles'
        }, () => {
          if (currentAuthSession?.user?.id === userId) loadCareProfilesFromSupabase(currentDate, false);
        })
        .subscribe(status => {
          if (currentAuthSession?.user?.id !== userId) return;
          if (status === 'SUBSCRIBED') loadCareProfilesFromSupabase(currentDate, false);
          if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT') {
            setAuthFeedback('No se pudieron mantener los cuidados familiares en tiempo real.', 'error', true);
          }
        });
    }

    async function syncPendingCareProfilesToSupabase() {
      if (!currentAuthSession?.user || !Array.isArray(appState.careProfiles)) return;
      for (const profile of appState.careProfiles) {
        if (!profile.supabaseId) await syncCareProfileToSupabase(profile);
      }
    }

    async function deleteCareProfileFromSupabase(profile) {
      if (!currentAuthSession?.user || !profile?.supabaseId) return;
      const { error } = await lifeosSupabase
        .from('care_profiles')
        .delete()
        .eq('id', profile.supabaseId);
      if (error) setAuthFeedback(`No se pudo eliminar el cuidado: ${error.message}`, 'error', true);
    }

    async function deleteCareTaskFromSupabase(profile, task) {
      if (!currentAuthSession?.user || !profile?.supabaseId || !task?.label) return;
      const { error } = await lifeosSupabase
        .from('care_tasks')
        .delete()
        .eq('profile_id', profile.supabaseId)
        .eq('label', task.label);
      if (error) setAuthFeedback(`No se pudo eliminar la tarea: ${error.message}`, 'error', true);
    }

    async function syncBikeRouteToSupabase(route) {
      if (!currentAuthSession?.user || route.supabaseId) return false;
      let data;
      let error;
      try {
        ({ data, error } = await lifeosSupabase
          .from('bike_routes')
          .insert({
            user_id: currentAuthSession.user.id,
            route_date: route.date,
            name: route.name || '',
            distance_km: Math.max(0, Number(route.km) || 0),
            duration_minutes: Math.max(0, Number(route.mins) || 0),
            average_speed_kmh: Math.max(0, Number(route.avgSpeed) || 0),
            max_speed_kmh: Math.max(0, Number(route.maxSpeed) || 0),
            segments: Array.isArray(route.segments) ? route.segments : []
          })
          .select('id')
          .single());
      } catch (networkError) {
        route.syncPending = true;
        return false;
      }

      if (error) {
        setAuthFeedback(`No se pudo sincronizar la ruta: ${error.message}`, 'error', true);
        return false;
      }
      route.supabaseId = data.id;
      delete route.syncPending;
      SafeStorage.set(getUserStorageKey(), JSON.stringify(appState));
      setAuthFeedback('Ruta sincronizada correctamente.', 'info', true);
      return true;
    }

    async function syncPendingBikeRoutesToSupabase() {
      if (!currentAuthSession?.user) return;
      const pendingRoutes = Object.values(appState.days)
        .flatMap(day => day.bikeRoutes || [])
        .filter(route => route.syncPending && !route.supabaseId);

      for (const route of pendingRoutes) {
        try {
          await syncBikeRouteToSupabase(route);
        } catch (error) {
          route.syncPending = true;
        }
      }
      SafeStorage.set(getUserStorageKey(), JSON.stringify(appState));
    }

    async function loadBikeRoutesFromSupabase() {
      if (!currentAuthSession?.user) return;
      const { data, error } = await lifeosSupabase
        .from('bike_routes')
        .select('id, route_date, name, distance_km, duration_minutes, average_speed_kmh, max_speed_kmh, segments')
        .eq('user_id', currentAuthSession.user.id)
        .order('route_date', { ascending: false });

      if (error) {
        setAuthFeedback(`No se pudo cargar el historial de rutas: ${error.message}`, 'error', true);
        return;
      }

      const knownIds = new Set(Object.values(appState.days)
        .flatMap(day => day.bikeRoutes || [])
        .map(route => route.supabaseId)
        .filter(Boolean));

      data.forEach(route => {
        if (knownIds.has(route.id)) return;
        const day = getDayData(route.route_date);
        if (!day.bikeRoutes) day.bikeRoutes = [];
        day.bikeRoutes.push({
          id: `supabase-${route.id}`,
          supabaseId: route.id,
          date: route.route_date,
          timeStr: '',
          name: route.name || '',
          km: Number(route.distance_km) || 0,
          mins: Number(route.duration_minutes) || 0,
          avgSpeed: Number(route.average_speed_kmh) || 0,
          maxSpeed: Number(route.max_speed_kmh) || 0,
          segments: Array.isArray(route.segments) ? route.segments : [],
          points: Array.isArray(route.points) ? route.points : []
        });
        day.bikeKm = Number(((day.bikeKm || 0) + (Number(route.distance_km) || 0)).toFixed(2));
        day.bikeMinutes = Number(((day.bikeMinutes || 0) + (Number(route.duration_minutes) || 0)).toFixed(2));
      });

      SafeStorage.set(getUserStorageKey(), JSON.stringify(appState));
      refreshCurrentActiveView();
    }

    async function syncMealToSupabase(meal, dateStr = currentDate) {
      if (!currentAuthSession?.user || meal.supabaseId) return;
      const { data, error } = await lifeosSupabase
        .from('meals')
        .insert({
          user_id: currentAuthSession.user.id,
          meal_date: dateStr,
          description: meal.desc
        })
        .select('id')
        .single();

      if (error) {
        setAuthFeedback(`No se pudo sincronizar la comida: ${error.message}`, 'error', true);
        return;
      }
      meal.supabaseId = data.id;
      SafeStorage.set(getUserStorageKey(), JSON.stringify(appState));
    }

    async function loadMealsFromSupabase() {
      if (!currentAuthSession?.user) return;
      const { data, error } = await lifeosSupabase
        .from('meals')
        .select('id, meal_date, description')
        .eq('user_id', currentAuthSession.user.id)
        .order('meal_date', { ascending: false });

      if (error) {
        setAuthFeedback(`No se pudieron cargar las comidas: ${error.message}`, 'error', true);
        return;
      }

      const knownIds = new Set(Object.values(appState.days)
        .flatMap(day => day.meals || [])
        .map(meal => meal.supabaseId)
        .filter(Boolean));
      data.forEach(meal => {
        if (knownIds.has(meal.id)) return;
        const day = getDayData(meal.meal_date);
        day.meals.push({
          id: `supabase-${meal.id}`,
          supabaseId: meal.id,
          desc: meal.description
        });
      });
      SafeStorage.set(getUserStorageKey(), JSON.stringify(appState));
      refreshCurrentActiveView();
    }

    function setAuthFeedback(message, tone = 'info', signedIn = false) {
      const box = document.getElementById(signedIn ? 'authSignedInFeedback' : 'authFeedback');
      if (!box) return;
      box.textContent = message;
      box.className = `rounded-xl border p-3 text-xs leading-relaxed ${
        tone === 'error'
          ? 'bg-rose-500/10 border-rose-500/30 text-rose-200'
          : 'bg-emerald-500/10 border-emerald-500/30 text-emerald-200'
      }`;
    }

    function openAuthModal() {
      const modal = document.getElementById('authModal');
      if (modal) modal.classList.replace('hidden', 'flex');
    }

    function closeAuthModal() {
      const modal = document.getElementById('authModal');
      if (modal) modal.classList.replace('flex', 'hidden');
    }

    function getAuthCredentials() {
      const email = document.getElementById('authEmailInput')?.value.trim();
      const password = document.getElementById('authPasswordInput')?.value || '';
      if (!email || !password) {
        setAuthFeedback('Introduce tu email y tu contraseña.');
        return null;
      }
      return { email, password };
    }

    async function signInWithEmail() {
      const credentials = getAuthCredentials();
      if (!credentials) return;
      const { error } = await lifeosSupabase.auth.signInWithPassword(credentials);
      if (error) {
        setAuthFeedback(`No se pudo iniciar sesión: ${error.message}`, 'error');
        return;
      }
      setAuthFeedback('Sesión iniciada correctamente.');
    }

    async function signUpWithEmail() {
      const credentials = getAuthCredentials();
      if (!credentials) return;
      if (credentials.password.length < 6) {
        setAuthFeedback('La contraseña debe tener al menos 6 caracteres.', 'error');
        return;
      }
      const { data, error } = await lifeosSupabase.auth.signUp(credentials);
      if (error) {
        setAuthFeedback(`No se pudo crear la cuenta: ${error.message}`, 'error');
        return;
      }
      setAuthFeedback(data.session
        ? 'Cuenta creada y sesión iniciada.'
        : 'Cuenta creada. Revisa tu email para confirmar la dirección.');
    }

    async function sendPasswordReset() {
      const email = document.getElementById('authEmailInput')?.value.trim();
      if (!email) {
        setAuthFeedback('Escribe tu email para enviarte el enlace de recuperación.', 'error');
        return;
      }
      const resetOptions = window.location.protocol === 'http:' || window.location.protocol === 'https:'
        ? { redirectTo: new URL('./', window.location.href).href }
        : undefined;
      try {
        const { error } = await lifeosSupabase.auth.resetPasswordForEmail(email, resetOptions);
        if (error) {
          setAuthFeedback(`No se pudo enviar el enlace: ${error.message}`, 'error');
          return;
        }
        setAuthFeedback('Te hemos enviado un enlace para restablecer la contraseña.');
      } catch (error) {
        const message = error instanceof Error ? error.message : 'Error de conexión.';
        setAuthFeedback(`No se pudo enviar el enlace: ${message}`, 'error');
      }
    }

    async function signOutFromLifeOS() {
      const { error } = await lifeosSupabase.auth.signOut();
      if (error) {
        setAuthFeedback(`No se pudo cerrar sesión: ${error.message}`, 'error', true);
        return;
      }
      closeAuthModal();
    }

    function showPasswordRecoveryFeedback(message, tone = 'info') {
      const box = document.getElementById('passwordRecoveryFeedback');
      if (!box) return;
      box.textContent = message;
      box.className = `rounded-xl border p-3 text-xs leading-relaxed ${
        tone === 'error'
          ? 'bg-rose-500/10 border-rose-500/30 text-rose-200'
          : 'bg-emerald-500/10 border-emerald-500/30 text-emerald-200'
      }`;
    }

    function openPasswordRecoveryModal() {
      const modal = document.getElementById('passwordRecoveryModal');
      if (modal) modal.classList.replace('hidden', 'flex');
    }

    async function updateRecoveredPassword() {
      const password = document.getElementById('newPasswordInput')?.value || '';
      const confirmation = document.getElementById('confirmPasswordInput')?.value || '';
      if (password.length < 6) {
        showPasswordRecoveryFeedback('La contraseña debe tener al menos 6 caracteres.', 'error');
        return;
      }
      if (password !== confirmation) {
        showPasswordRecoveryFeedback('Las contraseñas no coinciden.', 'error');
        return;
      }
      const { error } = await lifeosSupabase.auth.updateUser({ password });
      if (error) {
        showPasswordRecoveryFeedback(`No se pudo actualizar la contraseña: ${error.message}`, 'error');
        return;
      }
      document.getElementById('newPasswordInput').value = '';
      document.getElementById('confirmPasswordInput').value = '';
      showPasswordRecoveryFeedback('Contraseña actualizada. Ya puedes entrar con ella.');
      setTimeout(() => {
        const modal = document.getElementById('passwordRecoveryModal');
        if (modal) modal.classList.replace('flex', 'hidden');
        history.replaceState({}, document.title, window.location.pathname + window.location.search);
      }, 1200);
    }

    function renderAuthState(session) {
      const signedIn = !!session?.user;
      const button = document.getElementById('authHeaderButton');
      const signedOutForm = document.getElementById('authSignedOutForm');
      const signedInPanel = document.getElementById('authSignedInPanel');
      const email = document.getElementById('authCurrentEmail');
      if (!button || !signedOutForm || !signedInPanel) return;
      button.setAttribute('aria-label', signedIn ? 'Abrir mi cuenta' : 'Abrir cuenta');
      button.title = signedIn ? 'Mi cuenta' : 'Cuenta';
      signedOutForm.classList.toggle('hidden', signedIn);
      signedInPanel.classList.toggle('hidden', !signedIn);
      if (email) email.textContent = session?.user?.email || '';
    }

    async function syncUserProfile(session) {
      const user = session?.user;
      if (!user) return;

      const { data: existingProfile, error: profileError } = await lifeosSupabase
        .from('profiles')
        .select('id, username, display_name, weight_kg, height_cm')
        .eq('id', user.id)
        .maybeSingle();

      if (profileError) {
        setAuthFeedback(`No se pudo cargar tu perfil: ${profileError.message}`, 'error', true);
        return;
      }

      let profile = existingProfile;
      if (!profile) {
        const { data: createdProfile, error: createError } = await lifeosSupabase
          .from('profiles')
          .insert({ id: user.id })
          .select('id, username, display_name, weight_kg, height_cm')
          .single();

        if (createError) {
          setAuthFeedback(`No se pudo crear tu perfil: ${createError.message}`, 'error', true);
          return;
        }
        profile = createdProfile;
      }

      if (profile.weight_kg !== null) appState.profile.weightKg = Number(profile.weight_kg);
      if (profile.height_cm !== null) appState.profile.heightCm = Number(profile.height_cm);
      const usernameInput = document.getElementById('profileUsernameInput');
      const displayNameInput = document.getElementById('profileDisplayNameInput');
      if (usernameInput) usernameInput.value = profile.username || '';
      if (displayNameInput) displayNameInput.value = profile.display_name || '';
      SafeStorage.set(getUserStorageKey(), JSON.stringify(appState));
      refreshCurrentActiveView();
      setAuthFeedback('Perfil sincronizado correctamente.', 'info', true);
    }

    async function saveUserProfile() {
      const { data: sessionData, error: sessionError } = await lifeosSupabase.auth.getSession();
      if (sessionError || !sessionData.session?.user) {
        setAuthFeedback('Necesitas iniciar sesión para guardar tu perfil.', 'error', true);
        return;
      }

      const username = document.getElementById('profileUsernameInput')?.value.trim().toLowerCase() || '';
      const displayName = document.getElementById('profileDisplayNameInput')?.value.trim() || '';
      if (!/^[a-z0-9_]{3,24}$/.test(username)) {
        setAuthFeedback('El usuario debe tener entre 3 y 24 caracteres: letras minúsculas, números o _.', 'error', true);
        return;
      }

      const { data: updatedProfile, error } = await lifeosSupabase
        .from('profiles')
        .update({ username, display_name: displayName || null })
        .eq('id', sessionData.session.user.id)
        .select('id, username, display_name, weight_kg, height_cm')
        .single();

      if (error) {
        const message = error.code === '23505'
          ? 'Ese nombre de usuario ya está ocupado. Elige otro.'
          : `No se pudo guardar el perfil: ${error.message}`;
        setAuthFeedback(message, 'error', true);
        return;
      }

      if (updatedProfile.weight_kg !== null) appState.profile.weightKg = Number(updatedProfile.weight_kg);
      if (updatedProfile.height_cm !== null) appState.profile.heightCm = Number(updatedProfile.height_cm);
      saveToStorage();
      setAuthFeedback('Perfil guardado correctamente.', 'info', true);
    }

    async function initializeAuth() {
      const { data, error } = await lifeosSupabase.auth.getSession();
      if (error) {
        setAuthFeedback(`No se pudo comprobar la sesión: ${error.message}`, 'error');
      } else {
        currentAuthSession = data.session;
        renderAuthState(data.session);
        switchToUserStorage(data.session);
        await syncUserProfile(data.session);
        await loadDailyLogFromSupabase(currentDate);
        await loadWorkoutsFromSupabase();
        await loadExpensesFromSupabase();
        await loadShoppingItemsFromSupabase();
        await loadAnimalTasksFromSupabase();
        await syncPendingCareProfilesToSupabase();
        await loadCareProfilesFromSupabase();
        await loadFamilyState();
        await loadFamilyActivityFeed();
        await loadBikeRoutesFromSupabase();
        await syncPendingBikeRoutesToSupabase();
        await loadMealsFromSupabase();
      }
      if (new URLSearchParams(window.location.search).get('tab') === 'hogar') {
        switchTab('hogar');
      }
      if (window.location.hash.includes('type=recovery')) openPasswordRecoveryModal();
      lifeosSupabase.auth.onAuthStateChange((event, session) => {
        currentAuthSession = session;
        renderAuthState(session);
        refreshCarePushControls();
        if (!session?.user) {
          stopShoppingItemsRealtime();
          stopFamilyCareRealtime();
        }
        if (event === 'SIGNED_IN') {
          setTimeout(async () => {
            switchToUserStorage(session);
            await syncUserProfile(session);
            await loadDailyLogFromSupabase(currentDate);
            await loadWorkoutsFromSupabase();
            await loadExpensesFromSupabase();
            await loadShoppingItemsFromSupabase();
            await loadAnimalTasksFromSupabase();
            await syncPendingCareProfilesToSupabase();
            await loadCareProfilesFromSupabase();
            await loadFamilyState();
            await loadFamilyActivityFeed();
            await loadBikeRoutesFromSupabase();
            await syncPendingBikeRoutesToSupabase();
            await loadMealsFromSupabase();
          }, 0);
        }
        if (event === 'PASSWORD_RECOVERY') openPasswordRecoveryModal();
      });
      window.addEventListener('online', async () => {
        if (!currentAuthSession?.user) return;
        await syncPendingBikeRoutesToSupabase();
        await loadBikeRoutesFromSupabase();
      });
    }

    function formatHumanDate(isoStr) {
      try {
        const d = new Date(isoStr + 'T12:00:00');
        const formatted = d.toLocaleDateString('es-ES', { weekday: 'short', day: 'numeric', month: 'short' });
        return formatted.charAt(0).toUpperCase() + formatted.slice(1);
      } catch(e) { return isoStr; }
    }

    function formatNumericDate(isoStr) {
      if (!isoStr || typeof isoStr !== 'string') return '';
      const parts = isoStr.split('-');
      if (parts.length !== 3) return isoStr;
      return `${parts[2]}/${parts[1]}/${parts[0]}`;
    }

    // --- ACTUALIZAR TODAS LAS VISTAS AL CAMBIAR DE FECHA ---
    function refreshCurrentActiveView() {
      document.getElementById('currentDatePicker').value = currentDate;
      const dateDisplayEl = document.getElementById('currentDateDisplay');
      if (dateDisplayEl) dateDisplayEl.textContent = formatNumericDate(currentDate);
      const isToday = currentDate === getTodayISO();
      document.getElementById('headerReadableDate').textContent = isToday
        ? `Hoy (${formatHumanDate(currentDate)})`
        : formatHumanDate(currentDate);
      renderStreakAndGhostMode();

      renderHomeView();
      if (currentActiveTab === 'gym') renderGymSection();
      if (currentActiveTab === 'bikemap') renderBikeStepsView();
      if (currentActiveTab === 'hogar') renderHogarView();
      if (currentActiveTab === 'weekly') renderWeeklyClearAudit();
      if (currentActiveTab === 'journal') renderJournalCombinedView();
    }

    function onDateChange(val) {
      if (!val) return;
      currentDate = val;
      refreshCurrentActiveView();
      loadDailyLogFromSupabase(currentDate);
    }

    function changeDay(offset) {
      const d = new Date(currentDate + 'T12:00:00');
      d.setDate(d.getDate() + offset);
      currentDate = d.toISOString().split('T')[0];
      refreshCurrentActiveView();
      loadDailyLogFromSupabase(currentDate);
    }

    function setAppMode(mode) {
      currentAppMode = mode;
      ['ALL', 'CLUB', 'HOME'].forEach(m => {
        const b1 = document.getElementById('mode-btn-' + m);
        const b2 = document.getElementById('top-mode-' + m);
        if (b1) b1.className = m === mode ? 'py-1.5 rounded-lg bg-emerald-500 text-slate-950 font-extrabold' : 'py-1.5 rounded-lg text-slate-400 hover:text-white';
        if (b2) b2.classList.toggle('is-active', m === mode);
      });
      document.querySelectorAll('[data-scope]').forEach(el => {
        const sc = el.getAttribute('data-scope');
        el.classList.toggle('hidden', !(mode === 'ALL' || sc === 'ALL' || sc === mode));
      });
      document.querySelectorAll('[data-card-scope]').forEach(el => {
        const sc = el.getAttribute('data-card-scope');
        el.classList.toggle('hidden', !(mode === 'ALL' || sc === 'ALL' || sc === mode));
      });
      const activeMobileButton = document.getElementById('mtab-' + currentActiveTab);
      if (activeMobileButton && activeMobileButton.classList.contains('hidden')) {
        switchTab('home');
        return;
      }
      requestAnimationFrame(() => moveDockBubbleToActiveTab(currentActiveTab));
    }

    function switchTab(tabId) {
      currentActiveTab = tabId;
      const tabs = ['home', 'gym', 'bikemap', 'hogar', 'weekly', 'journal'];
      tabs.forEach(t => {
        const view = document.getElementById('view-' + t);
        const dbtn = document.getElementById('dtab-' + t);
        const mbtn = document.getElementById('mtab-' + t);
        if (view) view.classList.toggle('hidden', t !== tabId);
        if (dbtn) dbtn.classList.toggle('active', t === tabId);
        if (mbtn) mbtn.classList.toggle('active', t === tabId);
      });
        moveDockBubbleToActiveTab(tabId);

      const minBanner = document.getElementById('minimizedWorkoutBanner');
      if (minBanner) minBanner.classList.toggle('hidden', !(activeWorkout.running && tabId !== 'gym'));

      refreshCurrentActiveView();
      if (tabId === 'bikemap') {
        setTimeout(() => {
          initBikeMapIfNeeded();
          if (bikeMap) bikeMap.invalidateSize();
          renderSavedBikeRoutesHistory();
        }, 120);
      }
      if (tabId === 'hogar' && currentAuthSession?.user) {
        Promise.all([
          loadShoppingItemsFromSupabase(),
          loadCareProfilesFromSupabase(),
          loadFamilyState()
        ]).catch(error => {
          setAuthFeedback(`No se pudo actualizar el hogar: ${error.message}`, 'error', true);
        });
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    function getWeekKey(dateStr = currentDate) {
      const date = new Date(dateStr + 'T12:00:00');
      const day = date.getDay() || 7;
      date.setDate(date.getDate() + 4 - day);
      const yearStart = new Date(date.getFullYear(), 0, 1);
      return `${date.getFullYear()}-${Math.ceil((((date - yearStart) / 86400000) + 1) / 7)}`;
    }

    function isOwnWorkoutFeedEntry(workout) {
      return String(workout?.user || '').startsWith('Tú');
    }

    function isWorkoutDay(dateStr) {
      return appState.workoutFeed.some(w => w.date === dateStr && isOwnWorkoutFeedEntry(w));
    }

    function isStreakDay(dateStr) {
      const day = appState.days[dateStr];
      if (!day) return false;
      const turkeyCount = (day.turkeys.fedMorning ? 1 : 0) + (day.turkeys.waterGiven ? 1 : 0) + (day.turkeys.fedEvening ? 1 : 0);
      return (day.steps || 0) >= 6000 || isWorkoutDay(dateStr) || !!day.ghostMode || turkeyCount >= 2;
    }

    function getCurrentStreak() {
      let streak = 0;
      const date = new Date(currentDate + 'T12:00:00');
      while (streak < 365) {
        const iso = date.toISOString().split('T')[0];
        if (!isStreakDay(iso)) break;
        streak++;
        date.setDate(date.getDate() - 1);
      }
      return streak;
    }

    function getGhostUsesThisWeek() {
      return Object.keys(appState.days).filter(dateStr =>
        getWeekKey(dateStr) === getWeekKey(currentDate) && appState.days[dateStr].ghostMode
      ).length;
    }

    function renderStreakAndGhostMode() {
      const day = getDayData(currentDate);
      const streakEl = document.getElementById('topStreakNum');
      const button = document.getElementById('ghostModeButton');
      if (streakEl) streakEl.textContent = getCurrentStreak();
      if (!button) return;

      const uses = getGhostUsesThisWeek();
      const canActivate = (day.steps || 0) >= 5000 && uses < 2;
      button.classList.toggle('ghost-mode-ready', canActivate && !day.ghostMode);
      button.classList.toggle('ghost-mode-active', !!day.ghostMode);
      button.disabled = !day.ghostMode && !canActivate;
      button.title = day.ghostMode
        ? `Modo fantasma activo para ${formatHumanDate(currentDate)}: este día protege tu racha`
        : canActivate
          ? `Activar modo fantasma para ${formatHumanDate(currentDate)} (${2 - uses} uso${2 - uses === 1 ? '' : 's'} disponible${2 - uses === 1 ? '' : 's'})`
          : `Necesitas 5.000 pasos y quedan ${Math.max(0, 2 - uses)} usos esta semana`;
      button.setAttribute('aria-pressed', day.ghostMode ? 'true' : 'false');
      button.setAttribute('aria-label', day.ghostMode
        ? `Modo fantasma activo para ${formatHumanDate(currentDate)}`
        : `Modo fantasma, ${uses} de 2 usos semanales`);
    }

    function toggleGhostMode() {
      const day = getDayData(currentDate);
      if (day.ghostMode) return;
      const uses = getGhostUsesThisWeek();
      if ((day.steps || 0) < 5000 || uses >= 2) {
        renderStreakAndGhostMode();
        return;
      }
      day.ghostMode = true;
      saveToStorage();
    }

    function moveDockBubbleToActiveTab(tabId) {
      const dock = document.querySelector('.bottom-dock');
      const bubble = document.getElementById('ios-floating-bubble');
      const activeButton = document.getElementById('mtab-' + tabId);
      if (!dock || !bubble || !activeButton) return;
      const dockRect = dock.getBoundingClientRect();
      const buttonRect = activeButton.getBoundingClientRect();
      if (!buttonRect.width || !buttonRect.height) return;
      const bubbleWidth = buttonRect.width * 1.1;
      bubble.style.width = `${bubbleWidth}px`;
      bubble.style.setProperty('--dock-bubble-x', `${buttonRect.left - dockRect.left - (bubbleWidth - buttonRect.width) / 2}px`);
    }
