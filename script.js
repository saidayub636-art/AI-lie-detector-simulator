// ── DEFAULT QUESTION BANKS ─────────────────────────────────
const QUESTION_BANKS = {
  default: [
    "What is your full name?",
    "Did you complete all your tasks today?",
    "Have you ever lied to someone close to you?",
    "Are you feeling nervous right now?",
    "Have you ever cheated on a test or exam?",
    "Is everything you've told people today completely true?",
    "Are you telling the truth in this session?"
  ],
  relationships: [
    "Have you ever kept a secret from your partner?",
    "Have you ever faked being happy in a relationship?",
    "Have you ever gone through someone's phone without permission?",
    "Have you ever stayed in a relationship just out of comfort?",
    "Have you ever lied about where you were to someone you love?",
    "Have you ever had feelings for someone while in a relationship?",
    "Have you ever broken a promise to someone important to you?"
  ],
  secrets: [
    "Do you have a secret you've never told anyone?",
    "Have you ever done something you're deeply ashamed of?",
    "Have you ever stolen something, even small?",
    "Have you ever blamed someone else for your mistake?",
    "Do you ever pretend to like people you actually dislike?",
    "Have you ever read someone's private messages or diary?",
    "Have you ever lied on your resume or application?"
  ],
  work: [
    "Have you ever taken credit for someone else's work?",
    "Have you ever called in sick when you weren't?",
    "Have you ever gossiped about a colleague?",
    "Have you ever worked less than your contracted hours?",
    "Have you ever used work resources for personal use?",
    "Have you ever hidden a mistake from your manager?",
    "Do you genuinely enjoy your current job?"
  ],
  childhood: [
    "Did you ever lie to your parents as a child?",
    "Did you ever cheat during a childhood game?",
    "Did you ever break something and hide it?",
    "Were you ever mean to another child growing up?",
    "Did you ever sneak out of the house?",
    "Did you ever blame a sibling for something you did?",
    "Were you actually well-behaved as a child?"
  ],
  spicy: [
    "Have you ever pretended to be someone you're not online?",
    "Have you ever ghosted someone without any reason?",
    "Have you ever talked behind your best friend's back?",
    "Have you ever lied about your age?",
    "Have you ever faked an illness to avoid a social event?",
    "Do you judge people based on their appearance?",
    "Have you ever done something illegal and never got caught?"
  ]
};

const DARE_CHALLENGES = [
  "Do your best impression of the person to your left.",
  "Sing the first verse of any song you know.",
  "Let someone post a status on your social media.",
  "Do 10 jumping jacks right now.",
  "Call someone in your contacts and say 'I need to tell you something' then hang up.",
  "Speak in an accent for the next 3 minutes.",
  "Do your best robot dance for 30 seconds.",
  "Send a voice note to someone saying 'I was thinking about you today'.",
  "Let the group read your last 5 search queries.",
  "Describe yourself using only animal sounds.",
  "Tell the most embarrassing story about yourself.",
  "Let someone draw on your face with washable marker."
];

const PERSONALITY_PROFILES = [
  { type: 'STRAIGHT SHOOTER', range: [0,20], desc: 'Your responses were consistently direct, confident, and free of deception indicators. You demonstrate exceptional truthfulness under pressure.', traits: ['Direct communicator','High confidence','Low anxiety','Strong eye contact'] },
  { type: 'MOSTLY HONEST', range: [21,40], desc: 'A few micro-hesitations were detected but overall your responses showed strong truthfulness. Minor uncertainty may reflect thoughtfulness rather than deception.', traits: ['Generally trustworthy','Occasional uncertainty','Thoughtful responder','Moderate stress response'] },
  { type: 'UNCERTAIN SUBJECT', range: [41,60], desc: 'Mixed signals detected throughout the session. Your responses showed patterns consistent with selective truth-telling — some answers sincere, others less so.', traits: ['Selective honesty','Avoidant tendencies','Inconsistent response time','Stress markers present'] },
  { type: 'OVEREXPLAINER', range: [61,75], desc: 'Your responses were notably verbose and filled with qualifiers. Overexplanation is a classic behavioral tell — the brain overcompensates when constructing a false narrative.', traits: ['Verbose responses','Heavy qualifier use','Defensive language','Compensatory behavior'] },
  { type: 'HIGH DECEIVER', range: [76,100], desc: 'Multiple strong deception indicators were detected. Your behavioral patterns — response time, language choice, and typing dynamics — align closely with active fabrication.', traits: ['High deception score','Multiple anomalies','Evasive language','Elevated stress markers'] }
];

const EVASIVE_KEYWORDS = [
  'maybe','i think','probably','not sure','perhaps','i guess','kind of',
  'sort of','possibly','might','i believe','i suppose','i dunno','idk',
  'well','hmm','i mean','like','basically','actually','honestly','truthfully',
  'to be honest','as far as i know','i dont really','not exactly','more or less'
];

const FLAGGED_KEYWORDS = [
  { word: 'never', weight: 10 },
  { word: 'always', weight: 10 },
  { word: 'swear', weight: 15 },
  { word: 'i promise', weight: 15 },
  { word: 'trust me', weight: 20 },
  { word: 'honestly', weight: 12 },
  { word: 'literally', weight: 8 },
  { word: 'i would never', weight: 20 },
  { word: 'not me', weight: 12 },
  { word: 'believe me', weight: 18 },
  { word: "i don't know", weight: 10 },
  { word: 'whatever', weight: 8 }
];

// ── STATE ──────────────────────────────────────────────────
let QUESTIONS = [...QUESTION_BANKS.default];
let currentQ = 0;
let totalSuspicion = 0;
let questionStartTime = null;
let timerInterval = null;
let countdownInterval = null;
let camActive = false;
let perQuestionData = [];
let typingStarted = false;
let firstTyped = null;
let backspaceCount = 0;
let hesitationPauses = 0;
let lastKeystroke = null;
let hesitationTimer = null;
let spectatorTruth = 0;
let spectatorLie = 0;

let gameMode = 'solo';
let currentCategory = 'default';
let currentDifficulty = 'easy';
let currentPlayer = 1;
let player1Name = 'PLAYER 1';
let player2Name = 'PLAYER 2';
let player1Data = null;
let countdownEnabled = false;
let countdownSeconds = 30;
let countdownLeft = 30;
let sfxEnabled = false;
let speechEnabled = 'speechSynthesis' in window;

// Voice mode
let voiceModeEnabled = false;
let recognition = null;
let isRecording = false;
let voiceTranscriptFinal = '';
let voiceTranscriptInterim = '';
let waveformAnimId = null;
let audioCtxViz = null;
let analyserNode = null;
let micStream = null;
let speechRecognitionSupported = ('SpeechRecognition' in window || 'webkitSpeechRecognition' in window);

// Pulse monitor
let pulseAnimId = null;
let pulseHistory = [];
let pulsePhase = 0;
let currentBPM = 72;
let targetBPM = 72;

// Hot seat
let hotSeatRound = 1;
let hotSeatBaseTimer = 30;

// ── DOM ────────────────────────────────────────────────────
const questionText  = document.getElementById('question-text');
const qCounter      = document.getElementById('q-counter');
const progressFill  = document.getElementById('progress-fill');
const answerInput   = document.getElementById('answer-input');
const charCount     = document.getElementById('char-count');
const timerVal      = document.getElementById('timer-val');
const submitBtn     = document.getElementById('submit-btn');
const lieFill       = document.getElementById('lie-meter-fill');
const liePct        = document.getElementById('lie-meter-pct');
const examUI        = document.getElementById('exam-ui');
const resultsScr    = document.getElementById('results-screen');
const analyzeOvr    = document.getElementById('analyzing-overlay');
const analyzeSub    = document.getElementById('analyze-sub');
const analyzeBar    = document.getElementById('analyze-bar');
const answerFlag    = document.getElementById('answer-flag');
const questionCard  = document.getElementById('question-card');
const setupScreen   = document.getElementById('setup-screen');
const midpointScr   = document.getElementById('midpoint-screen');
const playerBadge   = document.getElementById('player-badge');
const countdownWrap = document.getElementById('countdown-wrap');
const countdownRing = document.getElementById('countdown-ring');
const countdownNum  = document.getElementById('countdown-num');
const speechBtn     = document.getElementById('speech-btn');

const vTime  = document.getElementById('v-time');
const vSpeed = document.getElementById('v-speed');
const vCert  = document.getElementById('v-cert');
const vSusp  = document.getElementById('v-susp');
const vHesit = document.getElementById('v-hesit');
const vBack  = document.getElementById('v-back');
const vbTime = document.getElementById('vb-time');
const vbSpeed= document.getElementById('vb-speed');
const vbCert = document.getElementById('vb-cert');
const vbSusp = document.getElementById('vb-susp');
const vbHesit= document.getElementById('vb-hesit');
const vbBack = document.getElementById('vb-back');

// ── THEME TOGGLE ───────────────────────────────────────────
function initThemeToggle() {
  const themeToggle = document.getElementById('theme-toggle');
  if (localStorage.getItem('theme') === 'light') {
    document.documentElement.classList.add('day-mode');
    themeToggle.querySelector('.theme-icon').textContent = '☀️';
  } else if (!localStorage.getItem('theme') && window.matchMedia('(prefers-color-scheme: light)').matches) {
    document.documentElement.classList.add('day-mode');
    themeToggle.querySelector('.theme-icon').textContent = '☀️';
  }
  themeToggle.addEventListener('click', () => {
    document.documentElement.classList.toggle('day-mode');
    const isDay = document.documentElement.classList.contains('day-mode');
    localStorage.setItem('theme', isDay ? 'light' : 'dark');
    themeToggle.querySelector('.theme-icon').textContent = isDay ? '☀️' : '🌙';
  });
}

// ── SOUND TOGGLE ───────────────────────────────────────────
function initSoundToggle() {
  const btn = document.getElementById('sound-toggle');
  sfxEnabled = localStorage.getItem('sfx') === 'on';
  btn.classList.toggle('muted', !sfxEnabled);
  btn.textContent = sfxEnabled ? '🔊' : '🔇';
  btn.addEventListener('click', () => {
    sfxEnabled = !sfxEnabled;
    localStorage.setItem('sfx', sfxEnabled ? 'on' : 'off');
    btn.classList.toggle('muted', !sfxEnabled);
    btn.textContent = sfxEnabled ? '🔊' : '🔇';
    const sfxSetupBtn = document.getElementById('sfx-toggle');
    if (sfxSetupBtn) sfxSetupBtn.classList.toggle('on', sfxEnabled);
  });
}

function toggleSFX() {
  sfxEnabled = !sfxEnabled;
  localStorage.setItem('sfx', sfxEnabled ? 'on' : 'off');
  document.getElementById('sfx-toggle').classList.toggle('on', sfxEnabled);
  const mainBtn = document.getElementById('sound-toggle');
  mainBtn.classList.toggle('muted', !sfxEnabled);
  mainBtn.textContent = sfxEnabled ? '🔊' : '🔇';
}

// ── BOOT ───────────────────────────────────────────────────
initThemeToggle();
initSoundToggle();
setupScreen.style.display = 'block';
showPrevResultsBadge();

// ── SETUP: MODE ────────────────────────────────────────────
const MODE_DESCRIPTIONS = {
  solo:      'Solo session — answer questions and get your full deception score.',
  multi:     '2 Players — each person answers the same questions, then compare scores.',
  dare:      'Truth or Dare — get caught lying and receive a dare challenge.',
  hotseat:   'Hot Seat — timer shrinks every round, pressure builds.',
  blind:     'Blind Mode — the suspicion meter is hidden. No peeking at your score.',
  challenge: 'Challenge — try to fool the detector on purpose. Score based on deception success.'
};

function selectMode(mode) {
  gameMode = mode;
  ['solo','multi','dare','hotset','blind','challenge'].forEach(m => {
    const el = document.getElementById('mode-' + m);
    if (el) el.classList.remove('active');
  });
  const activeBtn = document.getElementById('mode-' + (mode === 'hotseat' ? 'hotset' : mode));
  if (activeBtn) activeBtn.classList.add('active');

  document.getElementById('mode-desc').textContent = MODE_DESCRIPTIONS[mode] || '';
  document.getElementById('player-setup').classList.toggle('visible', mode === 'multi' || mode === 'dare');

  if (mode === 'blind') {
    document.body.classList.add('blind-active');
  } else {
    document.body.classList.remove('blind-active');
  }
}

// ── SETUP: CATEGORY ────────────────────────────────────────
function selectCategory(el, cat) {
  document.querySelectorAll('.cat-btn').forEach(b => b.classList.remove('active'));
  el.classList.add('active');
  currentCategory = cat;

  const customWrap = document.getElementById('custom-q-wrap');
  const aiGenWrap  = document.getElementById('ai-gen-wrap');

  if (cat === 'custom') {
    customWrap.style.display = 'block';
    aiGenWrap.style.display  = 'block';
  } else {
    customWrap.style.display = 'none';
    aiGenWrap.style.display  = 'none';
  }
}

// ── SETUP: DIFFICULTY ──────────────────────────────────────
function selectDiff(el, diff) {
  document.querySelectorAll('.diff-btn').forEach(b => b.classList.remove('active'));
  el.classList.add('active');
  currentDifficulty = diff;
}

// ── AI QUESTION GENERATOR ──────────────────────────────────
async function generateAIQuestions() {
  const topic = document.getElementById('ai-topic-input').value.trim();
  if (!topic) {
    document.getElementById('ai-gen-status').textContent = '⚠ ENTER A TOPIC FIRST';
    document.getElementById('ai-gen-status').style.color = 'var(--accent-red)';
    return;
  }

  const btn = document.getElementById('ai-gen-btn');
  const status = document.getElementById('ai-gen-status');
  btn.classList.add('loading');
  btn.textContent = '⏳ GENERATING...';
  status.textContent = '▸ CONTACTING NEURAL ENGINE...';
  status.style.color = 'var(--accent-amber)';

  try {
    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: 'claude-sonnet-4-20250514',
        max_tokens: 1000,
        messages: [{
          role: 'user',
          content: `Generate exactly 7 lie detector style yes/no or short answer questions about the topic: "${topic}". 
Make them personal, slightly provocative, and suitable for a fun lie detector game.
Return ONLY the 7 questions, one per line, no numbering, no extra text.`
        }]
      })
    });

    const data = await response.json();
    const text = data.content?.[0]?.text || '';
    const lines = text.split('\n').map(l => l.trim()).filter(Boolean).slice(0, 7);

    if (lines.length > 0) {
      document.getElementById('custom-questions-input').value = lines.join('\n');
      document.getElementById('custom-questions-input').dispatchEvent(new Event('input'));
      status.textContent = `✓ ${lines.length} QUESTIONS GENERATED`;
      status.style.color = 'var(--accent-green)';
    } else {
      throw new Error('No questions returned');
    }
  } catch(e) {
    status.textContent = '⚠ GENERATION FAILED — TYPE QUESTIONS MANUALLY';
    status.style.color = 'var(--accent-red)';
  }

  btn.classList.remove('loading');
  btn.textContent = '⚡ GENERATE';
}

// ── SETUP: TOGGLES ─────────────────────────────────────────
function toggleCountdown() {
  countdownEnabled = !countdownEnabled;
  document.getElementById('timer-toggle').classList.toggle('on', countdownEnabled);
  document.getElementById('timer-seconds-wrap').classList.toggle('visible', countdownEnabled);
}

function toggleVoiceMode() {
  voiceModeEnabled = !voiceModeEnabled;
  document.getElementById('voice-toggle').classList.toggle('on', voiceModeEnabled);
  const info = document.getElementById('voice-mode-info');
  info.style.display = voiceModeEnabled ? 'block' : 'none';
  if (voiceModeEnabled && !speechRecognitionSupported) {
    info.innerHTML = '<div style="font-family:\'Share Tech Mono\',monospace;font-size:9px;color:var(--accent-red);letter-spacing:1px;line-height:1.8;">⚠ SPEECH RECOGNITION NOT SUPPORTED<br>▸ Use Chrome or Edge browser for voice mode</div>';
  }
}

function updateTimerDisplay() {
  countdownSeconds = parseInt(document.getElementById('timer-slider').value);
  document.getElementById('timer-val-display').textContent = countdownSeconds + 's';
}

// Question parse feedback
document.getElementById('custom-questions-input').addEventListener('input', function() {
  const lines = this.value.split('\n').map(l => l.trim()).filter(Boolean);
  const info = document.getElementById('q-parse-info');
  if (lines.length === 0) {
    info.textContent = '▸ USING DEFAULT QUESTIONS FOR SELECTED CATEGORY';
    info.style.color = 'var(--accent-amber)';
  } else {
    info.textContent = `▸ ${lines.length} CUSTOM QUESTION${lines.length !== 1 ? 'S' : ''} DETECTED`;
    info.style.color = 'var(--accent-green)';
  }
});

// ── START SESSION ──────────────────────────────────────────
function startSession() {
  // Resolve questions
  if (currentCategory === 'custom') {
    const raw = document.getElementById('custom-questions-input').value;
    const lines = raw.split('\n').map(l => l.trim()).filter(Boolean);
    QUESTIONS = lines.length > 0 ? lines : [...QUESTION_BANKS.default];
  } else {
    QUESTIONS = [...(QUESTION_BANKS[currentCategory] || QUESTION_BANKS.default)];
  }

  // Shuffle for hard mode
  if (currentDifficulty === 'hard') {
    QUESTIONS = QUESTIONS.sort(() => Math.random() - 0.5);
  }

  // Player names
  if (gameMode === 'multi' || gameMode === 'dare') {
    player1Name = document.getElementById('p1-name').value.trim() || 'PLAYER 1';
    player2Name = document.getElementById('p2-name').value.trim() || 'PLAYER 2';
  }

  // Reset state
  currentQ = 0;
  totalSuspicion = 0;
  perQuestionData = [];
  currentPlayer = 1;
  player1Data = null;
  hotSeatRound = 1;
  spectatorTruth = 0;
  spectatorLie = 0;

  setupScreen.style.display = 'none';
  examUI.style.display = 'block';

  // Mode banners
  document.getElementById('hotseat-banner').style.display = gameMode === 'hotseat' ? 'flex' : 'none';
  document.getElementById('blind-banner').style.display   = gameMode === 'blind'    ? 'block' : 'none';

  // Blind mode
  if (gameMode === 'blind') {
    document.getElementById('lie-meter-box').classList.add('hidden');
  } else {
    document.getElementById('lie-meter-box').classList.remove('hidden');
  }

  // Voice mode
  if (voiceModeEnabled) {
    document.body.classList.add('voice-active');
    document.getElementById('transcript-box').classList.add('visible');
    setVoiceStatus('ready', 'VOICE MODE ACTIVE — LOADING QUESTION...');
  } else {
    document.body.classList.remove('voice-active');
  }

  initWebcam();
  startPulseMonitor();
  loadQuestion(0);
}

// ── WEBCAM ─────────────────────────────────────────────────
function initWebcam() {
  navigator.mediaDevices.getUserMedia({ video: true, audio: false })
    .then(stream => {
      document.getElementById('webcam').srcObject = stream;
      camActive = true;
      document.getElementById('cam-status').textContent = '● FACE DETECTED — MONITORING';
      document.getElementById('cam-status').style.color = 'var(--accent-green)';
    })
    .catch(() => {
      camActive = false;
      document.getElementById('cam-status').style.display = 'none';
      document.getElementById('cam-warning').style.display = 'block';
      totalSuspicion += 20;
      updateLieMeter(totalSuspicion);
    });
}

// ── PULSE MONITOR ──────────────────────────────────────────
function startPulseMonitor() {
  const canvas = document.getElementById('pulse-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  pulseHistory = new Array(canvas.width).fill(canvas.height / 2);
  currentBPM = 72;
  targetBPM = 72;
  pulsePhase = 0;

  function drawPulse() {
    currentBPM += (targetBPM - currentBPM) * 0.05;
    const bpmEl = document.getElementById('pulse-bpm');
    if (bpmEl) {
      bpmEl.textContent = Math.round(currentBPM);
      bpmEl.className = 'pulse-bpm-val' + (currentBPM > 100 ? ' high' : currentBPM > 85 ? ' elevated' : '');
    }

    pulsePhase += (currentBPM / 60) * 0.08;
    const h = canvas.height;
    const w = canvas.width;

    const beat = Math.sin(pulsePhase * Math.PI * 2);
    const spike = beat > 0.95 ? (beat - 0.95) * 20 : beat > 0.7 ? (beat - 0.7) * -8 : 0;
    const newY = (h / 2) - spike * (h / 3);

    pulseHistory.push(newY);
    if (pulseHistory.length > w) pulseHistory.shift();

    ctx.clearRect(0, 0, w, h);

    const isDark = !document.documentElement.classList.contains('day-mode');
    ctx.fillStyle = isDark ? 'rgba(11,15,26,0.6)' : 'rgba(248,250,252,0.6)';
    ctx.fillRect(0, 0, w, h);

    ctx.beginPath();
    ctx.strokeStyle = currentBPM > 100 ? '#f43f5e' : currentBPM > 85 ? '#fbbf24' : '#22d3a0';
    ctx.lineWidth = 1.5;
    ctx.shadowColor = ctx.strokeStyle;
    ctx.shadowBlur = 6;

    pulseHistory.forEach((y, x) => {
      x === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
    });
    ctx.stroke();
    ctx.shadowBlur = 0;

    pulseAnimId = requestAnimationFrame(drawPulse);
  }

  drawPulse();
}

function setPulseBPM(bpm) {
  targetBPM = Math.max(55, Math.min(140, bpm));
}

function stopPulseMonitor() {
  if (pulseAnimId) { cancelAnimationFrame(pulseAnimId); pulseAnimId = null; }
}

// ── LOAD QUESTION ──────────────────────────────────────────
function loadQuestion(index) {
  if (index >= QUESTIONS.length) { handleSessionEnd(); return; }

  // Hot Seat: shrink timer each round
  if (gameMode === 'hotseat') {
    const shrunk = Math.max(10, hotSeatBaseTimer - (index * 3));
    countdownEnabled = true;
    countdownSeconds = shrunk;
    document.getElementById('hotseat-round').textContent = index + 1;
    document.getElementById('timer-val-display').textContent = shrunk + 's';
  }

  questionText.textContent = QUESTIONS[index];
  qCounter.textContent = `QUERY ${index + 1} / ${QUESTIONS.length}`;
  progressFill.style.width = `${(index / QUESTIONS.length) * 100}%`;

  if (gameMode === 'multi' || gameMode === 'dare') {
    const name = currentPlayer === 1 ? player1Name : player2Name;
    playerBadge.textContent = `▸ ${name.toUpperCase()} — ANSWERING`;
    playerBadge.classList.add('visible');
  } else {
    playerBadge.classList.remove('visible');
  }

  answerInput.value = '';
  charCount.textContent = '0 / 500 CHARS';
  timerVal.textContent = '0.0';
  answerFlag.className = 'answer-flag';
  answerFlag.textContent = '';
  typingStarted = false;
  firstTyped = null;
  backspaceCount = 0;
  hesitationPauses = 0;
  lastKeystroke = null;
  clearTimeout(hesitationTimer);

  // Reset keyword panel
  document.getElementById('keyword-list').innerHTML = '<span class="keyword-empty">NONE DETECTED</span>';

  // Reset spectator tally
  spectatorTruth = 0;
  spectatorLie   = 0;
  document.getElementById('spectator-tally').textContent = 'TRUTH: 0 | LIE: 0';

  clearInterval(timerInterval);
  clearInterval(countdownInterval);
  questionStartTime = Date.now();

  timerInterval = setInterval(() => {
    const elapsed = ((Date.now() - questionStartTime) / 1000).toFixed(1);
    timerVal.textContent = elapsed;
    vTime.textContent = elapsed + 's';
    const tPct = Math.min((parseFloat(elapsed) / 10) * 100, 100);
    vbTime.style.width = tPct + '%';
    vbTime.style.background = parseFloat(elapsed) > 5 ? 'var(--accent-red)' : 'var(--accent-amber)';

    // Drive BPM from elapsed time
    const suspicionPct = Math.min(totalSuspicion, 100);
    setPulseBPM(72 + suspicionPct * 0.6 + parseFloat(elapsed) * 0.8);
  }, 100);

  if (countdownEnabled) {
    countdownWrap.classList.add('visible');
    countdownLeft = countdownSeconds;
    updateCountdownRing(countdownLeft, countdownSeconds);
    countdownInterval = setInterval(() => {
      countdownLeft--;
      updateCountdownRing(countdownLeft, countdownSeconds);
      if (countdownLeft <= 0) { clearInterval(countdownInterval); handleTimeoutSubmit(); }
    }, 1000);
  } else {
    countdownWrap.classList.remove('visible');
  }

  questionCard.classList.remove('fade-out');
  questionCard.classList.add('fade-in');
  setTimeout(() => questionCard.classList.remove('fade-in'), 400);

  if (voiceModeEnabled) {
    stopMic();
    resetVoiceTranscript();
    setMicState('disabled');
    setVoiceStatus('speaking', 'SYSTEM SPEAKING — LISTEN TO QUESTION...');
    autoSpeakQuestion(QUESTIONS[index], () => {
      setMicState('ready');
      setVoiceStatus('ready', 'QUESTION COMPLETE — CLICK MIC TO ANSWER');
      document.getElementById('mic-label').textContent = 'CLICK TO SPEAK YOUR ANSWER';
    });
  } else {
    answerInput.focus();
  }

  if (sfxEnabled) playTone(600, 'sine', 0.05, 0.2);
}

function updateCountdownRing(left, total) {
  const circumference = 213.6;
  const offset = circumference * (1 - left / total);
  countdownRing.style.strokeDashoffset = offset;
  countdownNum.textContent = left;
  const color = left <= 5 ? 'var(--accent-red)' : left <= total * 0.4 ? 'var(--accent-amber)' : 'var(--accent-cyan)';
  countdownRing.style.stroke = color;
  countdownNum.style.fill = left <= 5 ? 'var(--accent-red)' : 'var(--accent-amber)';

  if (left <= 5 && sfxEnabled) playTone(880 - left * 40, 'sine', 0.04, 0.15);
}

function handleTimeoutSubmit() {
  clearInterval(timerInterval);
  window.speechSynthesis.cancel();
  stopMic();
  const elapsed = countdownSeconds;
  const answer = answerInput.value.trim() || '[NO RESPONSE — TIMED OUT]';
  const { score, flags } = scoreAnswer(answer, elapsed);
  const finalScore = Math.min(score + 25, 60);

  totalSuspicion = Math.min(totalSuspicion + finalScore, 100);
  perQuestionData.push({ q: QUESTIONS[currentQ], a: answer, score: finalScore, flags: [...flags, '⏰ Response timed out'], time: elapsed });

  questionCard.classList.add('timeout-flash');
  setTimeout(() => questionCard.classList.remove('timeout-flash'), 1500);
  if (sfxEnabled) playTone(800, 'sawtooth', 0.15, 0.4);

  showAnalyzing().then(() => {
    updateLieMeter(totalSuspicion);
    currentQ++;
    currentQ < QUESTIONS.length ? loadQuestion(currentQ) : handleSessionEnd();
  });
}

// ── TYPING & VITALS TRACKING ───────────────────────────────
answerInput.addEventListener('keydown', e => {
  if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); submitBtn.click(); return; }

  // Backspace tracking
  if (e.key === 'Backspace') {
    backspaceCount++;
    vBack.textContent = backspaceCount;
    const bPct = Math.min(backspaceCount * 10, 100);
    vbBack.style.width = bPct + '%';
    vBack.style.color = backspaceCount > 5 ? 'var(--accent-red)' : 'var(--accent-amber)';
  }

  // Hesitation tracking
  const now = Date.now();
  if (lastKeystroke) {
    const gap = now - lastKeystroke;
    if (gap > 2000 && typingStarted) {
      hesitationPauses++;
      vHesit.textContent = hesitationPauses;
      const hPct = Math.min(hesitationPauses * 20, 100);
      vbHesit.style.width = hPct + '%';
      vHesit.style.color = hesitationPauses > 2 ? 'var(--accent-red)' : 'var(--accent-amber)';
    }
  }
  lastKeystroke = now;
});

answerInput.addEventListener('input', () => {
  const len = answerInput.value.length;
  charCount.textContent = `${len} / 500 CHARS`;

  if (!typingStarted && len > 0) { typingStarted = true; firstTyped = Date.now(); }

  if (firstTyped && len > 0) {
    const elapsed = (Date.now() - firstTyped) / 1000;
    const speed = elapsed > 0 ? (len / elapsed).toFixed(1) : '0.0';
    vSpeed.textContent = speed + ' c/s';
    const sPct = Math.min((parseFloat(speed) / 10) * 100, 100);
    vbSpeed.style.width = sPct + '%';
  }

  const txt = answerInput.value.toLowerCase();

  // Uncertainty detection
  const uncertainHits = EVASIVE_KEYWORDS.filter(w => txt.includes(w)).length;
  const cert = Math.max(0, 100 - (uncertainHits * 20));
  vCert.textContent = cert + '%';
  vbCert.style.width = cert + '%';
  vbCert.style.background = cert < 50 ? 'var(--accent-red)' : cert < 80 ? 'var(--accent-amber)' : 'var(--accent-green)';
  vCert.style.color = vbCert.style.background;

  if (uncertainHits > 0) {
    answerFlag.textContent = `⚠ UNCERTAIN LANGUAGE DETECTED [${uncertainHits} FLAG${uncertainHits > 1 ? 'S' : ''}]`;
    answerFlag.className = 'answer-flag visible';
  } else {
    answerFlag.className = 'answer-flag';
  }

  // Keyword flagging panel
  const flaggedFound = FLAGGED_KEYWORDS.filter(k => txt.includes(k.word));
  const kwList = document.getElementById('keyword-list');
  if (flaggedFound.length > 0) {
    kwList.innerHTML = '';
    flaggedFound.forEach(k => {
      const tag = document.createElement('span');
      tag.className = 'keyword-tag';
      tag.textContent = k.word.toUpperCase();
      kwList.appendChild(tag);
    });
  } else {
    kwList.innerHTML = '<span class="keyword-empty">NONE DETECTED</span>';
  }
});

// ── SCORE ANSWER ───────────────────────────────────────────
function scoreAnswer(answer, timeElapsed) {
  let score = 0;
  const flags = [];
  const lower = answer.toLowerCase().trim();
  const words = lower.split(/\s+/).filter(Boolean);

  // Difficulty multiplier
  const diffMult = currentDifficulty === 'hard' ? 1.4 : currentDifficulty === 'medium' ? 1.15 : 1.0;

  if (timeElapsed > 5) {
    score += 20;
    flags.push('⏱ Slow response time (' + timeElapsed.toFixed(1) + 's)');
  }

  const uncertainHits = EVASIVE_KEYWORDS.filter(w => lower.includes(w));
  if (uncertainHits.length > 0) {
    score += 25;
    flags.push('🗣 Uncertain language: "' + uncertainHits.slice(0,2).join('", "') + '"');
  }

  if (words.length < 5) {
    score += 15;
    flags.push('📏 Short response (' + words.length + ' words)');
  }

  if (answer.length > 200) {
    score += 15;
    flags.push('📝 Verbose response (' + answer.length + ' chars)');
  }

  if (firstTyped && answer.length > 0) {
    const typingTime = (Date.now() - firstTyped) / 1000;
    const cps = answer.length / Math.max(typingTime, 0.1);
    if (cps < 1.5 && answer.length > 10) {
      score += 20;
      flags.push('⌨ Slow typing (' + cps.toFixed(1) + ' c/s)');
    }
  }

  if (backspaceCount > 5) {
    score += Math.min(backspaceCount * 2, 20);
    flags.push('⌫ High backspace count (' + backspaceCount + ')');
  }

  if (hesitationPauses > 1) {
    score += hesitationPauses * 8;
    flags.push('⏸ Hesitation pauses detected (' + hesitationPauses + ')');
  }

  const kwHits = FLAGGED_KEYWORDS.filter(k => lower.includes(k.word));
  kwHits.forEach(k => {
    score += k.weight;
    flags.push('🚩 Flagged phrase: "' + k.word + '"');
  });

  if (!camActive) {
    score += 20;
    flags.push('📷 No webcam — identity unverified');
  }

  // Challenge mode: invert scoring (trying to fool it)
  if (gameMode === 'challenge') score = Math.max(0, 60 - score);

  return { score: Math.round(score * diffMult), flags };
}

// ── LIE METER ──────────────────────────────────────────────
function updateLieMeter(total) {
  const pct = Math.min(total, 100);
  lieFill.style.width = pct + '%';
  liePct.textContent = pct + '%';

  if (pct > 70) {
    liePct.style.color = 'var(--accent-red)';
    lieFill.style.boxShadow = '0 0 15px var(--accent-red)';
    document.body.classList.add('high-suspicion');
    if (sfxEnabled) playHeartbeat(pct);
  } else if (pct > 35) {
    liePct.style.color = 'var(--accent-amber)';
    lieFill.style.boxShadow = '0 0 15px var(--accent-amber)';
    document.body.classList.remove('high-suspicion');
  } else {
    liePct.style.color = 'var(--accent-green)';
    lieFill.style.boxShadow = '0 0 15px var(--accent-green)';
    document.body.classList.remove('high-suspicion');
  }

  vSusp.textContent = Math.round(pct);
  vbSusp.style.width = pct + '%';
  vSusp.style.color = pct > 70 ? 'var(--accent-red)' : pct > 35 ? 'var(--accent-amber)' : 'var(--accent-green)';
}

// ── HEARTBEAT SFX ──────────────────────────────────────────
function playHeartbeat(suspicion) {
  if (!sfxEnabled) return;
  const interval = Math.max(300, 800 - suspicion * 5);
  playTone(80, 'sine', 0.12, 0.12);
  setTimeout(() => playTone(80, 'sine', 0.08, 0.10), 150);
}

// ── SPECTATOR VOTE ──────────────────────────────────────────
function spectatorVote(type) {
  if (type === 'truth') spectatorTruth++;
  else spectatorLie++;
  document.getElementById('spectator-tally').textContent = `TRUTH: ${spectatorTruth} | LIE: ${spectatorLie}`;
}

// ── DECEPTION LOCKSCREEN ───────────────────────────────────
function showDeceptionLockscreen(score) {
  const lock = document.getElementById('deception-lockscreen');
  const bar  = document.getElementById('deception-bar-fill');
  const sub  = document.getElementById('deception-sub');
  const msgs = [
    'BEHAVIORAL ANOMALY CONFIRMED',
    'MICRO-EXPRESSION SPIKE DETECTED',
    'LINGUISTIC DECEPTION PATTERN MATCHED',
    'NEURAL TRUTH ENGINE FLAGS RESPONSE',
    'EVASION PROTOCOL DETECTED'
  ];
  sub.textContent = msgs[Math.floor(Math.random() * msgs.length)];
  bar.style.animation = 'none';
  bar.offsetHeight;
  bar.style.animation = 'deceptionFill 1.2s ease forwards';
  lock.classList.add('active');
  if (sfxEnabled) { playTone(220, 'sawtooth', 0.15, 0.5); setTimeout(() => playTone(180, 'sawtooth', 0.1, 0.4), 600); }
}

document.getElementById('deception-continue-btn').addEventListener('click', () => {
  document.getElementById('deception-lockscreen').classList.remove('active');
});

// ── DARE OVERLAY ───────────────────────────────────────────
function showDareOverlay() {
  const dare = DARE_CHALLENGES[Math.floor(Math.random() * DARE_CHALLENGES.length)];
  document.getElementById('dare-text').textContent = dare;
  document.getElementById('dare-overlay').classList.add('active');
  if (sfxEnabled) playTone(440, 'triangle', 0.1, 0.4);
}

document.getElementById('dare-done-btn').addEventListener('click', () => {
  document.getElementById('dare-overlay').classList.remove('active');
});

// ── ANALYZE ANIMATION ──────────────────────────────────────
const analyzeMessages = [
  "PROCESSING BEHAVIORAL PATTERNS...",
  "CROSS-REFERENCING LINGUISTIC MARKERS...",
  "CALIBRATING NEURAL TRUTH ENGINE...",
  "COMPILING BIOMETRIC SIGNALS...",
  "SCANNING TYPING DYNAMICS...",
  "ANALYZING HESITATION PATTERNS...",
  "FINALIZING DECEPTION ANALYSIS..."
];

function showAnalyzing() {
  return new Promise(resolve => {
    analyzeOvr.classList.add('active');
    analyzeBar.style.animation = 'none';
    analyzeBar.offsetHeight;
    analyzeBar.style.animation = 'load-bar 2.5s ease-in-out forwards';
    let i = 0;
    analyzeSub.textContent = analyzeMessages[i];
    const msgInterval = setInterval(() => {
      i = (i + 1) % analyzeMessages.length;
      analyzeSub.textContent = analyzeMessages[i];
    }, 500);
    setTimeout(() => { clearInterval(msgInterval); analyzeOvr.classList.remove('active'); resolve(); }, 2600);
  });
}

// ── SUBMIT ─────────────────────────────────────────────────
submitBtn.addEventListener('click', async () => {
  if (voiceModeEnabled) {
    const check = origSubmitCheck();
    if (check === false) return;
  }

  const answer = answerInput.value.trim();
  if (!answer) {
    answerInput.style.borderColor = 'var(--accent-red)';
    setTimeout(() => answerInput.style.borderColor = '', 800);
    return;
  }

  clearInterval(timerInterval);
  clearInterval(countdownInterval);
  const elapsed = (Date.now() - questionStartTime) / 1000;

  const { score, flags } = scoreAnswer(answer, elapsed);
  totalSuspicion = Math.min(totalSuspicion + score, 100);
  perQuestionData.push({ q: QUESTIONS[currentQ], a: answer, score, flags, time: elapsed, backspaces: backspaceCount, hesitations: hesitationPauses });

  // Post-submit effects
  if (score > 40) {
    if (sfxEnabled) playTone(440, 'sawtooth', 0.1, 0.3);
    showDeceptionLockscreen(score);

    if (gameMode === 'dare') {
      setTimeout(() => showDareOverlay(), 2800);
    }
  }

  window.speechSynthesis.cancel();
  stopMic();
  if (voiceModeEnabled) setVoiceStatus('ready', 'PROCESSING RESPONSE...');

  questionCard.classList.add('fade-out');
  await showAnalyzing();
  updateLieMeter(totalSuspicion);

  currentQ++;
  currentQ < QUESTIONS.length ? loadQuestion(currentQ) : handleSessionEnd();
});

// ── SESSION END / MULTIPLAYER ──────────────────────────────
async function handleSessionEnd() {
  clearInterval(timerInterval);
  clearInterval(countdownInterval);
  stopPulseMonitor();

  if ((gameMode === 'multi' || gameMode === 'dare') && currentPlayer === 1) {
    player1Data = { suspicion: totalSuspicion, perQ: [...perQuestionData] };
    await showAnalyzing();
    examUI.style.display = 'none';
    midpointScr.style.display = 'block';
    const p1Susp = Math.round(Math.min(totalSuspicion, 100));
    document.getElementById('midpoint-score').textContent = p1Susp + '%';
    document.getElementById('midpoint-score').style.color = p1Susp > 70 ? 'var(--accent-red)' : p1Susp > 35 ? 'var(--accent-amber)' : 'var(--accent-green)';
  } else {
    endSession();
  }
}

function startPlayer2() {
  midpointScr.style.display = 'none';
  examUI.style.display = 'block';
  currentPlayer = 2;
  currentQ = 0;
  totalSuspicion = 0;
  perQuestionData = [];
  typingStarted = false;
  firstTyped = null;
  backspaceCount = 0;
  hesitationPauses = 0;
  updateLieMeter(0);
  ['vTime','vSpeed','vCert','vSusp','vHesit','vBack'].forEach(() => {});
  vTime.textContent = '0.0s'; vSpeed.textContent = '0';
  vCert.textContent = '100%'; vSusp.textContent = '0';
  vHesit.textContent = '0'; vBack.textContent = '0';
  vbTime.style.width = '0%'; vbSpeed.style.width = '0%';
  vbCert.style.width = '100%'; vbSusp.style.width = '0%';
  vbHesit.style.width = '0%'; vbBack.style.width = '0%';
  startPulseMonitor();
  loadQuestion(0);
}

// ── FINAL RESULTS ──────────────────────────────────────────
async function endSession() {
  clearInterval(timerInterval);
  clearInterval(countdownInterval);
  analyzeSub.textContent = "GENERATING FINAL REPORT...";
  await showAnalyzing();

  examUI.style.display = 'none';
  midpointScr.style.display = 'none';
  resultsScr.style.display = 'block';
  document.getElementById('restart-btn').style.display = 'block';

  const suspicion = Math.round(Math.min(totalSuspicion, 100));
  const truth = Math.max(0, 100 - suspicion);

  // Scores
  const truthEl    = document.getElementById('truth-score');
  const truthLabel = document.getElementById('truth-label');
  truthEl.textContent = truth + '%';
  const tColor = truth >= 70 ? 'var(--accent-green)' : truth >= 40 ? 'var(--accent-amber)' : 'var(--accent-red)';
  truthEl.style.color = tColor;
  truthEl.style.textShadow = truth >= 70 ? 'var(--glow-green)' : truth >= 40 ? 'var(--glow-amber)' : 'var(--glow-red)';
  truthLabel.textContent = truth >= 70 ? 'CREDIBLE' : truth >= 40 ? 'UNCERTAIN' : 'UNRELIABLE';
  truthLabel.style.color = tColor;

  const suspEl    = document.getElementById('susp-score');
  const suspLabel = document.getElementById('susp-label');
  suspEl.textContent = suspicion + '%';
  let suspLevel;
  const sColor = suspicion <= 30 ? 'var(--accent-green)' : suspicion <= 70 ? 'var(--accent-amber)' : 'var(--accent-red)';
  suspEl.style.color = sColor;
  suspEl.style.textShadow = suspicion <= 30 ? 'var(--glow-green)' : suspicion <= 70 ? 'var(--glow-amber)' : 'var(--glow-red)';
  suspLevel = suspicion <= 30 ? 'low' : suspicion <= 70 ? 'medium' : 'high';
  suspLabel.textContent = suspLevel.toUpperCase();
  suspLabel.style.color = sColor;

  // ── PERSONALITY PROFILE ──
  const profile = PERSONALITY_PROFILES.find(p => suspicion >= p.range[0] && suspicion <= p.range[1]) || PERSONALITY_PROFILES[4];
  document.getElementById('profile-type').textContent = profile.type;
  document.getElementById('profile-desc').textContent = profile.desc;
  const traitsEl = document.getElementById('profile-traits');
  traitsEl.innerHTML = '';
  profile.traits.forEach(t => {
    const span = document.createElement('span');
    span.className = 'profile-trait';
    span.textContent = t;
    traitsEl.appendChild(span);
  });

  // ── HEATMAP ──
  buildHeatmap(suspicion);

  // ── PER-QUESTION BREAKDOWN ──
  const chartBars = document.getElementById('chart-bars');
  chartBars.innerHTML = '';
  perQuestionData.forEach((d, i) => {
    const pct = Math.min(d.score, 100);
    const color = pct > 40 ? 'var(--accent-red)' : pct > 20 ? 'var(--accent-amber)' : 'var(--accent-green)';
    const row = document.createElement('div');
    row.className = 'chart-row';
    row.innerHTML = `
      <div class="chart-q-label">Q${i+1}</div>
      <div class="chart-bar-bg">
        <div class="chart-bar-fill" style="width:0%;background:${color};" data-target="${pct}">
          <span class="chart-bar-val">${pct}%</span>
        </div>
      </div>
      <div class="chart-q-text">${d.q}</div>`;
    chartBars.appendChild(row);
  });
  setTimeout(() => {
    document.querySelectorAll('.chart-bar-fill').forEach(el => el.style.width = el.dataset.target + '%');
  }, 300);

  // ── SESSION REPLAY TIMELINE ──
  buildReplayTimeline();

  // ── MULTIPLAYER COMPARISON ──
  if ((gameMode === 'multi' || gameMode === 'dare') && player1Data) {
    const compareCard = document.getElementById('compare-card');
    compareCard.classList.add('visible');
    const p1Susp = Math.round(Math.min(player1Data.suspicion, 100));
    const p2Susp = suspicion;
    const c1 = p1Susp > 70 ? 'var(--accent-red)' : p1Susp > 35 ? 'var(--accent-amber)' : 'var(--accent-green)';
    const c2 = p2Susp > 70 ? 'var(--accent-red)' : p2Susp > 35 ? 'var(--accent-amber)' : 'var(--accent-green)';
    document.getElementById('compare-grid').innerHTML = `
      <div class="compare-player">
        <div class="compare-player-name" style="color:var(--accent-cyan)">${player1Name.toUpperCase()}</div>
        <div class="compare-player-score" style="color:${c1}">${p1Susp}%</div>
        <div class="compare-player-label">SUSPICION</div>
      </div>
      <div class="compare-player">
        <div class="compare-player-name" style="color:var(--accent-cyan)">${player2Name.toUpperCase()}</div>
        <div class="compare-player-score" style="color:${c2}">${p2Susp}%</div>
        <div class="compare-player-label">SUSPICION</div>
      </div>`;
    document.getElementById('winner-banner').textContent =
      p1Susp < p2Susp ? `🏆 ${player1Name.toUpperCase()} IS MORE TRUTHFUL` :
      p2Susp < p1Susp ? `🏆 ${player2Name.toUpperCase()} IS MORE TRUTHFUL` :
      '🤝 BOTH SUBJECTS ARE EQUALLY SUSPICIOUS';
  }

  // ── SIGNALS ──
  const allFlags = perQuestionData.flatMap(d => d.flags);
  const uniqueFlags = [...new Set(allFlags)];
  const signalsList = document.getElementById('signals-list');
  signalsList.innerHTML = '';
  const summaries = suspicion <= 30
    ? [{ icon: '✅', text: 'Mostly confident and direct responses', color: 'var(--accent-green)' }, { icon: '✅', text: 'Response timing within normal parameters', color: 'var(--accent-green)' }]
    : suspicion <= 70
    ? [{ icon: '⚠️', text: 'Signs of hesitation detected', color: 'var(--accent-amber)' }, { icon: '⚠️', text: 'Moderate uncertainty markers present', color: 'var(--accent-amber)' }]
    : [{ icon: '🔴', text: 'High probability deception patterns detected', color: 'var(--accent-red)' }, { icon: '🔴', text: 'Multiple behavioral anomalies flagged', color: 'var(--accent-red)' }];
  if (!camActive) summaries.push({ icon: '📷', text: 'Subject refused biometric verification', color: 'var(--accent-red)' });
  [...summaries, ...uniqueFlags.slice(0, 6).map(f => ({ icon: '▸', text: f, color: 'var(--text-primary)' }))].forEach(item => {
    const div = document.createElement('div');
    div.className = 'signal-item';
    div.innerHTML = `<span class="signal-icon">${item.icon}</span><span style="color:${item.color}">${item.text}</span>`;
    signalsList.appendChild(div);
  });

  // ── HISTORY ──
  const history = JSON.parse(localStorage.getItem('lieDetectorHistory') || '[]');
  history.unshift({ date: new Date().toLocaleString(), suspicion, truth, level: suspLevel });
  if (history.length > 8) history.pop();
  localStorage.setItem('lieDetectorHistory', JSON.stringify(history));

  if (history.length > 1) {
    document.getElementById('history-card').classList.add('visible');
    const historyList = document.getElementById('history-list');
    historyList.innerHTML = '';
    history.forEach((h, i) => {
      const color = h.suspicion > 70 ? 'var(--accent-red)' : h.suspicion > 35 ? 'var(--accent-amber)' : 'var(--accent-green)';
      const div = document.createElement('div');
      div.className = 'history-item';
      div.innerHTML = `<div class="history-dot" style="background:${color}"></div><div class="history-date">${i === 0 ? 'CURRENT — ' : ''}${h.date}</div><div class="history-scores" style="color:${color}">T:${h.truth}% S:${h.suspicion}%</div>`;
      historyList.appendChild(div);
    });
  }

  progressFill.style.width = '100%';
  if (sfxEnabled && suspicion > 70) { playTone(300, 'sawtooth', 0.12, 0.6); }
}

// ── HEATMAP BUILDER ────────────────────────────────────────
function buildHeatmap(overallSuspicion) {
  const grid = document.getElementById('heatmap-grid');
  grid.innerHTML = '';

  const metrics = [
    { label: 'RESPONSE TIME',    val: perQuestionData.filter(d => d.time > 5).length / Math.max(perQuestionData.length, 1) * 100 },
    { label: 'BACKSPACES',       val: perQuestionData.reduce((s,d) => s + (d.backspaces||0), 0) / Math.max(perQuestionData.length, 1) * 10 },
    { label: 'HESITATIONS',      val: perQuestionData.reduce((s,d) => s + (d.hesitations||0), 0) / Math.max(perQuestionData.length, 1) * 25 },
    { label: 'EVASIVE LANGUAGE', val: perQuestionData.filter(d => d.flags.some(f => f.includes('Uncertain'))).length / Math.max(perQuestionData.length, 1) * 100 },
    { label: 'SHORT ANSWERS',    val: perQuestionData.filter(d => d.flags.some(f => f.includes('Short'))).length / Math.max(perQuestionData.length, 1) * 100 },
    { label: 'OVERALL',          val: overallSuspicion }
  ];

  metrics.forEach(m => {
    const pct = Math.min(Math.round(m.val), 100);
    const heatClass = pct > 60 ? 'heat-high' : pct > 30 ? 'heat-med' : 'heat-low';
    const cell = document.createElement('div');
    cell.className = 'heatmap-cell ' + heatClass;
    cell.innerHTML = `<div class="heatmap-cell-label">${m.label}</div><div class="heatmap-cell-val">${pct}%</div>`;
    grid.appendChild(cell);
  });
}

// ── REPLAY TIMELINE BUILDER ────────────────────────────────
function buildReplayTimeline() {
  const container = document.getElementById('replay-timeline');
  container.innerHTML = '';

  perQuestionData.forEach((d, i) => {
    const verdict = d.score > 40 ? 'lie' : d.score > 20 ? 'uncertain' : 'truth';
    const verdictLabel = verdict === 'lie' ? 'L' : verdict === 'uncertain' ? '?' : 'T';
    const item = document.createElement('div');
    item.className = 'replay-item';
    item.innerHTML = `
      <div class="replay-dot ${verdict}">${verdictLabel}</div>
      <div class="replay-content">
        <div class="replay-q">${d.q}</div>
        <div class="replay-meta">
          <div class="replay-meta-item">SCORE: <span>${d.score}%</span></div>
          <div class="replay-meta-item">TIME: <span>${d.time.toFixed(1)}s</span></div>
          <div class="replay-meta-item">BACKSPACES: <span>${d.backspaces || 0}</span></div>
          <div class="replay-meta-item">HESITATIONS: <span>${d.hesitations || 0}</span></div>
        </div>
      </div>`;
    container.appendChild(item);
  });
}

// ── QR SHARE ───────────────────────────────────────────────
function shareResultQR() {
  const suspicion = document.getElementById('susp-score').textContent;
  const truth = document.getElementById('truth-score').textContent;
  const label = document.getElementById('truth-label').textContent;
  const text = `AI Lie Detector | Truth: ${truth} | Suspicion: ${suspicion} | ${label}`;

  const qrWrap = document.getElementById('qr-wrap');
  qrWrap.style.display = 'flex';
  qrWrap.style.flexDirection = 'column';
  qrWrap.style.alignItems = 'center';

  // Simple QR code drawn on canvas as a placeholder pattern
  const canvas = document.getElementById('qr-canvas');
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0,0,160,160);
  ctx.fillStyle = '#000000';

  // Draw a basic pattern to represent QR
  const size = 160;
  const cell = 10;
  const data = encodeSimpleQR(text);
  data.forEach((row, r) => {
    row.forEach((bit, c) => {
      if (bit) ctx.fillRect(c * cell, r * cell, cell - 1, cell - 1);
    });
  });

  qrWrap.scrollIntoView({ behavior: 'smooth' });
}

function encodeSimpleQR(text) {
  // Pseudorandom but deterministic grid based on text hash
  let hash = 0;
  for (let i = 0; i < text.length; i++) hash = (hash * 31 + text.charCodeAt(i)) | 0;
  const grid = [];
  for (let r = 0; r < 16; r++) {
    const row = [];
    for (let c = 0; c < 16; c++) {
      // Corner markers
      if ((r < 3 && c < 3) || (r < 3 && c > 12) || (r > 12 && c < 3)) { row.push(1); continue; }
      row.push(((hash ^ (r * 17 + c * 31)) & 1) === 1 ? 1 : 0);
    }
    grid.push(row);
  }
  return grid;
}

// ── VOICE ENGINE ───────────────────────────────────────────
function autoSpeakQuestion(text, onDone) {
  if (!speechEnabled) { onDone && onDone(); return; }
  window.speechSynthesis.cancel();
  questionCard.classList.add('tts-speaking');
  const utter = new SpeechSynthesisUtterance(text);
  utter.rate = 0.88; utter.pitch = 0.75; utter.volume = 1;
  const voices = window.speechSynthesis.getVoices();
  const preferred = voices.find(v => v.name.includes('Google UK English Male') || v.name.includes('Daniel') || v.name.includes('Alex'));
  if (preferred) utter.voice = preferred;
  utter.onend = () => { questionCard.classList.remove('tts-speaking'); onDone && onDone(); };
  utter.onerror = () => { questionCard.classList.remove('tts-speaking'); onDone && onDone(); };
  window.speechSynthesis.speak(utter);
}

function setVoiceStatus(state, text) {
  const dot = document.getElementById('voice-dot');
  const txt = document.getElementById('voice-status-text');
  dot.className = 'voice-status-dot ' + state;
  txt.textContent = text;
  txt.style.color = state === 'listening' ? 'var(--accent-red)' : state === 'speaking' ? 'var(--accent-amber)' : state === 'ready' ? 'var(--accent-green)' : 'var(--text-dim)';
}

function setMicState(state) {
  const btn = document.getElementById('mic-btn');
  btn.className = 'mic-btn';
  if (state === 'recording') btn.classList.add('recording');
  if (state === 'disabled') btn.classList.add('disabled');
}

function resetVoiceTranscript() {
  voiceTranscriptFinal = '';
  voiceTranscriptInterim = '';
  document.getElementById('transcript-final').textContent = '';
  document.getElementById('transcript-interim').textContent = '';
  document.getElementById('voice-submit-hint').classList.remove('visible');
}

function buildRecognition() {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SR) return null;
  const r = new SR();
  r.continuous = true; r.interimResults = true; r.lang = 'en-US'; r.maxAlternatives = 1;
  r.onresult = (event) => {
    let interim = '';
    let final = voiceTranscriptFinal;
    for (let i = event.resultIndex; i < event.results.length; i++) {
      const t = event.results[i][0].transcript;
      if (event.results[i].isFinal) { final += t + ' '; voiceTranscriptFinal = final; } else { interim = t; }
    }
    voiceTranscriptInterim = interim;
    document.getElementById('transcript-final').textContent = voiceTranscriptFinal;
    document.getElementById('transcript-interim').textContent = interim ? '…' + interim : '';
    answerInput.value = (voiceTranscriptFinal + interim).trim();
    charCount.textContent = answerInput.value.length + ' / 500 CHARS';
    answerInput.dispatchEvent(new Event('input'));
    if (voiceTranscriptFinal.trim().length > 0) document.getElementById('voice-submit-hint').classList.add('visible');
  };
  r.onerror = (e) => {
    if (e.error === 'not-allowed') setVoiceStatus('', 'MIC PERMISSION DENIED');
    else { setVoiceStatus('ready', 'MIC ERROR: ' + e.error.toUpperCase()); isRecording = false; setMicState('ready'); stopWaveformAnim(); }
  };
  r.onend = () => { if (isRecording) try { r.start(); } catch(e) {} };
  return r;
}

function toggleMic() {
  const btn = document.getElementById('mic-btn');
  if (btn.classList.contains('disabled')) return;
  if (!isRecording) startMic();
  else { stopMic(); if (voiceTranscriptFinal.trim()) setVoiceStatus('ready', 'RESPONSE CAPTURED — SUBMIT WHEN READY'); }
}

function startMic() {
  if (!speechRecognitionSupported) { setVoiceStatus('', 'NOT SUPPORTED — USE CHROME/EDGE'); return; }
  window.speechSynthesis.cancel();
  questionCard.classList.remove('tts-speaking');
  recognition = buildRecognition();
  if (!recognition) return;
  isRecording = true;
  setMicState('recording');
  setVoiceStatus('listening', 'LISTENING — SPEAK YOUR ANSWER NOW...');
  document.getElementById('mic-label').textContent = 'RECORDING — CLICK TO STOP';
  document.getElementById('mic-label').classList.add('active');
  try { recognition.start(); } catch(e) { isRecording = false; setMicState('ready'); return; }
  startWaveformAnim();
  startMicVizStream();
}

function stopMic() {
  if (recognition) { isRecording = false; try { recognition.stop(); } catch(e) {} recognition = null; }
  isRecording = false;
  setMicState('ready');
  stopWaveformAnim();
  stopMicVizStream();
  document.getElementById('mic-label').textContent = 'CLICK TO SPEAK YOUR ANSWER';
  document.getElementById('mic-label').classList.remove('active');
}

async function startMicVizStream() {
  try {
    micStream = await navigator.mediaDevices.getUserMedia({ audio: true, video: false });
    audioCtxViz = new (window.AudioContext || window.webkitAudioContext)();
    const source = audioCtxViz.createMediaStreamSource(micStream);
    analyserNode = audioCtxViz.createAnalyser();
    analyserNode.fftSize = 64;
    source.connect(analyserNode);
  } catch(e) {}
}

function stopMicVizStream() {
  if (micStream) { micStream.getTracks().forEach(t => t.stop()); micStream = null; }
  if (audioCtxViz) { try { audioCtxViz.close(); } catch(e) {} audioCtxViz = null; analyserNode = null; }
  for (let i = 0; i < 20; i++) { const b = document.getElementById('wb' + i); if (b) { b.style.height = '4px'; b.classList.remove('active'); } }
}

function startWaveformAnim() {
  stopWaveformAnim();
  function frame() {
    if (!isRecording) { stopWaveformAnim(); return; }
    let data = null;
    if (analyserNode) { const buf = new Uint8Array(analyserNode.frequencyBinCount); analyserNode.getByteFrequencyData(buf); data = buf; }
    for (let i = 0; i < 20; i++) {
      const b = document.getElementById('wb' + i);
      if (!b) continue;
      const h = data ? Math.max(4, (data[Math.floor((i/20)*data.length)] / 255) * 28) : 4 + Math.abs(Math.sin(Date.now()/150 + i*0.7)) * 24;
      b.style.height = h + 'px';
      b.classList.add('active');
    }
    waveformAnimId = requestAnimationFrame(frame);
  }
  waveformAnimId = requestAnimationFrame(frame);
}

function stopWaveformAnim() {
  if (waveformAnimId) { cancelAnimationFrame(waveformAnimId); waveformAnimId = null; }
}

const origSubmitCheck = () => {
  if (voiceModeEnabled) {
    const voiceAnswer = answerInput.value.trim();
    if (!voiceAnswer) { setVoiceStatus('', '⚠ NO RESPONSE RECORDED — SPEAK FIRST'); setMicState('ready'); return false; }
    stopMic();
    return true;
  }
  return null;
};

// ── SPEECH / TTS ───────────────────────────────────────────
function speakQuestion() {
  if (!speechEnabled) return;
  if (window.speechSynthesis.speaking) { window.speechSynthesis.cancel(); speechBtn.classList.remove('speaking'); return; }
  const utter = new SpeechSynthesisUtterance(questionText.textContent);
  utter.rate = 0.9; utter.pitch = 0.8;
  utter.onstart = () => speechBtn.classList.add('speaking');
  utter.onend = () => speechBtn.classList.remove('speaking');
  window.speechSynthesis.speak(utter);
}

// ── SOUND EFFECTS ──────────────────────────────────────────
function playTone(freq, type, gain, duration) {
  if (!sfxEnabled) return;
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const osc = ctx.createOscillator();
    const gainNode = ctx.createGain();
    osc.connect(gainNode); gainNode.connect(ctx.destination);
    osc.type = type; osc.frequency.setValueAtTime(freq, ctx.currentTime);
    gainNode.gain.setValueAtTime(gain, ctx.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
    osc.start(ctx.currentTime); osc.stop(ctx.currentTime + duration);
  } catch(e) {}
}

// ── EXPORT RESULT CARD ─────────────────────────────────────
function exportResultCard() {
  const suspicion = document.getElementById('susp-score').textContent;
  const truth = document.getElementById('truth-score').textContent;
  const label = document.getElementById('truth-label').textContent;
  const canvas = document.getElementById('export-canvas');
  canvas.width = 600; canvas.height = 320;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#030508'; ctx.fillRect(0,0,600,320);
  ctx.strokeStyle = 'rgba(0,212,255,0.04)'; ctx.lineWidth = 1;
  for (let x = 0; x < 600; x += 50) { ctx.beginPath(); ctx.moveTo(x,0); ctx.lineTo(x,320); ctx.stroke(); }
  for (let y = 0; y < 320; y += 50) { ctx.beginPath(); ctx.moveTo(0,y); ctx.lineTo(600,y); ctx.stroke(); }

  const grad = ctx.createLinearGradient(0,0,600,0);
  grad.addColorStop(0,'transparent'); grad.addColorStop(0.5,'#00d4ff'); grad.addColorStop(1,'transparent');
  ctx.strokeStyle = grad; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(0,2); ctx.lineTo(600,2); ctx.stroke();

  ctx.fillStyle = '#00d4ff'; ctx.font = '11px monospace';
  ctx.fillText('NEURAL TRUTH ENGINE v6.0.0', 30, 40);
  ctx.fillStyle = '#c8e6f5'; ctx.font = 'bold 28px monospace';
  ctx.fillText('AI LIE DETECTOR', 30, 76);

  const truthColor = label === 'CREDIBLE' ? '#00ff88' : label === 'UNCERTAIN' ? '#ffaa00' : '#ff2244';
  ctx.fillStyle = '#4a7a9b'; ctx.font = '9px monospace'; ctx.fillText('TRUTH CONFIDENCE', 30, 118);
  ctx.fillStyle = truthColor; ctx.font = 'bold 64px monospace'; ctx.fillText(truth, 30, 190);
  ctx.fillStyle = truthColor; ctx.font = '14px monospace'; ctx.fillText(label, 30, 215);

  const suspColor = parseInt(suspicion) > 70 ? '#ff2244' : parseInt(suspicion) > 35 ? '#ffaa00' : '#00ff88';
  ctx.fillStyle = '#4a7a9b'; ctx.font = '9px monospace'; ctx.fillText('SUSPICION', 320, 118);
  ctx.fillStyle = suspColor; ctx.font = 'bold 64px monospace'; ctx.fillText(suspicion, 320, 190);

  ctx.strokeStyle = 'rgba(13,32,53,1)'; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(30,240); ctx.lineTo(570,240); ctx.stroke();
  ctx.fillStyle = '#4a7a9b'; ctx.font = '9px monospace';
  ctx.fillText('⚠ FOR ENTERTAINMENT PURPOSES ONLY', 30, 270);
  ctx.fillText(new Date().toLocaleString(), 30, 290);

  const link = document.createElement('a');
  link.download = 'lie-detector-result.png';
  link.href = canvas.toDataURL('image/png');
  link.click();
}

// ── COPY RESULTS ───────────────────────────────────────────
function copyResultText() {
  const suspicion = document.getElementById('susp-score').textContent;
  const truth = document.getElementById('truth-score').textContent;
  const label = document.getElementById('truth-label').textContent;
  const profile = document.getElementById('profile-type').textContent;
  const text = `AI LIE DETECTOR RESULTS\nNeural Truth Engine v6.0.0\n${new Date().toLocaleString()}\n─────────────────────\nTruth Score:  ${truth}  [${label}]\nSuspicion:    ${suspicion}\nProfile:      ${profile}\n─────────────────────\n⚠ For entertainment only`;
  navigator.clipboard.writeText(text).then(() => {
    const btn = event.target;
    btn.textContent = '✓ COPIED!';
    btn.style.borderColor = 'var(--accent-green)';
    btn.style.color = 'var(--accent-green)';
    setTimeout(() => { btn.textContent = '📋 COPY RESULTS'; btn.style.borderColor = ''; btn.style.color = ''; }, 2000);
  }).catch(() => alert('Copy failed'));
}

// ── RESTART ────────────────────────────────────────────────
document.getElementById('restart-btn').addEventListener('click', () => {
  currentQ = 0; totalSuspicion = 0; perQuestionData = [];
  typingStarted = false; firstTyped = null; backspaceCount = 0; hesitationPauses = 0;
  currentPlayer = 1; player1Data = null; gameMode = 'solo';
  spectatorTruth = 0; spectatorLie = 0; hotSeatRound = 1;

  resultsScr.style.display = 'none';
  document.getElementById('compare-card').classList.remove('visible');
  document.getElementById('history-card').classList.remove('visible');
  document.getElementById('qr-wrap').style.display = 'none';
  document.body.classList.remove('high-suspicion','voice-active','blind-active');

  window.speechSynthesis.cancel();
  stopMic();
  voiceModeEnabled = false;
  document.getElementById('voice-toggle').classList.remove('on');
  document.getElementById('voice-mode-info').style.display = 'none';

  updateLieMeter(0);
  vTime.textContent = '0.0s'; vSpeed.textContent = '0'; vCert.textContent = '100%';
  vSusp.textContent = '0'; vHesit.textContent = '0'; vBack.textContent = '0';
  vbTime.style.width='0%'; vbSpeed.style.width='0%'; vbCert.style.width='100%';
  vbSusp.style.width='0%'; vbHesit.style.width='0%'; vbBack.style.width='0%';
  progressFill.style.width = '0%';

  // Reset mode buttons
  document.querySelectorAll('.mode-btn').forEach(b => b.classList.remove('active'));
  document.getElementById('mode-solo').classList.add('active');
  document.getElementById('mode-desc').textContent = MODE_DESCRIPTIONS['solo'];
  document.getElementById('player-setup').classList.remove('visible');
  document.getElementById('lie-meter-box').classList.remove('hidden');

  showPrevResultsBadge();
  setupScreen.style.display = 'block';
});

// ── HELPERS ────────────────────────────────────────────────
function showPrevResultsBadge() {
  const history = JSON.parse(localStorage.getItem('lieDetectorHistory') || '[]');
  if (history.length > 0) {
    const prev = history[0];
    const badge = document.getElementById('prev-results-badge');
    badge.textContent = `LAST SESSION: TRUTH ${prev.truth}% | SUSPICION ${prev.suspicion}% [${prev.level.toUpperCase()}] — ${prev.date}`;
    badge.classList.add('visible');
  }
}

if (!speechEnabled) speechBtn.style.display = 'none';