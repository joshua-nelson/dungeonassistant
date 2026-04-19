const app = document.getElementById('app');
const transcript = document.getElementById('transcript');

// Phase switch (scene header)
document.getElementById('phase-switch').addEventListener('click', (e) => {
  const btn = e.target.closest('.phase-btn');
  if (!btn) return;
  setPhase(btn.dataset.phase);
});

// Tweaks panel toggle
const tweaksPanel = document.getElementById('tweaks');
document.getElementById('tweaks-fab').addEventListener('click', () => tweaksPanel.classList.toggle('open'));
document.getElementById('tweaks-close').addEventListener('click', () => tweaksPanel.classList.remove('open'));

// Tweak: phase layout
document.getElementById('tweak-phase').addEventListener('click', (e) => {
  const btn = e.target.closest('button');
  if (!btn || !btn.dataset.phase) return;
  setPhase(btn.dataset.phase);
});

// Tweak: suggestion style
document.getElementById('tweak-suggest').addEventListener('click', (e) => {
  const btn = e.target.closest('button');
  if (!btn || !btn.dataset.sug) return;
  document.querySelectorAll('#tweak-suggest button').forEach(b => b.classList.remove('on'));
  btn.classList.add('on');
  setSuggestMode(btn.dataset.sug);
});

// Dismiss suggestion cards
document.addEventListener('click', (e) => {
  if (e.target.closest('.dismiss')) {
    const card = e.target.closest('.suggest');
    if (card) {
      card.style.opacity = '0';
      card.style.transition = 'opacity 0.15s';
      setTimeout(() => card.remove(), 150);
    }
  }
});

function setPhase(phase) {
  app.dataset.phase = phase;

  // Sync phase-switch buttons
  document.querySelectorAll('#phase-switch .phase-btn').forEach(b => {
    b.classList.toggle('active', b.dataset.phase === phase);
  });

  // Sync tweak-phase buttons
  document.querySelectorAll('#tweak-phase button').forEach(b => {
    b.classList.toggle('on', b.dataset.phase === phase);
  });

  // Update scene title
  const h1 = document.querySelector('.scene-title h1');
  const loc = document.querySelector('.scene-title .loc');
  if (phase === 'combat') {
    h1.textContent = 'Ambush in the Tavern';
    loc.textContent = 'Blood on the Vine · Round 3 · Initiative 14';
  } else if (phase === 'roleplay') {
    h1.textContent = 'Ismark\u2019s Plea';
    loc.textContent = 'Blood on the Vine · fireside · one-on-one';
  } else {
    h1.textContent = 'The Blood on the Vine Tavern';
    loc.textContent = 'Village of Barovia \u00b7 Night \u00b7 Foggy';
  }
}

const assertiveLines = [
  "Ismark remembers that letter. He paid the Vistani girl three silver and his grandfather\u2019s ring to carry it. He won\u2019t say so unless he trusts you \u2014 but that ring is on Elara\u2019s hand now.",
  "Remind Ismark: the gravedigger said the burial was already done. Watch him flinch, then correct himself \u2014 \u2018the second one, I mean. He won\u2019t stay buried.\u2019",
  "Arrigal leans in and whispers: \u2018Ask me again when these two are gone. And order the mulled wine \u2014 the red one \u2014 if you want to live until morning.\u2019",
];

function setSuggestMode(mode) {
  document.querySelectorAll('[data-suggest-default]').forEach((card, i) => {
    card.classList.remove('subtle', 'assertive');
    if (mode !== 'default') card.classList.add(mode);

    const existing = card.querySelector('.proposed');
    if (mode === 'assertive') {
      if (!existing) {
        const div = document.createElement('div');
        div.className = 'proposed';
        div.textContent = assertiveLines[i] ?? assertiveLines[0];
        card.querySelector('.suggest-card').appendChild(div);
      }
    } else {
      existing?.remove();
    }
  });
}

// Session timer
let seconds = 42 * 60 + 18;
function formatTime(s) {
  const m = Math.floor(s / 60).toString().padStart(2, '0');
  const sec = (s % 60).toString().padStart(2, '0');
  return `${m}:${sec}`;
}
function updateTimer() {
  seconds++;
  const display = formatTime(seconds);
  document.querySelectorAll('.timer-display').forEach(el => (el.textContent = display));
}
setInterval(updateTimer, 1000);

// Scroll transcript to bottom on load
requestAnimationFrame(() => {
  if (transcript) transcript.scrollTop = transcript.scrollHeight;
});
