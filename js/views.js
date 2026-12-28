    // =========================================================================
    // --- INICIO, HOGAR, SEMANA Y DIARIO UNIDO ---
    // =========================================================================
    const DAILY_STEPS_GOAL = 10000;
    const STUDY_GOAL_MIN = 180;
    const CAR_GOAL_MIN = 60;

    function resolveHomeGoal(candidates, fallback) {
      const match = candidates.find(value => Number.isFinite(Number(value)) && Number(value) > 0);
      return match !== undefined ? Number(match) : fallback;
    }

    function formatHomeMinutes(totalMinutes) {
      const minutes = Math.max(0, Math.round(Number(totalMinutes) || 0));
      if (minutes < 60) return `${minutes} min`;
      const hours = Math.floor(minutes / 60);
      const remaining = minutes % 60;
      return remaining ? `${hours}h ${remaining}m` : `${hours}h`;
    }

    function renderHomeGymBars() {
      const container = document.getElementById('homeGymBars');
      if (!container) return;
      const bars = Array.from(container.querySelectorAll('span'));
      if (!bars.length) return;

      const dates = [];
      for (let i = bars.length - 1; i >= 0; i--) {
        const date = new Date(currentDate + 'T12:00:00');
        date.setDate(date.getDate() - i);
        dates.push(date.toISOString().split('T')[0]);
      }

      const volumes = dates.map(dateStr => appState.workoutFeed
        .filter(workout => workout.date === dateStr && isOwnWorkoutFeedEntry(workout))
        .reduce((sum, workout) => sum + (Number(workout.volumeKg) || 0), 0));

      const maxVolume = Math.max(...volumes, 0);
      bars.forEach((bar, index) => {
        const volume = volumes[index] || 0;
        const height = maxVolume > 0 && volume > 0
          ? Math.max(10, Math.round((volume / maxVolume) * 100))
          : 10;
        bar.style.height = `${height}%`;
        bar.classList.toggle('is-today', dates[index] === currentDate);
      });
    }

    function renderHomeStepsRing(day) {
      const card = document.getElementById('homeStepsCard');
      const ring = document.getElementById('homeStepsRingValue');
      if (!card || !ring) return;

      const steps = Math.max(0, Number(day.steps) || 0);
      const goal = resolveHomeGoal([
        appState.profile?.dailyStepsGoal,
        appState.settings?.dailyStepsGoal,
        appState.dailyStepsGoal
      ], DAILY_STEPS_GOAL);
      const percent = Math.min(100, (steps / goal) * 100);
      ring.style.strokeDasharray = `${percent} 100`;
      card.classList.toggle('is-goal-met', steps === goal);
      card.classList.toggle('is-goal-exceeded', steps > goal);
    }

    function renderHomeStudyCarProgress(day) {
      const studyGoal = resolveHomeGoal([
        appState.profile?.studyGoalMin,
        appState.settings?.studyGoalMin,
        appState.studyGoalMin
      ], STUDY_GOAL_MIN);
      const carGoal = resolveHomeGoal([
        appState.profile?.carGoalMin,
        appState.settings?.carGoalMin,
        appState.carGoalMin
      ], CAR_GOAL_MIN);
      const studyMinutes = Math.max(0, Number(day.studyMinutes) || 0);
      const carMinutes = Math.max(0, Number(day.carMinutes) || 0);

      const studyBar = document.getElementById('homeStudyProgress');
      if (studyBar) {
        studyBar.style.width = `${Math.min(100, (studyMinutes / studyGoal) * 100)}%`;
        studyBar.classList.toggle('is-goal-exceeded', studyMinutes > studyGoal);
      }

      const carBar = document.getElementById('homeCarProgress');
      if (carBar) {
        carBar.style.width = `${Math.min(100, (carMinutes / carGoal) * 100)}%`;
        carBar.classList.toggle('is-goal-exceeded', carMinutes > carGoal);
      }
    }

    function renderHomeView() {
      const day = getDayData(currentDate);
      const myWorkoutsToday = appState.workoutFeed.filter(w => w.date === currentDate && isOwnWorkoutFeedEntry(w));
      document.getElementById('homeGymStat').textContent = myWorkoutsToday.length > 0
        ? `${(Number(myWorkoutsToday[0].volumeKg) || 0).toLocaleString()} kg`
        : '0 kg hoy';
      renderHomeGymBars();

      document.getElementById('homeStepsStat').textContent = `${(day.steps || 0).toLocaleString()} pasos`;
      document.getElementById('homeBikeSub').textContent = `${(day.bikeKm || 0).toFixed(1)} km bici`;
      renderHomeStepsRing(day);

      const careProfiles = Array.isArray(appState.careProfiles) ? appState.careProfiles : [];
      const careTasks = careProfiles.flatMap(profile => profile.tasks || []);
      const completedCareTasks = careTasks.filter(task => task.completed).length;
      document.getElementById('homeTurkeysStat').textContent = careTasks.length
        ? `${completedCareTasks}/${careTasks.length} tareas`
        : 'Configura tus cuidados';
      const pendingShop = appState.shoppingList.filter(i => !i.done).length;
      document.getElementById('homeShopSub').textContent = `${pendingShop} pendientes`;
      renderHomeFamilySummary();
      renderFamilyActivityFeed();

      document.getElementById('homeStudyStat').textContent = formatHomeMinutes(day.studyMinutes);
      document.getElementById('homeCarSub').textContent = `${formatHomeMinutes(day.carMinutes)} coche`;

      document.getElementById('studyMinHome').textContent = formatHomeMinutes(day.studyMinutes);
      document.getElementById('carMinHome').textContent = formatHomeMinutes(day.carMinutes);
      renderHomeStudyCarProgress(day);

      document.getElementById('homeMealsPills').innerHTML = (day.meals || []).map(m => `
        <span class="px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-800 text-xs text-slate-200">🥗 ${m.desc}</span>
      `).join('');

      document.getElementById('socialWorkoutFeedList').innerHTML = appState.workoutFeed.map(w => `
        <div class="home-workout-card studio-card rounded-2xl p-4 space-y-3">
          <div class="flex items-center justify-between">
            <div>
              <span class="text-xs font-extrabold text-white">${w.user || 'Entrenamiento'}</span>
              <span class="text-[11px] text-slate-400 block capitalize">${formatHumanDate(w.date || currentDate)}</span>
            </div>
            <button onclick="likeFeedWorkout(${w.id})" class="home-workout-like px-3 py-1 rounded-xl bg-slate-900 text-emerald-400 text-xs font-bold border border-slate-800">
              💪🏼 ${w.likes || 0}
            </button>
          </div>
          <div class="home-workout-summary bg-slate-900/90 border border-slate-800 rounded-2xl p-3.5 flex items-center justify-between gap-3">
            <div class="space-y-1 min-w-0 flex-1">
              <h4 class="text-base font-extrabold text-white">${w.title || 'Entrenamiento'}</h4>
              <div class="flex gap-3 text-xs font-mono text-slate-400 pb-1">
                <span>⏱️ ${w.duration || '—'}</span>
                <span>📦 <b class="text-emerald-400">${(Number(w.volumeKg) || 0).toLocaleString()} kg</b></span>
                <span>✔ ${Number(w.setsCount) || 0} series</span>
              </div>
              ${(w.summaryLines || []).map(l => `<p class="text-xs text-slate-300 truncate">• ${l}</p>`).join('')}
            </div>
            <div class="home-workout-avatar w-20 shrink-0">${getAnatomyBodyMapSVG(w.muscles || ['Pecho'])}</div>
          </div>
          ${w.photoUrl ? `<img src="${w.photoUrl}" class="w-full h-48 object-cover rounded-2xl border border-slate-800"/>` : ''}
          ${w.note ? `<p class="text-xs text-slate-300 italic">"${w.note}"</p>` : ''}
        </div>
      `).join('');
    }

    function likeFeedWorkout(id) {
      const w = appState.workoutFeed.find(x => x.id === id);
      if (w) w.likes = (w.likes || 0) + 1;
      saveToStorage();
    }

    function addMinutes(type, mins) {
      const day = getDayData(currentDate);
      if (type === 'study') day.studyMinutes = (day.studyMinutes || 0) + mins;
      if (type === 'car') day.carMinutes = (day.carMinutes || 0) + mins;
      saveToStorage();
    }

    function addQuickMeal() {
      const inp = document.getElementById('quickMealInput');
      const desc = inp.value.trim();
      if (!desc) return;
      const meal = { id: Date.now(), desc };
      getDayData(currentDate).meals.push(meal);
      inp.value = '';
      saveToStorage();
      syncMealToSupabase(meal, currentDate);
    }

    let activeAnimalType = 'pavos'; // pavos | gatos

    let activeCareProfileId = null;

    function openCareProfileModal(profileId = null) {
      activeCareProfileId = profileId;
      const profile = (appState.careProfiles || []).find(item => item.id === profileId);
      document.getElementById('careProfileModalTitle').textContent = profile ? 'Añadir tarea' : 'Añadir cuidado';
      document.getElementById('careProfileEmojiInput').closest('.grid').classList.toggle('hidden', !!profile);
      document.getElementById('careProfileTypeInput').classList.toggle('hidden', !!profile);
      document.getElementById('careProfileNameInput').classList.toggle('hidden', !!profile);
      document.getElementById('careProfileNameInput').value = profile?.name || '';
      document.getElementById('careProfileTasksInput').value = '';
      document.getElementById('careProfileTasksInput').placeholder = profile
        ? 'Nuevas tareas separadas por comas (ej. Paseo, Medicación)'
        : 'Tareas separadas por comas (ej. Comida, Agua, Paseo)';
      document.getElementById('careProfileModal').classList.replace('hidden', 'flex');
    }

    function closeCareProfileModal() {
      activeCareProfileId = null;
      document.getElementById('careProfileModal').classList.replace('flex', 'hidden');
    }

    function ensureCareProfiles() {
      if (!Array.isArray(appState.careProfiles)) appState.careProfiles = [];
    }

    function saveCareProfile() {
      const name = document.getElementById('careProfileNameInput').value.trim();
      const emoji = document.getElementById('careProfileEmojiInput').value.trim() || '🐾';
      const tasks = document.getElementById('careProfileTasksInput').value
        .split(',')
        .map(task => task.trim())
        .filter(Boolean);
      ensureCareProfiles();
      if (activeCareProfileId) {
        const profile = appState.careProfiles.find(item => item.id === activeCareProfileId);
        if (!profile || tasks.length === 0) return;
        const existingLabels = new Set((profile.tasks || []).map(task => task.label.toLowerCase()));
        const newTasks = tasks
          .filter(label => !existingLabels.has(label.toLowerCase()))
          .map((label, index) => ({ id: `task-${Date.now()}-${index}`, label }));
        if (newTasks.length === 0) return;
        profile.tasks = [...(profile.tasks || []), ...newTasks];
        saveToStorage();
        syncCareProfileToSupabase(profile);
        closeCareProfileModal();
        renderHogarView();
        return;
      }
      if (!name || tasks.length === 0) return;
      appState.careProfiles.push({
        id: `care-${Date.now()}`,
        name,
        emoji,
        type: document.getElementById('careProfileTypeInput').value,
        tasks: tasks.map((label, index) => ({ id: `task-${Date.now()}-${index}`, label }))
      });
      saveToStorage();
      syncCareProfileToSupabase(appState.careProfiles[appState.careProfiles.length - 1]);
      closeCareProfileModal();
      document.getElementById('careProfileNameInput').value = '';
      document.getElementById('careProfileTasksInput').value = '';
      renderHogarView();
    }

    async function toggleCareTask(profileId, taskId) {
      const profile = (appState.careProfiles || []).find(item => item.id === profileId);
      const task = profile?.tasks.find(item => item.id === taskId);
      if (!task) return;
      const wasCompleted = !!task.completed;
      task.completed = !task.completed;
      task.completedAt = task.completed ? new Date().toISOString() : '';
      saveToStorage();
      renderHogarView();
      const synced = await syncCareProfileToSupabase(profile, currentDate);
      if (
        synced
        && !wasCompleted
        && task.completed
        && currentAuthSession?.user
        && familyState.household
        && familyState.members.length > 1
        && task.supabaseId
      ) {
        await notifyFamilyCareTaskCompleted(task.supabaseId, currentDate);
      }
    }

    function deleteCareProfile(profileId) {
      const profile = (appState.careProfiles || []).find(item => item.id === profileId);
      appState.careProfiles = (appState.careProfiles || []).filter(item => item.id !== profileId);
      saveToStorage();
      deleteCareProfileFromSupabase(profile);
      renderHogarView();
    }

    function deleteCareTask(profileId, taskId) {
      const profile = (appState.careProfiles || []).find(item => item.id === profileId);
      const task = profile?.tasks.find(item => item.id === taskId);
      if (!profile || !task) return;
      profile.tasks = (profile.tasks || []).filter(item => item.id !== taskId);
      saveToStorage();
      deleteCareTaskFromSupabase(profile, task);
      renderHogarView();
    }

    function renderCareProfiles() {
      ensureCareProfiles();
      const box = document.getElementById('careProfilesContainer');
      const empty = document.getElementById('careProfilesEmpty');
      if (!box || !empty) return;
      empty.classList.toggle('hidden', appState.careProfiles.length > 0);
      box.innerHTML = appState.careProfiles.map(profile => `
        <div class="care-profile-card">
          <div class="care-profile-heading">
            <span class="care-profile-icon">${profile.name.toLowerCase().includes('gato') ? '🐱' : profile.name.toLowerCase().includes('pavo') ? '🐾' : profile.emoji}</span>
            <div class="care-profile-name">
              <h4>${profile.name}</h4>
              <p>Cuidados de tus ${profile.name.toLowerCase()}</p>
            </div>
            <div class="care-profile-meta">
              <span>▣ Próximo: <b>Hoy</b></span>
              <span>${profile.tasks.length} tareas</span>
            </div>
            <div class="care-profile-actions">
              <button onclick="openCareProfileModal('${profile.id}')" class="care-add-task-button">＋ Tarea</button>
              <button onclick="deleteCareProfile('${profile.id}')" class="care-delete-profile" aria-label="Eliminar ${profile.name}">Eliminar</button>
            </div>
          </div>
          <div class="care-task-grid">
            ${profile.tasks.map(task => `
              <div class="care-task-card ${task.completed ? 'is-completed' : ''}" data-care-task-id="${task.supabaseId || ''}">
                <button onclick="toggleCareTask('${profile.id}', '${task.id}')" class="care-task-toggle">
                  <span class="care-task-icon">${task.label.toLowerCase().includes('agua')
                    ? '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3S6 10 6 14a6 6 0 0 0 12 0c0-4-6-11-6-11Z"/></svg>'
                    : '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3v7M4 3v4m4-4v4M4 7h4m-2 0v14M16 3v18m0-18c3 2 4 5 4 8h-4"/></svg>'}</span>
                  <span class="care-task-copy">
                    <b>${task.label}</b>
                    <small>${task.completedAt ? new Date(task.completedAt).toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' }) : '◷ Pendiente'}</small>
                  </span>
                </button>
                <button onclick="deleteCareTask('${profile.id}', '${task.id}')" class="care-delete-task" aria-label="Eliminar ${task.label}">×</button>
              </div>
            `).join('')}
          </div>
        </div>
      `).join('');
      focusCareTaskFromNotification();
    }

    function focusCareTaskFromNotification() {
      const params = new URLSearchParams(window.location.search);
      const taskId = params.get('careTask');
      if (!taskId) return;
      const target = [...document.querySelectorAll('.care-task-card[data-care-task-id]')]
        .find(card => card.dataset.careTaskId === taskId);
      if (!target) return;

      target.classList.add('is-notification-target');
      target.scrollIntoView({ behavior: 'smooth', block: 'center' });
      window.setTimeout(() => target.classList.remove('is-notification-target'), 5000);
      ['careTask', 'careProfile', 'careDate'].forEach(key => params.delete(key));
      const query = params.toString();
      window.history.replaceState(
        window.history.state,
        '',
        `${window.location.pathname}${query ? `?${query}` : ''}${window.location.hash}`
      );
    }

    function ensureAnimalTasks(day) {
      if (!day.animalTasks) day.animalTasks = { pavos: {}, gatos: {} };
      if (!day.animalTasks.pavos) day.animalTasks.pavos = {};
      if (!day.animalTasks.gatos) day.animalTasks.gatos = {};
      const p = day.animalTasks.pavos;
      const hasPavosData = p.fedMorning || p.waterGiven || p.fedEvening || p.morningTime || p.waterTime || p.eveningTime;
      if (!hasPavosData && day.turkeys) {
        day.animalTasks.pavos = {
          fedMorning: !!day.turkeys.fedMorning,
          morningTime: day.turkeys.morningTime || '',
          waterGiven: !!day.turkeys.waterGiven,
          waterTime: day.turkeys.waterTime || '',
          fedEvening: !!day.turkeys.fedEvening,
          eveningTime: day.turkeys.eveningTime || ''
        };
      }
    }

    function syncPavosToTurkeys(day) {
      const p = (day.animalTasks && day.animalTasks.pavos) || {};
      day.turkeys = {
        fedMorning: !!p.fedMorning,
        morningTime: p.morningTime || '',
        waterGiven: !!p.waterGiven,
        waterTime: p.waterTime || '',
        fedEvening: !!p.fedEvening,
        eveningTime: p.eveningTime || ''
      };
    }

    function selectAnimalType(type) {
      activeAnimalType = type;
      document.getElementById('tab-animal-pavos').className = type === 'pavos' ? 'px-3 py-1.5 rounded-lg text-xs font-bold bg-emerald-500 text-slate-950 transition' : 'px-3 py-1.5 rounded-lg text-xs font-bold bg-slate-900 text-slate-400 border border-slate-800 transition';
      document.getElementById('tab-animal-gatos').className = type === 'gatos' ? 'px-3 py-1.5 rounded-lg text-xs font-bold bg-emerald-500 text-slate-950 transition' : 'px-3 py-1.5 rounded-lg text-xs font-bold bg-slate-900 text-slate-400 border border-slate-800 transition';
      renderHogarView();
    }

    function toggleTurkeyTask(field) {
      const day = getDayData(currentDate);
      ensureAnimalTasks(day);
      if (!day.animalTasks[activeAnimalType]) day.animalTasks[activeAnimalType] = {};

      const timeKeyMap = { fedMorning: 'morningTime', waterGiven: 'waterTime', fedEvening: 'eveningTime' };
      const animalObj = day.animalTasks[activeAnimalType];
      animalObj[field] = !animalObj[field];
      const nowStr = new Date().toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' });
      animalObj[timeKeyMap[field]] = animalObj[field] ? nowStr : '';
      if (activeAnimalType === 'pavos') syncPavosToTurkeys(day);
      saveToStorage();
      syncAnimalTasksToSupabase(day, currentDate);
    }

    function renderHogarView() {
      const day = getDayData(currentDate);
      ensureAnimalTasks(day);
      renderCareProfiles();
      const currentObj = day.animalTasks[activeAnimalType] || {};

      const titleEl = document.getElementById('hogarCardTitleText');
      if (titleEl) titleEl.textContent = 'Cuidados';
      const feedButton = document.getElementById('careFeedButton');
      if (feedButton) {
        feedButton.classList.toggle('hidden', activeAnimalType !== 'pavos');
        feedButton.textContent = activeAnimalType === 'pavos' ? '+ Pienso' : '';
      }

      const tabPavos = document.getElementById('tab-animal-pavos');
      const tabGatos = document.getElementById('tab-animal-gatos');
      if (tabPavos) tabPavos.className = activeAnimalType === 'pavos' ? 'px-3 py-1.5 rounded-lg text-xs font-bold bg-emerald-500 text-slate-950 transition' : 'px-3 py-1.5 rounded-lg text-xs font-bold bg-slate-900 text-slate-400 border border-slate-800 transition';
      if (tabGatos) tabGatos.className = activeAnimalType === 'gatos' ? 'px-3 py-1.5 rounded-lg text-xs font-bold bg-emerald-500 text-slate-950 transition' : 'px-3 py-1.5 rounded-lg text-xs font-bold bg-slate-900 text-slate-400 border border-slate-800 transition';

      const states = [
        { key: 'fedMorning', timeKey: 'morningTime', btn: 'btn-turkey-morning', timeEl: 'time-turkey-morning' },
        { key: 'waterGiven', timeKey: 'waterTime', btn: 'btn-turkey-water', timeEl: 'time-turkey-water' },
        { key: 'fedEvening', timeKey: 'eveningTime', btn: 'btn-turkey-evening', timeEl: 'time-turkey-evening' }
      ];

      states.forEach(s => {
        const done = currentObj[s.key];
        const btnEl = document.getElementById(s.btn);
        const tEl = document.getElementById(s.timeEl);
        if (btnEl && tEl) {
          if (done) {
            btnEl.className = 'p-3 rounded-xl border-2 border-emerald-500 bg-emerald-500/15 flex flex-col items-center text-center transition';
            tEl.textContent = `✔ ${currentObj[s.timeKey] || 'Hecho'}`;
            tEl.className = 'text-[10px] font-mono text-emerald-300 font-bold mt-0.5';
          } else {
            btnEl.className = 'p-3 rounded-xl border border-slate-800 bg-slate-900 flex flex-col items-center text-center transition';
            tEl.textContent = 'Pendiente';
            tEl.className = 'text-[10px] font-mono text-slate-500 mt-0.5';
          }
        }
      });

      scheduleShopCleanup();
      const completedShopCount = appState.shoppingList.filter(item => item.done).length;
      const deleteCompletedButton = document.getElementById('deleteCompletedShoppingItemsButton');
      document.getElementById('completedShoppingItemsCount').textContent = completedShopCount;
      deleteCompletedButton.classList.toggle('hidden', completedShopCount === 0);
      deleteCompletedButton.disabled = deletingCompletedShopItems;
      document.getElementById('shoppingListContainer').innerHTML = appState.shoppingList.map((item, index) => {
        const stateClass = item.done ? 'is-done' : 'hover:bg-slate-800';
        return `
        <div onclick="toggleShopItemAtIndex(${index})" class="shop-item cursor-pointer flex items-center justify-between bg-slate-900 px-3 py-2.5 rounded-xl border border-slate-800 text-xs ${stateClass}">
          <div class="flex items-center gap-2.5">
            <span class="w-5 h-5 rounded border flex items-center justify-center transition-colors ${item.done ? 'bg-emerald-500 border-emerald-500 text-slate-950 font-bold' : 'border-slate-700 text-transparent'}">✓</span>
            <span class="font-semibold ${item.done ? 'text-slate-500 line-through' : 'text-white'}">${item.text}</span>
          </div>
          <button type="button" onclick="event.stopPropagation(); deleteShoppingItemAtIndex(${index})" class="ml-3 shrink-0 text-slate-500 hover:text-rose-300" aria-label="Eliminar ${item.text}">✕</button>
        </div>`;
      }).join('');

      const spent = (day.expenses || []).reduce((a, b) => a + Number(b.amount || 0), 0);
      document.getElementById('todaySpentTotalLabel').textContent = `${spent.toFixed(2)} €`;
      document.getElementById('expensesListContainer').innerHTML = (day.expenses || []).map(e => `
        <div class="flex justify-between items-center bg-slate-900 px-3 py-2 rounded-xl border border-slate-800 text-xs">
          <span class="text-white">${e.desc}</span>
          <b class="font-mono text-emerald-400">${Number(e.amount).toFixed(2)} €</b>
        </div>
      `).join('');
    }
    let shoppingFeedbackTimer = null;

    function showShoppingItemFeedback(message) {
      const feedback = document.getElementById('shopItemFeedback');
      if (!feedback) return;
      clearTimeout(shoppingFeedbackTimer);
      if (!message) {
        feedback.textContent = '';
        feedback.className = 'hidden rounded-lg border px-3 py-2 text-[11px]';
        return;
      }
      feedback.textContent = message;
      feedback.className = 'rounded-lg border border-amber-400/30 bg-amber-500/10 px-3 py-2 text-[11px] text-amber-200';
      shoppingFeedbackTimer = setTimeout(() => feedback.classList.add('hidden'), 4000);
    }

    function normalizeShoppingItemName(text) {
      return text
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/\s+/g, ' ')
        .trim()
        .toLocaleLowerCase('es-ES');
    }

    function addShoppingItemToList(text) {
      const cleanText = text.replace(/\s+/g, ' ').trim();
      if (!cleanText) return false;
      const normalizedText = normalizeShoppingItemName(cleanText);
      const alreadyExists = appState.shoppingList.some(item =>
        normalizeShoppingItemName(item.text) === normalizedText
      );
      if (alreadyExists) {
        showShoppingItemFeedback(`«${cleanText}» ya está en la lista.`);
        return false;
      }

      const item = { id: Date.now(), text: cleanText, done: false };
      appState.shoppingList.unshift(item);
      saveToStorage();
      syncShoppingItemToSupabase(item);
      showShoppingItemFeedback('');
      return true;
    }

    function quickAddTurkeyFeedToShop() {
      addShoppingItemToList('Saco de pienso para los pavos');
    }

    function addShoppingItem() {
      const inp = document.getElementById('shopItemInput');
      if (addShoppingItemToList(inp.value)) inp.value = '';
    }

    const SHOP_ITEM_DELETE_AFTER_MS = 6 * 60 * 60 * 1000;
    const SHOP_DELETE_RETRY_MS = 60 * 1000;
    let shopCleanupTimer = null;
    let cleaningExpiredShopItems = false;
    let deletingCompletedShopItems = false;

    function scheduleShopCleanup(retryDelay = 0) {
      clearTimeout(shopCleanupTimer);
      if (cleaningExpiredShopItems) return;
      if (retryDelay > 0) {
        shopCleanupTimer = setTimeout(cleanupExpiredShopItems, retryDelay);
        return;
      }
      const now = Date.now();
      const waits = appState.shoppingList
        .filter(i => i.done && i.doneAt)
        .map(i => i.doneAt + SHOP_ITEM_DELETE_AFTER_MS - now);
      if (waits.some(wait => wait <= 0)) {
        cleanupExpiredShopItems();
        return;
      }
      if (!waits.length) return;
      shopCleanupTimer = setTimeout(
        cleanupExpiredShopItems,
        Math.max(retryDelay, Math.min(...waits)) + 50
      );
    }

    async function cleanupExpiredShopItems() {
      if (cleaningExpiredShopItems) return;
      cleaningExpiredShopItems = true;
      const expiredIds = appState.shoppingList
        .filter(item => item.done && item.doneAt && Date.now() - item.doneAt >= SHOP_ITEM_DELETE_AFTER_MS)
        .map(item => item.id);
      let failed = false;
      for (const id of expiredIds) {
        if (!await deleteShoppingItem(id)) failed = true;
      }
      cleaningExpiredShopItems = false;
      scheduleShopCleanup(failed ? SHOP_DELETE_RETRY_MS : 0);
    }

    function toggleShopItem(id) {
      const it = appState.shoppingList.find(i => i.id === id);
      if (!it) return;
      it.done = !it.done;
      it.doneAt = it.done ? Date.now() : 0;
      saveToStorage();
      updateShoppingItemInSupabase(it);
    }

    function toggleShopItemAtIndex(index) {
      const item = appState.shoppingList[index];
      if (item) toggleShopItem(item.id);
    }

    function deleteShoppingItemAtIndex(index) {
      const item = appState.shoppingList[index];
      if (item) return deleteShoppingItem(item.id);
    }

    async function deleteCompletedShoppingItems() {
      if (deletingCompletedShopItems) return;
      const completedIds = appState.shoppingList
        .filter(item => item.done)
        .map(item => item.id);
      if (!completedIds.length) return;

      deletingCompletedShopItems = true;
      refreshCurrentActiveView();
      try {
        for (const id of completedIds) {
          await deleteShoppingItem(id);
        }
      } finally {
        deletingCompletedShopItems = false;
        refreshCurrentActiveView();
      }
    }

    async function deleteShoppingItem(id) {
      const index = appState.shoppingList.findIndex(item => item.id === id);
      if (index < 0) return true;
      const [item] = appState.shoppingList.splice(index, 1);
      saveToStorage();
      refreshCurrentActiveView();

      if (await deleteShoppingItemFromSupabase(item)) return true;
      appState.shoppingList.splice(Math.min(index, appState.shoppingList.length), 0, item);
      saveToStorage();
      refreshCurrentActiveView();
      return false;
    }

    function addExpense() {
      const amount = parseFloat(document.getElementById('expenseAmountInput').value);
      const desc = document.getElementById('expenseDescInput').value.trim();
      if (!amount || !desc) return;
      getDayData(currentDate).expenses.push({ id: Date.now(), amount, desc });
      document.getElementById('expenseAmountInput').value = '';
      document.getElementById('expenseDescInput').value = '';
      saveToStorage();
      const savedExpense = getDayData(currentDate).expenses[getDayData(currentDate).expenses.length - 1];
      syncExpenseToSupabase(savedExpense, currentDate);
    }

    function renderWeeklyClearAudit() {
      const rows = [];
      let goodDays = 0;
      for (let i = 0; i < 7; i++) {
        const d = new Date(currentDate + 'T12:00:00');
        d.setDate(d.getDate() - i);
        const iso = d.toISOString().split('T')[0];
        const day = getDayData(iso);
        const tc = (day.turkeys.fedMorning ? 1 : 0) + (day.turkeys.waterGiven ? 1 : 0) + (day.turkeys.fedEvening ? 1 : 0);
        const wDone = appState.workoutFeed.some(w => w.date === iso && isOwnWorkoutFeedEntry(w));
        if (tc >= 2 || wDone || day.steps >= 6000) goodDays++;

        rows.push(`
          <div class="bg-slate-900 border border-slate-800 rounded-xl p-3 flex flex-wrap items-center justify-between gap-2 text-xs">
            <div>
              <b class="text-white capitalize">${formatHumanDate(iso)}</b>
              <p class="text-[11px] text-slate-400">
                🦃 Pavos: ${tc}/3 • 👣 ${(day.steps || 0).toLocaleString()} pasos • 🚴 ${(day.bikeKm || 0).toFixed(1)}km • 📚 ${day.studyMinutes || 0}m estudio
              </p>
            </div>
            <span class="px-2.5 py-1 rounded-lg font-bold ${wDone ? 'bg-emerald-500/20 text-emerald-300' : 'bg-slate-800 text-slate-400'}">
              ${wDone ? '🏋️ Fuerza OK' : 'Descanso'}
            </span>
          </div>
        `);
      }
      document.getElementById('weeklyClearCards').innerHTML = rows.join('');
      const pct = Math.round((goodDays / 7) * 100);
      document.getElementById('weeklyGlobalScore').textContent = pct + '%';
    }

    function renderJournalCombinedView() {
      const day = getDayData(currentDate);
      document.getElementById('journalDateLabel').textContent = formatHumanDate(currentDate);
      const tc = (day.turkeys.fedMorning ? 1 : 0) + (day.turkeys.waterGiven ? 1 : 0) + (day.turkeys.fedEvening ? 1 : 0);
      const wToday = appState.workoutFeed.find(w => w.date === currentDate && isOwnWorkoutFeedEntry(w));

      document.getElementById('journalTodayAttachedBadges').innerHTML = `
        <span class="px-2.5 py-1 rounded-lg bg-emerald-500/20 text-emerald-300 text-[11px] font-bold">🏋️ ${wToday ? wToday.title + ' (' + wToday.volumeKg + 'kg)' : 'Sin gym'}</span>
        <span class="px-2.5 py-1 rounded-lg bg-orange-500/20 text-orange-300 text-[11px] font-bold">👣 ${(day.steps || 0).toLocaleString()} pasos</span>
        <span class="px-2.5 py-1 rounded-lg bg-cyan-500/20 text-cyan-300 text-[11px] font-bold">🚴 ${(day.bikeKm || 0).toFixed(1)} km bici</span>
        <span class="px-2.5 py-1 rounded-lg bg-violet-500/20 text-violet-300 text-[11px] font-bold">📚 ${day.studyMinutes || 0}m estudio</span>
        <span class="px-2.5 py-1 rounded-lg bg-amber-500/20 text-amber-300 text-[11px] font-bold">🦃 Pavos ${tc}/3</span>
      `;

      const moods = ['🤩', '😄', '🙂', '😐', '😴', '💪'];
      document.getElementById('moodSelectorRow').innerHTML = moods.map(m => `
        <button onclick="getDayData('${currentDate}').mood='${m}';saveToStorage();" class="journal-mood-button ${day.mood === m ? 'is-selected' : ''}">${m}</button>
      `).join('');

      document.getElementById('personalJournalTextarea').value = day.journal || '';

      const histBox = document.getElementById('journalCombinedHistoryList');
      const dates = Object.keys(appState.days).sort().reverse();
      histBox.innerHTML = dates.map(dStr => {
        const dObj = appState.days[dStr];
        const tCount = (dObj.turkeys.fedMorning ? 1 : 0) + (dObj.turkeys.waterGiven ? 1 : 0) + (dObj.turkeys.fedEvening ? 1 : 0);
        const wDay = appState.workoutFeed.find(w => w.date === dStr && isOwnWorkoutFeedEntry(w));
        const spent = (dObj.expenses || []).reduce((a, b) => a + Number(b.amount || 0), 0);

        return `
          <div class="studio-card shop-expenses-shell journal-history-shell rounded-2xl p-4 space-y-2.5">
            <div class="journal-history-header flex items-center justify-between border-b border-slate-800 pb-2">
              <span class="journal-history-date font-extrabold text-white capitalize">📅 ${formatHumanDate(dStr)} (${dStr})</span>
              <span class="text-base">${dObj.mood || '😄'}</span>
            </div>
            <div class="journal-history-pills flex flex-wrap text-[11px]">
              <span class="journal-history-pill px-2 py-0.5 rounded bg-slate-900 text-emerald-400 font-semibold">🏋️ ${wDay ? wDay.title + ' (' + wDay.volumeKg + 'kg)' : 'Descanso'}</span>
              <span class="journal-history-pill px-2 py-0.5 rounded bg-slate-900 text-orange-300">👣 ${(dObj.steps || 0).toLocaleString()} pasos</span>
              <span class="journal-history-pill px-2 py-0.5 rounded bg-slate-900 text-cyan-300">🚴 ${(dObj.bikeKm || 0).toFixed(1)} km</span>
              <span class="journal-history-pill px-2 py-0.5 rounded bg-slate-900 text-violet-300">📚 ${dObj.studyMinutes || 0}m estudio</span>
              <span class="journal-history-pill px-2 py-0.5 rounded bg-slate-900 text-amber-300">🦃 Pavos ${tCount}/3</span>
              <span class="journal-history-pill px-2 py-0.5 rounded bg-slate-900 text-emerald-300">💶 ${spent.toFixed(2)}€</span>
            </div>
            <p class="journal-history-note leading-relaxed">
              ${dObj.journal ? dObj.journal : '<i class="text-slate-500">Sin nota escrita este día.</i>'}
            </p>
          </div>
        `;
      }).join('');
    }

    function saveJournalEntryToHistory() {
      const val = document.getElementById('personalJournalTextarea').value.trim();
      getDayData(currentDate).journal = val;
      saveToStorage();
    }

    function loadDemoData() {
      appState.days = {};
      for (let i = 4; i >= 0; i--) {
        const d = new Date();
        d.setDate(d.getDate() - i);
        const iso = d.toISOString().split('T')[0];
        const day = createEmptyDay();
        day.turkeys = { fedMorning: true, morningTime: '08:30', waterGiven: true, waterTime: '08:35', fedEvening: i !== 0, eveningTime: '19:40' };
        day.steps = 8200 + ((4 - i) * 650);
        day.studyMinutes = 90;
        day.carMinutes = 25;
        if (i % 2 === 0) {
          day.bikeKm = 11.4;
          day.bikeMinutes = 34;
          day.bikeRoutes = [{
            id: 500 + i,
            date: iso,
            timeStr: '18:15',
            km: 11.4,
            mins: 34,
            avgSpeed: 20.1,
            maxSpeed: 31.5,
            segments: [
              { pts: [[39.5696, 2.6502], [39.5735, 2.6550]], color: '#10b981', speed: 19.5 },
              { pts: [[39.5735, 2.6550], [39.5780, 2.6610]], color: '#f59e0b', speed: 26.4 },
              { pts: [[39.5780, 2.6610], [39.5820, 2.6675]], color: '#f43f5e', speed: 31.5 }
            ]
          }];
        }
        day.meals = [{ id: 1, desc: 'Pechuga de pollo con arroz y aguacate' }];
        day.expenses = [{ id: 1, amount: 14.20, desc: 'Compra supermercado' }];
        day.journal = i === 0
          ? 'Sesión de fuerza completada subiendo repeticiones, ruta en bici guardada y pavos atendidos temprano.'
          : 'Día constante cumpliendo pasos, estudio y cuidado del corral.';
        appState.days[iso] = day;
      }
      saveToStorage();
    }

    document.addEventListener('DOMContentLoaded', () => {
      const dock = document.querySelector('.bottom-dock');
      if (!dock) return;

      const header = document.querySelector('header');
      const floatingHeaderActions = document.querySelector('.header-floating-actions');
      const floatingHeaderLeft = document.querySelector('.header-floating-left');
      const headerScrollShade = document.getElementById('headerScrollShade');
      const updateFloatingHeaderActions = () => {
        if (!floatingHeaderActions || !header) return;
        const isScrolled = window.scrollY > 24;
        header.classList.toggle('is-scrolled', isScrolled);
        floatingHeaderActions.classList.toggle('is-floating', isScrolled);
        floatingHeaderLeft?.classList.toggle('is-floating', isScrolled);
        headerScrollShade?.classList.toggle('is-visible', isScrolled);
      };
      window.addEventListener('scroll', updateFloatingHeaderActions, { passive: true });
      updateFloatingHeaderActions();

      const bubble = document.getElementById('ios-floating-bubble');
      const dockButtons = dock.querySelectorAll('.dock-btn');
      let isDragging = false;
      let activePointerId = null;
      let suppressNextClick = false;
      let targetTabMatch = null;
      let dockRefreshFrame = 0;
      let dragFrame = 0;
      let pendingDragX = null;
      let dragGeometry = null;

      function getButtonTabId(button) {
        const onclickAttr = button.getAttribute('onclick');
        const match = onclickAttr && onclickAttr.match(/switchTab\(['"]([^'"]+)['"]\)/);
        return match ? match[1] : null;
      }

      function scheduleDockBubbleRefresh() {
        cancelAnimationFrame(dockRefreshFrame);
        dockRefreshFrame = requestAnimationFrame(() => {
          requestAnimationFrame(() => moveDockBubbleToActiveTab(currentActiveTab));
        });
        window.setTimeout(() => moveDockBubbleToActiveTab(currentActiveTab), 180);
      }

      function updateBubblePosition(clientX) {
        if (!bubble) return;
        if (!dragGeometry) {
          dragGeometry = {
            dockRect: dock.getBoundingClientRect(),
            bubbleWidth: bubble.offsetWidth,
            buttons: [...dockButtons]
              .map(btn => ({
                element: btn,
                tabId: getButtonTabId(btn),
                rect: btn.getBoundingClientRect()
              }))
              .filter(item => item.tabId && item.rect.width > 0)
          };
        }
        let offsetX = clientX - dragGeometry.dockRect.left;
        const minX = 6;
        const maxX = dock.offsetWidth - dragGeometry.bubbleWidth - 6;
        offsetX = Math.max(minX, Math.min(offsetX - (dragGeometry.bubbleWidth / 2), maxX));
        bubble.style.setProperty('--dock-bubble-x', `${offsetX}px`);

        const bubbleCenter = dragGeometry.dockRect.left + offsetX + (dragGeometry.bubbleWidth / 2);
        let closestTab = null;
        let closestDistance = Infinity;
        dragGeometry.buttons.forEach(({ tabId, rect }) => {
          const btnCenter = rect.left + (rect.width / 2);
          const dist = Math.abs(bubbleCenter - btnCenter);
          if (dist < closestDistance) {
            closestDistance = dist;
            closestTab = tabId;
          }
        });
        targetTabMatch = closestTab;
        dockButtons.forEach(button => {
          const tabId = getButtonTabId(button);
          button.classList.toggle('dock-preview-active', Boolean(closestTab && tabId === closestTab));
        });
      }

      dock.addEventListener('click', event => {
        if (suppressNextClick) {
          suppressNextClick = false;
          event.preventDefault();
          event.stopPropagation();
        }
      }, true);

      dock.addEventListener('pointerdown', event => {
        if (!event.isPrimary || (event.pointerType === 'mouse' && event.button !== 0)) return;
        isDragging = true;
        activePointerId = event.pointerId;
        targetTabMatch = null;
        dragGeometry = null;
        dockButtons.forEach(button => button.classList.remove('dock-preview-active'));
        dock.classList.add('dock-dragging');
        if (typeof dock.setPointerCapture === 'function') {
          try {
            dock.setPointerCapture(event.pointerId);
          } catch (_) {}
        }
        updateBubblePosition(event.clientX);
      });

      dock.addEventListener('pointermove', event => {
        if (!isDragging || event.pointerId !== activePointerId) return;
        pendingDragX = event.clientX;
        if (dragFrame) return;
        dragFrame = requestAnimationFrame(() => {
          dragFrame = 0;
          if (pendingDragX !== null) updateBubblePosition(pendingDragX);
        });
      });

      const endDrag = event => {
        if (!isDragging || (event && event.pointerId !== undefined && event.pointerId !== activePointerId)) return;
        isDragging = false;
        activePointerId = null;
        dragGeometry = null;
        pendingDragX = null;
        if (dragFrame) {
          cancelAnimationFrame(dragFrame);
          dragFrame = 0;
        }
        if (event && event.pointerId !== undefined && typeof dock.releasePointerCapture === 'function') {
          try {
            if (dock.hasPointerCapture && dock.hasPointerCapture(event.pointerId)) {
              dock.releasePointerCapture(event.pointerId);
            }
          } catch (_) {}
        }
        dock.classList.remove('dock-dragging');
        dockButtons.forEach(button => button.classList.remove('dock-preview-active'));
        if (targetTabMatch) {
          suppressNextClick = true;
          window.setTimeout(() => { suppressNextClick = false; }, 80);
          window.switchTab(targetTabMatch);
          targetTabMatch = null;
        }
      };

      dock.addEventListener('pointerup', endDrag);
      dock.addEventListener('pointercancel', endDrag);

      loadFromStorage();
      refreshCurrentActiveView();
      requestAnimationFrame(() => {
        requestAnimationFrame(() => moveDockBubbleToActiveTab(currentActiveTab));
      });
      window.addEventListener('load', () => moveDockBubbleToActiveTab(currentActiveTab), { once: true });
      window.addEventListener('resize', scheduleDockBubbleRefresh);
      window.addEventListener('orientationchange', scheduleDockBubbleRefresh);
      if (window.visualViewport) {
        window.visualViewport.addEventListener('resize', scheduleDockBubbleRefresh);
      }
      initializeAuth();
    });
