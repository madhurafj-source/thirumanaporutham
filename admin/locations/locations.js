(function () {
  'use strict';
  var $ = function (s) { return document.querySelector(s); };
  // [town, district/region, lat, lon] – Tamil Nadu district HQs + major towns + common outside cities
  var TOWNS = [
    ['Chennai','Chennai',13.0827,80.2707],['Tambaram','Chengalpattu',12.9249,80.1],['Chengalpattu','Chengalpattu',12.6921,79.9707],['Avadi','Tiruvallur',13.1147,80.1098],
    ['Tiruvallur','Tiruvallur',13.1439,79.9086],['Kanchipuram','Kanchipuram',12.8342,79.7036],['Sriperumbudur','Kanchipuram',12.9675,79.9419],['Vellore','Vellore',12.9165,79.1325],
    ['Ranipet','Ranipet',12.9273,79.3328],['Arakkonam','Ranipet',13.0839,79.6706],['Tirupattur','Tirupattur',12.4967,78.5730],['Vaniyambadi','Tirupattur',12.6816,78.6206],
    ['Tiruvannamalai','Tiruvannamalai',12.2253,79.0747],['Villupuram','Villupuram',11.9401,79.4861],['Kallakurichi','Kallakurichi',11.738,78.9639],['Cuddalore','Cuddalore',11.748,79.7714],
    ['Chidambaram','Cuddalore',11.3993,79.6936],['Neyveli','Cuddalore',11.5442,79.4777],['Puducherry','Puducherry',11.9416,79.8083],['Karaikal','Puducherry',10.9254,79.838],
    ['Mayiladuthurai','Mayiladuthurai',11.1018,79.6522],['Nagapattinam','Nagapattinam',10.7672,79.8449],['Tiruvarur','Tiruvarur',10.7731,79.6368],['Thanjavur','Thanjavur',10.787,79.1378],
    ['Kumbakonam','Thanjavur',10.9617,79.3881],['Pattukkottai','Thanjavur',10.4296,79.3192],['Pudukkottai','Pudukkottai',10.3833,78.8001],['Ariyalur','Ariyalur',11.1401,79.0786],
    ['Perambalur','Perambalur',11.2342,78.8807],['Trichy','Tiruchirappalli',10.7905,78.7047],['Karur','Karur',10.9601,78.0766],['Namakkal','Namakkal',11.2189,78.1677],
    ['Tiruchengode','Namakkal',11.3802,77.8945],['Salem','Salem',11.6643,78.146],['Attur','Salem',11.5966,78.5992],['Dharmapuri','Dharmapuri',12.1211,78.1582],
    ['Krishnagiri','Krishnagiri',12.5186,78.2137],['Hosur','Krishnagiri',12.7409,77.8253],['Erode','Erode',11.341,77.7172],['Gobichettipalayam','Erode',11.4559,77.4423],
    ['Tiruppur','Tiruppur',11.1085,77.3411],['Dharapuram','Tiruppur',10.7381,77.5323],['Coimbatore','Coimbatore',11.0168,76.9558],['Pollachi','Coimbatore',10.6609,77.0048],
    ['Mettupalayam','Coimbatore',11.2991,76.9366],['Ooty','Nilgiris',11.4102,76.695],['Coonoor','Nilgiris',11.3530,76.7959],['Dindigul','Dindigul',10.3673,77.9803],
    ['Palani','Dindigul',10.4500,77.5200],['Theni','Theni',10.0104,77.4768],['Madurai','Madurai',9.9252,78.1198],['Sivaganga','Sivaganga',9.8433,78.4809],
    ['Karaikudi','Sivaganga',10.0735,78.7732],['Ramanathapuram','Ramanathapuram',9.3639,78.8395],['Virudhunagar','Virudhunagar',9.568,77.9624],['Sivakasi','Virudhunagar',9.4533,77.8024],
    ['Tirunelveli','Tirunelveli',8.7139,77.7567],['Tenkasi','Tenkasi',8.9594,77.3161],['Thoothukudi','Thoothukudi',8.7642,78.1348],['Tiruchendur','Thoothukudi',8.4966,78.1253],
    ['Kovilpatti','Thoothukudi',9.1717,77.8691],['Nagercoil','Kanyakumari',8.1833,77.4119],['Marthandam','Kanyakumari',8.3087,77.2215],
    ['Bengaluru','Karnataka',12.9716,77.5946],['Mysuru','Karnataka',12.2958,76.6394],['Hyderabad','Telangana',17.385,78.4867],['Tirupati','Andhra Pradesh',13.6288,79.4192],
    ['Kochi','Kerala',9.9312,76.2673],['Thiruvananthapuram','Kerala',8.5241,76.9366],['Palakkad','Kerala',10.7867,76.6548],['Mumbai','Maharashtra',19.076,72.8777],
    ['Pune','Maharashtra',18.5204,73.8567],['Delhi','Delhi',28.6139,77.209],['Kolkata','West Bengal',22.5726,88.3639],['Ahmedabad','Gujarat',23.0225,72.5714],
    ['Colombo','Sri Lanka',6.9271,79.8612],['Jaffna','Sri Lanka',9.6615,80.0255],['Singapore','Singapore',1.3521,103.8198],['Kuala Lumpur','Malaysia',3.139,101.6869],
    ['Dubai','UAE',25.2048,55.2708],['Abu Dhabi','UAE',24.4539,54.3773],['Doha','Qatar',25.2854,51.531],['Riyadh','Saudi Arabia',24.7136,46.6753],
    ['Muscat','Oman',23.588,58.3829],['Kuwait City','Kuwait',29.3759,47.9774],['London','UK',51.5072,-0.1276],['Toronto','Canada',43.6532,-79.3832],
    ['New York','USA',40.7128,-74.006],['San Francisco','USA',37.7749,-122.4194],['Dallas','USA',32.7767,-96.797],['Sydney','Australia',-33.8688,151.2093],['Melbourne','Australia',-37.8136,144.9631]
  ];
  function km(a, b, c, d) { var r = Math.PI / 180, x = (d - b) * r * Math.cos((a + c) / 2 * r), y = (c - a) * r; return Math.sqrt(x * x + y * y) * 6371; }
  function nearest(lat, lon) {
    var best = null, bd = 1e9;
    TOWNS.forEach(function (t) { var d = km(lat, lon, t[2], t[3]); if (d < bd) { bd = d; best = t; } });
    return bd > 150 ? { town: 'Other (' + lat.toFixed(1) + ', ' + lon.toFixed(1) + ')', region: 'Other', d: bd } : { town: best[0], region: best[1], d: bd };
  }
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };

  var ep = $('#ep'), key = $('#key'), msg = $('#msg'), ALL = [], map, layer;
  try { ep.value = localStorage.getItem('lc_ep') || ''; key.value = localStorage.getItem('lc_key') || ''; } catch (e) {}

  function load() {
    var u = ep.value.trim(), k = key.value.trim();
    if (!/^https:\/\/script\.google(usercontent)?\.com\//.test(u)) { msg.textContent = 'Paste the Apps Script /exec URL.'; return; }
    if (!k) { msg.textContent = 'Enter your secret key.'; return; }
    msg.textContent = 'Loading…';
    fetch(u + (u.indexOf('?') < 0 ? '?' : '&') + 'key=' + encodeURIComponent(k)).then(function (r) { return r.json(); }).then(function (j) {
      if (!j.ok) { msg.textContent = j.error === 'key' ? 'Wrong secret key.' : 'Could not read the sheet.'; return; }
      try { localStorage.setItem('lc_ep', u); localStorage.setItem('lc_key', k); } catch (e) {}
      ALL = j.rows.map(function (r) {
        var n = nearest(+r[1], +r[2]);
        return { t: new Date(r[0]), lat: +r[1], lon: +r[2], acc: +r[3], page: r[4], src: r[5], dev: r[6], vid: r[7], town: n.town, region: n.region };
      }).filter(function (r) { return !isNaN(r.lat); }).sort(function (a, b) { return b.t - a.t; });
      $('#gate').hidden = true; $('#dash').hidden = false; $('#lock').hidden = false;
      $('#upd').textContent = 'Updated ' + new Date().toLocaleTimeString('en-IN');
      paint();
    }).catch(function () { msg.textContent = 'Could not reach the script. Check the URL and that access is “Anyone”.'; });
  }

  function count(rows, f) {
    var m = {}; rows.forEach(function (r) { var k = f(r) || '(none)'; m[k] = (m[k] || 0) + 1; });
    return Object.keys(m).map(function (k) { return [k, m[k]]; }).sort(function (a, b) { return b[1] - a[1]; });
  }
  function table(id, list, head, max) {
    var top = list.length ? list[0][1] : 1;
    $(id).innerHTML = '<tr><th>' + head + '</th><th>Visitors</th><th style="width:35%"></th></tr>' + list.slice(0, max || 20).map(function (x) {
      return '<tr><td>' + esc(x[0]) + '</td><td>' + x[1] + '</td><td><div class="bar" style="width:' + Math.max(4, x[1] / top * 100) + '%"></div></td></tr>';
    }).join('') + (list.length ? '' : '<tr><td colspan="3" class="muted">No data yet</td></tr>');
  }
  function paint() {
    var days = +$('#range').value, since = days ? Date.now() - days * 86400000 : 0;
    var rows = ALL.filter(function (r) { return r.t.getTime() >= since; });
    // one row per visitor per day for counts
    var seen = {}, uniq = rows.filter(function (r) { var k = (r.vid || Math.random()) + r.t.toDateString(); if (seen[k]) return false; seen[k] = 1; return true; });
    var towns = count(uniq, function (r) { return r.town + (r.region !== r.town && r.region !== 'Other' ? ' · ' + r.region : ''); });
    var regions = count(uniq, function (r) { return r.region; });
    var tn = uniq.filter(function (r) { return r.lat > 8 && r.lat < 13.6 && r.lon > 76.2 && r.lon < 80.4; }).length;
    $('#kpis').innerHTML = [['Location shares', uniq.length], ['Towns', towns.length], ['In Tamil Nadu', uniq.length ? Math.round(tn / uniq.length * 100) + '%' : '–'], ['Top town', towns.length ? towns[0][0].split(' · ')[0] : '–']]
      .map(function (k) { return '<div><small>' + k[0] + '</small><b>' + esc(k[1]) + '</b></div>'; }).join('');
    table('#towns', towns, 'Town', 25); table('#regions', regions, 'District / region', 25);
    table('#srcs', count(uniq, function (r) { return r.src; }), 'Source', 10); table('#pages', count(uniq, function (r) { return r.page; }), 'Page', 10);
    $('#latest').innerHTML = '<tr><th>Time</th><th>Nearest town</th><th>Page</th><th>Source</th><th>Device</th></tr>' + rows.slice(0, 50).map(function (r) {
      return '<tr><td>' + r.t.toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' }) + '</td><td>' + esc(r.town) + '</td><td>' + esc(r.page) + '</td><td>' + esc(r.src) + '</td><td>' + esc(r.dev) + '</td></tr>';
    }).join('');
    if (!map) {
      map = L.map('map').setView([10.9, 78.6], 6);
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 13, attribution: '© OpenStreetMap' }).addTo(map);
    }
    if (layer) layer.remove();
    layer = L.layerGroup(uniq.map(function (r) {
      return L.circleMarker([r.lat, r.lon], { radius: 6, color: '#c0392b', weight: 1, fillOpacity: .45 }).bindPopup(esc(r.town) + '<br>' + r.t.toLocaleString('en-IN'));
    })).addTo(map);
    setTimeout(function () { map.invalidateSize(); }, 50);
  }
  function csv() {
    var lines = [['time', 'lat', 'lon', 'accuracy_m', 'nearest_town', 'region', 'page', 'source', 'device']].concat(ALL.map(function (r) {
      return [r.t.toISOString(), r.lat, r.lon, r.acc, r.town, r.region, r.page, r.src, r.dev];
    })).map(function (a) { return a.map(function (v) { return '"' + String(v).replace(/"/g, '""') + '"'; }).join(','); }).join('\n');
    var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([lines], { type: 'text/csv' })); a.download = 'madhura-locations.csv'; a.click();
  }
  $('#load').addEventListener('click', load);
  $('#refresh').addEventListener('click', load);
  $('#range').addEventListener('change', paint);
  $('#csv').addEventListener('click', csv);
  $('#lock').addEventListener('click', function () { try { localStorage.removeItem('lc_key'); } catch (e) {} location.reload(); });
  if (ep.value && key.value) load();
})();
