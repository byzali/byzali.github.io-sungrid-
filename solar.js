var sym = '$', rate = 1, mode = 'backup';
function get(id) { return document.getElementById(id); }
function money(usd) { return sym + Math.round(usd * rate).toLocaleString('en-US'); }

function calcSolar() {
  var dailyKwh = parseFloat(get('kwh').value);
  var targetHrs = parseFloat(get('hrs').value);
  var sunHrs = parseFloat(get('sun').value);

  get('kwhOut').textContent = dailyKwh + ' kWh / day';
  get('hrsOut').textContent = targetHrs + ' hours';
  get('sunOut').textContent = sunHrs.toFixed(1) + ' hrs/day';

  var activeWatts = 0;
  document.querySelectorAll('.app-chk').forEach(function(c) {
    if (c.checked) activeWatts += parseFloat(c.getAttribute('data-w'));
  });
  if (activeWatts < 100) activeWatts = 100;

  var avgKw = dailyKwh / 24;
  var neededBatKwh = Math.max(2.5, (avgKw * targetHrs) * 1.15);
  if (mode === 'full') neededBatKwh *= 1.35;

  var solarMult = mode === 'full' ? 1.25 : 0.75;
  var neededSolarKw = Math.max(1.1, (dailyKwh / sunHrs) * solarMult);
  var panels = Math.ceil((neededSolarKw * 1000) / 550);
  var realSolarKw = (panels * 550) / 1000;

  var invKw = activeWatts > 2000 ? 8.0 : (activeWatts > 1000 ? 5.0 : 3.5);
  var totalUsd = (realSolarKw * 480) + (neededBatKwh * 360) + (invKw * 190) + 450;

  var realBackupHrs = (neededBatKwh * 0.9 * 1000) / activeWatts;
  var monthlySaveUsd = (realSolarKw * sunHrs * 30) * 0.16;

  get('costOut').textContent = money(totalUsd);
  get('autonomyOut').textContent = '● Real Backup: ' + realBackupHrs.toFixed(1) + ' hrs at ' + activeWatts + 'W load';
  get('solarKwOut').textContent = realSolarKw.toFixed(1) + ' kW (' + panels + ' × 550W)';
  get('batOut').textContent = neededBatKwh.toFixed(1) + ' kWh LiFePO4';
  get('invOut').textContent = invKw.toFixed(1) + ' kW Hybrid';
  get('loadOut').textContent = activeWatts + ' W';
  get('saveOut').textContent = money(monthlySaveUsd) + ' / mo';
}

document.querySelectorAll('.tab').forEach(function(btn) {
  btn.onclick = function() {
    document.querySelectorAll('.tab').forEach(function(b) { b.classList.remove('active'); });
    btn.classList.add('active');
    sym = btn.getAttribute('data-sym');
    rate = parseFloat(btn.getAttribute('data-rate'));
    calcSolar();
  };
});

document.querySelectorAll('.m-btn').forEach(function(btn) {
  btn.onclick = function() {
    document.querySelectorAll('.m-btn').forEach(function(b) { b.classList.remove('active'); });
    btn.classList.add('active');
    mode = btn.getAttribute('data-mode');
    calcSolar();
  };
});

['kwh', 'hrs', 'sun'].forEach(function(id) {
  get(id).addEventListener('input', calcSolar);
});
document.querySelectorAll('.app-chk').forEach(function(c) {
  c.addEventListener('change', calcSolar);
});

get('exportBtn').onclick = function() {
  var spec = 'Solar & Backup Spec: ' + get('solarKwOut').textContent + ', Battery ' + get('batOut').textContent + ', Inverter ' + get('invOut').textContent + ' — Est. ' + get('costOut').textContent;
  navigator.clipboard.writeText(spec);
  var b = get('exportBtn');
  b.textContent = '✓ Spec Sheet Copied!';
  setTimeout(function() { b.textContent = 'Copy System Spec Sheet'; }, 1800);
};

calcSolar();

