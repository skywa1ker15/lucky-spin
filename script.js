(() => {
  'use strict';

  // ---------- Config ----------

  // Each symbol has a weight (higher = more common) and a payout multiplier
  // for three-of-a-kind on the middle line.
  const SYMBOLS = [
    { icon: '🍒', weight: 30, payout: 4  },
    { icon: '🍋', weight: 24, payout: 5  },
    { icon: '🍀', weight: 18, payout: 8  },
    { icon: '⭐', weight: 12, payout: 10 },
    { icon: '🔔', weight: 8,  payout: 15 },
    { icon: '💎', weight: 5,  payout: 20 },
    { icon: '7️⃣', weight: 3,  payout: 50 },
  ];
  const CHERRY_PAIR_PAYOUT = 2;
  const BET_STEPS = [5, 10, 25, 50, 100];
  const STARTING_CREDITS = 100;
  const REEL_STOP_DELAYS = [600, 950, 1300]; // ms, staggered
  const SPIN_TICK_MS = 60;

  const STORAGE_KEY = 'luckySpinCredits';

  // ---------- State ----------

  let credits = loadCredits();
  let betIndex = 1; // starts at 10
  let spinning = false;
  let soundOn = true;

  // ---------- Elements ----------

  const creditsEl = document.getElementById('credits');
  const winDisplayEl = document.getElementById('winDisplay');
  const messageEl = document.getElementById('message');
  const betAmountEl = document.getElementById('betAmount');
  const betMinusBtn = document.getElementById('betMinus');
  const betPlusBtn = document.getElementById('betPlus');
  const spinBtn = document.getElementById('spinBtn');
  const maxBetBtn = document.getElementById('maxBetBtn');
  const soundToggleBtn = document.getElementById('soundToggle');
  const resetBtn = document.getElementById('resetBtn');
  const paytableBtn = document.getElementById('paytableBtn');
  const closeModalBtn = document.getElementById('closeModal');
  const paytableModal = document.getElementById('paytableModal');
  const leverBall = document.getElementById('leverBall');
  const leverTrack = document.getElementById('leverTrack');

  const reels = [
    document.getElementById('reel0'),
    document.getElementById('reel1'),
    document.getElementById('reel2'),
  ];

  // ---------- Persistence ----------

  function loadCredits() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved !== null && !Number.isNaN(Number(saved))) {
        return Number(saved);
      }
    } catch (e) { /* localStorage unavailable, fall back silently */ }
    return STARTING_CREDITS;
  }

  function saveCredits() {
    try { localStorage.setItem(STORAGE_KEY, String(credits)); }
    catch (e) { /* ignore */ }
  }

  // ---------- Sound (simple WebAudio beeps, no external files) ----------

  let audioCtx = null;
  function getAudioCtx() {
    if (!audioCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) audioCtx = new AC();
    }
    return audioCtx;
  }

  function beep(freq, duration, type = 'square', gain = 0.05) {
    if (!soundOn) return;
    const ctx = getAudioCtx();
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    g.gain.value = gain;
    osc.connect(g).connect(ctx.destination);
    const now = ctx.currentTime;
    g.gain.setValueAtTime(gain, now);
    g.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.start(now);
    osc.stop(now + duration);
  }

  function sfxTick() { beep(320, 0.04, 'square', 0.03); }
  function sfxStop() { beep(180, 0.08, 'triangle', 0.05); }
  function sfxWin() { beep(660, 0.15, 'sine', 0.06); setTimeout(() => beep(880, 0.2, 'sine', 0.06), 120); }
  function sfxJackpot() {
    [660, 880, 1100, 1320].forEach((f, i) => setTimeout(() => beep(f, 0.18, 'sine', 0.07), i * 110));
  }
  function sfxError() { beep(120, 0.15, 'sawtooth', 0.04); }

  // ---------- Helpers ----------

  function weightedRandomSymbol() {
    const total = SYMBOLS.reduce((sum, s) => sum + s.weight, 0);
    let r = Math.random() * total;
    for (const s of SYMBOLS) {
      if (r < s.weight) return s;
      r -= s.weight;
    }
    return SYMBOLS[0];
  }

  function randomAnySymbol() {
    return SYMBOLS[Math.floor(Math.random() * SYMBOLS.length)];
  }

  function currentBet() {
    return BET_STEPS[betIndex];
  }

  function formatNum(n) {
    return Math.round(n).toLocaleString('en-US');
  }

  function updateDisplays() {
    creditsEl.textContent = formatNum(credits);
    betAmountEl.textContent = formatNum(currentBet());
  }

  function setMessage(text, tone) {
    messageEl.textContent = text;
    messageEl.classList.remove('win', 'jackpot');
    if (tone) messageEl.classList.add(tone);
  }

  function flashCredits() {
    creditsEl.classList.remove('flash');
    void creditsEl.offsetWidth; // restart animation
    creditsEl.classList.add('flash');
  }

  function refreshControlsState() {
    const bet = currentBet();
    spinBtn.disabled = spinning || credits < bet;
    betMinusBtn.disabled = spinning || betIndex === 0;
    betPlusBtn.disabled = spinning || betIndex === BET_STEPS.length - 1 || BET_STEPS[betIndex + 1] > credits;
    maxBetBtn.disabled = spinning || credits < BET_STEPS[0];
    resetBtn.disabled = spinning;
  }

  // ---------- Bet controls ----------

  betMinusBtn.addEventListener('click', () => {
    if (betIndex > 0) betIndex--;
    updateDisplays();
    refreshControlsState();
  });

  betPlusBtn.addEventListener('click', () => {
    if (betIndex < BET_STEPS.length - 1 && BET_STEPS[betIndex + 1] <= credits) betIndex++;
    updateDisplays();
    refreshControlsState();
  });

  maxBetBtn.addEventListener('click', () => {
    let best = 0;
    for (let i = BET_STEPS.length - 1; i >= 0; i--) {
      if (BET_STEPS[i] <= credits) { best = i; break; }
    }
    betIndex = best;
    updateDisplays();
    refreshControlsState();
  });

  // ---------- Spin logic ----------

  function spin() {
    if (spinning) return;
    const bet = currentBet();
    if (credits < bet) {
      setMessage("Not enough credits for that bet.");
      sfxError();
      return;
    }

    spinning = true;
    credits -= bet;
    updateDisplays();
    saveCredits();
    refreshControlsState();
    setMessage('Spinning…');
    winDisplayEl.textContent = '0';

    reels.forEach(r => { r.classList.add('spinning'); r.classList.remove('landed'); });

    // Pre-determine the final result for each reel.
    const results = [weightedRandomSymbol(), weightedRandomSymbol(), weightedRandomSymbol()];

    const tickers = reels.map(r => {
      const symbolEl = r.querySelector('.symbol');
      return setInterval(() => {
        symbolEl.textContent = randomAnySymbol().icon;
        sfxTick();
      }, SPIN_TICK_MS);
    });

    reels.forEach((reel, i) => {
      setTimeout(() => {
        clearInterval(tickers[i]);
        const symbolEl = reel.querySelector('.symbol');
        symbolEl.textContent = results[i].icon;
        reel.classList.remove('spinning');
        reel.classList.add('landed');
        sfxStop();

        if (i === reels.length - 1) {
          setTimeout(() => finishSpin(results, bet), 200);
        }
      }, REEL_STOP_DELAYS[i]);
    });
  }

  function evaluateWin(results, bet) {
    const [a, b, c] = results;
    if (a.icon === b.icon && b.icon === c.icon) {
      return { amount: bet * a.payout, jackpot: a.icon === '7️⃣' };
    }
    const cherryCount = results.filter(s => s.icon === '🍒').length;
    if (cherryCount === 2) {
      return { amount: bet * CHERRY_PAIR_PAYOUT, jackpot: false };
    }
    return { amount: 0, jackpot: false };
  }

  function finishSpin(results, bet) {
    const { amount, jackpot } = evaluateWin(results, bet);

    if (amount > 0) {
      credits += amount;
      winDisplayEl.textContent = formatNum(amount);
      flashCredits();
      if (jackpot) {
        setMessage('JACKPOT!! 🎉', 'jackpot');
        sfxJackpot();
      } else {
        setMessage(`You won ${formatNum(amount)} credits!`, 'win');
        sfxWin();
      }
    } else {
      setMessage('No match — spin again!');
    }

    saveCredits();
    updateDisplays();
    spinning = false;
    refreshControlsState();

    if (credits < BET_STEPS[0]) {
      setMessage("Out of credits — hit Reset to keep playing.");
    }
  }

  spinBtn.addEventListener('click', spin);

  // Lever: press and release to trigger a spin, with a small pull animation.
  function pullLever() {
    if (spinning) return;
    leverBall.style.transition = 'transform 0.15s ease';
    leverBall.style.transform = 'translate(-50%, 70px)';
    setTimeout(() => {
      leverBall.style.transform = 'translate(-50%, 0)';
    }, 220);
    spin();
  }
  leverTrack.addEventListener('mousedown', pullLever);
  leverTrack.addEventListener('touchstart', (e) => { e.preventDefault(); pullLever(); }, { passive: false });

  // ---------- Sound toggle ----------

  soundToggleBtn.addEventListener('click', () => {
    soundOn = !soundOn;
    soundToggleBtn.textContent = soundOn ? '🔊' : '🔇';
    if (soundOn) getAudioCtx();
  });

  // ---------- Reset ----------

  resetBtn.addEventListener('click', () => {
    credits = STARTING_CREDITS;
    betIndex = 1;
    winDisplayEl.textContent = '0';
    saveCredits();
    updateDisplays();
    setMessage('Credits reset. Good luck!');
    refreshControlsState();
  });

  // ---------- Paytable modal ----------

  paytableBtn.addEventListener('click', () => paytableModal.classList.add('open'));
  closeModalBtn.addEventListener('click', () => paytableModal.classList.remove('open'));
  paytableModal.addEventListener('click', (e) => {
    if (e.target === paytableModal) paytableModal.classList.remove('open');
  });

  // ---------- Init ----------

  updateDisplays();
  refreshControlsState();
})();
