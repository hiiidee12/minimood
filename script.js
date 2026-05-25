(() => {
  'use strict';

  const MOODS = {
    great: { emoji: '😄', color: '#55efc4', gradient: ['#a8edea', '#55efc4'] },
    good:  { emoji: '🙂', color: '#81ecec', gradient: ['#a8edea', '#81ecec'] },
    okay:  { emoji: '😐', color: '#ffeaa7', gradient: ['#fed6e3', '#ffeaa7'] },
    bad:   { emoji: '😔', color: '#fab1a0', gradient: ['#e17055', '#fab1a0'] },
    awful: { emoji: '😢', color: '#dfe6e9', gradient: ['#636e72', '#b2bec3'] }
  };

  const QUOTES = {
    great: [
      "You're on fire! Keep shining ✨",
      "What a beautiful day to be alive!",
      "Your energy is contagious!"
    ],
    good: [
      "Glad things are going well 😊",
      "Keep that positive momentum!",
      "Good vibes, good life."
    ],
    okay: [
      "It's okay to just be okay.",
      "Every day doesn't have to be amazing.",
      "You're doing better than you think."
    ],
    bad: [
      "Tough days make you stronger 💪",
      "This too shall pass.",
      "Be gentle with yourself today."
    ],
    awful: [
      "Even the darkest night will end 🌅",
      "You've survived 100% of your worst days.",
      "It's okay to not be okay. Tomorrow is new."
    ]
  };

  const $ = s => document.querySelector(s);
  const $$ = s => document.querySelectorAll(s);
  const today = () => new Date().toISOString().slice(0, 10);
  const dayKey = d => d.toISOString().slice(0, 10);

  const load = () => JSON.parse(localStorage.getItem('minimood') || '{}');
  const save = data => localStorage.setItem('minimood', JSON.stringify(data));

  const emojiDisplay = $('#emoji-display');
  const quoteEl = $('#quote');
  const weekDots = $('#week-dots');
  const streakCount = $('#streak-count');
  const themeToggle = $('#theme-toggle');
  const body = document.body;

  function setTheme(dark) {
    body.classList.toggle('dark', dark);
    themeToggle.textContent = dark ? '☀️' : '🌙';
    localStorage.setItem('minimood-theme', dark ? 'dark' : 'light');
  }

  function initTheme() {
    const saved = localStorage.getItem('minimood-theme');
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    setTheme(saved ? saved === 'dark' : prefersDark);
  }

  function setGradient(mood) {
    const [a, b] = MOODS[mood].gradient;
    body.style.setProperty('--bg-start', a);
    body.style.setProperty('--bg-end', b);
  }

  function resetGradient() {
    body.style.removeProperty('--bg-start');
    body.style.removeProperty('--bg-end');
  }

  function randomQuote(mood) {
    const arr = QUOTES[mood];
    return arr[Math.floor(Math.random() * arr.length)];
  }

  function logMood(mood) {
    const data = load();
    data[today()] = mood;
    save(data);

    // Update UI
    emojiDisplay.textContent = MOODS[mood].emoji;
    emojiDisplay.classList.remove('active');
    void emojiDisplay.offsetWidth;
    emojiDisplay.classList.add('active');
    setGradient(mood);
    quoteEl.textContent = randomQuote(mood);

    // Mark selected button
    $$('.mood-btn').forEach(b => b.classList.toggle('selected', b.dataset.mood === mood));

    renderWeek();
    renderStreak();
  }

  function renderWeek() {
    const data = load();
    weekDots.innerHTML = '';
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const key = dayKey(d);
      const mood = data[key];
      const dot = document.createElement('div');
      dot.className = 'dot' + (i === 0 ? ' today' : '') + (!mood ? ' empty' : '');
      if (mood) dot.style.background = MOODS[mood].color;

      const label = document.createElement('span');
      label.className = 'dot-label';
      label.textContent = days[d.getDay()];
      dot.appendChild(label);

      weekDots.appendChild(dot);
    }
  }

  function renderStreak() {
    const data = load();
    let streak = 0;
    const d = new Date();

    // Check if today has entry, start from today or yesterday
    if (!data[dayKey(d)]) {
      d.setDate(d.getDate() - 1);
    }

    while (data[dayKey(d)]) {
      streak++;
      d.setDate(d.getDate() - 1);
    }

    streakCount.textContent = streak;
  }

  function init() {
    initTheme();

    themeToggle.addEventListener('click', () => {
      setTheme(!body.classList.contains('dark'));
    });

    $$('.mood-btn').forEach(btn => {
      btn.addEventListener('click', () => logMood(btn.dataset.mood));
    });

    // Load today's mood
    const data = load();
    const todayMood = data[today()];
    if (todayMood) {
      emojiDisplay.textContent = MOODS[todayMood].emoji;
      emojiDisplay.classList.add('active');
      setGradient(todayMood);
      quoteEl.textContent = randomQuote(todayMood);
      $$('.mood-btn').forEach(b => b.classList.toggle('selected', b.dataset.mood === todayMood));
    }

    renderWeek();
    renderStreak();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
