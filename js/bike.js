    // =========================================================================
    // --- GPS REAL DE BICICLETA + HISTORIAL GUARDADO POR DÍA ---
    // =========================================================================
    let bikeMap = null, currentTileLayer = null, riderMarker = null, gpsWatchId = null, rideClockId = null;
    const BIKE_LOCATION_STORAGE_KEY = 'LIFEOS_BIKE_LAST_LOCATION';
    let previewRouteLayerGroup = null;
    let liveRide = {
      active: false,
      startTimeMs: 0,
      elapsedSeconds: 0,
      totalDistKm: 0,
      currentSpeedKmh: 0,
      maxSpeedKmh: 0,
      speedSamples: [],
      points: [],
      segments: [], // { pts: [[lat,lng],[lat,lng]], color, speed }
      polylines: []
    };

    function isUsableGpsPosition(pos) {
      const accuracy = Number(pos.coords.accuracy);
      return Number.isFinite(pos.coords.latitude)
        && Number.isFinite(pos.coords.longitude)
        && (!accuracy || accuracy <= 100);
    }

    function getSavedBikeLocation() {
      const raw = SafeStorage.get(BIKE_LOCATION_STORAGE_KEY);
      if (!raw) return null;
      try {
        const location = JSON.parse(raw);
        if (!Number.isFinite(location.lat) || !Number.isFinite(location.lng)
          || location.lat < -90 || location.lat > 90
          || location.lng < -180 || location.lng > 180) return null;
        const zoom = Number(location.zoom);
        return {
          ...location,
          zoom: Number.isFinite(zoom) ? Math.min(19, Math.max(3, zoom)) : 14
        };
      } catch (error) {
        console.error('Could not restore the saved bike map location.', error);
        return null;
      }
    }

    function saveBikeLocation(lat, lng, accuracy) {
      if (!Number.isFinite(lat) || !Number.isFinite(lng)
        || lat < -90 || lat > 90 || lng < -180 || lng > 180) return;
      SafeStorage.set(BIKE_LOCATION_STORAGE_KEY, JSON.stringify({
        lat,
        lng,
        accuracy: Number.isFinite(accuracy) ? accuracy : null,
        zoom: bikeMap?.getZoom() || 16,
        savedAt: Date.now()
      }));
    }

    function initBikeMapIfNeeded() {
      if (bikeMap) return;
      const el = document.getElementById('bike-map');
      if (!el) return;
      const savedLocation = getSavedBikeLocation();
      const initialCenter = savedLocation ? [savedLocation.lat, savedLocation.lng] : [39.5696, 2.6502];
      bikeMap = L.map('bike-map').setView(initialCenter, savedLocation?.zoom || 14);
      previewRouteLayerGroup = L.layerGroup().addTo(bikeMap);
      changeBikeMapStyle('esri_sat');
      if (savedLocation) {
        updateLiveRiderDot(initialCenter);
        const badge = document.getElementById('gpsLiveStatusBadge');
        if (badge) badge.textContent = '📍 Última ubicación guardada';
      }
    }

    function changeBikeMapStyle(k) {
      if (!bikeMap) return;
      if (currentTileLayer) bikeMap.removeLayer(currentTileLayer);
      const url = k === 'esri_sat'
        ? 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}'
        : 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}';
      currentTileLayer = L.tileLayer(url, { maxZoom: 19 }).addTo(bikeMap);
    }

    function centerMapOnMe() {
      initBikeMapIfNeeded();
      const badge = document.getElementById('gpsLiveStatusBadge');
      if (!navigator.geolocation) {
        if (badge) badge.textContent = '⚠️ Navegador sin GPS';
        return;
      }
      if (badge) badge.textContent = '📡 Solicitando permiso GPS...';
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const latlng = [pos.coords.latitude, pos.coords.longitude];
          bikeMap.setView(latlng, 16);
          saveBikeLocation(pos.coords.latitude, pos.coords.longitude, pos.coords.accuracy);
          updateLiveRiderDot(latlng);
          if (badge) badge.textContent = `🟢 GPS Activo (±${Math.round(pos.coords.accuracy)}m)`;
        },
        (err) => {
          if (err.code === 1) {
            if (badge) badge.textContent = '🔒 Bloqueado en iPhone: Ve a Ajustes > Privacidad > Localización';
            alert('Tu iPhone tiene bloqueada la ubicación para este navegador.\n\nPara activarla:\n1. Abre Ajustes del iPhone > Privacidad y seguridad > Localización.\n2. Busca tu navegador (Safari / Chrome / Google) y ponlo en "Cuando se use la app".');
          } else {
            if (badge) badge.textContent = '📡 Buscando señal GPS exterior...';
          }
        },
        { enableHighAccuracy: true, timeout: 12000, maximumAge: 0 }
      );
    }

    function updateLiveRiderDot(latlng) {
      if (!bikeMap) return;
      const icon = L.divIcon({ className: '', html: `<div class="gps-live-dot"></div>`, iconSize: [16, 16], iconAnchor: [8, 8] });
      if (!riderMarker) riderMarker = L.marker(latlng, { icon }).addTo(bikeMap);
      else riderMarker.setLatLng(latlng);
    }

    function getSpeedColor(s) {
      if (s < 12) return '#3b82f6';
      if (s < 22) return '#10b981';
      if (s < 30) return '#f59e0b';
      return '#f43f5e';
    }

    function startRealGPSTracking() {
      initBikeMapIfNeeded();
      if (!navigator.geolocation) {
        alert('Tu navegador no tiene acceso al GPS.');
        return;
      }
      if (previewRouteLayerGroup) previewRouteLayerGroup.clearLayers();
      liveRide.polylines.forEach(p => bikeMap.removeLayer(p));

      liveRide = {
        active: true,
        startTimeMs: Date.now(),
        elapsedSeconds: 0,
        totalDistKm: 0,
        currentSpeedKmh: 0,
        maxSpeedKmh: 0,
        speedSamples: [],
        points: [],
        segments: [],
        polylines: []
      };

      document.getElementById('btnStartLiveGPS').classList.add('hidden');
      document.getElementById('btnStopSaveGPS').classList.remove('hidden');
      document.getElementById('gpsLiveStatusBadge').textContent = '📡 Conectando satélites GPS...';

      // Cronómetro en vivo desde el segundo 1
      if (rideClockId) clearInterval(rideClockId);
      rideClockId = setInterval(() => {
        if (!liveRide.active) return;
        liveRide.elapsedSeconds = Math.floor((Date.now() - liveRide.startTimeMs) / 1000);
        const mins = Math.floor(liveRide.elapsedSeconds / 60);
        const secs = String(liveRide.elapsedSeconds % 60).padStart(2, '0');
        document.getElementById('liveDurationClock').textContent = `${String(mins).padStart(2, '0')}:${secs}`;
      }, 1000);

      // Primera lectura inmediata + seguimiento continuo
      centerMapOnMe();

      gpsWatchId = navigator.geolocation.watchPosition(
        (pos) => {
          if (!isUsableGpsPosition(pos)) {
            document.getElementById('gpsLiveStatusBadge').textContent = `⚠️ GPS impreciso (±${Math.round(pos.coords.accuracy || 0)}m)`;
            return;
          }
          const lat = pos.coords.latitude;
          const lng = pos.coords.longitude;
          const nowMs = Date.now();
          const newPt = L.latLng(lat, lng);
          let speedKmh = 0;

          if (liveRide.points.length > 0) {
            const prev = liveRide.points[liveRide.points.length - 1];
            const prevPt = L.latLng(prev.lat, prev.lng);
            const distM = prevPt.distanceTo(newPt);
            const dtSec = Math.max(1, (nowMs - prev.timeMs) / 1000);
            const maxPlausibleDistanceM = Math.max(150, (dtSec * 35) / 3.6);

            if (distM > maxPlausibleDistanceM) {
              updateLiveRiderDot([lat, lng]);
              return;
            }

            if (pos.coords.speed !== null && pos.coords.speed >= 0) {
              speedKmh = pos.coords.speed * 3.6;
            } else {
              speedKmh = (distM / dtSec) * 3.6;
            }
            speedKmh = Math.min(75, Math.max(0, speedKmh));

            if (distM >= 2 && distM <= maxPlausibleDistanceM) {
              liveRide.totalDistKm += distM / 1000;
              liveRide.currentSpeedKmh = speedKmh;
              if (speedKmh > liveRide.maxSpeedKmh) liveRide.maxSpeedKmh = speedKmh;
              liveRide.speedSamples.push(speedKmh);

              const col = getSpeedColor(speedKmh);
              const segCoords = [[prev.lat, prev.lng], [lat, lng]];
              const poly = L.polyline(segCoords, { color: col, weight: 6 }).addTo(bikeMap);
              liveRide.polylines.push(poly);
              liveRide.segments.push({ pts: segCoords, color: col, speed: Number(speedKmh.toFixed(1)) });
            }
          }

          liveRide.points.push({ lat, lng, timeMs: nowMs });
          saveBikeLocation(lat, lng, pos.coords.accuracy);
          updateLiveRiderDot([lat, lng]);
          bikeMap.panTo([lat, lng]);

          const avg = liveRide.speedSamples.length > 0
            ? liveRide.speedSamples.reduce((a, b) => a + b, 0) / liveRide.speedSamples.length
            : 0;

          document.getElementById('gpsLiveStatusBadge').textContent = `🟢 Grabando GPS (±${Math.round(pos.coords.accuracy || 8)}m)`;
          document.getElementById('liveSpeedVal').textContent = speedKmh.toFixed(1);
          document.getElementById('liveDistKmVal').textContent = liveRide.totalDistKm.toFixed(2);
          document.getElementById('liveAvgSpeedVal').textContent = avg.toFixed(1);
        },
        (err) => {
          const badge = document.getElementById('gpsLiveStatusBadge');
          if (err.code === 1) {
            badge.textContent = '⚠️ Permiso de ubicación bloqueado en el móvil';
          } else {
            badge.textContent = '⚠️ Señal GPS perdida; esperando una lectura válida...';
          }
        },
        { enableHighAccuracy: true, maximumAge: 1000, timeout: 15000 }
      );
    }

    async function finishAndSaveLiveRide() {
      if (gpsWatchId !== null && navigator.geolocation) {
        navigator.geolocation.clearWatch(gpsWatchId);
        gpsWatchId = null;
      }
      if (rideClockId) clearInterval(rideClockId);
      liveRide.active = false;

      document.getElementById('btnStartLiveGPS').classList.remove('hidden');
      document.getElementById('btnStopSaveGPS').classList.add('hidden');

      liveRide.elapsedSeconds = Math.max(
        liveRide.elapsedSeconds,
        Math.floor((Date.now() - liveRide.startTimeMs) / 1000)
      );
      if (liveRide.points.length < 2) {
        document.getElementById('gpsLiveStatusBadge').textContent =
          '⚠️ Ruta no guardada: hacen falta al menos dos puntos GPS válidos.';
        return;
      }

      const km = Number(liveRide.totalDistKm.toFixed(2));
      const mins = Math.max(1, Math.round(liveRide.elapsedSeconds / 60));
      const avgSpeed = liveRide.speedSamples.length > 0
        ? Number((liveRide.speedSamples.reduce((a, b) => a + b, 0) / liveRide.speedSamples.length).toFixed(1))
        : 0;
      const maxSpeed = Number(liveRide.maxSpeedKmh.toFixed(1));
      const fallbackPoints = liveRide.points.map(point => [point.lat, point.lng]);
      const savedSegments = liveRide.segments.length > 0
        ? liveRide.segments
        : fallbackPoints.length > 1
          ? [{ pts: fallbackPoints, color: '#10b981', speed: 0 }]
          : [];

      const day = getDayData(currentDate);
      if (!day.bikeRoutes) day.bikeRoutes = [];

      const savedRoute = {
        id: Date.now(),
        date: currentDate,
        timeStr: new Date().toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' }),
        km,
        mins,
        avgSpeed,
        maxSpeed,
        segments: savedSegments,
        points: fallbackPoints,
        syncPending: true
      };
      day.bikeRoutes.unshift(savedRoute);

      day.bikeKm = Number(((day.bikeKm || 0) + km).toFixed(2));
      day.bikeMinutes = (day.bikeMinutes || 0) + mins;

      document.getElementById('gpsLiveStatusBadge').textContent = `✔ Ruta guardada en ${formatHumanDate(currentDate)}`;
      saveToStorage();
      try {
        await syncBikeRouteToSupabase(savedRoute);
      } catch (error) {
        savedRoute.syncPending = true;
        SafeStorage.set(getUserStorageKey(), JSON.stringify(appState));
      }
      renderSavedBikeRoutesHistory();
    }

    // Mostrar historial de rutas guardadas (del día actual y de otros días) y poder pintarlas al tocarlas
    function renderSavedBikeRoutesHistory() {
      const box = document.getElementById('savedBikeRoutesHistoryList');
      if (!box) return;

      const allSaved = [];
      Object.keys(appState.days).sort().reverse().forEach(dStr => {
        (appState.days[dStr].bikeRoutes || []).forEach(r => {
          allSaved.push({ ...r, date: dStr });
        });
      });

      if (allSaved.length === 0) {
        box.innerHTML = `<p class="text-xs text-slate-500 italic">Aún no hay rutas guardadas. Cuando finalices una ruta GPS aparecerá aquí con su fecha, velocidad media, minutos y trazado.</p>`;
        return;
      }

      box.innerHTML = allSaved.map(r => `
        <div class="route-history-card bg-slate-900 border border-slate-800 rounded-2xl p-3 flex items-center justify-between gap-3 transition">
          <div class="min-w-0">
            <div class="flex items-center gap-2 pr-2">
              <span class="route-history-date text-xs font-extrabold text-white capitalize">📅 ${formatHumanDate(r.date)}</span>
              <span class="text-[10px] font-mono text-slate-400">${r.timeStr || 'Ruta GPS'}</span>
            </div>
            <p class="text-[11px] font-mono text-emerald-400 mt-1">
              <span>⚡ Media <b>${r.avgSpeed || 0}</b></span>
              <span class="text-slate-500"> km/h</span>
              <span class="text-slate-600"> • </span>
              <span class="text-orange-300">Máx <b>${r.maxSpeed || 0}</b></span>
              <span class="text-slate-500"> km/h</span>
            </p>
          </div>
          <div class="text-right">
            <span class="text-base font-extrabold font-mono text-cyan-300 block">${r.km} <small class="text-[10px]">km</small></span>
            <button type="button" onclick="replaySavedRouteOnMap(${JSON.stringify(r.id)}, ${JSON.stringify(r.date)})" class="route-view-button mt-1 inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-cyan-400/10 border border-cyan-400/30 text-[10px] font-extrabold text-cyan-300 hover:bg-cyan-400/20">
              ${r.mins} min <span class="text-slate-500">•</span> Ver 🗺️
            </button>
          </div>
        </div>
      `).join('');
    }

    function replaySavedRouteOnMap(routeId, dateStr) {
      initBikeMapIfNeeded();
      const day = getDayData(dateStr);
      let r = (day.bikeRoutes || []).find(x => String(x.id) === String(routeId) || String(x.supabaseId) === String(routeId));
      if (!r) {
        for (const [storedDate, storedDay] of Object.entries(appState.days)) {
          const candidate = (storedDay.bikeRoutes || []).find(x =>
            String(x.id) === String(routeId) || String(x.supabaseId) === String(routeId)
          );
          if (candidate) {
            r = candidate;
            dateStr = storedDate;
            break;
          }
        }
      }
      if (!r) return;

      if (previewRouteLayerGroup) previewRouteLayerGroup.clearLayers();
      const boundsPts = [];
      const segments = normalizeBikeRouteSegments(r);

      segments.forEach(seg => {
        L.polyline(seg.pts, { color: seg.color || '#10b981', weight: 7, opacity: 0.98 }).addTo(previewRouteLayerGroup);
        seg.pts.forEach(p => boundsPts.push(p));
      });

      if (boundsPts.length > 0) {
        document.getElementById('bike-map')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        window.setTimeout(() => {
          bikeMap.invalidateSize({ animate: false });
          bikeMap.fitBounds(boundsPts, { padding: [25, 25], animate: false });
        }, 180);
      } else {
        document.getElementById('gpsLiveStatusBadge').textContent = '⚠️ Esta ruta no tiene trazado GPS guardado';
        document.getElementById('liveDistKmVal').textContent = r.km;
        document.getElementById('liveAvgSpeedVal').textContent = r.avgSpeed || 0;
        document.getElementById('liveDurationClock').textContent = `${r.mins}m`;
        return;
      }
      document.getElementById('liveDistKmVal').textContent = r.km;
      document.getElementById('liveAvgSpeedVal').textContent = r.avgSpeed || 0;
      document.getElementById('liveDurationClock').textContent = `${r.mins}m`;
      document.getElementById('gpsLiveStatusBadge').textContent = `🗺️ Viendo ruta del ${formatHumanDate(dateStr)}`;
    }

    function normalizeBikeRouteSegments(route) {
      let rawSegments = route?.segments;
      if (typeof rawSegments === 'string') {
        try {
          rawSegments = JSON.parse(rawSegments);
        } catch (error) {
          rawSegments = [];
        }
      }
      if (!Array.isArray(rawSegments)) rawSegments = [];
      const validSegments = rawSegments
        .map(segment => ({
          ...segment,
          pts: Array.isArray(segment?.pts)
            ? segment.pts.filter(point => Array.isArray(point) && point.length >= 2)
            : []
        }))
        .filter(segment => segment.pts.length >= 2);
      if (validSegments.length > 0) return validSegments;

      const fallbackPoints = Array.isArray(route?.points)
        ? route.points
        : [];
      return fallbackPoints.length >= 2
        ? [{ pts: fallbackPoints, color: '#10b981', speed: 0 }]
        : [];
    }
