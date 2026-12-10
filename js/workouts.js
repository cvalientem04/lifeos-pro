    // =========================================================================
    // --- ESTUDIO DE FUERZA (DISEÑO ORIGINAL Y SOFISTICADO) ---
    // =========================================================================
    let activeWorkout = {
      running: false,
      title: 'Día de Pecho',
      startTimeMs: 0,
      elapsedSec: 0,
      timerId: null,
      restRemainingSec: 0,
      restTimerId: null,
      photoDataUrl: '',
      routineId: '',
      exercises: []
    };

    let currentGymSection = 'hub';
    let selectedLibraryExerciseId = '';
    let activeWorkoutDraftRestored = false;
    let pendingRoutineUpdate = null;
    let forceSubnavPositionApplied = false;
    let forceSubnavDragState = null;

    function getExerciseCatalog() {
      return EXERCISE_CATALOG;
    }

    function getExById(id) {
      return getExerciseCatalog().find(exercise => exercise.id === id) || null;
    }

    function getExercisePreviousMark(exerciseId) {
      return appState.exerciseDefaults?.[exerciseId]?.prev || getExById(exerciseId)?.prev || 'Sin historial';
    }

    function showGymSubview(sub) {
      const sessionFlow = ['active', 'save', 'goodjob'].includes(sub);
      ['hub', 'library', 'history', 'progress', 'active', 'save', 'goodjob'].forEach(s => {
        const el = document.getElementById('gym-subview-' + s);
        if (el) el.classList.toggle('hidden', s !== sub);
      });
      document.getElementById('gymSubnav')?.classList.toggle('hidden', sessionFlow);
      document.getElementById('forceLayout')?.classList.toggle('force-layout-session', sessionFlow);
      document.querySelectorAll('[data-gym-target]').forEach(button => {
        const isCurrent = button.dataset.gymTarget === sub;
        button.classList.toggle('is-active', isCurrent);
        if (isCurrent) button.setAttribute('aria-current', 'page');
        else button.removeAttribute('aria-current');
      });
      updateForceContentClearance();
      requestAnimationFrame(positionForceSubnav);
    }

    function getForceSubnavBounds(nav) {
      const margin = 8;
      const header = document.querySelector('.lifeos-header');
      const globalDock = document.querySelector('.bottom-dock');
      const dockVisible = globalDock && getComputedStyle(globalDock).display !== 'none';
      const rect = nav.getBoundingClientRect();
      const minTop = Math.max(margin, (header?.getBoundingClientRect().bottom || 0) + margin);
      const dockTop = dockVisible ? globalDock.getBoundingClientRect().top : window.innerHeight;
      const maxTop = dockTop - margin - rect.height;
      return {
        margin,
        minTop,
        maxTop,
        maxLeft: Math.max(margin, window.innerWidth - rect.width - margin),
        hasVerticalRoom: maxTop >= minTop + 32
      };
    }

    function setForceSubnavPosition(left, top) {
      const nav = document.getElementById('gymSubnav');
      if (!nav) return;
      const bounds = getForceSubnavBounds(nav);
      if (!bounds.hasVerticalRoom) return;
      const railLeft = Number(left) < window.innerWidth / 2 ? bounds.margin : bounds.maxLeft;
      const safeTop = Math.max(bounds.minTop, Math.min(Number(top) || bounds.minTop, bounds.maxTop));
      nav.style.left = `${railLeft}px`;
      nav.style.top = `${safeTop}px`;
      updateForceContentClearance();
    }

    function setForceSubnavOrientation(orientation, left, top, centerTop = false) {
      const nav = document.getElementById('gymSubnav');
      if (!nav) return false;
      appState.forceMenuPosition = {
        ...(appState.forceMenuPosition || {}),
        orientation
      };
      nav.classList.toggle('force-subnav-horizontal', orientation === 'horizontal');
      if (orientation === 'horizontal') {
        nav.style.removeProperty('left');
        nav.style.removeProperty('top');
        forceSubnavPositionApplied = true;
      } else {
        const bounds = getForceSubnavBounds(nav);
        if (!bounds.hasVerticalRoom) {
          nav.classList.add('force-subnav-horizontal');
          appState.forceMenuPosition.orientation = 'horizontal';
          updateForceContentClearance();
          return false;
        }
        nav.style.removeProperty('left');
        nav.style.removeProperty('top');
        const verticalBounds = getForceSubnavBounds(nav);
        if (!verticalBounds.hasVerticalRoom) {
          nav.classList.add('force-subnav-horizontal');
          appState.forceMenuPosition.orientation = 'horizontal';
          updateForceContentClearance();
          return false;
        }
        const preferredLeft = Number.isFinite(Number(left))
          ? Number(left)
          : Number(appState.forceMenuPosition.left) || verticalBounds.margin;
        const preferredTop = centerTop
          ? Math.max(
            verticalBounds.minTop + 32,
            Number(top) - nav.getBoundingClientRect().height / 2
          )
          : Number.isFinite(Number(top))
          ? Number(top)
          : Number(appState.forceMenuPosition.top) || verticalBounds.minTop;
        setForceSubnavPosition(preferredLeft, preferredTop);
        forceSubnavPositionApplied = true;
      }
      updateForceContentClearance();
      return true;
    }

    function updateForceContentClearance() {
      const nav = document.getElementById('gymSubnav');
      const content = document.querySelector('#forceLayout .force-content');
      if (!nav || !content) return;
      const forceView = document.getElementById('view-gym');
      const isMobile = window.innerWidth <= 1023
        && !nav.classList.contains('hidden')
        && !nav.classList.contains('force-subnav-horizontal')
        && !forceView?.classList.contains('hidden');
      const rect = nav.getBoundingClientRect();
      content.classList.toggle('force-subnav-reserve-left', isMobile && rect.left <= 16);
      content.classList.toggle('force-subnav-reserve-right', isMobile && rect.right >= window.innerWidth - 16);
    }

    function positionForceSubnav() {
      const nav = document.getElementById('gymSubnav');
      if (!nav || nav.classList.contains('hidden') || document.getElementById('view-gym')?.classList.contains('hidden')) return;
      if (window.innerWidth > 1023) {
        nav.classList.remove('force-subnav-horizontal');
        nav.style.removeProperty('left');
        nav.style.removeProperty('top');
        forceSubnavPositionApplied = false;
        updateForceContentClearance();
        return;
      }
      const saved = appState.forceMenuPosition || {};
      if (saved.orientation === 'horizontal') {
        setForceSubnavOrientation('horizontal');
        return;
      }
      nav.classList.remove('force-subnav-horizontal');
      const bounds = getForceSubnavBounds(nav);
      if (!bounds.hasVerticalRoom) {
        setForceSubnavOrientation('horizontal');
        return;
      }
      const savedLeft = Number.isFinite(Number(saved.left)) ? Number(saved.left) : bounds.margin;
      const savedTop = Number.isFinite(Number(saved.top))
        ? Number(saved.top)
        : bounds.minTop + Math.max(0, (bounds.maxTop - bounds.minTop) / 2);
      setForceSubnavPosition(
        forceSubnavPositionApplied ? parseFloat(nav.style.left) : savedLeft,
        forceSubnavPositionApplied ? parseFloat(nav.style.top) : savedTop
      );
      forceSubnavPositionApplied = true;
    }

    function saveForceSubnavPosition() {
      const nav = document.getElementById('gymSubnav');
      if (!nav) return;
      const orientation = nav.classList.contains('force-subnav-horizontal') ? 'horizontal' : 'vertical';
      appState.forceMenuPosition = { ...(appState.forceMenuPosition || {}), orientation };
      if (orientation === 'vertical') {
        appState.forceMenuPosition.left = parseFloat(nav.style.left);
        appState.forceMenuPosition.top = parseFloat(nav.style.top);
      }
      SafeStorage.set(getUserStorageKey(), JSON.stringify(appState));
    }

    function initializeForceSubnavDrag() {
      const nav = document.getElementById('gymSubnav');
      const handle = document.getElementById('gymSubnavDragHandle');
      if (!nav || !handle || nav.dataset.dragInitialized) return;
      nav.dataset.dragInitialized = 'true';
      handle.addEventListener('pointerdown', event => {
        if (window.innerWidth > 1023 || event.button !== 0) return;
        const rect = nav.getBoundingClientRect();
        forceSubnavDragState = {
          pointerId: event.pointerId,
          startX: event.clientX,
          startY: event.clientY,
          left: rect.left,
          top: rect.top,
          orientation: nav.classList.contains('force-subnav-horizontal') ? 'horizontal' : 'vertical'
        };
        handle.setPointerCapture(event.pointerId);
        nav.classList.add('force-subnav-dragging');
        event.preventDefault();
      });
      handle.addEventListener('pointermove', event => {
        if (!forceSubnavDragState || forceSubnavDragState.pointerId !== event.pointerId) return;
        if (forceSubnavDragState.orientation === 'horizontal') {
          if (event.clientY - forceSubnavDragState.startY < 52) return;
          if (setForceSubnavOrientation('vertical', event.clientX, event.clientY, true)) {
            const rect = nav.getBoundingClientRect();
            forceSubnavDragState = {
              ...forceSubnavDragState,
              startX: event.clientX,
              startY: event.clientY,
              left: rect.left,
              top: rect.top,
              orientation: 'vertical'
            };
          }
          return;
        }
        const bounds = getForceSubnavBounds(nav);
        const nextTop = forceSubnavDragState.top + event.clientY - forceSubnavDragState.startY;
        if (!bounds.hasVerticalRoom || nextTop <= bounds.minTop + 24) {
          setForceSubnavOrientation('horizontal');
          forceSubnavDragState.orientation = 'horizontal';
          return;
        }
        const nextLeft = event.clientX < window.innerWidth / 2 ? bounds.margin : bounds.maxLeft;
        setForceSubnavPosition(nextLeft, nextTop);
      });
      const stopDragging = event => {
        if (!forceSubnavDragState || forceSubnavDragState.pointerId !== event.pointerId) return;
        forceSubnavDragState = null;
        nav.classList.remove('force-subnav-dragging');
        saveForceSubnavPosition();
      };
      handle.addEventListener('pointerup', stopDragging);
      handle.addEventListener('pointercancel', stopDragging);
      handle.addEventListener('keydown', event => {
        if (window.innerWidth > 1023) return;
        event.preventDefault();
        const isHorizontal = nav.classList.contains('force-subnav-horizontal');
        const rect = nav.getBoundingClientRect();
        const bounds = getForceSubnavBounds(nav);
        if (isHorizontal) {
          if (event.key !== 'ArrowDown') return;
          const side = rect.left + rect.width / 2 < window.innerWidth / 2 ? bounds.margin : bounds.maxLeft;
          setForceSubnavOrientation('vertical', side, bounds.minTop);
        } else {
          if (!['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(event.key)) return;
          if (event.key === 'ArrowUp' && rect.top - 24 <= bounds.minTop + 24) {
            setForceSubnavOrientation('horizontal');
          } else {
            const nextTop = rect.top + (event.key === 'ArrowUp' ? -24 : event.key === 'ArrowDown' ? 24 : 0);
            const nextLeft = event.key === 'ArrowLeft' ? bounds.margin
              : event.key === 'ArrowRight' ? bounds.maxLeft : rect.left;
            setForceSubnavPosition(nextLeft, nextTop);
          }
        }
        saveForceSubnavPosition();
      });
      window.addEventListener('resize', positionForceSubnav);
      window.addEventListener('orientationchange', positionForceSubnav);
    }

    function navigateGymSection(section) {
      if (activeWorkout.running) return;
      currentGymSection = ['hub', 'library', 'history', 'progress'].includes(section) ? section : 'hub';
      showGymSubview(currentGymSection);
      if (currentGymSection === 'hub') renderHevyRoutinesHub();
      if (currentGymSection === 'library') renderExerciseLibrary();
      if (currentGymSection === 'history') renderWorkoutHistory();
      if (currentGymSection === 'progress') renderClearStrengthProgress();
    }

    function renderGymSection() {
      if (!activeWorkout.running && !activeWorkoutDraftRestored) {
        activeWorkoutDraftRestored = true;
        restoreActiveWorkoutDraft();
      }
      if (activeWorkout.running) {
        showGymSubview('active');
        renderActiveWorkoutExercises();
      } else {
        navigateGymSection(currentGymSection);
      }
    }

    function escapeGymHtml(value) {
      return String(value ?? '').replace(/[&<>"']/g, character => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;'
      })[character]);
    }

    function renderExerciseLibrary() {
      const searchBox = document.getElementById('exerciseLibrarySearch');
      const muscleSelect = document.getElementById('exerciseLibraryMuscle');
      const equipmentSelect = document.getElementById('exerciseLibraryEquipment');
      const list = document.getElementById('exerciseLibraryList');
      if (!searchBox || !muscleSelect || !equipmentSelect || !list) return;

      const catalog = getExerciseCatalog();
      if (muscleSelect.options.length === 1) {
        [...new Set(catalog.map(ex => ex.muscle))].sort().forEach(muscle => {
          muscleSelect.add(new Option(muscle, muscle));
        });
      }
      if (equipmentSelect.options.length === 1) {
        [...new Set(catalog.map(ex => ex.equip))].sort().forEach(equipment => {
          equipmentSelect.add(new Option(equipment, equipment));
        });
      }

      const query = searchBox.value.trim().toLocaleLowerCase();
      const filtered = catalog.filter(ex => {
        const matchesQuery = !query || `${ex.name} ${ex.muscle} ${ex.equip}`.toLocaleLowerCase().includes(query);
        const matchesMuscle = muscleSelect.value === 'ALL' || ex.muscle === muscleSelect.value;
        const matchesEquipment = equipmentSelect.value === 'ALL' || ex.equip === equipmentSelect.value;
        return matchesQuery && matchesMuscle && matchesEquipment;
      });
      document.getElementById('exerciseLibraryCount').textContent = `${filtered.length} ejercicios`;
      list.innerHTML = filtered.length
        ? filtered.map(ex => `
          <button type="button" class="force-library-card" onclick="openExerciseDetails('${escapeGymHtml(ex.id)}')">
            ${getRoundExerciseAvatar(ex.muscle)}
            <span class="force-library-card-copy">
              <strong>${escapeGymHtml(ex.name)}</strong>
              <span>${escapeGymHtml(ex.muscle)} · ${escapeGymHtml(ex.equip)}</span>
            </span>
            <span class="force-library-card-arrow" aria-hidden="true">›</span>
          </button>
        `).join('')
        : '<p class="force-empty-state">No hay ejercicios con esos filtros. Prueba otra búsqueda.</p>';
    }

    function renderWorkoutHistory() {
      const list = document.getElementById('workoutHistoryList');
      if (!list) return;
      const workouts = (Array.isArray(appState.workoutFeed) ? appState.workoutFeed : [])
        .slice()
        .sort((a, b) => String(b.date || '').localeCompare(String(a.date || '')));

      if (workouts.length === 0) {
        list.innerHTML = '<p class="force-empty-state">Todavía no hay entrenamientos guardados. Cuando termines una sesión, aparecerá aquí.</p>';
        return;
      }

      list.innerHTML = workouts.map(workout => {
        const exercises = Array.isArray(workout.summaryLines) ? workout.summaryLines : [];
        const exerciseDetails = getWorkoutExerciseDetails(workout);
        return `
          <article class="force-history-card">
            <div class="force-history-heading">
              <div>
                <h3>${escapeGymHtml(workout.title || 'Entrenamiento')}</h3>
                <p>${escapeGymHtml(formatHumanDate(workout.date || ''))}</p>
              </div>
              <span>${escapeGymHtml(workout.duration || '—')}</span>
            </div>
            <div class="force-history-metrics">
              <span>${Number(workout.setsCount) || 0} series</span>
              <span>${(Number(workout.volumeKg) || 0).toLocaleString()} kg</span>
            </div>
            ${exercises.length
              ? `<ul>${exercises.map(line => `<li>${escapeGymHtml(line)}</li>`).join('')}</ul>`
              : '<p class="force-history-note">No hay detalle de ejercicios para esta sesión.</p>'}
            ${exerciseDetails.length ? `
              <details class="force-history-details">
                <summary>Ver ejercicios y series</summary>
                ${exerciseDetails.map(exercise => `
                  <div class="force-history-exercise">
                    <strong>${escapeGymHtml(exercise.name)}</strong>
                    <ul>${exercise.sets.map((set, index) => `
                      <li>Serie ${index + 1}: ${formatWorkoutSet(set)}</li>
                    `).join('')}</ul>
                  </div>
                `).join('')}
              </details>
            ` : ''}
            ${workout.note ? `<p class="force-history-note">${escapeGymHtml(workout.note)}</p>` : ''}
          </article>
        `;
      }).join('');
    }

    function formatWorkoutSet(set) {
      const kg = Number(set.kg) || 0;
      const reps = Number(set.reps) || 0;
      return `${kg.toLocaleString()} kg${reps > 0 ? ` × ${reps} reps` : ''}`;
    }

    function getWorkoutExerciseDetails(workout) {
      if (Array.isArray(workout.exerciseDetails)) {
        return workout.exerciseDetails
          .filter(exercise => exercise && Array.isArray(exercise.sets) && exercise.sets.length)
          .map(exercise => ({
            id: exercise.id || '',
            name: exercise.name || 'Ejercicio',
            muscle: exercise.muscle || '',
            sets: exercise.sets.map(set => ({
              kg: Number(set.kg) || 0,
              reps: Number(set.reps) || 0
            }))
          }));
      }

      const lines = Array.isArray(workout.summaryLines) ? workout.summaryLines : [];
      const details = [];
      lines.forEach(line => {
        const exercise = getExerciseCatalog().find(item => line.toLocaleLowerCase().includes(item.name.toLocaleLowerCase()));
        const weightMatch = line.match(/(\d+(?:[.,]\d+)?)\s*kg/i);
        const repsMatch = line.match(/kg\s*[×x]\s*(\d+)/i);
        if (!exercise || !weightMatch) return;
        const setCountMatch = line.match(/^(\d+)\s*[×x]/i);
        const kg = Number.parseFloat(weightMatch[1].replace(',', '.')) || 0;
        const reps = repsMatch ? Number.parseInt(repsMatch[1], 10) : 0;
        details.push({
          id: exercise.id,
          name: exercise.name,
          muscle: exercise.muscle,
          sets: Array.from({ length: Math.max(1, Number.parseInt(setCountMatch?.[1] || '1', 10)) }, () => ({ kg, reps }))
        });
      });
      return details;
    }

    function getSetMetrics(sets) {
      return sets.reduce((best, set) => {
        const kg = Math.max(0, Number(set.kg) || 0);
        const reps = Math.max(0, Number(set.reps) || 0);
        return {
          maxKg: Math.max(best.maxKg, kg),
          estimated1Rm: Math.max(best.estimated1Rm, reps ? kg * (1 + reps / 30) : 0),
          bestSetVolume: Math.max(best.bestSetVolume, kg * reps),
          maxReps: Math.max(best.maxReps, reps)
        };
      }, { maxKg: 0, estimated1Rm: 0, bestSetVolume: 0, maxReps: 0 });
    }

    function getWorkoutRecords(newDetails, previousWorkouts) {
      const records = [];
      newDetails.forEach(exercise => {
        const previousSets = previousWorkouts
          .flatMap(workout => getWorkoutExerciseDetails(workout))
          .filter(item => item.id === exercise.id || item.name === exercise.name)
          .flatMap(item => item.sets);
        const previousMetrics = getSetMetrics(previousSets);
        const metrics = getSetMetrics(exercise.sets);
        if (!previousSets.length) {
          records.push({ exercise: exercise.name, label: 'Primera marca', value: `${metrics.maxKg} kg` });
          return;
        }
        if (metrics.maxKg > previousMetrics.maxKg) {
          records.push({ exercise: exercise.name, label: 'Peso máximo', value: `${metrics.maxKg} kg` });
        }
        if (metrics.estimated1Rm > previousMetrics.estimated1Rm) {
          records.push({ exercise: exercise.name, label: '1RM estimado', value: `${Math.round(metrics.estimated1Rm)} kg` });
        }
        if (metrics.bestSetVolume > previousMetrics.bestSetVolume) {
          records.push({ exercise: exercise.name, label: 'Volumen por serie', value: `${metrics.bestSetVolume.toLocaleString()} kg·reps` });
        }
        if (metrics.maxReps > previousMetrics.maxReps) {
          records.push({ exercise: exercise.name, label: 'Repeticiones', value: `${metrics.maxReps} reps` });
        }
      });
      return records;
    }

    function getPersonalRecordCount() {
      const bestByExercise = new Map();
      let count = 0;
      (Array.isArray(appState.workoutFeed) ? appState.workoutFeed : [])
        .slice()
        .map((workout, feedIndex) => ({ workout, feedIndex }))
        .sort((a, b) => String(a.workout.date || '').localeCompare(String(b.workout.date || '')) || b.feedIndex - a.feedIndex)
        .forEach(({ workout }) => {
          getWorkoutExerciseDetails(workout).forEach(exercise => {
            const key = exercise.id || exercise.name;
            const best = bestByExercise.get(key) || { maxKg: 0, estimated1Rm: 0, bestSetVolume: 0, maxReps: 0 };
            const metrics = getSetMetrics(exercise.sets);
            if (metrics.maxKg > best.maxKg) count++;
            if (metrics.estimated1Rm > best.estimated1Rm) count++;
            if (metrics.bestSetVolume > best.bestSetVolume) count++;
            if (metrics.maxReps > best.maxReps) count++;
            bestByExercise.set(key, {
              maxKg: Math.max(best.maxKg, metrics.maxKg),
              estimated1Rm: Math.max(best.estimated1Rm, metrics.estimated1Rm),
              bestSetVolume: Math.max(best.bestSetVolume, metrics.bestSetVolume),
              maxReps: Math.max(best.maxReps, metrics.maxReps)
            });
          });
        });
      return count;
    }

    function openExerciseDetails(exerciseId) {
      const exercise = getExerciseCatalog().find(item => item.id === exerciseId);
      if (!exercise) return;
      selectedLibraryExerciseId = exercise.id;
      document.getElementById('exerciseDetailTitle').textContent = exercise.name;
      document.getElementById('exerciseDetailMeta').textContent = `${exercise.muscle} · ${exercise.equip}`;
      document.getElementById('exerciseDetailPrevious').textContent = getExercisePreviousMark(exercise.id);
      document.getElementById('exerciseDetailFeedback').textContent = '';
      document.getElementById('exerciseDetailRoutineSelect').innerHTML = appState.routines.map(routine =>
        `<option value="${escapeGymHtml(routine.id)}">${escapeGymHtml(routine.title)}</option>`
      ).join('');
      document.getElementById('exerciseDetailModal').classList.replace('hidden', 'flex');
    }

    function closeExerciseDetails() {
      document.getElementById('exerciseDetailModal').classList.replace('flex', 'hidden');
      selectedLibraryExerciseId = '';
    }

    function addLibraryExerciseToRoutine() {
      const exercise = getExerciseCatalog().find(item => item.id === selectedLibraryExerciseId);
      const routineId = document.getElementById('exerciseDetailRoutineSelect').value;
      const routine = appState.routines.find(item => item.id === routineId);
      const feedback = document.getElementById('exerciseDetailFeedback');
      if (!exercise || !routine) {
        feedback.textContent = 'Crea primero una rutina para poder añadir este ejercicio.';
        return;
      }
      if (!Array.isArray(routine.exerciseIds)) routine.exerciseIds = [];
      if (routine.exerciseIds.includes(exercise.id)) {
        feedback.textContent = 'Este ejercicio ya está en esa rutina.';
        return;
      }
      routine.exerciseIds.push(exercise.id);
      saveToStorage();
      renderHevyRoutinesHub();
      feedback.textContent = `Añadido a «${routine.title}».`;
    }

    function startLibraryExerciseWorkout() {
      const exercise = getExerciseCatalog().find(item => item.id === selectedLibraryExerciseId);
      if (!exercise) return;
      closeExerciseDetails();
      activeWorkout.running = true;
      activeWorkout.title = exercise.name;
      activeWorkout.startTimeMs = Date.now();
      activeWorkout.elapsedSec = 0;
      activeWorkout.photoDataUrl = '';
      activeWorkout.routineId = '';
      activeWorkout.exercises = [createWorkoutExercise(exercise.id)];
      startActiveWorkoutClock();
      persistActiveWorkoutDraft();
      showGymSubview('active');
      renderActiveWorkoutExercises();
    }

    function createWorkoutExercise(exerciseId, routine = null) {
      const meta = getExById(exerciseId);
      if (!meta) throw new Error(`Exercise not found in catalog: ${exerciseId}`);
      const def = (appState.exerciseDefaults && appState.exerciseDefaults[exerciseId]) || {
        kg: meta.defaultKg,
        reps: meta.defaultReps,
        prev: meta.prev
      };
      const routineSettings = routine?.exerciseSettings?.[exerciseId] || {};
      const kg = Number.isFinite(Number(routineSettings.kg)) ? Number(routineSettings.kg) : def.kg;
      const reps = Number.isFinite(Number(routineSettings.reps)) ? Number(routineSettings.reps) : def.reps;
      const setCount = Math.max(1, Math.min(20, Number.parseInt(routineSettings.setCount, 10) || 3));
      return {
        id: meta.id,
        name: meta.name,
        muscle: meta.muscle,
        prev: def.prev,
        sets: Array.from({ length: setCount }, () => ({ kg, reps, done: false }))
      };
    }

    function persistActiveWorkoutDraft() {
      if (!activeWorkout.running) return;
      appState.activeWorkoutDraft = {
        title: activeWorkout.title,
        startTimeMs: activeWorkout.startTimeMs,
        elapsedSec: activeWorkout.elapsedSec,
        routineId: activeWorkout.routineId,
        exercises: activeWorkout.exercises.map(exercise => ({
          id: exercise.id,
          name: exercise.name,
          muscle: exercise.muscle,
          prev: exercise.prev,
          sets: exercise.sets.map(set => ({
            kg: Number(set.kg) || 0,
            reps: Number(set.reps) || 0,
            done: !!set.done
          }))
        }))
      };
      SafeStorage.set(getUserStorageKey(), JSON.stringify(appState));
    }

    function restoreActiveWorkoutDraft() {
      const draft = appState.activeWorkoutDraft;
      if (!draft || !Array.isArray(draft.exercises)) return false;
      const exercises = draft.exercises.filter(exercise => getExById(exercise.id)).map(exercise => ({
        ...createWorkoutExercise(exercise.id),
        prev: exercise.prev || '',
        sets: (Array.isArray(exercise.sets) ? exercise.sets : []).map(set => ({
          kg: Number(set.kg) || 0,
          reps: Number(set.reps) || 0,
          done: !!set.done
        }))
      }));
      activeWorkout = {
        ...activeWorkout,
        running: true,
        title: draft.title || 'Sesión de Fuerza',
        startTimeMs: Number(draft.startTimeMs) || Date.now(),
        elapsedSec: Number(draft.elapsedSec) || 0,
        routineId: draft.routineId || '',
        exercises
      };
      startActiveWorkoutClock();
      return true;
    }

    function updateActiveWorkoutSummary() {
      let totalVol = 0;
      let doneSets = 0;
      let totalSets = 0;
      const activeMuscles = [];
      activeWorkout.exercises.forEach(exercise => {
        if (!activeMuscles.includes(exercise.muscle)) activeMuscles.push(exercise.muscle);
        exercise.sets.forEach(set => {
          totalSets++;
          if (!set.done) return;
          doneSets++;
          totalVol += (Number(set.kg) || 0) * (Number(set.reps) || 0);
        });
      });
      document.getElementById('liveWorkoutVolume').textContent = `${totalVol.toLocaleString()} kg`;
      document.getElementById('liveWorkoutSets').textContent = `${doneSets}/${totalSets}`;
      const progress = document.getElementById('activeWorkoutProgressBar');
      if (progress) progress.style.width = `${totalSets ? Math.round((doneSets / totalSets) * 100) : 0}%`;
      const bodyMap = document.getElementById('miniBodyMapTop');
      if (bodyMap) bodyMap.innerHTML = getAnatomyBodyMapSVG(activeMuscles);
    }

    function renderHevyRoutinesHub() {
      const box = document.getElementById('hevyRoutinesList');
      box.innerHTML = appState.routines.map(r => {
        const exerciseIds = Array.isArray(r.exerciseIds) ? r.exerciseIds : [];
        const names = exerciseIds.map(id => getExById(id)?.name || 'Ejercicio no disponible').join(' • ');
        const title = r.title || 'Rutina sin nombre';
        const icon = title.startsWith('🔥') ? '🔥'
          : title.startsWith('💪') ? '💪'
            : title.startsWith('🦵') ? '🦵' : '🏋️';
        const displayTitle = title.replace(/^(🔥|💪|🦵)\s*/, '');
        return `
          <div class="force-routine-card">
            <div class="force-routine-heading">
              <span class="force-routine-icon" aria-hidden="true">${icon}</span>
              <h4>${escapeGymHtml(displayTitle)}</h4>
              <span class="force-routine-count">⚒ ${exerciseIds.length} ej</span>
            </div>
            <p class="force-routine-exercises">${escapeGymHtml(names || 'Sin ejercicios')}</p>
            <div class="force-routine-actions">
              <button onclick="startRoutineWorkout('${escapeGymHtml(r.id)}')" class="force-start-button">
                ▶ Empezar Plan
              </button>
              <button onclick="openRoutineEditor('${escapeGymHtml(r.id)}')" class="force-edit-button">
                ✎ <span>Editar</span>
              </button>
            </div>
          </div>
        `;
      }).join('');
    }

    let activeRoutineEditorId = '';
    let activeRoutineEditorDraft = null;

    function openRoutineEditor(routineId) {
      const routine = appState.routines.find(item => item.id === routineId);
      if (!routine) return;
      activeRoutineEditorId = routineId;
      activeRoutineEditorDraft = {
        title: routine.title || '',
        exerciseIds: Array.isArray(routine.exerciseIds) ? [...routine.exerciseIds] : [],
        exerciseSettings: { ...(routine.exerciseSettings || {}) }
      };
      document.getElementById('routineEditorName').value = routine.title || '';
      document.getElementById('routineEditorFeedback').textContent = '';
      renderRoutineEditor();
      document.getElementById('routineEditorModal').classList.replace('hidden', 'flex');
    }

    function closeRoutineEditor() {
      document.getElementById('routineEditorModal').classList.replace('flex', 'hidden');
      activeRoutineEditorId = '';
      activeRoutineEditorDraft = null;
    }

    function addExerciseToActiveRoutine() {
      if (activeRoutineEditorId) openExercisePickerForRoutine(activeRoutineEditorId);
    }

    function renderRoutineEditor() {
      const list = document.getElementById('routineEditorExerciseList');
      if (!activeRoutineEditorDraft || !list) return;
      const exerciseIds = activeRoutineEditorDraft.exerciseIds;
      list.innerHTML = exerciseIds.length
        ? exerciseIds.map((id, index) => {
          const exercise = getExById(id);
          const name = exercise?.name || 'Ejercicio no disponible';
          const detail = exercise ? `${exercise.muscle} · ${exercise.equip}` : 'No está en la biblioteca';
          return `
            <div class="force-routine-editor-row">
              <div class="force-routine-editor-copy">
                <strong>${escapeGymHtml(name)}</strong>
                <span>${escapeGymHtml(detail)}</span>
              </div>
              <button type="button" class="force-routine-editor-action" onclick="moveRoutineExercise(${index}, -1)" aria-label="Mover ejercicio arriba" ${index === 0 ? 'disabled' : ''}>↑</button>
              <button type="button" class="force-routine-editor-action" onclick="moveRoutineExercise(${index}, 1)" aria-label="Mover ejercicio abajo" ${index === exerciseIds.length - 1 ? 'disabled' : ''}>↓</button>
              <button type="button" class="force-routine-editor-action force-routine-editor-action-remove" onclick="removeRoutineExercise(${index})" aria-label="Quitar ejercicio">✕</button>
            </div>
          `;
        }).join('')
        : '<p class="force-empty-state">Esta rutina todavía no tiene ejercicios.</p>';
    }

    function moveRoutineExercise(index, direction) {
      if (!activeRoutineEditorDraft) return;
      const nextIndex = index + direction;
      if (index < 0 || nextIndex < 0 || nextIndex >= activeRoutineEditorDraft.exerciseIds.length) return;
      [activeRoutineEditorDraft.exerciseIds[index], activeRoutineEditorDraft.exerciseIds[nextIndex]] =
        [activeRoutineEditorDraft.exerciseIds[nextIndex], activeRoutineEditorDraft.exerciseIds[index]];
      renderRoutineEditor();
    }

    function removeRoutineExercise(index) {
      if (!activeRoutineEditorDraft || index < 0 || index >= activeRoutineEditorDraft.exerciseIds.length) return;
      activeRoutineEditorDraft.exerciseIds.splice(index, 1);
      renderRoutineEditor();
    }

    function saveRoutineEditor() {
      const routine = appState.routines.find(item => item.id === activeRoutineEditorId);
      const title = document.getElementById('routineEditorName').value.trim();
      const feedback = document.getElementById('routineEditorFeedback');
      if (!routine || !activeRoutineEditorDraft) return;
      if (!title) {
        feedback.textContent = 'Escribe un nombre para la rutina.';
        return;
      }
      routine.title = title;
      routine.exerciseIds = [...activeRoutineEditorDraft.exerciseIds];
      routine.exerciseSettings = { ...activeRoutineEditorDraft.exerciseSettings };
      saveToStorage();
      renderHevyRoutinesHub();
      closeRoutineEditor();
    }

    function deleteRoutineFromEditor() {
      const routineIndex = appState.routines.findIndex(item => item.id === activeRoutineEditorId);
      if (routineIndex < 0) return;
      if (!confirm(`¿Eliminar la rutina «${appState.routines[routineIndex].title}»?`)) return;
      appState.routines.splice(routineIndex, 1);
      saveToStorage();
      closeRoutineEditor();
      renderHevyRoutinesHub();
    }

    function startRoutineWorkout(routineId) {
      const r = appState.routines.find(x => x.id === routineId);
      if (!r) {
        setAuthFeedback('No se encontró esa rutina. Vuelve a la lista y elige una rutina válida.', 'error', true);
        return;
      }
      const exerciseIds = Array.isArray(r.exerciseIds) ? r.exerciseIds : [];
      const missingExercise = exerciseIds.find(id => !getExById(id));
      if (missingExercise) {
        console.error(`Routine "${r.title}" refers to missing exercise "${missingExercise}".`);
        setAuthFeedback('Esta rutina contiene un ejercicio que ya no está en la biblioteca. Edítala antes de empezar.', 'error', true);
        return;
      }
      activeWorkout.running = true;
      activeWorkout.title = r.title;
      activeWorkout.startTimeMs = Date.now();
      activeWorkout.elapsedSec = 0;
      activeWorkout.photoDataUrl = '';
      activeWorkout.routineId = r.id;
      activeWorkout.exercises = exerciseIds.map(id => createWorkoutExercise(id, r));
      startActiveWorkoutClock();
      persistActiveWorkoutDraft();
      showGymSubview('active');
      renderActiveWorkoutExercises();
    }

    function startEmptyWorkout() {
      activeWorkout.running = true;
      activeWorkout.title = 'Sesión de Fuerza Libre';
      activeWorkout.startTimeMs = Date.now();
      activeWorkout.elapsedSec = 0;
      activeWorkout.photoDataUrl = '';
      activeWorkout.routineId = '';
      activeWorkout.exercises = [];
      startActiveWorkoutClock();
      persistActiveWorkoutDraft();
      showGymSubview('active');
      renderActiveWorkoutExercises();
      openExercisePickerModal('ACTIVE');
    }

    function startActiveWorkoutClock() {
      if (activeWorkout.timerId) clearInterval(activeWorkout.timerId);
      activeWorkout.timerId = setInterval(() => {
        if (!activeWorkout.running) return;
        activeWorkout.elapsedSec = Math.floor((Date.now() - activeWorkout.startTimeMs) / 1000);
        const m = Math.floor(activeWorkout.elapsedSec / 60);
        const s = activeWorkout.elapsedSec % 60;
        const txt = m > 0 ? `${m}m ${s}s` : `${s}s`;
        const el = document.getElementById('liveWorkoutDuration');
        if (el) el.textContent = txt;
        const mb = document.getElementById('minBannerTimer');
        if (mb) mb.textContent = `${txt} ➔ Volver`;
      }, 1000);
    }

    function startRestCountdown(seconds = 90) {
      if (activeWorkout.restTimerId) clearInterval(activeWorkout.restTimerId);
      activeWorkout.restRemainingSec = seconds;
      const lbl = document.getElementById('restTimerText');
      activeWorkout.restTimerId = setInterval(() => {
        activeWorkout.restRemainingSec--;
        if (activeWorkout.restRemainingSec <= 0) {
          clearInterval(activeWorkout.restTimerId);
          if (lbl) lbl.textContent = '¡Listo!';
          return;
        }
        const m = Math.floor(activeWorkout.restRemainingSec / 60);
        const s = String(activeWorkout.restRemainingSec % 60).padStart(2, '0');
        if (lbl) lbl.textContent = `${m}:${s}`;
      }, 1000);
    }

    function renderActiveWorkoutExercises() {
      document.getElementById('activeWorkoutHeaderTitle').textContent = activeWorkout.title;
      document.getElementById('minBannerTitle').textContent = activeWorkout.title;
      updateActiveWorkoutSummary();

      const container = document.getElementById('activeWorkoutExercisesContainer');
      if (activeWorkout.exercises.length === 0) {
        container.innerHTML = `<p class="text-xs text-slate-500 text-center py-6">Pulsa "+ Añadir Ejercicios" abajo para marcar varios ejercicios a la vez.</p>`;
        return;
      }

      container.innerHTML = activeWorkout.exercises.map((ex, exIdx) => {
        const best1RM = Math.max(...ex.sets.map(s => Math.round((Number(s.kg) || 0) * (1 + (Number(s.reps) || 0) / 30))), 0);
        return `
          <div class="studio-card rounded-2xl p-3.5 space-y-3" data-active-exercise-index="${exIdx}">
            <div class="flex items-center justify-between">
              <div class="flex items-center gap-2.5">
                ${getRoundExerciseAvatar(ex.muscle)}
                <div>
                  <h4 class="text-sm font-extrabold text-emerald-400 leading-tight">${escapeGymHtml(ex.name)}</h4>
                  <span class="text-[10px] text-slate-400">${escapeGymHtml(ex.muscle)} • 1RM Est: <b data-exercise-best-1rm="${exIdx}" class="text-amber-300 font-mono">${best1RM} kg</b></span>
                </div>
              </div>
              <button type="button" onclick="removeExerciseFromActive(${exIdx})" aria-label="Quitar ${escapeGymHtml(ex.name)} de la sesión" class="text-slate-500 hover:text-rose-400 text-xs px-2">✕</button>
            </div>

            <div class="grid grid-cols-12 gap-1.5 text-[10px] font-bold uppercase text-slate-400 px-2 text-center">
              <div class="col-span-2">SERIE</div>
              <div class="col-span-4">ANTERIOR</div>
              <div class="col-span-2">KG</div>
              <div class="col-span-2">REPES</div>
              <div class="col-span-2">OK</div>
            </div>

            <div class="space-y-1.5">
              ${ex.sets.map((st, setIdx) => `
                <div class="grid grid-cols-12 gap-1.5 items-center p-1.5 rounded-xl border border-transparent transition ${st.done ? 'set-row-completed' : 'bg-slate-900/70'}">
                  <div class="col-span-2 text-center">
                    <span class="inline-block w-6 h-6 rounded-lg bg-slate-800 text-xs font-extrabold leading-6 text-white">${setIdx + 1}</span>
                  </div>
                  <div class="col-span-4 text-center text-xs font-mono text-slate-400">${escapeGymHtml(ex.prev || '—')}</div>
                  <div class="col-span-2">
                    <input type="number" min="0" step="0.5" value="${st.kg}" onchange="updateSetVal(${exIdx}, ${setIdx}, 'kg', this.value, this)" onfocus="this.select()" class="w-full bg-slate-950 border border-slate-700 rounded-lg py-1 text-center text-xs font-extrabold text-white">
                  </div>
                  <div class="col-span-2">
                    <input type="number" min="0" value="${st.reps}" onchange="updateSetVal(${exIdx}, ${setIdx}, 'reps', this.value, this)" onfocus="this.select()" class="w-full bg-slate-950 border border-slate-700 rounded-lg py-1 text-center text-xs font-extrabold text-white">
                  </div>
                  <div class="col-span-2 flex justify-center">
                    <button type="button" aria-label="Marcar serie ${setIdx + 1} de ${escapeGymHtml(ex.name)} como ${st.done ? 'no hecha' : 'hecha'}" aria-pressed="${st.done}" onclick="toggleSetCheck(${exIdx}, ${setIdx})" class="w-8 h-7 rounded-lg border border-slate-700 bg-slate-800 text-slate-300 font-extrabold text-xs flex items-center justify-center transition ${st.done ? 'check-btn-completed' : ''}">
                      ✓
                    </button>
                  </div>
                </div>
              `).join('')}
            </div>

            <button onclick="addSetToExercise(${exIdx})" class="w-full py-2 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-xs font-bold text-slate-200 transition">
              + Añadir Serie
            </button>
          </div>
        `;
      }).join('');
    }

    function updateSetVal(exIdx, setIdx, field, val, input) {
      const set = activeWorkout.exercises[exIdx]?.sets[setIdx];
      if (!set || !['kg', 'reps'].includes(field)) return;
      const value = Number.parseFloat(val);
      set[field] = Number.isFinite(value) && value >= 0 ? value : 0;
      if (input) input.value = String(set[field]);
      const exercise = activeWorkout.exercises[exIdx];
      const best1RM = Math.max(...exercise.sets.map(item =>
        Math.round((Number(item.kg) || 0) * (1 + (Number(item.reps) || 0) / 30))
      ), 0);
      const best1RmLabel = document.querySelector(`[data-exercise-best-1rm="${exIdx}"]`);
      if (best1RmLabel) best1RmLabel.textContent = `${best1RM} kg`;
      persistActiveWorkoutDraft();
      updateActiveWorkoutSummary();
    }

    function toggleSetCheck(exIdx, setIdx) {
      const st = activeWorkout.exercises[exIdx]?.sets[setIdx];
      if (!st) return;
      st.done = !st.done;
      if (st.done) startRestCountdown(90);
      persistActiveWorkoutDraft();
      renderActiveWorkoutExercises();
    }

    function addSetToExercise(exIdx) {
      const sets = activeWorkout.exercises[exIdx]?.sets;
      if (!sets) return;
      const last = sets[sets.length - 1] || { kg: 60, reps: 10 };
      sets.push({ kg: last.kg, reps: last.reps, done: false });
      persistActiveWorkoutDraft();
      renderActiveWorkoutExercises();
    }

    function removeExerciseFromActive(exIdx) {
      if (exIdx < 0 || exIdx >= activeWorkout.exercises.length) return;
      activeWorkout.exercises.splice(exIdx, 1);
      persistActiveWorkoutDraft();
      renderActiveWorkoutExercises();
    }

    function openSaveWorkoutScreen() {
      let totalVol = 0;
      let doneSets = 0;
      activeWorkout.exercises.forEach(ex => {
        ex.sets.forEach(st => { if (st.done) { doneSets++; totalVol += (Number(st.kg) || 0) * (Number(st.reps) || 0); } });
      });

      if (doneSets === 0) {
        if (!confirm('No has marcado ninguna serie. Si continúas, se guardará la sesión sin resultados ni récords. ¿Quieres continuar?')) return;
      }
      activeWorkout.elapsedSec = Math.floor((Date.now() - activeWorkout.startTimeMs) / 1000);
      if (activeWorkout.timerId) clearInterval(activeWorkout.timerId);
      activeWorkout.timerId = null;
      persistActiveWorkoutDraft();
      const mins = Math.max(1, Math.round(activeWorkout.elapsedSec / 60));
      document.getElementById('saveWorkoutTitleInput').value = activeWorkout.title;
      document.getElementById('saveScreenDuration').textContent = `${mins}min`;
      document.getElementById('saveScreenVolume').textContent = `${totalVol.toLocaleString()} kg`;
      document.getElementById('saveScreenSets').textContent = doneSets;
      showGymSubview('save');
    }

    function backToActiveWorkout() {
      activeWorkout.startTimeMs = Date.now() - activeWorkout.elapsedSec * 1000;
      startActiveWorkoutClock();
      showGymSubview('active');
    }

    function getPendingRoutineUpdate(routineId, exercises) {
      const routine = appState.routines.find(item => item.id === routineId);
      if (!routine) return null;
      const exerciseIds = exercises.map(exercise => exercise.id);
      const savedIds = Array.isArray(routine.exerciseIds) ? routine.exerciseIds : [];
      const idsChanged = exerciseIds.length !== savedIds.length
        || exerciseIds.some((id, index) => id !== savedIds[index]);
      const settings = { ...(routine.exerciseSettings || {}) };
      const setsChanged = exercises.some(exercise =>
        (Number.parseInt(settings[exercise.id]?.setCount, 10) || 3) !== exercise.sets.length
      );
      if (!idsChanged && !setsChanged) return null;
      exercises.forEach(exercise => {
        settings[exercise.id] = {
          ...(settings[exercise.id] || {}),
          setCount: exercise.sets.length
        };
      });
      return { routineId, exerciseIds, exerciseSettings: settings };
    }

    function openRoutineUpdatePrompt() {
      if (!pendingRoutineUpdate) return;
      document.getElementById('routineUpdatePromptName').textContent =
        appState.routines.find(item => item.id === pendingRoutineUpdate.routineId)?.title || 'esta rutina';
      document.getElementById('routineUpdatePromptFeedback').textContent = '';
      document.getElementById('routineUpdatePromptModal').classList.replace('hidden', 'flex');
    }

    function closeRoutineUpdatePrompt() {
      const modal = document.getElementById('routineUpdatePromptModal');
      if (modal) modal.classList.replace('flex', 'hidden');
      pendingRoutineUpdate = null;
    }

    function applyPendingRoutineUpdate() {
      if (!pendingRoutineUpdate) return;
      const routine = appState.routines.find(item => item.id === pendingRoutineUpdate.routineId);
      if (!routine) {
        document.getElementById('routineUpdatePromptFeedback').textContent = 'La rutina original ya no existe.';
        return;
      }
      routine.exerciseIds = [...pendingRoutineUpdate.exerciseIds];
      routine.exerciseSettings = { ...pendingRoutineUpdate.exerciseSettings };
      saveToStorage();
      renderHevyRoutinesHub();
      closeRoutineUpdatePrompt();
      showGymSubview('goodjob');
    }

    function openSavedWorkoutHistory() {
      closeRoutineUpdatePrompt();
      navigateGymSection('history');
    }

    function handleHevyPhotoSelect(ev) {
      const file = ev.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = (e) => {
        activeWorkout.photoDataUrl = e.target.result;
        document.getElementById('photoUploadLabelText').textContent = '✔ Foto lista para guardar';
        const prev = document.getElementById('savePhotoPreviewBox');
        prev.classList.remove('hidden');
        prev.innerHTML = `<img src="${activeWorkout.photoDataUrl}" class="w-full h-40 object-cover rounded-2xl border border-slate-700"/>`;
      };
      reader.readAsDataURL(file);
    }

    function confirmAndSaveHevyWorkout() {
      if (!activeWorkout.running) return;
      const workoutClockWasRunning = !!activeWorkout.timerId;
      if (activeWorkout.timerId) clearInterval(activeWorkout.timerId);
      if (activeWorkout.restTimerId) clearInterval(activeWorkout.restTimerId);
      activeWorkout.timerId = null;
      activeWorkout.restTimerId = null;
      if (workoutClockWasRunning) {
        activeWorkout.elapsedSec = Math.floor((Date.now() - activeWorkout.startTimeMs) / 1000);
      }

      const completedExercises = activeWorkout.exercises.map(exercise => ({
        ...exercise,
        sets: exercise.sets.map(set => ({ ...set }))
      }));
      const exerciseDetails = completedExercises
        .map(exercise => ({
          id: exercise.id,
          name: exercise.name,
          muscle: exercise.muscle,
          sets: exercise.sets.filter(set => set.done).map(set => ({
            kg: Math.max(0, Number(set.kg) || 0),
            reps: Math.max(0, Number(set.reps) || 0)
          }))
        }))
        .filter(exercise => exercise.sets.length > 0);
      const previousWorkouts = [...(Array.isArray(appState.workoutFeed) ? appState.workoutFeed : [])];
      const personalRecords = getWorkoutRecords(exerciseDetails, previousWorkouts);
      const title = document.getElementById('saveWorkoutTitleInput').value.trim() || activeWorkout.title;
      const note = document.getElementById('saveWorkoutDescInput').value.trim() || 'Sesión completada.';
      const mins = Math.max(1, Math.round(activeWorkout.elapsedSec / 60));
      const muscles = [...new Set(exerciseDetails.map(exercise => exercise.muscle).filter(Boolean))];
      const summaryLines = exerciseDetails.map(exercise => {
        const metrics = getSetMetrics(exercise.sets);
        return `${exercise.sets.length}x ${exercise.name} (${metrics.maxKg}kg)`;
      });
      const totalVol = exerciseDetails.reduce((total, exercise) =>
        total + exercise.sets.reduce((sum, set) => sum + set.kg * set.reps, 0), 0);
      const setsCount = exerciseDetails.reduce((total, exercise) => total + exercise.sets.length, 0);
      const workoutId = Date.now();

      if (!appState.exerciseDefaults) appState.exerciseDefaults = {};
      exerciseDetails.forEach(exercise => {
        const lastSet = exercise.sets[exercise.sets.length - 1];
        const metrics = getSetMetrics(exercise.sets);
        appState.exerciseDefaults[exercise.id] = {
          kg: lastSet.kg,
          reps: lastSet.reps,
          prev: `${metrics.maxKg}kg x ${lastSet.reps}`
        };
      });

      const savedWorkout = {
        id: workoutId,
        user: 'Tú (@cvalientem04)',
        date: currentDate,
        title,
        duration: `${mins}min`,
        volumeKg: totalVol,
        setsCount,
        muscles,
        summaryLines,
        exerciseDetails,
        personalRecords,
        note,
        photoUrl: activeWorkout.photoDataUrl,
        likes: 1
      };
      appState.workoutFeed.unshift(savedWorkout);
      const previousSessionCount = previousWorkouts.filter(workout => String(workout.user || '').startsWith('Tú')).length;
      appState.workoutCount = Math.max(Number(appState.workoutCount) || 0, previousSessionCount) + 1;

      const completedRoutineId = activeWorkout.routineId;
      pendingRoutineUpdate = getPendingRoutineUpdate(completedRoutineId, completedExercises);
      delete appState.activeWorkoutDraft;
      activeWorkout.running = false;

      document.getElementById('goodJobCountSubtitle').textContent = `Sesión #${appState.workoutCount} registrada en tu historial`;
      document.getElementById('goodJobCardTitle').textContent = title;
      document.getElementById('goodJobCardVolBadge').textContent = `${totalVol.toLocaleString()} kg`;
      document.getElementById('goodJobCardExercisesList').innerHTML = summaryLines.length
        ? summaryLines.map(line => `<p class="truncate"><span class="text-slate-200">${escapeGymHtml(line)}</span></p>`).join('')
        : '<p class="text-slate-400">Sesión guardada sin series completadas.</p>';
      document.getElementById('goodJobAnatomyBox').innerHTML = getAnatomyBodyMapSVG(muscles);
      document.getElementById('goodJobRecords').innerHTML = personalRecords.length
        ? personalRecords.map(record => `
          <li><strong>${escapeGymHtml(record.exercise)}</strong> · ${escapeGymHtml(record.label)}: ${escapeGymHtml(record.value)}</li>
        `).join('')
        : '<li>Sin récords nuevos en esta sesión; tus series quedan guardadas en el historial.</li>';

      if (currentAuthSession?.user) syncWorkoutToSupabase(savedWorkout, completedExercises);
      saveToStorage();
      activeWorkout.exercises = [];
      activeWorkout.routineId = '';
      activeWorkout.photoDataUrl = '';
      showGymSubview('goodjob');
      if (pendingRoutineUpdate) openRoutineUpdatePrompt();
    }

    function finishGoodJobAndGoHome() {
      closeRoutineUpdatePrompt();
      showGymSubview('hub');
      switchTab('home');
    }

    function discardActiveWorkout() {
      if (!confirm('¿Seguro que quieres descartar esta sesión?')) return;
      if (activeWorkout.timerId) clearInterval(activeWorkout.timerId);
      if (activeWorkout.restTimerId) clearInterval(activeWorkout.restTimerId);
      activeWorkout.running = false;
      activeWorkout.exercises = [];
      activeWorkout.routineId = '';
      activeWorkout.photoDataUrl = '';
      delete appState.activeWorkoutDraft;
      SafeStorage.set(getUserStorageKey(), JSON.stringify(appState));
      showGymSubview('hub');
      renderGymSection();
    }

    // =========================================================================
    // --- SELECTOR MULTI-CHECK CON PESTAÑAS QUE SE ILUMINAN Y CONTADOR ---
    // =========================================================================
    let pickerTargetMode = 'ACTIVE';
    let pickerTargetRoutineId = '';
    let pickerMuscleFilter = 'ALL';
    let multiCheckedIds = new Set();

    function getRoutineDefaultMuscle(routineId) {
      const routine = appState.routines.find(item => item.id === routineId);
      if (!routine) return 'ALL';
      const title = String(routine.title || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
      const groups = [
        { muscle: 'Piernas', words: ['pierna', 'leg', 'glute'] },
        { muscle: 'Pecho', words: ['pecho', 'chest'] },
        { muscle: 'Espalda', words: ['espalda', 'back'] },
        { muscle: 'Hombros', words: ['hombro', 'shoulder'] },
        { muscle: 'Brazos', words: ['brazo', 'bicep', 'tricep', 'arm'] }
      ].filter(group => group.words.some(word => title.includes(word)));
      return groups.length === 1 ? groups[0].muscle : 'ALL';
    }

    function setPickerRoutineTarget(routineId) {
      const routine = appState.routines.find(item => item.id === routineId);
      pickerTargetRoutineId = routine?.id || '';
      pickerMuscleFilter = getRoutineDefaultMuscle(pickerTargetRoutineId);
      const summary = document.getElementById('pickerTargetSummary');
      summary.textContent = routine ? `Añadiendo ejercicios a: ${routine.title}` : '';
      summary.classList.toggle('hidden', !routine);
    }

    function openExercisePickerModal(mode, routineId = '') {
      pickerTargetMode = mode;
      pickerMuscleFilter = 'ALL';
      pickerTargetRoutineId = '';
      multiCheckedIds.clear();
      const routineTarget = document.getElementById('pickerRoutineTarget');
      const routineSelect = document.getElementById('pickerRoutineSelect');
      const targetSummary = document.getElementById('pickerTargetSummary');
      const pickerFeedback = document.getElementById('pickerFeedback');
      const needsRoutineSelection = mode === 'ROUTINE' && !routineId;
      routineTarget.classList.toggle('hidden', !needsRoutineSelection);
      targetSummary.classList.add('hidden');
      pickerFeedback.classList.add('hidden');
      pickerFeedback.textContent = '';
      routineSelect.innerHTML = '<option value="">Elige una rutina</option>' + appState.routines.map(routine =>
        `<option value="${escapeGymHtml(routine.id)}">${escapeGymHtml(routine.title)}</option>`
      ).join('');
      routineSelect.value = routineId;
      document.getElementById('pickerSearchInput').value = '';
      if (mode === 'ROUTINE' && routineId) setPickerRoutineTarget(routineId);
      routineSelect.onchange = () => {
        setPickerRoutineTarget(routineSelect.value);
        pickerFeedback.classList.add('hidden');
        pickerFeedback.textContent = '';
        renderPickerMusclePills();
        renderPickerExercisesList();
      };
      updateMultiCheckButtonCount();
      renderPickerMusclePills();
      renderPickerExercisesList();
      document.getElementById('exercisePickerModal').classList.replace('hidden', 'flex');
    }

    function openExercisePickerForRoutine(routineId) {
      openExercisePickerModal('ROUTINE', routineId);
    }

    function closeExercisePickerModal() {
      document.getElementById('exercisePickerModal').classList.replace('flex', 'hidden');
    }

    function setPickerMuscle(muscle) {
      pickerMuscleFilter = muscle;
      renderPickerMusclePills();
      renderPickerExercisesList();
    }

    // PESTAÑAS DE MÚSCULO QUE SE ILUMINAN Y MUESTRAN CUÁNTOS EJERCICIOS LLEVAS MARCADOS
    function renderPickerMusclePills() {
      const categoryDefs = [
        { id: 'ALL', label: 'Todos', icon: '💪' },
        { id: 'Pecho', label: 'Pecho', icon: '🫁' },
        { id: 'Espalda', label: 'Espalda', icon: '🔙' },
        { id: 'Piernas', label: 'Piernas', icon: '🦵' },
        { id: 'Hombros', label: 'Hombros', icon: '🏔️' },
        { id: 'Brazos', label: 'Brazos', icon: '💪' }
      ];
      const pillsBox = document.getElementById('pickerMusclePills');
      if (!pillsBox) return;

      pillsBox.innerHTML = categoryDefs.map(cat => {
        const isActive = pickerMuscleFilter === cat.id;
        let countInCat = 0;
        multiCheckedIds.forEach(id => {
          const ex = getExById(id);
          if (cat.id === 'ALL' || ex?.muscle === cat.id) countInCat++;
        });
        return `
          <button onclick="setPickerMuscle('${cat.id}')" class="px-3 py-2 rounded-xl text-xs font-extrabold shrink-0 transition flex items-center gap-1.5 border ${
            isActive
              ? 'bg-emerald-500 text-slate-950 shadow-lg shadow-emerald-500/30 border-emerald-400 scale-105'
              : 'bg-slate-900 text-slate-300 border-slate-800 hover:bg-slate-800 hover:border-slate-700'
          }">
            <span>${cat.icon}</span>
            <span>${cat.label}</span>
            ${countInCat > 0 ? `<span class="min-w-[18px] h-[18px] px-1 rounded-full text-[10px] font-black flex items-center justify-center ${isActive ? 'bg-slate-950 text-emerald-400' : 'bg-emerald-500 text-slate-950'}">${countInCat}</span>` : ''}
          </button>
        `;
      }).join('');
    }

    function togglePickerExerciseCheck(id) {
      if (multiCheckedIds.has(id)) multiCheckedIds.delete(id);
      else multiCheckedIds.add(id);
      updateMultiCheckButtonCount();
      renderPickerMusclePills();
      renderPickerExercisesList();
    }

    function updateMultiCheckButtonCount() {
      document.getElementById('btnConfirmMultiEx').textContent = `Añadir (${multiCheckedIds.size})`;
    }

    function renderPickerExercisesList() {
      const q = (document.getElementById('pickerSearchInput')?.value || '').toLowerCase().trim();
      const box = document.getElementById('pickerExercisesListContainer');
      const filtered = getExerciseCatalog().filter(ex => {
        const mMatch = pickerMuscleFilter === 'ALL' || ex.muscle === pickerMuscleFilter;
        const qMatch = !q || ex.name.toLowerCase().includes(q) || ex.muscle.toLowerCase().includes(q);
        return mMatch && qMatch;
      });

      box.innerHTML = filtered.map(ex => {
        const checked = multiCheckedIds.has(ex.id);
        return `
          <div onclick="togglePickerExerciseCheck('${ex.id}')" class="cursor-pointer flex items-center justify-between p-2.5 rounded-xl hover:bg-slate-900 transition ${checked ? 'bg-emerald-500/15 border border-emerald-500/30' : ''}">
            <div class="flex items-center gap-3 min-w-0">
              ${getRoundExerciseAvatar(ex.muscle)}
              <div class="truncate">
                <p class="text-xs font-extrabold text-white truncate">${ex.name}</p>
                <p class="text-[11px] text-slate-400 truncate"><span class="text-emerald-400 font-semibold">${escapeGymHtml(ex.muscle)}</span> • ${escapeGymHtml(ex.equip)} • Ant: ${escapeGymHtml(getExercisePreviousMark(ex.id))}</p>
              </div>
            </div>
            <div class="w-6 h-6 rounded-lg border flex items-center justify-center text-xs font-extrabold ${checked ? 'bg-emerald-500 border-emerald-400 text-slate-950' : 'border-slate-700 text-transparent'}">
              ✓
            </div>
          </div>
        `;
      }).join('');
    }

    function confirmMultiCheckedExercises() {
      if (multiCheckedIds.size === 0) {
        closeExercisePickerModal();
        return;
      }
      if (pickerTargetMode === 'ACTIVE') {
        multiCheckedIds.forEach(id => {
          activeWorkout.exercises.push(createWorkoutExercise(id));
        });
        persistActiveWorkoutDraft();
        renderActiveWorkoutExercises();
      } else {
        const routine = appState.routines.find(item => item.id === pickerTargetRoutineId);
        if (!routine) {
          const feedback = document.getElementById('pickerFeedback');
          feedback.textContent = 'Elige primero a qué rutina quieres añadirlos.';
          feedback.classList.remove('hidden');
          return;
        }
        const isEditingTarget = activeRoutineEditorId === routine.id
          && activeRoutineEditorDraft
          && !document.getElementById('routineEditorModal').classList.contains('hidden');
        const exerciseIds = isEditingTarget
          ? activeRoutineEditorDraft.exerciseIds
          : (Array.isArray(routine.exerciseIds) ? routine.exerciseIds : (routine.exerciseIds = []));
        multiCheckedIds.forEach(id => {
          if (!exerciseIds.includes(id)) exerciseIds.push(id);
        });
        if (isEditingTarget) {
          renderRoutineEditor();
        } else {
          saveToStorage();
          renderHevyRoutinesHub();
        }
      }
      closeExercisePickerModal();
    }

    function openSaveRoutineModal() {
      const modal = document.getElementById('saveRoutineFromWorkoutModal');
      const feedback = document.getElementById('saveRoutineFromWorkoutFeedback');
      document.getElementById('saveRoutineFromWorkoutName').value = activeWorkout.title;
      feedback.textContent = '';
      const updateButton = document.getElementById('updateWorkoutRoutineButton');
      updateButton.classList.toggle('hidden', !appState.routines.some(item => item.id === activeWorkout.routineId));
      modal.classList.replace('hidden', 'flex');
    }

    function closeSaveRoutineModal() {
      document.getElementById('saveRoutineFromWorkoutModal').classList.replace('flex', 'hidden');
    }

    function saveWorkoutAsRoutine(updateExisting) {
      const feedback = document.getElementById('saveRoutineFromWorkoutFeedback');
      const title = document.getElementById('saveRoutineFromWorkoutName').value.trim();
      if (!title) {
        feedback.textContent = 'Escribe un nombre para la plantilla.';
        return;
      }
      if (!activeWorkout.exercises.length) {
        feedback.textContent = 'Añade al menos un ejercicio antes de guardar una plantilla.';
        return;
      }
      let routine = updateExisting
        ? appState.routines.find(item => item.id === activeWorkout.routineId)
        : null;
      if (updateExisting && !routine) {
        feedback.textContent = 'La rutina original ya no existe; guárdala como una plantilla nueva.';
        return;
      }
      if (!routine) {
        routine = { id: `rut_${Date.now()}`, title, exerciseIds: [], exerciseSettings: {} };
        appState.routines.unshift(routine);
      }
      routine.title = title;
      routine.exerciseIds = activeWorkout.exercises.map(exercise => exercise.id);
      routine.exerciseSettings = { ...(routine.exerciseSettings || {}) };
      activeWorkout.exercises.forEach(exercise => {
        const firstSet = exercise.sets[0] || { kg: 0, reps: 10 };
        routine.exerciseSettings[exercise.id] = {
          setCount: exercise.sets.length,
          kg: Number(firstSet.kg) || 0,
          reps: Number(firstSet.reps) || 0
        };
      });
      saveToStorage();
      renderHevyRoutinesHub();
      document.getElementById('activeWorkoutRoutineFeedback').textContent = `Plantilla «${routine.title}» guardada.`;
      closeSaveRoutineModal();
    }

    function openCreateRoutineModal() { document.getElementById('createRoutineModal').classList.replace('hidden', 'flex'); }
    function closeCreateRoutineModal() { document.getElementById('createRoutineModal').classList.replace('flex', 'hidden'); }
    function createNewHevyRoutine() {
      const title = document.getElementById('newRoutineNameInput').value.trim();
      if (!title) return;
      const newId = 'rut_' + Date.now();
      appState.routines.unshift({ id: newId, title, exerciseIds: [] });
      document.getElementById('newRoutineNameInput').value = '';
      saveToStorage();
      closeCreateRoutineModal();
      openExercisePickerForRoutine(newId);
    }

    function renderClearStrengthProgress() {
      const sel = document.getElementById('clearProgressExerciseSelect');
      if (!sel) return;
      if (sel.options.length === 0) {
        sel.innerHTML = getExerciseCatalog().map(e => `<option value="${e.id}">${escapeGymHtml(e.name)}</option>`).join('');
      }
      const ex = getExById(sel.value);
      if (!ex) {
        document.getElementById('clearProgressSummaryBanner').textContent = 'El ejercicio seleccionado ya no está en la biblioteca.';
        document.getElementById('clearProgressHistoryRows').textContent = '';
        return;
      }

      const histSessions = (Array.isArray(appState.workoutFeed) ? appState.workoutFeed : [])
        .flatMap((workout, feedIndex) => getWorkoutExerciseDetails(workout)
          .filter(exercise => exercise.id === ex.id || exercise.name === ex.name)
          .map(exercise => ({
            id: workout.id,
            feedIndex,
            date: workout.date || '',
            title: workout.title || 'Entrenamiento',
            sets: exercise.sets
          })))
        .sort((a, b) => a.date.localeCompare(b.date) || b.feedIndex - a.feedIndex);
      const personalRecordCount = getPersonalRecordCount();
      const recordsBanner = `
        <div class="force-progress-pr-count">
          <span>🏆 Récords personales</span>
          <strong>${personalRecordCount}</strong>
        </div>
      `;

      if (histSessions.length === 0) {
        document.getElementById('clearProgressSummaryBanner').innerHTML = `
          <div class="force-progress-summary-top">
            <span>${escapeGymHtml(ex.name)}</span>
            <span>Sin marcas</span>
          </div>
          <p class="force-progress-summary-meta">Registra este ejercicio en una sesión para empezar a ver tu evolución.</p>
          ${recordsBanner}
        `;
        document.getElementById('clearProgressHistoryRows').innerHTML = `
          <div class="force-progress-history-row">
            <span>Historial</span>
            <span>Aún sin registros</span>
          </div>
        `;
        return;
      }

      const startMetrics = getSetMetrics(histSessions[0].sets);
      const currentSession = histSessions[histSessions.length - 1];
      const currentMetrics = getSetMetrics(currentSession.sets);
      const allMetrics = getSetMetrics(histSessions.flatMap(session => session.sets));
      const startKg = startMetrics.maxKg;
      const currentKg = currentMetrics.maxKg;
      const diff = (currentKg - startKg).toFixed(1);
      const bodyWeightKg = Math.max(1, Number(appState.profile?.weightKg) || 76.5);
      const relStrength = (currentKg / bodyWeightKg).toFixed(2);
      const level = Number(relStrength) >= 1.5 ? '🏆 Élite'
        : Number(relStrength) >= 1.0 ? '💪 Avanzado'
          : Number(relStrength) >= 0.75 ? '📈 Intermedio' : '🌱 Iniciando';
      const progressPercent = Math.min(100, Math.max(8, (currentKg / Math.max(startKg, currentKg, 1)) * 100));
      const changeLabel = Number(diff) > 0 ? `+${diff}` : diff;

      document.getElementById('clearProgressSummaryBanner').innerHTML = `
        <div class="force-progress-summary-top">
          <span>${escapeGymHtml(ex.name)}</span>
          <span>${currentKg} kg</span>
        </div>
        <p class="force-progress-summary-meta">Desde ${startKg} kg · <span>${changeLabel} kg</span> · ${histSessions.length} sesiones</p>
        <div class="force-progress-bar"><span style="width:${progressPercent}%"></span></div>
        <p class="force-progress-relative">⚡ Fuerza relativa: <b>${relStrength}x tu peso</b> · <strong>${level}</strong></p>
        <div class="force-progress-record-grid">
          <div><span>Peso máximo</span><strong>${allMetrics.maxKg} kg</strong></div>
          <div><span>1RM estimado</span><strong>${Math.round(allMetrics.estimated1Rm)} kg</strong></div>
          <div><span>Volumen mejor serie</span><strong>${allMetrics.bestSetVolume.toLocaleString()} kg·reps</strong></div>
          <div><span>Récords totales</span><strong>${personalRecordCount}</strong></div>
        </div>
      `;

      const histRows = histSessions.slice(-5).reverse().map(session => {
        const metrics = getSetMetrics(session.sets);
        return `
          <details class="force-progress-session">
            <summary>
              <span>${escapeGymHtml(formatHumanDate(session.date))} · ${escapeGymHtml(session.title)}</span>
              <strong>${metrics.maxKg} kg · ${session.sets.length} series</strong>
            </summary>
            <ul>${session.sets.map((set, index) => `<li>Serie ${index + 1}: ${formatWorkoutSet(set)}</li>`).join('')}</ul>
          </details>
        `;
      }).join('');

      document.getElementById('clearProgressHistoryRows').innerHTML = recordsBanner + histRows + `
        <div class="force-progress-current">
          <span>Última sesión · ${escapeGymHtml(formatHumanDate(currentSession.date))}</span>
          <span>${currentKg} kg · ${currentSession.sets.length} series</span>
        </div>
      `;
    }

    initializeForceSubnavDrag();
