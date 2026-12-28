    // =========================================================================
    // --- GPS REAL DE BICICLETA + HISTORIAL GUARDADO POR DÍA ---
    // =========================================================================
    let bikeMap = null, currentTileLayer = null, riderMarker = null, gpsWatchId = null, rideClockId = null;
    SafeStorage.remove('LIFEOS_BIKE_LAST_LOCATION');
    let previewRouteLayerGroup = null;
    let routeLayerGroup = null;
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

    const MIN_ROUTE_POINT_DISTANCE_M = 8;

    function roundCoord5(value) {
      const num = Number(value);
      return Number.isFinite(num) ? Number(num.toFixed(5)) : null;
    }

    function cleanBikeRoutePoints(points) {
      const cleaned = [];
      for (const point of Array.isArray(points) ? points : []) {
        if (!point || !Number.isFinite(Number(point.lat)) || !Number.isFinite(Number(point.lng))) continue;
        if (cleaned.length === 0) {
          cleaned.push({
            lat: roundCoord5(point.lat),
            lng: roundCoord5(point.lng),
            timeMs: Number.isFinite(Number(point.timeMs)) ? Number(point.timeMs) : Date.now()
          });
          continue;
        }
        const prev = cleaned[cleaned.length - 1];
        const distM = L.latLng(prev.lat, prev.lng).distanceTo(L.latLng(point.lat, point.lng));
        if (distM > MIN_ROUTE_POINT_DISTANCE_M) {
          cleaned.push({
            lat: roundCoord5(point.lat),
            lng: roundCoord5(point.lng),
            timeMs: Number.isFinite(Number(point.timeMs)) ? Number(point.timeMs) : Date.now()
          });
        }
      }
      return cleaned;
    }

    function computeBikeRouteMetrics(points) {
      if (!Array.isArray(points) || points.length < 2) {
        return { totalDistKm: 0, durationSec: 0, avgSpeed: 0, maxSpeed: 0 };
      }
      let totalDistM = 0;
      let maxSpeed = 0;
      for (let i = 1; i < points.length; i++) {
        const prev = points[i - 1];
        const curr = points[i];
        const distM = L.latLng(prev.lat, prev.lng).distanceTo(L.latLng(curr.lat, curr.lng));
        const dtSec = Math.max(0.001, (curr.timeMs - prev.timeMs) / 1000);
        const speed = (distM / dtSec) * 3.6;
        if (speed > maxSpeed) maxSpeed = speed;
        totalDistM += distM;
      }
      const totalDistKm = totalDistM / 1000;
      const durationSec = Math.max(0, points[points.length - 1].timeMs - points[0].timeMs);
      const avgSpeed = durationSec > 0 ? totalDistKm / (durationSec / 3600) : 0;
      return {
        totalDistKm,
        durationSec,
        avgSpeed: Number(avgSpeed.toFixed(1)),
        maxSpeed: Number(maxSpeed.toFixed(1))
      };
    }

    function buildBikeRouteSegmentsFromPoints(points) {
      const segments = [];
      for (let i = 1; i < points.length; i++) {
        const prev = points[i - 1];
        const curr = points[i];
        const distM = L.latLng(prev.lat, prev.lng).distanceTo(L.latLng(curr.lat, curr.lng));
        const dtSec = Math.max(0.001, (curr.timeMs - prev.timeMs) / 1000);
        const speed = (distM / dtSec) * 3.6;
        segments.push({
          pts: [[prev.lat, prev.lng], [curr.lat, curr.lng]],
          color: getSpeedColor(speed),
          speed: Number(speed.toFixed(1))
        });
      }
      return segments;
    }

    function isUsableGpsPosition(pos) {
      const accuracy = Number(pos.coords.accuracy);
      return Number.isFinite(pos.coords.latitude)
        && Number.isFinite(pos.coords.longitude)
        && (!accuracy || accuracy <= 100);
    }

    function initBikeMapIfNeeded() {
      if (bikeMap) return;
      const el = document.getElementById('bike-map');
      if (!el) return;
      bikeMap = L.map('bike-map').setView([39.5696, 2.6502], 14);
      previewRouteLayerGroup = L.layerGroup().addTo(bikeMap);
      routeLayerGroup = L.layerGroup().addTo(bikeMap);
      changeBikeMapStyle('esri_sat');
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

      const cleanedPoints = cleanBikeRoutePoints(liveRide.points);
      if (cleanedPoints.length < 2) {
        document.getElementById('gpsLiveStatusBadge').textContent =
          '⚠️ Ruta no guardada: quedan menos de dos puntos GPS válidos.';
        return;
      }

      const metrics = computeBikeRouteMetrics(cleanedPoints);
      const savedSegments = buildBikeRouteSegmentsFromPoints(cleanedPoints);
      const fallbackPoints = cleanedPoints.map(point => [point.lat, point.lng]);
      const km = Number(metrics.totalDistKm.toFixed(2));
      const mins = Math.max(0, Math.round(metrics.durationSec / 60));
      const avgSpeed = metrics.avgSpeed;
      const maxSpeed = metrics.maxSpeed;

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
        durationSec: Math.max(0, Math.round(metrics.durationSec)),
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
    function getBikeRoutePoints(route) {
      const points = Array.isArray(route?.points) ? route.points : [];
      if (points.length >= 2) {
        return points.filter(point => Array.isArray(point) && point.length >= 2).map(point => [Number(point[0]), Number(point[1])]);
      }
      const segmentPoints = [];
      (Array.isArray(route?.segments) ? route.segments : []).forEach(segment => {
        if (Array.isArray(segment?.pts)) {
          segment.pts.forEach(point => {
            if (Array.isArray(point) && point.length >= 2) segmentPoints.push([Number(point[0]), Number(point[1])]);
          });
        }
      });
      return segmentPoints;
    }

    function bikeRouteThumbnail(route) {
      const points = getBikeRoutePoints(route);
      if (points.length < 2) {
        return `<svg viewBox="0 0 100 100" class="route-thumb-svg" aria-hidden="true"><rect width="100" height="100" rx="10" fill="#0f172a"/><text x="50" y="52" text-anchor="middle" font-size="9" fill="#64748b">Sin GPS</text></svg>`;
      }

      let minLng = Infinity;
      let maxLng = -Infinity;
      let minLat = Infinity;
      let maxLat = -Infinity;
      points.forEach(point => {
        minLng = Math.min(minLng, point[1]);
        maxLng = Math.max(maxLng, point[1]);
        minLat = Math.min(minLat, point[0]);
        maxLat = Math.max(maxLat, point[0]);
      });

      if (maxLng === minLng || maxLat === minLat) {
        return `<svg viewBox="0 0 100 100" class="route-thumb-svg" aria-hidden="true"><rect width="100" height="100" rx="10" fill="#0f172a"/></svg>`;
      }

      const xScale = (lng) => ((lng - minLng) / (maxLng - minLng)) * 100;
      const yScale = (lat) => ((maxLat - lat) / (maxLat - minLat)) * 100;
      const linePoints = points.map((point, index) => `${index === 0 ? 'M' : 'L'}${xScale(point[1]).toFixed(2)},${yScale(point[0]).toFixed(2)}`).join(' ');
      const start = points[0];
      const end = points[points.length - 1];

      return `<svg viewBox="0 0 100 100" class="route-thumb-svg" aria-hidden="true" preserveAspectRatio="none"><polyline points="${linePoints}" fill="none" stroke="#94a3b8" stroke-width="1.5" vector-effect="non-scaling-stroke"/><circle cx="${xScale(start[1]).toFixed(2)}" cy="${yScale(start[0]).toFixed(2)}" r="2.5" fill="#3b82f6"/><circle cx="${xScale(end[1]).toFixed(2)}" cy="${yScale(end[0]).toFixed(2)}" r="2.5" fill="#f97316"/></svg>`;
    }

    function safeNumber(value) {
      const num = Number(value);
      return Number.isFinite(num) ? num : 0;
    }

    function formatBikeRouteKm(value) {
      return `${safeNumber(value).toFixed(1)} km`;
    }

    function formatBikeRouteSpeed(value) {
      return `${safeNumber(value).toFixed(1)} km/h`;
    }

    function formatBikeRouteMins(value) {
      return `${Math.max(0, Math.round(safeNumber(value)))} min`;
    }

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

      box.innerHTML = allSaved.map(r => {
        const km = safeNumber(r.km);
        const avg = safeNumber(r.avgSpeed);
        const max = safeNumber(r.maxSpeed);
        const mins = safeNumber(r.mins);
        return `
          <div class="route-history-card rounded-2xl p-3 space-y-2">
            <div class="flex items-center justify-between gap-2">
              <div class="min-w-0">
                <span class="route-history-date text-xs font-extrabold text-white">${formatHumanDate(r.date)}</span>
                <span class="route-history-tag">· Ruta GPS</span>
              </div>
              <span class="route-history-distance">${formatBikeRouteKm(km)}</span>
            </div>
            <div class="flex items-start gap-3">
              <div class="route-history-thumb">${bikeRouteThumbnail(r)}</div>
              <div class="route-history-metrics">
                <span class="route-history-avg">Media ${formatBikeRouteSpeed(avg)}</span>
                <span class="route-history-sep">·</span>
                <span class="route-history-max">Máx ${formatBikeRouteSpeed(max)}</span>
              </div>
            </div>
            <div class="flex items-center justify-between gap-2">
              <span class="route-history-duration">⏱ ${formatBikeRouteMins(mins)}</span>
              <button type="button" onclick="replaySavedRouteOnMap(${JSON.stringify(r.id)}, ${JSON.stringify(r.date)})" class="route-view-button mt-1 inline-flex items-center justify-center gap-1 px-2 py-1 rounded-lg bg-emerald-400/10 border border-emerald-400/30 text-[10px] font-extrabold text-emerald-300 hover:bg-emerald-400/20">
                Ver en Mapa
              </button>
            </div>
          </div>
        `;
      }).join('');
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

      if (!routeLayerGroup) initBikeMapIfNeeded();
      if (routeLayerGroup) routeLayerGroup.clearLayers();
      const boundsPts = [];
      const segments = normalizeBikeRouteSegments(r);

      segments.forEach(seg => {
        L.polyline(seg.pts, { color: seg.color || '#10b981', weight: 7, opacity: 0.98 }).addTo(routeLayerGroup);
        seg.pts.forEach(p => boundsPts.push(p));
      });

      const routePoints = getBikeRoutePoints(r);
      if (routePoints.length >= 2) {
        L.circleMarker([routePoints[0][0], routePoints[0][1]], { radius: 6, color: '#3b82f6', weight: 2, fillColor: '#3b82f6' }).addTo(routeLayerGroup);
        L.circleMarker([routePoints[routePoints.length - 1][0], routePoints[routePoints.length - 1][1]], { radius: 6, color: '#f97316', weight: 2, fillColor: '#f97316' }).addTo(routeLayerGroup);
      }
      routePoints.forEach(point => boundsPts.push(point));

      if (boundsPts.length > 0) {
        document.getElementById('bike-map')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        window.setTimeout(() => {
          bikeMap.invalidateSize({ animate: false });
          bikeMap.fitBounds(boundsPts, { padding: [25, 25], animate: false });
        }, 150);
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
