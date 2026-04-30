// ============================================
// ISP-WiFi Afet Doluluk Sistemi — Demo App
// ============================================

(function () {
  'use strict';

  // ---------- Seeded PRNG (reproducible randomness) ----------

  var _seed = 20230206; // earthquake date as seed
  function seededRandom() {
    _seed = (_seed * 16807 + 0) % 2147483647;
    return (_seed - 1) / 2147483646;
  }

  // ---------- Data ----------

  const ISPs = [
    { name: 'Türk Telekom', color: '#22c55e', totalModems: 412847, buildingCount: 156 },
    { name: 'Superonline',  color: '#3b82f6', totalModems: 287193, buildingCount: 108 },
    { name: 'Vodafone Net', color: '#ef4444', totalModems: 147251, buildingCount: 62 }
  ];

  const TOTAL_BUILDINGS = 326; // sum of ISP building counts

  // ---------- Procedural Building Generation ----------

  const neighborhoods = [
    'Dulkadiroğlu', 'Şazibey', 'Hacıhasan', 'Kurtuluş', 'Kıbrıs',
    'Barbaros', 'Onikişubat', 'İsmetpaşa', 'Fevzipaşa', 'Yörükselim',
    'Dumlupınar', 'Necip Fazıl', 'Kanuni', 'Güneş', 'Bağlar',
    'Sakarya', 'Alparslan', 'Mehmetçik', 'Fatih', 'Yeni',
    'Gazi Paşa', 'Pınarbaşı', 'Bayazıtlı', 'Turan', 'Divanlı',
    'Ekmekçi', 'Yusuflar', 'İsa Divanlı', 'Şeyhadil', 'Menderes'
  ];

  const streets = [
    'Atatürk Cad.', 'Vatan Sok.', 'İnönü Cad.', 'Çevre Yolu',
    'Park Sok.', 'Hastane Cad.', 'Lise Sok.', 'Sanayi Cad.',
    'Yıldız Sok.', 'Cumhuriyet Cad.', 'Eski Cad.', 'Pınar Sok.',
    'Gazi Cad.', 'Zambak Sok.', 'Selçuklu Cad.', 'Bahar Sok.',
    'Üzüm Cad.', 'Zafer Sok.', 'Mevlana Cad.', 'Barış Sok.',
    'Özgürlük Cad.', 'Çiçek Sok.', 'Güneş Cad.', 'Yıldırım Sok.',
    'Fatih Cad.', 'Millet Sok.', 'Ertuğrul Cad.', 'Kışla Sok.',
    'Ordu Cad.', 'Nene Hatun Sok.'
  ];

  const CENTER = [37.5845, 36.9375];
  const SPREAD_LAT = 0.016; // ~1.8km north-south
  const SPREAD_LNG = 0.020; // ~1.6km east-west

  function generateBuildings() {
    var buildings = [];
    for (var i = 0; i < TOTAL_BUILDINGS; i++) {
      // Gaussian-like distribution: denser in center
      var u1 = seededRandom(), u2 = seededRandom();
      var z0 = Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
      var z1 = Math.sqrt(-2 * Math.log(u1)) * Math.sin(2 * Math.PI * u2);
      // Clamp to ±2.5 sigma
      z0 = Math.max(-2.5, Math.min(2.5, z0));
      z1 = Math.max(-2.5, Math.min(2.5, z1));

      var lat = CENTER[0] + (z0 / 2.5) * SPREAD_LAT;
      var lng = CENTER[1] + (z1 / 2.5) * SPREAD_LNG;

      // Phone count: skewed distribution (more small buildings, some large)
      var r = seededRandom();
      var phones;
      if (r < 0.3) phones = Math.floor(seededRandom() * 9) + 1;         // 1-9: 30%
      else if (r < 0.55) phones = Math.floor(seededRandom() * 15) + 10;  // 10-24: 25%
      else if (r < 0.80) phones = Math.floor(seededRandom() * 25) + 25;  // 25-49: 25%
      else phones = Math.floor(seededRandom() * 80) + 50;                // 50-129: 20%

      // Flats: independent of phones, realistic Turkish apartment buildings
      var flats = Math.floor(seededRandom() * 60) + 12; // 12-71

      var mah = neighborhoods[Math.floor(seededRandom() * neighborhoods.length)];
      var st = streets[Math.floor(seededRandom() * streets.length)];
      var no = Math.floor(seededRandom() * 50) + 1;

      buildings.push({
        lat: lat,
        lng: lng,
        address: mah + ' Mah. ' + st + ' No:' + no,
        phones: phones,
        flats: flats
      });
    }
    return buildings;
  }

  var buildings = generateBuildings();

  // ISP → building assignment
  var ispBuildingRanges = [
    { ispIndex: 0, start: 0,   end: 156 },
    { ispIndex: 1, start: 156, end: 264 },
    { ispIndex: 2, start: 264, end: 326 }
  ];

  // Pre-calculate total phones
  var grandTotalPhones = 0;
  for (var i = 0; i < buildings.length; i++) grandTotalPhones += buildings[i].phones;

  // ---------- Helpers ----------

  function formatNumber(n) {
    return n.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  }

  function getColorByCount(count) {
    if (count >= 50) return '#ef4444';
    if (count >= 25) return '#f59e0b';
    if (count >= 10) return '#3b82f6';
    return '#22c55e';
  }

  function getSizeByCount(count) {
    var min = 22, max = 38;
    var clamped = Math.min(Math.max(count, 1), 130);
    return Math.round(min + ((clamped - 1) / (130 - 1)) * (max - min));
  }

  function getClusterSize(totalPhones) {
    if (totalPhones >= 500) return 56;
    if (totalPhones >= 200) return 50;
    if (totalPhones >= 100) return 44;
    return 40;
  }

  // ---------- Map ----------

  var map;
  var clusterGroup;

  function initMap() {
    map = L.map('map', {
      center: CENTER,
      zoom: 14,
      zoomControl: false,
      attributionControl: true
    });

    L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OSM</a> &copy; <a href="https://carto.com/">CARTO</a>',
      subdomains: 'abcd',
      maxZoom: 19
    }).addTo(map);

    L.control.zoom({ position: 'bottomright' }).addTo(map);

    // Marker cluster group with custom icon
    clusterGroup = L.markerClusterGroup({
      maxClusterRadius: 45,
      spiderfyOnMaxZoom: true,
      showCoverageOnHover: false,
      zoomToBoundsOnClick: true,
      disableClusteringAtZoom: 17,
      animateAddingMarkers: false,
      iconCreateFunction: function (cluster) {
        var markers = cluster.getAllChildMarkers();
        var totalPhones = 0;
        for (var j = 0; j < markers.length; j++) {
          totalPhones += markers[j].options._phones || 0;
        }
        var color = getColorByCount(totalPhones / markers.length);
        var size = getClusterSize(totalPhones);
        var fontSize = size <= 44 ? 12 : (size <= 50 ? 14 : 16);
        var label = totalPhones >= 1000 ? Math.round(totalPhones / 100) / 10 + 'k' : totalPhones;

        return L.divIcon({
          className: '',
          html: '<div class="cluster-marker" style="' +
            'width:' + size + 'px;height:' + size + 'px;' +
            'background:' + color + ';' +
            'font-size:' + fontSize + 'px;' +
            'box-shadow: 0 0 18px ' + color + '55, 0 0 6px ' + color + '33;' +
            '">' + label + '</div>',
          iconSize: [size, size],
          iconAnchor: [size / 2, size / 2]
        });
      }
    });

    map.addLayer(clusterGroup);
  }

  function addBuildingMarker(building) {
    var color = getColorByCount(building.phones);
    var size = getSizeByCount(building.phones);
    var fontSize = size <= 26 ? 10 : (size <= 32 ? 12 : 14);

    var icon = L.divIcon({
      className: '',
      html: '<div class="building-marker" style="' +
        'width:' + size + 'px;height:' + size + 'px;' +
        'background:' + color + ';' +
        'font-size:' + fontSize + 'px;' +
        'box-shadow: 0 0 10px ' + color + '55, 0 2px 5px rgba(0,0,0,0.35);' +
        '">' + building.phones + '</div>',
      iconSize: [size, size],
      iconAnchor: [size / 2, size / 2]
    });

    var marker = L.marker([building.lat, building.lng], {
      icon: icon,
      _phones: building.phones
    });
    marker.on('click', function () {
      showBuildingPopup(building);
    });
    clusterGroup.addLayer(marker);
  }

  // ---------- Building Popup ----------

  function showBuildingPopup(building) {
    var popup = document.getElementById('building-popup');
    var color = getColorByCount(building.phones);

    document.getElementById('popup-address').textContent = building.address;
    document.getElementById('popup-flats').textContent = building.flats + ' daire';
    var countEl = document.getElementById('popup-count');
    countEl.textContent = building.phones;
    countEl.style.color = color;

    popup.classList.add('visible');
  }

  document.addEventListener('DOMContentLoaded', function () {
    document.getElementById('popup-close').addEventListener('click', function () {
      document.getElementById('building-popup').classList.remove('visible');
    });
  });

  // ---------- ISP Cards ----------

  var cardElements = [];

  function createISPCards() {
    var container = document.getElementById('isp-cards');

    ISPs.forEach(function (isp, index) {
      var card = document.createElement('div');
      card.className = 'isp-card';
      card.style.setProperty('--isp-color', isp.color);
      card.innerHTML =
        '<div class="isp-card__header">' +
          '<span class="isp-card__name">' + isp.name + '</span>' +
          '<span class="isp-card__status" id="isp-status-' + index + '">bekliyor</span>' +
        '</div>' +
        '<div class="isp-card__stats">' +
          '<div class="isp-card__stat">' +
            '<span class="isp-card__stat-label">Aktarılan modem</span>' +
            '<span class="isp-card__stat-value" id="isp-modems-' + index + '">0 / ' + formatNumber(isp.totalModems) + '</span>' +
          '</div>' +
          '<div class="isp-card__stat">' +
            '<span class="isp-card__stat-label">İşlenen bina</span>' +
            '<span class="isp-card__stat-value" id="isp-buildings-' + index + '">0 / ' + formatNumber(isp.buildingCount) + '</span>' +
          '</div>' +
        '</div>' +
        '<div class="progress-bar" style="--isp-color:' + isp.color + '">' +
          '<div class="progress-bar__fill" id="isp-progress-' + index + '" style="--isp-color:' + isp.color + '"></div>' +
        '</div>';
      container.appendChild(card);
      cardElements.push(card);
    });
  }

  function updateISPBuildingCount(ispIndex, buildingsProcessed, totalBuildings) {
    var pct = Math.round((buildingsProcessed / totalBuildings) * 100);
    document.getElementById('isp-buildings-' + ispIndex).textContent =
      formatNumber(buildingsProcessed) + ' / ' + formatNumber(totalBuildings);
    document.getElementById('isp-progress-' + ispIndex).style.width = pct + '%';
  }

  function updateISPModemCount(ispIndex, currentModems) {
    var isp = ISPs[ispIndex];
    document.getElementById('isp-modems-' + ispIndex).textContent =
      formatNumber(currentModems) + ' / ' + formatNumber(isp.totalModems);
  }

  function setISPStatus(ispIndex, status) {
    var el = document.getElementById('isp-status-' + ispIndex);
    el.className = 'isp-card__status';
    if (status === 'transferring') {
      el.textContent = 'aktarılıyor';
      el.classList.add('isp-card__status--transferring');
      cardElements[ispIndex].classList.add('isp-card--active');
    } else if (status === 'done') {
      el.textContent = 'tamamlandı';
      el.classList.add('isp-card__status--done');
      cardElements[ispIndex].classList.remove('isp-card--active');
    }
  }

  // ---------- Summary ----------

  var totalBuildingsProcessed = 0;
  var totalPeopleDetected = 0;

  function updateSummary() {
    document.getElementById('summary-buildings').textContent =
      formatNumber(totalBuildingsProcessed) + ' / ' + formatNumber(TOTAL_BUILDINGS);
    document.getElementById('summary-people').textContent =
      formatNumber(totalPeopleDetected);
    document.getElementById('summary-progress-fill').style.width =
      Math.round((totalBuildingsProcessed / TOTAL_BUILDINGS) * 100) + '%';
  }

  // ---------- Modem Transfer Simulation ----------

  function startModemTransfer(ispIndex, durationMs) {
    var isp = ISPs[ispIndex];
    var tickInterval = 50;
    var totalTicks = Math.floor(durationMs / tickInterval);
    var tick = 0;

    var interval = setInterval(function () {
      tick++;
      var progress = tick / totalTicks;
      var eased = 1 - Math.pow(1 - progress, 2);
      var currentModems = Math.min(Math.round(eased * isp.totalModems), isp.totalModems);
      updateISPModemCount(ispIndex, currentModems);

      if (tick >= totalTicks) {
        clearInterval(interval);
        updateISPModemCount(ispIndex, isp.totalModems);
      }
    }, tickInterval);
  }

  // ---------- Animation ----------

  function runAnimation() {
    var buildingInterval = 55;   // ms per building — fast but visible
    var ispStartDelay = 800;     // delay before first ISP starts
    var ispGapDelay = 600;       // delay between ISPs

    var currentBuildingIndex = 0;
    var currentISPGroupIndex = 0;
    var buildingsInCurrentISP = 0;

    function startISPGroup() {
      if (currentISPGroupIndex >= ispBuildingRanges.length) return;

      var group = ispBuildingRanges[currentISPGroupIndex];
      var totalBuildings = group.end - group.start;
      setISPStatus(group.ispIndex, 'transferring');
      buildingsInCurrentISP = 0;

      // Modem transfer runs for ISP's full duration
      var modemDuration = totalBuildings * buildingInterval + 400;
      startModemTransfer(group.ispIndex, modemDuration);

      setTimeout(processNextBuilding, buildingInterval);
    }

    function processNextBuilding() {
      var group = ispBuildingRanges[currentISPGroupIndex];
      if (currentBuildingIndex >= group.end) {
        setTimeout(function () {
          setISPStatus(group.ispIndex, 'done');
          currentISPGroupIndex++;
          if (currentISPGroupIndex < ispBuildingRanges.length) {
            setTimeout(startISPGroup, ispGapDelay);
          }
        }, 250);
        return;
      }

      var building = buildings[currentBuildingIndex];
      buildingsInCurrentISP++;
      var totalBuildings = group.end - group.start;

      updateISPBuildingCount(group.ispIndex, buildingsInCurrentISP, totalBuildings);
      addBuildingMarker(building);

      totalBuildingsProcessed++;
      totalPeopleDetected += building.phones;
      updateSummary();

      currentBuildingIndex++;
      setTimeout(processNextBuilding, buildingInterval);
    }

    setTimeout(startISPGroup, ispStartDelay);
  }

  // ---------- Init ----------

  document.addEventListener('DOMContentLoaded', function () {
    initMap();
    createISPCards();
    updateSummary();
    runAnimation();
  });

})();
