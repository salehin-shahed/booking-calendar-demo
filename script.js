const services = [
  { id: 'consult', icon: '✦', name: 'Signature Consultation', desc: 'Personal plan with a senior specialist', duration: 45, price: 65 },
  { id: 'facial', icon: '❀', name: 'Radiance Facial', desc: 'Deep cleanse, glow treatment & massage', duration: 75, price: 120 },
  { id: 'massage', icon: '◐', name: 'Deep Tissue Massage', desc: 'Full-body tension and stress relief', duration: 60, price: 95 },
  { id: 'ritual', icon: '☾', name: 'Aurelia Ritual', desc: 'Our complete head-to-toe experience', duration: 120, price: 210 }
];
const times = ['9:00 AM','10:00 AM','11:00 AM','12:30 PM','2:00 PM','3:30 PM','5:00 PM','6:30 PM'];
const today = new Date(); today.setHours(0,0,0,0);
let viewYear = today.getFullYear(), viewMonth = today.getMonth();
let selectedService = services[1], selectedDate = null, selectedTime = null;
const $ = id => document.getElementById(id);
const sameDay = (a,b) => a && b && a.getFullYear()===b.getFullYear() && a.getMonth()===b.getMonth() && a.getDate()===b.getDate();
const fmt = d => d.toLocaleDateString('en-US',{weekday:'long',month:'long',day:'numeric',year:'numeric'});

function renderServices(){
  $('serviceList').innerHTML = services.map(s =>
    '<button type="button" class="service' + (s.id===selectedService.id ? ' active' : '') + '" data-id="' + s.id + '">' +
    '<span><strong>' + s.icon + ' ' + s.name + '</strong><small>' + s.desc + '</small></span>' +
    '<span class="price">$' + s.price + '<small>' + s.duration + ' min</small></span></button>'
  ).join('');
  document.querySelectorAll('.service').forEach(btn => btn.addEventListener('click', () => {
    selectedService = services.find(s => s.id === btn.dataset.id);
    renderServices(); updateSummary();
  }));
}

function renderCalendar(){
  const first = new Date(viewYear, viewMonth, 1);
  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
  $('monthTitle').textContent = first.toLocaleDateString('en-US',{month:'long',year:'numeric'});
  $('prevMonth').disabled = viewYear === today.getFullYear() && viewMonth === today.getMonth();
  let html = '';
  for (let i = 0; i < first.getDay(); i++) html += '<span class="day empty"></span>';
  for (let d = 1; d <= daysInMonth; d++){
    const date = new Date(viewYear, viewMonth, d);
    const past = date < today;
    const closed = date.getDay() === 0 && d % 2 === 0;
    const cls = 'day' + (sameDay(date,today) ? ' today' : '') + (sameDay(date,selectedDate) ? ' selected' : '');
    html += '<button type="button" class="' + cls + '" data-day="' + d + '"' + ((past || closed) ? ' disabled' : '') + ' aria-label="' + fmt(date) + '">' + d + '</button>';
  }
  $('calendar').innerHTML = html;
  document.querySelectorAll('.day[data-day]').forEach(btn => btn.addEventListener('click', () => {
    selectedDate = new Date(viewYear, viewMonth, Number(btn.dataset.day));
    selectedTime = null;
    renderCalendar(); renderSlots(); updateSummary();
  }));
}

function renderSlots(){
  if (!selectedDate){
    $('slotDate').textContent = '';
    $('slots').innerHTML = '<p style="color:#68736d;margin:0">Select a date to see available times.</p>';
    return;
  }
  $('slotDate').textContent = '· ' + selectedDate.toLocaleDateString('en-US',{month:'short',day:'numeric'});
  const seed = selectedDate.getDate() + selectedDate.getMonth() * 3;
  $('slots').innerHTML = times.map((t,i) => {
    const booked = (seed + i * 2) % 5 === 0;
    return '<button type="button" class="slot' + (t===selectedTime ? ' active' : '') + '" data-time="' + t + '"' + (booked ? ' disabled' : '') + '>' + t + '</button>';
  }).join('');
  document.querySelectorAll('.slot').forEach(btn => btn.addEventListener('click', () => {
    selectedTime = btn.dataset.time;
    renderSlots(); updateSummary();
  }));
}

function updateSummary(){
  $('sumService').textContent = selectedService.name + ' · ' + selectedService.duration + ' min';
  $('sumDate').textContent = selectedDate ? fmt(selectedDate) : 'Select a date';
  $('sumTime').textContent = selectedTime || 'Select a time';
  $('sumPrice').textContent = '$' + selectedService.price;
  $('confirmBtn').disabled = !(selectedDate && selectedTime);
}

$('prevMonth').addEventListener('click', () => { viewMonth--; if (viewMonth < 0){ viewMonth = 11; viewYear--; } renderCalendar(); });
$('nextMonth').addEventListener('click', () => { viewMonth++; if (viewMonth > 11){ viewMonth = 0; viewYear++; } renderCalendar(); });

$('confirmBtn').addEventListener('click', () => {
  const name = $('guestName').value.trim();
  const email = $('guestEmail').value.trim();
  const ref = 'AUR-' + Math.random().toString(36).slice(2,8).toUpperCase();
  const booking = { ref, service: selectedService.name, date: fmt(selectedDate), time: selectedTime, price: selectedService.price, name, email };
  try { localStorage.setItem('aurelia-booking', JSON.stringify(booking)); } catch(e) {}
  const box = $('success');
  box.hidden = false;
  box.innerHTML = '<strong>✓ Booking confirmed' + (name ? ', ' + name.split(' ')[0] : '') + '!</strong>' +
    selectedService.name + ' on ' + fmt(selectedDate) + ' at ' + selectedTime + '.<br>Reference: <b>' + ref + '</b>' +
    (email ? '<br>A confirmation would be sent to ' + email + '.' : '');
  box.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
});

$('year').textContent = new Date().getFullYear();
renderServices();
renderCalendar();
renderSlots();
updateSummary();
