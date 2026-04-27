// ============================================================
//  HelpLink-AI  —  script.js
//  Shared data & functions used across all HTML pages
// ============================================================

// ── SHARED DATA (stored in localStorage so pages share state) ──

function getNeeds() {
  const stored = localStorage.getItem('hl_needs');
  if (stored) return JSON.parse(stored);
  // Default seed data
  const defaults = [
    { id: 1, category: 'Clean Water',       area: 'North Ward',  people: 40,  priority: 'high',   icon: '💧', desc: 'Handpump broken, no clean water for 3 days. Children & elderly at risk.', reporter: 'Ramesh Das',    status: 'open',    time: '2 hrs ago' },
    { id: 2, category: 'Medical / Health',  area: 'East Area',   people: 60,  priority: 'high',   icon: '🏥', desc: 'Seasonal illness spreading. Need nurse or doctor for camp.',              reporter: 'Sita Roy',      status: 'open',    time: 'Yesterday' },
    { id: 3, category: 'Food & Nutrition',  area: 'South Block', people: 25,  priority: 'medium', icon: '🍱', desc: 'Food supply disrupted for 2 days. Daily meals needed.',                   reporter: 'Anwar Sheikh',  status: 'open',    time: '5 hrs ago' },
    { id: 4, category: 'Education',         area: 'West Ward',   people: 30,  priority: 'medium', icon: '📚', desc: 'No teacher for 2 weeks. Children missing classes.',                       reporter: 'Priti Mondal',  status: 'open',    time: '2 days ago'},
    { id: 5, category: 'Shelter',           area: 'Central Zone',people: 8,   priority: 'low',    icon: '🏠', desc: 'Roof damage from recent rains. Temporary shelter required.',               reporter: 'Sumon Ghosh',   status: 'open',    time: '3 days ago'},
    { id: 6, category: 'Sanitation',        area: 'South Ward',  people: 100, priority: 'matched',icon: '✅', desc: 'Assigned to Priya Sharma (Sanitation). In progress.',                     reporter: 'Laltu Biswas',  status: 'matched', time: '4 days ago'},
  ];
  localStorage.setItem('hl_needs', JSON.stringify(defaults));
  return defaults;
}

function saveNeeds(needs) {
  localStorage.setItem('hl_needs', JSON.stringify(needs));
}

function getVolunteers() {
  const stored = localStorage.getItem('hl_volunteers');
  if (stored) return JSON.parse(stored);
  const defaults = [
    { id: 1, name: 'Rahul Mehta',    skill: 'Plumbing / Water',    area: 'North Ward',   avail: 'Available Now',  tasks: 3 },
    { id: 2, name: 'Priya Sharma',   skill: 'Sanitation',           area: 'South Ward',   avail: 'Available Now',  tasks: 5 },
    { id: 3, name: 'Dr. Anjali Roy', skill: 'Medical / Nursing',    area: 'East Area',    avail: 'Flexible',       tasks: 4 },
    { id: 4, name: 'Suresh Das',     skill: 'Food Distribution',    area: 'South Block',  avail: 'Available Now',  tasks: 2 },
    { id: 5, name: 'Meera Patel',    skill: 'Teaching / Education', area: 'West Ward',    avail: 'Weekends Only',  tasks: 1 },
    { id: 6, name: 'Arun Kumar',     skill: 'General Helper',       area: 'Central Zone', avail: 'Evenings Only',  tasks: 2 },
    { id: 7, name: 'Fatima Sheikh',  skill: 'Elder / Child Care',   area: 'North Ward',   avail: 'Available Now',  tasks: 3 },
    { id: 8, name: 'Bikash Sarkar',  skill: 'Construction / Shelter',area:'Central Zone', avail: 'Available Now',  tasks: 1 },
  ];
  localStorage.setItem('hl_volunteers', JSON.stringify(defaults));
  return defaults;
}

function saveVolunteers(vols) {
  localStorage.setItem('hl_volunteers', JSON.stringify(vols));
}

function getLog() {
  const stored = localStorage.getItem('hl_log');
  if (stored) return JSON.parse(stored);
  const defaults = [
    { icon: '✅', color: 'var(--green)',  text: 'Volunteer Matched — Rahul Mehta assigned to Clean Water, North Ward', time: '2 hrs ago' },
    { icon: '📋', color: 'var(--amber)',  text: 'New Need Reported — Food distribution gap in South Block', time: '5 hrs ago' },
    { icon: '✅', color: 'var(--green)',  text: 'Task Completed — Priya Sharma completed sanitation drive. 100 people covered.', time: 'Yesterday' },
    { icon: '🧠', color: 'var(--blue)',   text: 'AI Analysis — Medical camp need flagged HIGH priority from field report', time: 'Yesterday' },
  ];
  localStorage.setItem('hl_log', JSON.stringify(defaults));
  return defaults;
}

function addLog(icon, color, text) {
  const log = getLog();
  log.unshift({ icon, color, text, time: 'Just now' });
  localStorage.setItem('hl_log', JSON.stringify(log));
}

// ── UTILITIES ──

function initials(name) {
  return name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2);
}

function showToast(msg) {
  let t = document.getElementById('toast');
  if (!t) {
    t = document.createElement('div');
    t.id = 'toast';
    t.className = 'toast';
    document.body.appendChild(t);
  }
  t.textContent = msg;
  t.classList.add('show');
  setTimeout(() => t.classList.remove('show'), 3200);
}

function markActiveNav() {
  const page = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-link').forEach(link => {
    const href = link.getAttribute('href');
    if (href === page || (page === '' && href === 'index.html')) {
      link.classList.add('active');
    }
  });
}

// ── GEMINI API ──
const GEMINI_API_KEY = 'AIzaSyDCpMg5WzrucWQPfGI9XKQ7E6wkQFiLy50';
const GEMINI_URL = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${GEMINI_API_KEY}`;

async function analyseWithGemini(category, area, people, description) {
  const prompt = `You are an AI assistant for HelpLink-AI, a volunteer coordination platform.
Report: Category: ${category}, Area: ${area}, People: ${people}, Description: "${description}"
Respond ONLY with valid JSON (no markdown):
{"priority":"high/medium/low","summary":"one sentence","urgency_reason":"one sentence","recommended_skill":"skill name","estimated_response_time":"Immediate or Within 24 hours or Within 48 hours"}`;

  const response = await fetch(GEMINI_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: { temperature: 0.2, maxOutputTokens: 300 }
    })
  });
  if (!response.ok) throw new Error('Gemini API error: ' + response.status);
  const data = await response.json();
  const raw = data.candidates?.[0]?.content?.parts?.[0]?.text || '{}';
  return JSON.parse(raw.replace(/```json|```/g, '').trim());
}

// ── SKILL-CATEGORY MATCHING ALGORITHM ──
const SKILL_MAP = {
  'Food & Nutrition':  ['Food Distribution',     'General Helper'],
  'Clean Water':       ['Plumbing / Water',       'General Helper'],
  'Medical / Health':  ['Medical / Nursing',      'General Helper'],
  'Education':         ['Teaching / Education',   'General Helper'],
  'Shelter':           ['Construction / Shelter', 'General Helper'],
  'Child Welfare':     ['Elder / Child Care',     'General Helper'],
  'Elder Care':        ['Elder / Child Care',     'General Helper'],
  'Sanitation':        ['Sanitation',             'General Helper'],
  'Other':             ['General Helper'],
};
const AVAIL_WEIGHT = { 'Available Now': 3, 'Flexible': 2, 'Weekends Only': 1, 'Evenings Only': 1 };

function getBestMatch(category, volunteers) {
  const preferredSkills = SKILL_MAP[category] || ['General Helper'];
  const scored = volunteers.map(vol => {
    let score = 0;
    const skillRank = preferredSkills.indexOf(vol.skill);
    if (skillRank === 0)      score += 10;
    else if (skillRank === 1) score += 5;
    score += (AVAIL_WEIGHT[vol.avail] || 0);
    score += Math.min(vol.tasks, 5);
    return { vol, score };
  });
  scored.sort((a, b) => b.score - a.score);
  return scored[0]?.vol || volunteers[0];
}

// ── SHARED NAV HTML ──
const NAV_HTML = `
<nav>
  <a class="nav-logo" href="index.html">
    <div class="dot">
      <svg viewBox="0 0 24 24"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/></svg>
    </div>
    <span>HelpLink<sup>AI</sup></span>
  </a>
  <div class="nav-links">
    <a class="nav-link" href="index.html">🏠 Home</a>
    <a class="nav-link" href="report.html">📋 Report Need</a>
    <a class="nav-link" href="dashboard.html">📊 Dashboard</a>
    <a class="nav-link" href="volunteer.html">🤝 Volunteers</a>
  </div>
</nav>
`;

// Inject nav into every page
document.addEventListener('DOMContentLoaded', () => {
  const navPlaceholder = document.getElementById('nav-placeholder');
  if (navPlaceholder) navPlaceholder.innerHTML = NAV_HTML;

  // Inject toast element
  if (!document.getElementById('toast')) {
    const t = document.createElement('div');
    t.id = 'toast';
    t.className = 'toast';
    document.body.appendChild(t);
  }

  markActiveNav();
});
