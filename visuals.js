/* ==========================================================================
   医用工学アトラス（Biomedical Engineering Atlas）— Interactive Physics & Lab Visualizers
   8 real-time HTML5 Canvas simulators with HiDPI rendering & clinical models.
   ========================================================================== */

(function () {
  "use strict";

  function setupHiDPICanvas(canvas) {
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const width = Math.max(200, Math.round(rect.width));
    const height = Math.max(160, Math.round(rect.height));
    if (canvas.width !== Math.round(width * dpr) || canvas.height !== Math.round(height * dpr)) {
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
    }
    const ctx = canvas.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { ctx, width, height };
  }

  function gaussian(x, mu, sigma, amp) {
    const z = (x - mu) / sigma;
    return amp * Math.exp(-0.5 * z * z);
  }

  // Synthesize realistic single cardiac beat ECG (phase in [0, 1))
  function ecgBeat(phase, mode) {
    if (mode === "pvc") {
      // Wide bizarre QRS without P wave, inverted T
      return (
        gaussian(phase, 0.25, 0.042, 1.35) +
        gaussian(phase, 0.34, 0.036, -0.58) +
        gaussian(phase, 0.56, 0.075, -0.45)
      );
    }
    let val = 0;
    if (mode === "af") {
      // Fibrillatory f-waves instead of organized P wave
      val += 0.055 * Math.sin(phase * 38) + 0.035 * Math.cos(phase * 61);
    } else {
      val += gaussian(phase, 0.14, 0.028, 0.14); // P wave
    }
    val += gaussian(phase, 0.235, 0.009, -0.14); // Q
    val += gaussian(phase, 0.255, 0.011, 1.25);  // R
    val += gaussian(phase, 0.278, 0.011, -0.26); // S
    val += gaussian(phase, 0.45, 0.048, 0.32);   // T
    return val;
  }

  // Synthesize arterial pressure waveform with dicrotic notch (normalized 0..1)
  function abpWave(phase) {
    const p = (phase + 0.86) % 1;
    const systole = gaussian(p, 0.18, 0.085, 0.92);
    const dicrotic = gaussian(p, 0.38, 0.065, 0.36);
    const diastole = 0.28 * Math.exp(-3.0 * Math.max(0, p - 0.32));
    return Math.min(1, Math.max(0, systole + dicrotic + (p > 0.32 ? diastole : 0.08)));
  }

  // Synthesize SpO2 photoplethysmogram waveform (normalized 0..1)
  function ppgWave(phase) {
    const p = (phase + 0.78) % 1;
    return Math.min(
      1,
      Math.max(0, gaussian(p, 0.22, 0.10, 0.92) + gaussian(p, 0.46, 0.11, 0.32))
    );
  }

  /* ========================================================================
     1. HERO BEDSIDE MULTI-PARAMETER MONITOR
     ======================================================================== */
  function initHeroMonitor() {
    const canvas = document.getElementById("hero-monitor-canvas");
    if (!canvas) return;

    const hrEl = document.getElementById("hero-hr-val");
    const abpEl = document.getElementById("hero-abp-val");
    const spo2El = document.getElementById("hero-spo2-val");
    const presetBtns = document.querySelectorAll("[data-hero-preset]");

    const presets = {
      rest: { hr: 72, sys: 118, dia: 74, spo2: 99 },
      exercise: { hr: 128, sys: 152, dia: 84, spo2: 98 },
      brady: { hr: 48, sys: 108, dia: 66, spo2: 99 },
      htn: { hr: 84, sys: 162, dia: 98, spo2: 97 }
    };

    let state = { ...presets.rest };
    let t = 0;

    function applyPreset(key) {
      if (!presets[key]) return;
      state = { ...presets[key] };
      if (hrEl) hrEl.textContent = String(state.hr);
      if (abpEl) abpEl.textContent = `${state.sys}/${state.dia}`;
      if (spo2El) spo2El.textContent = `${state.spo2}%`;
      presetBtns.forEach((b) => b.classList.toggle("is-active", b.dataset.heroPreset === key));
    }

    presetBtns.forEach((btn) => {
      btn.addEventListener("click", () => applyPreset(btn.dataset.heroPreset));
    });
    applyPreset("rest");

    let lastTs = performance.now();
    function render(now) {
      const dt = Math.min(0.05, (now - lastTs) / 1000);
      lastTs = now;
      t += dt;

      const { ctx, width, height } = setupHiDPICanvas(canvas);

      // Background & subtle oscilloscope calibration lines
      ctx.fillStyle = "#0a161c";
      ctx.fillRect(0, 0, width, height);

      ctx.strokeStyle = "rgba(120, 195, 205, 0.08)";
      ctx.lineWidth = 1;
      for (let x = 0; x < width; x += 28) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
        ctx.stroke();
      }
      for (let y = 0; y < height; y += 28) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
      }

      const spanSec = 3.2;
      const beatFreq = state.hr / 60;
      const sweepX = ((t % spanSec) / spanSec) * width;

      const channels = [
        {
          label: "II  ECG (mV)",
          color: "#36e2b0",
          yBase: height * 0.24,
          amp: height * 0.145,
          fn: (sec) => ecgBeat((sec * beatFreq) % 1, "nsr")
        },
        {
          label: "ABP (mmHg)",
          color: "#ff6b7a",
          yBase: height * 0.62,
          amp: height * 0.16,
          fn: (sec) => abpWave((sec * beatFreq) % 1) - 0.35
        },
        {
          label: "PLETH SpO₂",
          color: "#5cc8ff",
          yBase: height * 0.90,
          amp: height * 0.135,
          fn: (sec) => ppgWave((sec * beatFreq) % 1) - 0.2
        }
      ];

      channels.forEach((ch) => {
        ctx.font = '600 10px "IBM Plex Mono", monospace';
        ctx.fillStyle = ch.color;
        ctx.fillText(ch.label, 10, ch.yBase - ch.amp * 0.88);

        ctx.strokeStyle = ch.color;
        ctx.lineWidth = 2;
        ctx.beginPath();
        let drawing = false;
        const gapPx = 18;
        for (let px = 0; px < width; px += 2) {
          const distAhead = (px - sweepX + width) % width;
          if (distAhead < gapPx) {
            drawing = false;
            continue;
          }
          const sampleTime = (px / width) * spanSec;
          const y = ch.yBase - ch.fn(sampleTime) * ch.amp;
          if (!drawing) {
            ctx.moveTo(px, y);
            drawing = true;
          } else {
            ctx.lineTo(px, y);
          }
        }
        ctx.stroke();

        // Bright leading sweep dot
        const leadSample = (sweepX / width) * spanSec;
        const leadY = ch.yBase - ch.fn(leadSample) * ch.amp;
        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        ctx.arc(sweepX, leadY, 2.7, 0, Math.PI * 2);
        ctx.fill();
      });

      requestAnimationFrame(render);
    }

    requestAnimationFrame(render);
  }

  /* ========================================================================
     2. CHAPTER 01 — ACTION POTENTIAL & ION CONDUCTANCE (Hodgkin-Huxley Model)
     ======================================================================== */
  function initActionPotentialLab() {
    const canvas = document.getElementById("ap-canvas");
    if (!canvas) return;

    const stimSlider = document.getElementById("ap-stim");
    const koSlider = document.getElementById("ap-ko");
    const blockSlider = document.getElementById("ap-block");

    const stimOut = document.getElementById("ap-stim-val");
    const koOut = document.getElementById("ap-ko-val");
    const blockOut = document.getElementById("ap-block-val");

    const restMetric = document.getElementById("ap-metric-rest");
    const peakMetric = document.getElementById("ap-metric-peak");
    const stateMetric = document.getElementById("ap-metric-state");
    const insightEl = document.getElementById("ap-insight");

    function simulateHH(stimAmp, koMm, naBlockPct) {
      // Nernst potential shift from extracellular [K+]o (reference 4.0 mM -> E_K = -88 mV, resting ~ -70 mV)
      const eK = 61.5 * Math.log10(koMm / 140);
      const eNa = 55;
      const gNaMax = 120 * (1 - naBlockPct / 100);
      const gKMax = 36;
      const gL = 0.3;

      // Rest voltage shifts subtly with [K+]o (GHK approximation)
      const vRest = 61.5 * Math.log10((koMm + 0.04 * 145) / (140 + 0.04 * 12));
      const eL = vRest + 10.6;

      // Classic HH rate functions shifted so rest sits at vRest (standard HH rest is -65 mV)
      const shift = vRest - -65;

      function alphaM(v) {
        const u = v - shift + 40;
        return Math.abs(u) < 1e-4 ? 1.0 : (0.1 * u) / (1 - Math.exp(-u / 10));
      }
      function betaM(v) {
        return 4 * Math.exp(-(v - shift + 65) / 18);
      }
      function alphaH(v) {
        return 0.07 * Math.exp(-(v - shift + 65) / 20);
      }
      function betaH(v) {
        return 1 / (1 + Math.exp(-(v - shift + 35) / 10));
      }
      function alphaN(v) {
        const u = v - shift + 55;
        return Math.abs(u) < 1e-4 ? 0.1 : (0.01 * u) / (1 - Math.exp(-u / 10));
      }
      function betaN(v) {
        return 0.125 * Math.exp(-(v - shift + 65) / 80);
      }

      let V = vRest;
      let m = alphaM(V) / (alphaM(V) + betaM(V));
      let h = alphaH(V) / (alphaH(V) + betaH(V));
      let n = alphaN(V) / (alphaN(V) + betaN(V));

      const dt = 0.02; // ms
      const totalT = 14; // ms
      const steps = Math.floor(totalT / dt);
      const pts = [];
      let vPeak = V;

      for (let i = 0; i <= steps; i++) {
        const t = i * dt;
        const Iext = t >= 2.0 && t <= 4.0 ? stimAmp : 0;
        const gNa = gNaMax * m * m * m * h;
        const gK = gKMax * n * n * n * n;
        const INa = gNa * (V - eNa);
        const IK = gK * (V - eK);
        const IL = gL * (V - eL);

        const dV = Iext - INa - IK - IL;
        const dm = alphaM(V) * (1 - m) - betaM(V) * m;
        const dh = alphaH(V) * (1 - h) - betaH(V) * h;
        const dn = alphaN(V) * (1 - n) - betaN(V) * n;

        V += dV * dt;
        m = Math.min(1, Math.max(0, m + dm * dt));
        h = Math.min(1, Math.max(0, h + dh * dt));
        n = Math.min(1, Math.max(0, n + dn * dt));

        if (V > vPeak) vPeak = V;
        if (i % 3 === 0) {
          pts.push({ t, V, gNa, gK, Iext });
        }
      }

      return { pts, vRest, vPeak, eK };
    }

    function draw() {
      const stim = parseFloat(stimSlider.value);
      const ko = parseFloat(koSlider.value);
      const block = parseFloat(blockSlider.value);

      if (stimOut) stimOut.textContent = `${stim.toFixed(1)} μA/cm²`;
      if (koOut) koOut.textContent = `${ko.toFixed(1)} mM`;
      if (blockOut) blockOut.textContent = `${block.toFixed(0)} %`;

      const { pts, vRest, vPeak } = simulateHH(stim, ko, block);
      const fired = vPeak > -10;

      if (restMetric) restMetric.textContent = `${vRest.toFixed(1)} mV`;
      if (peakMetric) peakMetric.textContent = `${vPeak.toFixed(1)} mV`;
      if (stateMetric) {
        if (block >= 80) {
          stateMetric.textContent = "Na⁺遮断ブロック";
          stateMetric.className = "lab-metric-val is-warn";
        } else if (fired) {
          stateMetric.textContent = "活動電位 発火";
          stateMetric.className = "lab-metric-val is-ok";
        } else {
          stateMetric.textContent = "閾値下応答";
          stateMetric.className = "lab-metric-val is-info";
        }
      }

      if (insightEl) {
        if (block >= 80) {
          insightEl.className = "lab-insight status-warn";
          insightEl.innerHTML = `<strong>局所麻酔・TTXモデル：</strong>Na⁺チャネル遮断率が ${block.toFixed(0)}% に達したため急速脱分極が起こらず、興奮伝導が遮断されています。リドカイン等の局所麻酔薬と同じ機序です。`;
        } else if (ko >= 6.5) {
          insightEl.className = "lab-insight status-danger";
          insightEl.innerHTML = `<strong>高カリウム血症の影響（[K⁺]o = ${ko.toFixed(1)} mM）：</strong>ネルンスト電位が浅くなり静止膜電位が ${vRest.toFixed(1)} mV へ脱分極。Na⁺チャネルの不活性化が進み、臨床では致死的不整脈のリスクが高まります。`;
        } else if (fired) {
          insightEl.className = "lab-insight status-ok";
          insightEl.innerHTML = `<strong>全か無かの法則（発火）：</strong>刺激が閾値を超え、電位依存性 Na⁺ コンダクタンス（gNa）が急増してピーク ${vPeak.toFixed(1)} mV までオーバーシュートした後、遅延整流 K⁺ 流出（gK）により再分極・過分極します。`;
        } else {
          insightEl.className = "lab-insight";
          insightEl.innerHTML = `<strong>閾値下（Subthreshold）応答：</strong>刺激電流（${stim.toFixed(1)} μA/cm²）が閾値に届かず局所的な電位変化にとどまっています。刺激強度を約 9 μA/cm² 以上へ上げて活動電位の発火を確認してください。`;
        }
      }

      const { ctx, width, height } = setupHiDPICanvas(canvas);
      ctx.fillStyle = "#0a161c";
      ctx.fillRect(0, 0, width, height);

      const padL = 52;
      const padR = 20;
      const topH = height * 0.57;
      const botTop = height * 0.68;
      const botH = height * 0.25;
      const plotW = width - padL - padR;

      const xFor = (t) => padL + (t / 14) * plotW;
      const yForV = (v) => 22 + ((55 - v) / 155) * (topH - 26);
      const yForG = (g) => botTop + botH - (Math.min(45, g) / 45) * botH;

      // Grid & reference lines (Voltage panel)
      const vTicks = [40, 0, -55, -70, -90];
      ctx.font = '500 10px "IBM Plex Mono", monospace';
      vTicks.forEach((vt) => {
        const y = yForV(vt);
        ctx.strokeStyle = vt === -55 ? "rgba(247, 194, 68, 0.45)" : vt === 0 ? "rgba(255,255,255,0.18)" : "rgba(120,195,205,0.10)";
        ctx.setLineDash(vt === -55 ? [5, 4] : []);
        ctx.beginPath();
        ctx.moveTo(padL, y);
        ctx.lineTo(width - padR, y);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = vt === -55 ? "#f7c244" : "#8ba8b5";
        ctx.textAlign = "right";
        ctx.fillText(`${vt}`, padL - 7, y + 3);
      });

      // Stimulus duration highlight
      ctx.fillStyle = "rgba(92, 200, 255, 0.14)";
      ctx.fillRect(xFor(2.0), 18, xFor(4.0) - xFor(2.0), topH - 20);
      ctx.fillStyle = "#67cbff";
      ctx.textAlign = "left";
      ctx.fillText("刺激 (2ms)", xFor(2.0) + 2, 14);
      ctx.fillText("膜電位 Vm (mV)", padL + 6, 14);
      ctx.fillStyle = "#f7c244";
      ctx.fillText("閾値 (-55mV)", width - padR - 78, yForV(-55) - 5);

      // Voltage curve
      ctx.strokeStyle = "#36e2b0";
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      pts.forEach((p, idx) => {
        const x = xFor(p.t);
        const y = yForV(p.V);
        if (idx === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.stroke();

      // Conductance panel divider
      ctx.strokeStyle = "rgba(120,195,205,0.18)";
      ctx.beginPath();
      ctx.moveTo(padL, botTop);
      ctx.lineTo(width - padR, botTop);
      ctx.moveTo(padL, botTop + botH);
      ctx.lineTo(width - padR, botTop + botH);
      ctx.stroke();

      ctx.textAlign = "left";
      ctx.fillStyle = "#ff6b7a";
      ctx.fillText("gNa (Na⁺流入)", padL + 6, botTop - 6);
      ctx.fillStyle = "#67cbff";
      ctx.fillText("gK (K⁺流出)", padL + 110, botTop - 6);
      ctx.fillStyle = "#8ba8b5";
      ctx.textAlign = "right";
      ctx.fillText("mS/cm²", padL - 6, botTop + 8);
      ctx.fillText("0", padL - 6, botTop + botH + 3);

      // gNa curve
      ctx.strokeStyle = "#ff6b7a";
      ctx.lineWidth = 2;
      ctx.beginPath();
      pts.forEach((p, idx) => {
        const x = xFor(p.t);
        const y = yForG(p.gNa);
        if (idx === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.stroke();

      // gK curve
      ctx.strokeStyle = "#67cbff";
      ctx.lineWidth = 2;
      ctx.beginPath();
      pts.forEach((p, idx) => {
        const x = xFor(p.t);
        const y = yForG(p.gK);
        if (idx === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.stroke();

      // Time axis labels
      ctx.fillStyle = "#8ba8b5";
      ctx.textAlign = "center";
      for (let t = 0; t <= 14; t += 2) {
        ctx.fillText(`${t} ms`, xFor(t), height - 6);
      }
    }

    [stimSlider, koSlider, blockSlider].forEach((el) => el && el.addEventListener("input", draw));
    window.addEventListener("resize", draw);
    draw();
  }

  /* ========================================================================
     3. CHAPTER 02 — BIOSIGNAL MONITOR & FILTERING LAB (ECG + Band Spectrum)
     ======================================================================== */
  function initBiosignalFilterLab() {
    const canvas = document.getElementById("ecg-filter-canvas");
    if (!canvas) return;

    const rhythmBtns = document.querySelectorAll("[data-ecg-rhythm]");
    const cmrrSlider = document.getElementById("ecg-cmrr");
    const cmrrOut = document.getElementById("ecg-cmrr-val");

    const noiseHum = document.getElementById("noise-hum");
    const noiseDrift = document.getElementById("noise-drift");
    const noiseEmg = document.getElementById("noise-emg");

    const filterHpf = document.getElementById("filter-hpf");
    const filterLpf = document.getElementById("filter-lpf");
    const filterNotch = document.getElementById("filter-notch");

    const hrMetric = document.getElementById("ecg-metric-hr");
    const rrMetric = document.getElementById("ecg-metric-rr");
    const snrMetric = document.getElementById("ecg-metric-snr");
    const insightEl = document.getElementById("ecg-insight");

    const rhythms = {
      nsr: { hr: 72, label: "正常洞調律（NSR）", mode: "nsr" },
      tachy: { hr: 132, label: "洞性頻脈", mode: "nsr" },
      af: { hr: 112, label: "心房細動（AF：P波消失・RR不整）", mode: "af" },
      pvc: { hr: 76, label: "心室性期外収縮（PVC混在）", mode: "pvc" }
    };

    let currentRhythm = "nsr";
    let phaseTime = 0;

    function selectRhythm(key) {
      if (!rhythms[key]) return;
      currentRhythm = key;
      rhythmBtns.forEach((b) => b.classList.toggle("is-active", b.dataset.ecgRhythm === key));
      updateReadouts();
    }

    rhythmBtns.forEach((b) => b.addEventListener("click", () => selectRhythm(b.dataset.ecgRhythm)));

    function getNoiseParams() {
      const cmrr = parseFloat(cmrrSlider.value); // 40..120 dB
      // Hum amplitude decreases strongly with higher CMRR
      const humBase = noiseHum.checked ? Math.pow(10, (68 - cmrr) / 40) * 0.42 : 0;
      const humAfter = filterNotch.checked ? humBase * 0.04 : humBase;
      const driftBase = noiseDrift.checked ? 0.55 : 0;
      const driftAfter = filterHpf.checked ? driftBase * 0.06 : driftBase;
      const emgBase = noiseEmg.checked ? 0.28 : 0;
      const emgAfter = filterLpf.checked ? emgBase * 0.14 : emgBase;
      return { cmrr, humBase, humAfter, driftBase, driftAfter, emgBase, emgAfter };
    }

    function updateReadouts() {
      const r = rhythms[currentRhythm];
      const p = getNoiseParams();
      if (cmrrOut) cmrrOut.textContent = `${p.cmrr} dB`;
      if (hrMetric) hrMetric.textContent = `${r.hr} bpm`;
      if (rrMetric) rrMetric.textContent = currentRhythm === "af" ? "不整 (420–780ms)" : `${Math.round(60000 / r.hr)} ms`;

      const noisePower = p.humAfter * p.humAfter + p.driftAfter * p.driftAfter + p.emgAfter * p.emgAfter + 0.0008;
      const snrDb = 10 * Math.log10(0.32 / noisePower);
      if (snrMetric) {
        snrMetric.textContent = `${snrDb.toFixed(1)} dB`;
        snrMetric.className = snrDb > 16 ? "lab-metric-val is-ok" : snrDb > 8 ? "lab-metric-val is-warn" : "lab-metric-val is-danger";
      }

      if (insightEl) {
        if (snrDb > 16) {
          insightEl.className = "lab-insight status-ok";
          insightEl.innerHTML = `<strong>クリーンな心電図（${r.label}）：</strong>高CMRRと適切な帯域制限（HPF 0.5 Hz / LPF 35 Hz / ノッチ 50 Hz）により、P-QRS-T 波形が診断可能な品質で抽出されています。`;
        } else {
          insightEl.className = "lab-insight status-warn";
          insightEl.innerHTML = `<strong>雑音混入中（SNR ${snrDb.toFixed(1)} dB）：</strong>点線がフィルタ前の原信号、緑実線がフィルタ後です。対応するフィルタを ON にするか CMRR を高めると波形が鮮明になります。`;
        }
      }
    }

    [cmrrSlider, noiseHum, noiseDrift, noiseEmg, filterHpf, filterLpf, filterNotch].forEach(
      (el) => el && el.addEventListener("input", updateReadouts)
    );
    updateReadouts();

    function sampleCleanEcg(sec) {
      const r = rhythms[currentRhythm];
      const freq = r.hr / 60;
      if (currentRhythm === "af") {
        // Irregular RR intervals using deterministic beat warping
        const warped = sec * freq + 0.19 * Math.sin(sec * 1.45) + 0.11 * Math.cos(sec * 2.3);
        const ph = ((warped % 1) + 1) % 1;
        return ecgBeat(ph, "af");
      }
      const beatIdx = Math.floor(sec * freq);
      const ph = ((sec * freq) % 1 + 1) % 1;
      if (currentRhythm === "pvc" && beatIdx % 3 === 2) {
        return ecgBeat(ph, "pvc");
      }
      return ecgBeat(ph, "nsr");
    }

    function emgPseudo(sec) {
      return (
        Math.sin(sec * 317) * 0.45 +
        Math.sin(sec * 521 + 1.3) * 0.35 +
        Math.cos(sec * 787 + 0.4) * 0.25
      );
    }

    let lastTs = performance.now();
    function animate(now) {
      const dt = Math.min(0.05, (now - lastTs) / 1000);
      lastTs = now;
      phaseTime += dt;

      const { ctx, width, height } = setupHiDPICanvas(canvas);
      const p = getNoiseParams();

      ctx.fillStyle = "#0a161c";
      ctx.fillRect(0, 0, width, height);

      const waveH = height * 0.68;
      const specTop = height * 0.74;
      const specH = height * 0.20;

      // ECG paper-style faint millimeter grid
      ctx.strokeStyle = "rgba(54, 226, 176, 0.08)";
      ctx.lineWidth = 1;
      for (let x = 0; x < width; x += 22) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, waveH);
        ctx.stroke();
      }
      for (let y = 0; y < waveH; y += 22) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
      }

      const spanSec = 3.4;
      const midY = waveH * 0.56;
      const scaleY = waveH * 0.28;

      // Raw noisy signal (faint reference)
      ctx.strokeStyle = "rgba(255, 107, 122, 0.34)";
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      for (let px = 0; px < width; px += 2) {
        const sec = phaseTime - spanSec + (px / width) * spanSec;
        const clean = sampleCleanEcg(sec);
        const raw =
          clean +
          p.humBase * Math.sin(2 * Math.PI * 50 * sec) +
          p.driftBase * Math.sin(2 * Math.PI * 0.25 * sec) +
          p.emgBase * emgPseudo(sec);
        const y = midY - raw * scaleY;
        if (px === 0) ctx.moveTo(px, y);
        else ctx.lineTo(px, y);
      }
      ctx.stroke();

      // Filtered clean signal
      ctx.strokeStyle = "#36e2b0";
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      for (let px = 0; px < width; px += 2) {
        const sec = phaseTime - spanSec + (px / width) * spanSec;
        const clean = sampleCleanEcg(sec);
        const filtered =
          clean +
          p.humAfter * Math.sin(2 * Math.PI * 50 * sec) +
          p.driftAfter * Math.sin(2 * Math.PI * 0.25 * sec) +
          p.emgAfter * emgPseudo(sec);
        const y = midY - filtered * scaleY;
        if (px === 0) ctx.moveTo(px, y);
        else ctx.lineTo(px, y);
      }
      ctx.stroke();

      // Legend
      ctx.font = '600 10px "IBM Plex Mono", monospace';
      ctx.fillStyle = "#36e2b0";
      ctx.fillText("━ フィルタ出力 (ECG)", 12, 16);
      ctx.fillStyle = "rgba(255, 107, 122, 0.85)";
      ctx.fillText("━ フィルタ前原信号", 155, 16);

      // Frequency Band Spectrum Analyzer (bottom)
      ctx.strokeStyle = "rgba(120,195,205,0.2)";
      ctx.beginPath();
      ctx.moveTo(0, waveH);
      ctx.lineTo(width, waveH);
      ctx.stroke();

      const bands = [
        { label: "基線動揺 0.25Hz", level: Math.min(1, p.driftAfter * 1.6), color: "#f7c244" },
        { label: "ECG主帯域 1-30Hz", level: 0.84, color: "#36e2b0" },
        { label: "商用交流 50Hz", level: Math.min(1, p.humAfter * 1.9), color: "#ff6b7a" },
        { label: "筋電図 >40Hz", level: Math.min(1, p.emgAfter * 2.8), color: "#67cbff" }
      ];

      const bw = (width - 40) / bands.length;
      bands.forEach((b, i) => {
        const bx = 20 + i * bw + 8;
        const barW = bw - 16;
        const barMaxH = specH - 12;
        const bh = Math.max(4, b.level * barMaxH);

        ctx.fillStyle = "rgba(255,255,255,0.06)";
        ctx.fillRect(bx, specTop, barW, barMaxH);

        ctx.fillStyle = b.color;
        ctx.fillRect(bx, specTop + (barMaxH - bh), barW, bh);

        ctx.fillStyle = "#b8ced8";
        ctx.font = '500 10px "Noto Sans JP", sans-serif';
        ctx.textAlign = "center";
        ctx.fillText(b.label, bx + barW / 2, height - 6);
      });
      ctx.textAlign = "left";

      requestAnimationFrame(animate);
    }

    requestAnimationFrame(animate);
  }

  /* ========================================================================
     4. CHAPTER 03 — PULSE OXIMETER (SpO2) BEER-LAMBERT & PPG LAB
     ======================================================================== */
  function initPulseOximeterLab() {
    const canvas = document.getElementById("spo2-canvas");
    if (!canvas) return;

    const spo2Slider = document.getElementById("spo2-level");
    const piSlider = document.getElementById("spo2-pi");
    const prSlider = document.getElementById("spo2-pr");

    const spo2Out = document.getElementById("spo2-level-val");
    const piOut = document.getElementById("spo2-pi-val");
    const prOut = document.getElementById("spo2-pr-val");

    const rMetric = document.getElementById("spo2-metric-r");
    const redMetric = document.getElementById("spo2-metric-red");
    const irMetric = document.getElementById("spo2-metric-ir");
    const statusMetric = document.getElementById("spo2-metric-status");
    const insightEl = document.getElementById("spo2-insight");

    // Approximate realistic molar extinction spectra (relative units, log-plotted)
    // Key points: 660 nm (Hb >> HbO2), 805 nm (isosbestic point), 940 nm (HbO2 > Hb)
    function extHb(nm) {
      return (
        3.2 * Math.exp(-Math.pow((nm - 600) / 72, 2)) +
        0.72 * Math.exp(-Math.pow((nm - 758) / 34, 2)) +
        0.22 * Math.exp(-(nm - 660) / 280)
      );
    }
    function extHbO2(nm) {
      return (
        0.26 * Math.exp(-Math.pow((nm - 600) / 38, 2)) +
        0.34 +
        0.36 * Math.exp(-Math.pow((nm - 925) / 115, 2)) -
        0.25 * Math.exp(-Math.pow((nm - 680) / 68, 2))
      );
    }

    let animT = 0;
    let lastTs = performance.now();

    function updateText() {
      const spo2 = parseFloat(spo2Slider.value);
      const pi = parseFloat(piSlider.value);
      const pr = parseFloat(prSlider.value);

      if (spo2Out) spo2Out.textContent = `${spo2.toFixed(0)} %`;
      if (piOut) piOut.textContent = `${pi.toFixed(1)} %`;
      if (prOut) prOut.textContent = `${pr.toFixed(0)} bpm`;

      // Standard empirical calibration: SpO2 ≈ 110 - 25 * R  =>  R ≈ (110 - SpO2) / 25
      const R = Math.max(0.4, (110 - spo2) / 25);
      const irAcDc = pi;
      const redAcDc = pi * R;

      if (rMetric) rMetric.textContent = R.toFixed(2);
      if (redMetric) redMetric.textContent = `${redAcDc.toFixed(2)} %`;
      if (irMetric) irMetric.textContent = `${irAcDc.toFixed(2)} %`;

      if (statusMetric) {
        if (spo2 >= 96) {
          statusMetric.textContent = "正常酸素化";
          statusMetric.className = "lab-metric-val is-ok";
        } else if (spo2 >= 90) {
          statusMetric.textContent = "軽度低下・要注意";
          statusMetric.className = "lab-metric-val is-warn";
        } else {
          statusMetric.textContent = "低酸素血症（警告）";
          statusMetric.className = "lab-metric-val is-danger";
        }
      }

      if (insightEl) {
        if (spo2 < 90) {
          insightEl.className = "lab-insight status-danger";
          insightEl.innerHTML = `<strong>低酸素血症領域（SpO₂ ${spo2}% / R = ${R.toFixed(2)}）：</strong>還元ヘモグロビン（Hb）比率が上昇し、660 nm 赤色光の脈動吸収が大幅に増大するため、モジュレーション比 R が 1.0 付近へ跳ね上がります。`;
        } else if (spo2 < 96) {
          insightEl.className = "lab-insight status-warn";
          insightEl.innerHTML = `<strong>酸素飽和度低下（SpO₂ ${spo2}% / R = ${R.toFixed(2)}）：</strong>660 nm の吸光度上昇により赤色 PPG の AC/DC 比が大きくなっています。臨床では酸素投与や換気評価を検討する領域です。`;
        } else {
          insightEl.className = "lab-insight status-ok";
          insightEl.innerHTML = `<strong>正常範囲（SpO₂ ${spo2}% / R = ${R.toFixed(2)}）：</strong>酸化ヘモグロビン（HbO₂）が支配的で 660 nm 吸収が小さく、940 nm 近赤外吸収が相対的に大きいため、R は約 0.4〜0.6 の低い値を示します。`;
        }
      }
    }

    [spo2Slider, piSlider, prSlider].forEach((el) => el && el.addEventListener("input", updateText));
    updateText();

    function animate(now) {
      const dt = Math.min(0.05, (now - lastTs) / 1000);
      lastTs = now;
      animT += dt;

      const spo2 = parseFloat(spo2Slider.value);
      const pi = parseFloat(piSlider.value);
      const pr = parseFloat(prSlider.value);
      const R = Math.max(0.4, (110 - spo2) / 25);

      const { ctx, width, height } = setupHiDPICanvas(canvas);
      ctx.fillStyle = "#0a161c";
      ctx.fillRect(0, 0, width, height);

      // Left side: Beer-Lambert absorption spectrum (600 - 1000 nm)
      const splitX = width * 0.54;
      const padL = 42;
      const padT = 26;
      const specW = splitX - padL - 18;
      const specH = height - 62;

      const xNm = (nm) => padL + ((nm - 600) / 400) * specW;
      const yExt = (e) => {
        const logVal = Math.log10(Math.max(0.08, e));
        // range -1.1 to +0.6
        return padT + ((0.6 - logVal) / 1.7) * specH;
      };

      // Grid
      ctx.strokeStyle = "rgba(120,195,205,0.12)";
      ctx.lineWidth = 1;
      for (let nm = 600; nm <= 1000; nm += 100) {
        const x = xNm(nm);
        ctx.beginPath();
        ctx.moveTo(x, padT);
        ctx.lineTo(x, padT + specH);
        ctx.stroke();
        ctx.fillStyle = "#8ba8b5";
        ctx.font = '500 10px "IBM Plex Mono", monospace';
        ctx.textAlign = "center";
        ctx.fillText(`${nm}`, x, padT + specH + 15);
      }
      ctx.fillText("波長 λ (nm)", padL + specW / 2, height - 8);
      ctx.textAlign = "left";
      ctx.fillStyle = "#d9ecf2";
      ctx.font = '600 11px "Noto Sans JP", sans-serif';
      ctx.fillText("モル吸光係数スペクトル（対数）", padL, 16);

      // 660 nm & 940 nm laser lines & 805 nm isosbestic (lines first)
      const wlMarkers = [
        { nm: 660, color: "#ff5c6c", tag: "660nm 赤" },
        { nm: 805, color: "rgba(247,194,68,0.85)", tag: "805等吸収" },
        { nm: 940, color: "#67cbff", tag: "940nm 赤外" }
      ];
      wlMarkers.forEach((m) => {
        const x = xNm(m.nm);
        ctx.strokeStyle = m.color;
        ctx.setLineDash([4, 3]);
        ctx.beginPath();
        ctx.moveTo(x, padT + 20);
        ctx.lineTo(x, padT + specH);
        ctx.stroke();
        ctx.setLineDash([]);
      });

      // Draw Hb (venous/reduced) curve
      ctx.strokeStyle = "#67cbff";
      ctx.lineWidth = 2;
      ctx.beginPath();
      for (let nm = 600; nm <= 1000; nm += 4) {
        const x = xNm(nm);
        const y = yExt(extHb(nm));
        if (nm === 600) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();

      // Draw HbO2 (arterial/oxy) curve
      ctx.strokeStyle = "#ff6b7a";
      ctx.lineWidth = 2;
      ctx.beginPath();
      for (let nm = 600; nm <= 1000; nm += 4) {
        const x = xNm(nm);
        const y = yExt(extHbO2(nm));
        if (nm === 600) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();

      // Draw Current Mixed Arterial Curve
      const frac = spo2 / 100;
      ctx.strokeStyle = "#36e2b0";
      ctx.lineWidth = 2.4;
      ctx.setLineDash([6, 3]);
      ctx.beginPath();
      for (let nm = 600; nm <= 1000; nm += 4) {
        const mix = frac * extHbO2(nm) + (1 - frac) * extHb(nm);
        const x = xNm(nm);
        const y = yExt(mix);
        if (nm === 600) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
      ctx.setLineDash([]);

      // Draw crisp wavelength pill badges on top of curves
      wlMarkers.forEach((m) => {
        const x = xNm(m.nm);
        ctx.font = '600 9px "IBM Plex Mono", monospace';
        const tw = ctx.measureText(m.tag).width + 8;
        const bx = Math.max(padL, Math.min(padL + specW - tw, x - tw / 2));
        const by = padT + specH - 16;
        ctx.fillStyle = "rgba(10, 22, 28, 0.94)";
        ctx.fillRect(bx, by, tw, 14);
        ctx.fillStyle = m.color;
        ctx.textAlign = "center";
        ctx.fillText(m.tag, bx + tw / 2, by + 10);
      });

      // Legend inside spectrum
      ctx.textAlign = "left";
      ctx.font = '600 10px "IBM Plex Mono", monospace';
      ctx.fillStyle = "#ff6b7a";
      ctx.fillText("━ HbO₂", padL + 8, padT + 14);
      ctx.fillStyle = "#67cbff";
      ctx.fillText("━ Hb", padL + 66, padT + 14);
      ctx.fillStyle = "#36e2b0";
      ctx.fillText("╌ 現在血液", padL + 112, padT + 14);

      // Divider
      ctx.strokeStyle = "rgba(120,195,205,0.2)";
      ctx.beginPath();
      ctx.moveTo(splitX, 12);
      ctx.lineTo(splitX, height - 12);
      ctx.stroke();

      // Right side: Animated 660 nm & 940 nm PPG waveforms
      const rx = splitX + 16;
      const rw = width - rx - 14;
      ctx.fillStyle = "#d9ecf2";
      ctx.font = '600 11px "Noto Sans JP", sans-serif';
      ctx.fillText("透過光脈波 PPG（AC/DC 比較）", rx, 16);

      const beatFreq = pr / 60;
      const spanSec = 2.6;

      // Red 660nm PPG (top right)
      const yRedBase = height * 0.38;
      const redAmp = Math.min(44, (pi * R) * 6.5);
      ctx.fillStyle = "#ff6b7a";
      ctx.font = '600 10px "IBM Plex Mono", monospace';
      ctx.fillText(`660nm Red  AC/DC ${(pi * R).toFixed(2)}%`, rx, yRedBase - 46);
      ctx.strokeStyle = "#ff6b7a";
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      for (let i = 0; i <= rw; i += 2) {
        const sec = animT - spanSec + (i / rw) * spanSec;
        const val = ppgWave(((sec * beatFreq) % 1 + 1) % 1);
        const y = yRedBase - val * redAmp;
        if (i === 0) ctx.moveTo(rx + i, y);
        else ctx.lineTo(rx + i, y);
      }
      ctx.stroke();

      // IR 940nm PPG (bottom right)
      const yIrBase = height * 0.78;
      const irAmp = Math.min(44, pi * 6.5);
      ctx.fillStyle = "#67cbff";
      ctx.fillText(`940nm IR   AC/DC ${pi.toFixed(2)}%`, rx, yIrBase - 46);
      ctx.strokeStyle = "#67cbff";
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      for (let i = 0; i <= rw; i += 2) {
        const sec = animT - spanSec + (i / rw) * spanSec;
        const val = ppgWave(((sec * beatFreq) % 1 + 1) % 1);
        const y = yIrBase - val * irAmp;
        if (i === 0) ctx.moveTo(rx + i, y);
        else ctx.lineTo(rx + i, y);
      }
      ctx.stroke();

      requestAnimationFrame(animate);
    }

    requestAnimationFrame(animate);
  }

  /* ========================================================================
     5. CHAPTER 04 — MEDICAL IMAGING LAB (CT Windowing + MRI T1/T2 Relaxation)
     ======================================================================== */
  function initImagingLab() {
    const canvas = document.getElementById("imaging-canvas");
    if (!canvas) return;

    const tabBtns = document.querySelectorAll("[data-img-tab]");
    const ctPanel = document.getElementById("img-controls-ct");
    const mriPanel = document.getElementById("img-controls-mri");

    const wlSlider = document.getElementById("ct-wl");
    const wwSlider = document.getElementById("ct-ww");
    const wlOut = document.getElementById("ct-wl-val");
    const wwOut = document.getElementById("ct-ww-val");
    const ctPresetBtns = document.querySelectorAll("[data-ct-preset]");

    const trSlider = document.getElementById("mri-tr");
    const teSlider = document.getElementById("mri-te");
    const trOut = document.getElementById("mri-tr-val");
    const teOut = document.getElementById("mri-te-val");
    const mriPresetBtns = document.querySelectorAll("[data-mri-preset]");

    const m1Label = document.getElementById("img-m1-label");
    const m1Val = document.getElementById("img-m1-val");
    const m2Label = document.getElementById("img-m2-label");
    const m2Val = document.getElementById("img-m2-val");
    const m3Label = document.getElementById("img-m3-label");
    const m3Val = document.getElementById("img-m3-val");
    const insightEl = document.getElementById("img-insight");

    let mode = "ct";
    let hoverNorm = null; // {nx, ny} in phantom coordinates [-1, 1]

    // Precompute 200x200 CT Thoracic Phantom HU map
    const N = 200;
    const ctHu = new Float32Array(N * N);
    const ctNames = new Uint8Array(N * N);
    const CT_TISSUE_LABELS = [
      "空気（体外）",
      "皮下脂肪",
      "胸壁筋・軟部組織",
      "肺野（含気実質）",
      "肺内血管",
      "肺結節（GGO）",
      "縦隔・心筋",
      "造影大動脈",
      "気管（空気）",
      "椎体・肋骨（緻密骨）"
    ];

    function buildCtPhantom() {
      for (let iy = 0; iy < N; iy++) {
        const y = (iy / (N - 1)) * 2 - 1;
        for (let ix = 0; ix < N; ix++) {
          const x = (ix / (N - 1)) * 2 - 1;
          let hu = -1000;
          let tid = 0;

          // Body oval
          const bodyR = (x * x) / (0.86 * 0.86) + (y * y) / (0.68 * 0.68);
          if (bodyR <= 1.0) {
            hu = -95; // subcutaneous fat
            tid = 1;
            const muscleR = (x * x) / (0.77 * 0.77) + (y * y) / (0.58 * 0.58);
            if (muscleR <= 1.0) {
              hu = 48; // chest wall muscle
              tid = 2;
            }
          }

          // Left & right lung fields
          const lungL = Math.pow((x + 0.34) / 0.30, 2) + Math.pow((y + 0.02) / 0.42, 2);
          const lungR = Math.pow((x - 0.34) / 0.30, 2) + Math.pow((y + 0.02) / 0.42, 2);
          if (lungL <= 1.0 || lungR <= 1.0) {
            // Subtle pulmonary texture
            const tex = Math.sin(x * 36) * Math.cos(y * 34) * 35;
            hu = -740 + tex;
            tid = 3;

            // Pulmonary vessels
            const v1 = Math.hypot(x + 0.28, y + 0.12) < 0.045;
            const v2 = Math.hypot(x - 0.29, y - 0.08) < 0.04;
            const v3 = Math.hypot(x - 0.42, y + 0.14) < 0.032;
            if (v1 || v2 || v3) {
              hu = 55;
              tid = 4;
            }

            // Ground-glass lung nodule in right lung (viewer's left)
            if (Math.hypot(x + 0.43, y - 0.06) < 0.085) {
              hu = -190;
              tid = 5;
            }
          }

          // Mediastinum / heart (anterior-left)
          const heart = Math.pow((x - 0.08) / 0.24, 2) + Math.pow((y + 0.16) / 0.25, 2);
          if (heart <= 1.0) {
            hu = 52;
            tid = 6;
          }

          // Contrast-enhanced ascending & descending aorta
          if (Math.hypot(x + 0.03, y + 0.04) < 0.085 || Math.hypot(x - 0.07, y - 0.19) < 0.075) {
            hu = 245;
            tid = 7;
          }

          // Trachea
          if (Math.hypot(x, y - 0.04) < 0.055) {
            hu = -960;
            tid = 8;
          }

          // Spine vertebral body + spinal canal
          const spine = Math.pow(x / 0.14, 2) + Math.pow((y - 0.36) / 0.12, 2);
          if (spine <= 1.0) {
            hu = 860;
            tid = 9;
            if (Math.hypot(x, y - 0.44) < 0.05) {
              hu = 12; // spinal canal CSF/cord
              tid = 6;
            }
          }

          // Ribs along chest wall perimeter
          const ribAngles = [-2.5, -1.9, -1.2, -0.5, 0.5, 1.2, 1.9, 2.5];
          for (let a = 0; a < ribAngles.length; a++) {
            const rx = 0.72 * Math.cos(ribAngles[a]);
            const ry = 0.53 * Math.sin(ribAngles[a]);
            if (Math.hypot(x - rx, y - ry) < 0.048) {
              hu = 920;
              tid = 9;
            }
          }

          ctHu[iy * N + ix] = hu;
          ctNames[iy * N + ix] = tid;
        }
      }
    }

    // Precompute 200x200 MRI Brain Phantom tissue indices
    // 0: Air, 1: Fat/Scalp, 2: Skull (no proton signal), 3: CSF, 4: Gray Matter, 5: White Matter, 6: Edema/Lesion
    const MRI_TISSUES = [
      { name: "背景（空気）", pd: 0.0, t1: 1000, t2: 10, color: "#556872" },
      { name: "皮下脂肪", pd: 0.90, t1: 260, t2: 80, color: "#f7c244" },
      { name: "頭蓋骨（無信号）", pd: 0.06, t1: 500, t2: 12, color: "#7f96a2" },
      { name: "脳脊髄液（CSF）", pd: 1.00, t1: 3000, t2: 1400, color: "#67cbff" },
      { name: "灰白質（大脳皮質）", pd: 0.85, t1: 950, t2: 95, color: "#36e2b0" },
      { name: "白質", pd: 0.72, t1: 600, t2: 72, color: "#d9ecf2" },
      { name: "浮腫性病変", pd: 0.95, t1: 1450, t2: 220, color: "#ff6b7a" }
    ];
    const mriMap = new Uint8Array(N * N);

    function buildMriPhantom() {
      for (let iy = 0; iy < N; iy++) {
        const y = (iy / (N - 1)) * 2 - 1;
        for (let ix = 0; ix < N; ix++) {
          const x = (ix / (N - 1)) * 2 - 1;
          let t = 0;
          const head = (x * x) / (0.74 * 0.74) + (y * y) / (0.86 * 0.86);
          if (head <= 1.0) {
            t = 1; // scalp fat
            const skull = (x * x) / (0.68 * 0.68) + (y * y) / (0.80 * 0.80);
            if (skull <= 1.0) {
              t = 2; // skull bone
              const csfOuter = (x * x) / (0.62 * 0.62) + (y * y) / (0.74 * 0.74);
              if (csfOuter <= 1.0) {
                t = 3; // subarachnoid CSF
                const brain = (x * x) / (0.57 * 0.57) + (y * y) / (0.69 * 0.69);
                if (brain <= 1.0) {
                  // Gyri-like cortical ribbon
                  const ripple = 0.03 * Math.sin(Math.atan2(y, x) * 14);
                  const wm = (x * x) / Math.pow(0.46 + ripple, 2) + (y * y) / Math.pow(0.58 + ripple, 2);
                  t = wm <= 1.0 ? 5 : 4;

                  // Interhemispheric fissure (CSF)
                  if (Math.abs(x) < 0.022 && (y < -0.22 || y > 0.25)) {
                    t = 3;
                  }

                  // Deep gray nuclei (thalamus / caudate)
                  if (Math.hypot(Math.abs(x) - 0.14, y - 0.05) < 0.095) {
                    t = 4;
                  }

                  // Lateral ventricles (butterfly CSF)
                  const vL = Math.pow((x + 0.09) / 0.065, 2) + Math.pow((y + 0.05) / 0.18, 2);
                  const vR = Math.pow((x - 0.09) / 0.065, 2) + Math.pow((y + 0.05) / 0.18, 2);
                  if (vL <= 1.0 || vR <= 1.0) {
                    t = 3;
                  }

                  // Focal edema lesion in left hemisphere (viewer's right)
                  if (Math.hypot(x - 0.30, y + 0.18) < 0.115) {
                    t = 6;
                  }
                }
              }
            }
          }
          mriMap[iy * N + ix] = t;
        }
      }
    }

    buildCtPhantom();
    buildMriPhantom();

    const offscreen = document.createElement("canvas");
    offscreen.width = N;
    offscreen.height = N;
    const offCtx = offscreen.getContext("2d");
    const offImg = offCtx.createImageData(N, N);

    function mriSignal(tissue, tr, te) {
      return tissue.pd * (1 - Math.exp(-tr / tissue.t1)) * Math.exp(-te / tissue.t2);
    }

    function draw() {
      const { ctx, width, height } = setupHiDPICanvas(canvas);
      ctx.fillStyle = "#0a161c";
      ctx.fillRect(0, 0, width, height);

      const sliceSize = Math.min(height - 32, width * 0.49);
      const sliceX = 18;
      const sliceY = (height - sliceSize) / 2;

      if (mode === "ct") {
        const wl = parseFloat(wlSlider.value);
        const ww = parseFloat(wwSlider.value);
        if (wlOut) wlOut.textContent = `${wl >= 0 ? "+" : ""}${wl} HU`;
        if (wwOut) wwOut.textContent = `${ww} HU`;

        const low = wl - ww / 2;
        const high = wl + ww / 2;

        const data = offImg.data;
        for (let i = 0; i < N * N; i++) {
          const hu = ctHu[i];
          const norm = Math.max(0, Math.min(1, (hu - low) / Math.max(1, high - low)));
          const g = Math.round(norm * 255);
          const idx = i * 4;
          data[idx] = g;
          data[idx + 1] = g;
          data[idx + 2] = g;
          data[idx + 3] = 255;
        }
        offCtx.putImageData(offImg, 0, 0);

        ctx.drawImage(offscreen, sliceX, sliceY, sliceSize, sliceSize);
        ctx.strokeStyle = "rgba(120, 195, 205, 0.35)";
        ctx.strokeRect(sliceX, sliceY, sliceSize, sliceSize);

        // Hover crosshair & HU readout
        let probeHu = -740;
        let probeName = "肺野（カーソルで計測）";
        if (hoverNorm) {
          const ix = Math.max(0, Math.min(N - 1, Math.round(hoverNorm.ux * (N - 1))));
          const iy = Math.max(0, Math.min(N - 1, Math.round(hoverNorm.uy * (N - 1))));
          probeHu = ctHu[iy * N + ix];
          probeName = CT_TISSUE_LABELS[ctNames[iy * N + ix]];

          const cx = sliceX + hoverNorm.ux * sliceSize;
          const cy = sliceY + hoverNorm.uy * sliceSize;
          ctx.strokeStyle = "#36e2b0";
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.moveTo(cx - 9, cy);
          ctx.lineTo(cx + 9, cy);
          ctx.moveTo(cx, cy - 9);
          ctx.lineTo(cx, cy + 9);
          ctx.stroke();
        }

        if (m1Label) m1Label.textContent = "表示レンジ (HU)";
        if (m1Val) m1Val.textContent = `${Math.round(low)} 〜 ${Math.round(high)}`;
        if (m2Label) m2Label.textContent = "プローブ位置 HU";
        if (m2Val) m2Val.textContent = `${Math.round(probeHu)} HU`;
        if (m3Label) m3Label.textContent = "組織推定";
        if (m3Val) m3Val.textContent = probeName;

        // Right graph: HU -> Grayscale transfer curve
        const gx = sliceX + sliceSize + 28;
        const gw = width - gx - 20;
        const gy = 38;
        const gh = height - 86;

        ctx.fillStyle = "#d9ecf2";
        ctx.font = '600 11px "Noto Sans JP", sans-serif';
        ctx.fillText("CT値 → 輝度マッピング曲線", gx, 22);

        const xHu = (hu) => gx + ((hu + 1000) / 2200) * gw;
        const yGray = (g) => gy + (1 - g) * gh;

        // Window span shaded area
        const xLow = Math.max(gx, Math.min(gx + gw, xHu(low)));
        const xHigh = Math.max(gx, Math.min(gx + gw, xHu(high)));
        ctx.fillStyle = "rgba(54, 226, 176, 0.14)";
        ctx.fillRect(xLow, gy, Math.max(2, xHigh - xLow), gh);

        ctx.strokeStyle = "rgba(120,195,205,0.22)";
        ctx.strokeRect(gx, gy, gw, gh);

        // Transfer curve
        ctx.strokeStyle = "#36e2b0";
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(gx, yGray(0));
        ctx.lineTo(xLow, yGray(0));
        ctx.lineTo(xHigh, yGray(1));
        ctx.lineTo(gx + gw, yGray(1));
        ctx.stroke();

        // Tissue ticks
        [
          { hu: -740, label: "肺", color: "#67cbff" },
          { hu: 0, label: "水0", color: "#8ba8b5" },
          { hu: 50, label: "軟部", color: "#36e2b0" },
          { hu: 245, label: "造影", color: "#f7c244" },
          { hu: 900, label: "骨", color: "#ff6b7a" }
        ].forEach((tk) => {
          const x = xHu(tk.hu);
          ctx.strokeStyle = tk.color;
          ctx.setLineDash([3, 3]);
          ctx.beginPath();
          ctx.moveTo(x, gy);
          ctx.lineTo(x, gy + gh);
          ctx.stroke();
          ctx.setLineDash([]);
          ctx.fillStyle = tk.color;
          ctx.font = '500 9px "IBM Plex Mono", monospace';
          ctx.textAlign = "center";
          ctx.fillText(tk.label, x, gy + gh + 14);
        });
        ctx.textAlign = "left";
        ctx.fillStyle = "#8ba8b5";
        ctx.fillText("-1000 HU (黒)", gx, height - 10);
        ctx.textAlign = "right";
        ctx.fillText("+1200 HU (白)", gx + gw, height - 10);
        ctx.textAlign = "left";

        if (insightEl) {
          if (wl < -250) {
            insightEl.className = "lab-insight status-ok";
            insightEl.innerHTML = "<strong>肺野条件：</strong>WL を負の領域（−600 HU付近）に置くことで、含気肺の微細な血管や右肺のすりガラス影（GGO結節）が鮮明に描出されます。";
          } else if (wl > 250) {
            insightEl.className = "lab-insight status-ok";
            insightEl.innerHTML = "<strong>骨条件：</strong>高い WL と広い WW により、椎体・肋骨の皮質骨と海綿骨の構造が白飛びせずに観察できます。";
          } else {
            insightEl.className = "lab-insight";
            insightEl.innerHTML = "<strong>縦隔・軟部条件：</strong>WW を狭く（350 HU前後）絞ることで、心臓・筋組織（+50 HU）と皮下脂肪（−95 HU）・造影大動脈（+245 HU）のコントラストが際立ちます。画像上にカーソルを置くと任意点の HU 値を計測できます。";
          }
        }
      } else {
        // MRI Mode
        const tr = parseFloat(trSlider.value);
        const te = parseFloat(teSlider.value);
        if (trOut) trOut.textContent = `${tr} ms`;
        if (teOut) teOut.textContent = `${te} ms`;

        const signals = MRI_TISSUES.map((t) => mriSignal(t, tr, te));
        const maxSig = Math.max(0.25, ...signals.slice(1));

        const data = offImg.data;
        for (let i = 0; i < N * N; i++) {
          const tid = mriMap[i];
          const norm = Math.max(0, Math.min(1, signals[tid] / maxSig));
          const g = Math.round(norm * 255);
          const idx = i * 4;
          data[idx] = g;
          data[idx + 1] = g;
          data[idx + 2] = g;
          data[idx + 3] = 255;
        }
        offCtx.putImageData(offImg, 0, 0);

        ctx.drawImage(offscreen, sliceX, sliceY, sliceSize, sliceSize);
        ctx.strokeStyle = "rgba(120, 195, 205, 0.35)";
        ctx.strokeRect(sliceX, sliceY, sliceSize, sliceSize);

        let weightLabel = "中間コントラスト";
        if (tr <= 800 && te <= 30) weightLabel = "T1強調（T1WI）";
        else if (tr >= 2000 && te >= 70) weightLabel = "T2強調（T2WI）";
        else if (tr >= 2000 && te <= 30) weightLabel = "プロトン密度強調（PDWI）";

        if (m1Label) m1Label.textContent = "撮像コントラスト";
        if (m1Val) m1Val.textContent = weightLabel;
        if (m2Label) m2Label.textContent = "CSF 信号比";
        if (m2Val) m2Val.textContent = `${Math.round((signals[3] / maxSig) * 100)} %`;
        if (m3Label) m3Label.textContent = "浮腫病変 信号比";
        if (m3Val) m3Val.textContent = `${Math.round((signals[6] / maxSig) * 100)} %`;

        // Right panels: T1 recovery (top) & T2 decay (bottom)
        const gx = sliceX + sliceSize + 28;
        const gw = width - gx - 20;
        const p1Top = 34;
        const p1H = (height - 96) / 2;
        const p2Top = p1Top + p1H + 34;
        const p2H = p1H;

        const plotted = [1, 5, 4, 3, 6]; // Fat, WM, GM, CSF, Lesion

        // T1 Recovery graph (0..4500 ms)
        ctx.fillStyle = "#d9ecf2";
        ctx.font = '600 10px "Noto Sans JP", sans-serif';
        ctx.fillText("T1 縦磁化回復 Mz(t) = 1 − exp(−t/T1)", gx, p1Top - 8);
        ctx.strokeStyle = "rgba(120,195,205,0.2)";
        ctx.strokeRect(gx, p1Top, gw, p1H);

        plotted.forEach((tid) => {
          const ts = MRI_TISSUES[tid];
          ctx.strokeStyle = ts.color;
          ctx.lineWidth = 1.8;
          ctx.beginPath();
          for (let k = 0; k <= 80; k++) {
            const tMs = (k / 80) * 4500;
            const mz = 1 - Math.exp(-tMs / ts.t1);
            const x = gx + (tMs / 4500) * gw;
            const y = p1Top + (1 - mz) * p1H;
            if (k === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.stroke();
        });

        const xTr = gx + (tr / 4500) * gw;
        ctx.strokeStyle = "#ffffff";
        ctx.setLineDash([4, 3]);
        ctx.beginPath();
        ctx.moveTo(xTr, p1Top);
        ctx.lineTo(xTr, p1Top + p1H);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.font = '600 9px "IBM Plex Mono", monospace';
        const trLabel = `TR=${tr}`;
        const trW = ctx.measureText(trLabel).width + 8;
        const trX = Math.max(gx + 2, Math.min(gx + gw - trW - 2, xTr - trW / 2));
        ctx.fillStyle = "rgba(10, 22, 28, 0.92)";
        ctx.fillRect(trX, p1Top + p1H - 16, trW, 14);
        ctx.fillStyle = "#ffffff";
        ctx.fillText(trLabel, trX + 4, p1Top + p1H - 6);

        // T2 Decay graph (0..180 ms)
        ctx.fillStyle = "#d9ecf2";
        ctx.font = '600 10px "Noto Sans JP", sans-serif';
        ctx.fillText("T2 横磁化減衰 Mxy(t) = exp(−t/T2)", gx, p2Top - 8);
        ctx.strokeStyle = "rgba(120,195,205,0.2)";
        ctx.strokeRect(gx, p2Top, gw, p2H);

        plotted.forEach((tid) => {
          const ts = MRI_TISSUES[tid];
          ctx.strokeStyle = ts.color;
          ctx.lineWidth = 1.8;
          ctx.beginPath();
          for (let k = 0; k <= 80; k++) {
            const tMs = (k / 80) * 180;
            const mxy = Math.exp(-tMs / ts.t2);
            const x = gx + (tMs / 180) * gw;
            const y = p2Top + (1 - mxy) * p2H;
            if (k === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.stroke();
        });

        const xTe = gx + (Math.min(180, te) / 180) * gw;
        ctx.strokeStyle = "#ffffff";
        ctx.setLineDash([4, 3]);
        ctx.beginPath();
        ctx.moveTo(xTe, p2Top);
        ctx.lineTo(xTe, p2Top + p2H);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.font = '600 9px "IBM Plex Mono", monospace';
        const teLabel = `TE=${te}`;
        const teW = ctx.measureText(teLabel).width + 8;
        const teX = Math.max(gx + 2, Math.min(gx + gw - teW - 2, xTe + 4));
        ctx.fillStyle = "rgba(10, 22, 28, 0.92)";
        ctx.fillRect(teX, p2Top + 2, teW, 14);
        ctx.fillStyle = "#ffffff";
        ctx.fillText(teLabel, teX + 4, p2Top + 12);

        // Mini legend at bottom
        const legItems = [
          { t: "脂肪", c: "#f7c244" },
          { t: "白質", c: "#d9ecf2" },
          { t: "灰白質", c: "#36e2b0" },
          { t: "CSF", c: "#67cbff" },
          { t: "浮腫病変", c: "#ff6b7a" }
        ];
        let lx = gx;
        legItems.forEach((item) => {
          ctx.fillStyle = item.c;
          ctx.fillText(`●${item.t}`, lx, height - 10);
          lx += 48;
        });

        if (insightEl) {
          if (weightLabel.includes("T1")) {
            insightEl.className = "lab-insight status-ok";
            insightEl.innerHTML = "<strong>T1強調画像（短TR・短TE）：</strong>T1が短い脂肪・白質が高信号（白）、T1が長い脳脊髄液（CSF）や浮腫病変が低信号（黒）となり、解剖構造の把握に優れます。";
          } else if (weightLabel.includes("T2")) {
            insightEl.className = "lab-insight status-ok";
            insightEl.innerHTML = "<strong>T2強調画像（長TR・長TE）：</strong>水分を多く含み T2 減衰が遅い脳脊髄液（CSF）や左半球の浮腫性病変が高信号（白）として極めて明瞭に浮かび上がります。";
          } else {
            insightEl.className = "lab-insight";
            insightEl.innerHTML = "<strong>プロトン密度強調 / 中間設定：</strong>TR を長く TE を短くすると、T1・T2 の影響が抑えられ組織内の水素原子核密度（PD）を反映した画像になります。";
          }
        }
      }
    }

    canvas.addEventListener("mousemove", (ev) => {
      if (mode !== "ct") return;
      const rect = canvas.getBoundingClientRect();
      const sliceSize = Math.min(rect.height - 32, rect.width * 0.49);
      const sliceX = 18;
      const sliceY = (rect.height - sliceSize) / 2;
      const mx = ev.clientX - rect.left;
      const my = ev.clientY - rect.top;
      if (mx >= sliceX && mx <= sliceX + sliceSize && my >= sliceY && my <= sliceY + sliceSize) {
        hoverNorm = { ux: (mx - sliceX) / sliceSize, uy: (my - sliceY) / sliceSize };
      } else {
        hoverNorm = null;
      }
      draw();
    });

    canvas.addEventListener("mouseleave", () => {
      hoverNorm = null;
      draw();
    });

    tabBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        mode = btn.dataset.imgTab;
        tabBtns.forEach((b) => b.classList.toggle("is-active", b.dataset.imgTab === mode));
        if (ctPanel) ctPanel.hidden = mode !== "ct";
        if (mriPanel) mriPanel.hidden = mode !== "mri";
        draw();
      });
    });

    ctPresetBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        const map = {
          lung: { wl: -600, ww: 1500 },
          mediastinum: { wl: 40, ww: 350 },
          bone: { wl: 400, ww: 1800 },
          soft: { wl: 55, ww: 180 }
        };
        const p = map[btn.dataset.ctPreset];
        if (!p) return;
        wlSlider.value = p.wl;
        wwSlider.value = p.ww;
        ctPresetBtns.forEach((b) => b.classList.toggle("is-active", b === btn));
        draw();
      });
    });

    mriPresetBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        const map = {
          t1: { tr: 500, te: 15 },
          t2: { tr: 3500, te: 100 },
          pd: { tr: 3200, te: 15 }
        };
        const p = map[btn.dataset.mriPreset];
        if (!p) return;
        trSlider.value = p.tr;
        teSlider.value = p.te;
        mriPresetBtns.forEach((b) => b.classList.toggle("is-active", b === btn));
        draw();
      });
    });

    [wlSlider, wwSlider, trSlider, teSlider].forEach((el) => el && el.addEventListener("input", draw));
    window.addEventListener("resize", draw);
    draw();
  }

  /* ========================================================================
     6. CHAPTER 05 — MECHANICAL VENTILATOR (VCV / PCV) LUNG MECHANICS LAB
     ======================================================================== */
  function initVentilatorLab() {
    const canvas = document.getElementById("vent-canvas");
    if (!canvas) return;

    const modeBtns = document.querySelectorAll("[data-vent-mode]");
    const presetBtns = document.querySelectorAll("[data-vent-preset]");
    const cSlider = document.getElementById("vent-c");
    const rSlider = document.getElementById("vent-r");
    const targetSlider = document.getElementById("vent-target");
    const targetLabel = document.getElementById("vent-target-label");
    const peepSlider = document.getElementById("vent-peep");
    const rrSlider = document.getElementById("vent-rr");

    const cOut = document.getElementById("vent-c-val");
    const rOut = document.getElementById("vent-r-val");
    const targetOut = document.getElementById("vent-target-val");
    const peepOut = document.getElementById("vent-peep-val");
    const rrOut = document.getElementById("vent-rr-val");

    const pipMetric = document.getElementById("vent-metric-pip");
    const platMetric = document.getElementById("vent-metric-plat");
    const vtMetric = document.getElementById("vent-metric-vt");
    const tauMetric = document.getElementById("vent-metric-tau");
    const insightEl = document.getElementById("vent-insight");

    let ventMode = "vcv"; // vcv or pcv
    let animT = 0;

    function syncTargetControl() {
      if (ventMode === "vcv") {
        if (targetLabel) targetLabel.textContent = "設定一回換気量 VT";
        targetSlider.min = "250";
        targetSlider.max = "750";
        targetSlider.step = "10";
        targetSlider.value = "480";
      } else {
        if (targetLabel) targetLabel.textContent = "吸気駆動圧 ΔPinsp";
        targetSlider.min = "6";
        targetSlider.max = "26";
        targetSlider.step = "1";
        targetSlider.value = "14";
      }
    }

    function computeBreath(tInCycle, Ttot, C_L, R, target, PEEP) {
      const Ti = Math.min(1.15, Ttot * 0.34);
      const Tpause = ventMode === "vcv" ? 0.16 : 0;
      const Tflow = Math.max(0.4, Ti - Tpause);
      const tau = Math.max(0.08, R * C_L); // seconds

      let paw = PEEP;
      let flowLps = 0;
      let volL = 0;

      if (ventMode === "vcv") {
        const vtL = target / 1000;
        const inspFlow = vtL / Tflow;
        if (tInCycle < Tflow) {
          flowLps = inspFlow;
          volL = inspFlow * tInCycle;
          paw = volL / C_L + R * flowLps + PEEP;
        } else if (tInCycle < Ti) {
          // Inspiratory pause: flow = 0 -> reveals Plateau Pressure!
          flowLps = 0;
          volL = vtL;
          paw = volL / C_L + PEEP;
        } else {
          const te = tInCycle - Ti;
          volL = vtL * Math.exp(-te / tau);
          flowLps = -(volL / tau);
          paw = PEEP;
        }
      } else {
        // PCV: constant pressure (PEEP + target) during Ti; decelerating exponential flow
        const deltaP = target;
        const maxV = deltaP * C_L;
        if (tInCycle < Ti) {
          paw = PEEP + deltaP;
          volL = maxV * (1 - Math.exp(-tInCycle / tau));
          flowLps = (deltaP / R) * Math.exp(-tInCycle / tau);
        } else {
          const endV = maxV * (1 - Math.exp(-Ti / tau));
          const te = tInCycle - Ti;
          volL = endV * Math.exp(-te / tau);
          flowLps = -(volL / tau);
          paw = PEEP;
        }
      }
      return { paw, flowLpm: flowLps * 60, volMl: volL * 1000 };
    }

    function updateMetrics() {
      const C_ml = parseFloat(cSlider.value);
      const C_L = C_ml / 1000;
      const R = parseFloat(rSlider.value);
      const target = parseFloat(targetSlider.value);
      const PEEP = parseFloat(peepSlider.value);
      const RR = parseFloat(rrSlider.value);

      if (cOut) cOut.textContent = `${C_ml} mL/cmH₂O`;
      if (rOut) rOut.textContent = `${R} cmH₂O/(L/s)`;
      if (targetOut) targetOut.textContent = ventMode === "vcv" ? `${target} mL` : `+${target} cmH₂O`;
      if (peepOut) peepOut.textContent = `${PEEP} cmH₂O`;
      if (rrOut) rrOut.textContent = `${RR} 回/分`;

      const Ttot = 60 / RR;
      const Ti = Math.min(1.15, Ttot * 0.34);
      const Te = Ttot - Ti;
      const tau = R * C_L;

      let pip, plat, deliveredVt;
      if (ventMode === "vcv") {
        const Tflow = Math.max(0.4, Ti - 0.16);
        deliveredVt = target;
        const vtL = target / 1000;
        plat = vtL / C_L + PEEP;
        pip = plat + R * (vtL / Tflow);
      } else {
        pip = PEEP + target;
        deliveredVt = target * C_L * (1 - Math.exp(-Ti / Math.max(0.08, tau))) * 1000;
        plat = deliveredVt / 1000 / C_L + PEEP;
      }

      const autoPeepRisk = Te < 3 * tau;
      const baroRisk = plat > 30 || pip > 38;
      const mv = (deliveredVt * RR) / 1000;

      if (pipMetric) {
        pipMetric.textContent = `${pip.toFixed(1)} cmH₂O`;
        pipMetric.className = pip > 38 ? "lab-metric-val is-danger" : pip > 32 ? "lab-metric-val is-warn" : "lab-metric-val is-ok";
      }
      if (platMetric) {
        platMetric.textContent = `${plat.toFixed(1)} cmH₂O`;
        platMetric.className = plat > 30 ? "lab-metric-val is-danger" : "lab-metric-val is-info";
      }
      if (vtMetric) vtMetric.textContent = `${Math.round(deliveredVt)} mL (${mv.toFixed(1)} L/m)`;
      if (tauMetric) {
        tauMetric.textContent = `${tau.toFixed(2)} s`;
        tauMetric.className = autoPeepRisk ? "lab-metric-val is-warn" : "lab-metric-val is-ok";
      }

      if (insightEl) {
        if (baroRisk) {
          insightEl.className = "lab-insight status-danger";
          insightEl.innerHTML = `<strong>圧外傷アラート（PIP ${pip.toFixed(1)} / Pplat ${plat.toFixed(1)} cmH₂O）：</strong>肺保護換気の目安（Pplat ≤ 30 cmH₂O）を超過しています。一回換気量 VT の減量や PCV への切替を検討します。`;
        } else if (autoPeepRisk) {
          insightEl.className = "lab-insight status-warn";
          insightEl.innerHTML = `<strong>Auto-PEEP（呼気不完全）リスク：</strong>時定数 τ = R×C = ${tau.toFixed(2)} 秒 に対し呼気時間 Te = ${Te.toFixed(2)} 秒（3τ = ${(3 * tau).toFixed(2)} 秒未満）のため、呼気流量がゼロに戻る前に次の吸気が始まります。`;
        } else {
          insightEl.className = "lab-insight status-ok";
          insightEl.innerHTML = `<strong>安定換気（${ventMode.toUpperCase()} / ΔP = ${(plat - PEEP).toFixed(1)} cmH₂O）：</strong>${ventMode === "vcv" ? "吸気終末ポーズの段差（PIP − Pplat = " + (pip - plat).toFixed(1) + " cmH₂O）が気道抵抗成分 R・V̇ を示します。" : "PCVでは気道内圧が矩形波となり、吸気流量が時定数 τ に従って指数減衰します。"}`;
        }
      }
    }

    modeBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        ventMode = btn.dataset.ventMode;
        modeBtns.forEach((b) => b.classList.toggle("is-active", b.dataset.ventMode === ventMode));
        syncTargetControl();
        updateMetrics();
      });
    });

    presetBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        const presets = {
          normal: { c: 60, r: 5, peep: 5, rr: 14 },
          ards: { c: 25, r: 7, peep: 10, rr: 20 },
          asthma: { c: 60, r: 22, peep: 5, rr: 16 },
          copd: { c: 90, r: 16, peep: 6, rr: 16 }
        };
        const p = presets[btn.dataset.ventPreset];
        if (!p) return;
        cSlider.value = p.c;
        rSlider.value = p.r;
        peepSlider.value = p.peep;
        rrSlider.value = p.rr;
        presetBtns.forEach((b) => b.classList.toggle("is-active", b === btn));
        updateMetrics();
      });
    });

    [cSlider, rSlider, targetSlider, peepSlider, rrSlider].forEach(
      (el) => el && el.addEventListener("input", updateMetrics)
    );
    syncTargetControl();
    updateMetrics();

    let lastTs = performance.now();
    function animate(now) {
      const dt = Math.min(0.05, (now - lastTs) / 1000);
      lastTs = now;
      animT += dt;

      const { ctx, width, height } = setupHiDPICanvas(canvas);
      ctx.fillStyle = "#0a161c";
      ctx.fillRect(0, 0, width, height);

      const C_L = parseFloat(cSlider.value) / 1000;
      const R = parseFloat(rSlider.value);
      const target = parseFloat(targetSlider.value);
      const PEEP = parseFloat(peepSlider.value);
      const RR = parseFloat(rrSlider.value);
      const Ttot = 60 / RR;

      const spanSec = 9.0;
      const padL = 46;
      const padR = 14;
      const plotW = width - padL - padR;

      const panels = [
        { title: "気道内圧 Paw (cmH₂O)", color: "#f7c244", min: 0, max: 50, top: 14, h: height * 0.27, key: "paw" },
        { title: "気道流量 Flow (L/min)", color: "#36e2b0", min: -75, max: 95, top: height * 0.37, h: height * 0.27, key: "flowLpm" },
        { title: "換気量 Volume (mL)", color: "#67cbff", min: 0, max: 850, top: height * 0.70, h: height * 0.24, key: "volMl" }
      ];

      panels.forEach((pan) => {
        // Box & zero line
        ctx.strokeStyle = "rgba(120,195,205,0.14)";
        ctx.lineWidth = 1;
        ctx.strokeRect(padL, pan.top, plotW, pan.h);

        const yVal = (v) => {
          const clamped = Math.max(pan.min, Math.min(pan.max, v));
          return pan.top + (1 - (clamped - pan.min) / (pan.max - pan.min)) * pan.h;
        };

        if (pan.min < 0) {
          const zy = yVal(0);
          ctx.strokeStyle = "rgba(255,255,255,0.2)";
          ctx.beginPath();
          ctx.moveTo(padL, zy);
          ctx.lineTo(padL + plotW, zy);
          ctx.stroke();
        }

        // 30 cmH2O lung protective reference line on Paw
        if (pan.key === "paw") {
          const y30 = yVal(30);
          ctx.strokeStyle = "rgba(255, 107, 122, 0.45)";
          ctx.setLineDash([4, 3]);
          ctx.beginPath();
          ctx.moveTo(padL, y30);
          ctx.lineTo(padL + plotW, y30);
          ctx.stroke();
          ctx.setLineDash([]);
          ctx.fillStyle = "#ff6b7a";
          ctx.font = '500 9px "IBM Plex Mono", monospace';
          ctx.fillText("30上限", padL + plotW - 36, y30 - 3);
        }

        // Y-axis ticks
        ctx.fillStyle = "#8ba8b5";
        ctx.font = '500 9px "IBM Plex Mono", monospace';
        ctx.textAlign = "right";
        ctx.fillText(String(pan.max), padL - 5, pan.top + 9);
        ctx.fillText(String(pan.min), padL - 5, pan.top + pan.h);
        ctx.textAlign = "left";

        // Waveform
        ctx.strokeStyle = pan.color;
        ctx.lineWidth = 2;
        ctx.beginPath();
        for (let px = 0; px <= plotW; px += 2) {
          const sec = animT - spanSec + (px / plotW) * spanSec;
          const tCycle = ((sec % Ttot) + Ttot) % Ttot;
          const b = computeBreath(tCycle, Ttot, C_L, R, target, PEEP);
          const y = yVal(b[pan.key]);
          if (px === 0) ctx.moveTo(padL + px, y);
          else ctx.lineTo(padL + px, y);
        }
        ctx.stroke();

        // Crisp title badge drawn cleanly on top
        ctx.font = '600 10px "IBM Plex Mono", monospace';
        const titleW = ctx.measureText(pan.title).width + 10;
        ctx.fillStyle = "rgba(10, 22, 28, 0.88)";
        ctx.fillRect(padL + 3, pan.top + 2, titleW, 14);
        ctx.fillStyle = pan.color;
        ctx.fillText(pan.title, padL + 8, pan.top + 12);
      });

      requestAnimationFrame(animate);
    }

    requestAnimationFrame(animate);
  }

  /* ========================================================================
     7. CHAPTER 06 — MEDICAL ELECTRICAL SAFETY (MACRO / MICROSHOCK LAB)
     ======================================================================== */
  function initElectricalSafetyLab() {
    const canvas = document.getElementById("safety-canvas");
    if (!canvas) return;

    const partBtns = document.querySelectorAll("[data-safety-part]");
    const routeBtns = document.querySelectorAll("[data-safety-route]");
    const peCheck = document.getElementById("safety-pe");
    const skinSlider = document.getElementById("safety-skin");
    const skinOut = document.getElementById("safety-skin-val");

    const curMetric = document.getElementById("safety-metric-cur");
    const limitMetric = document.getElementById("safety-metric-limit");
    const judgeMetric = document.getElementById("safety-metric-judge");
    const insightEl = document.getElementById("safety-insight");

    let partType = "cf"; // b, bf, cf
    let route = "micro"; // macro, micro
    let animPhase = 0;

    function computeSafety() {
      const peIntact = peCheck.checked;
      const skinKohm = parseFloat(skinSlider.value); // 1..15 kOhm
      const bodyR = route === "micro" ? 500 : skinKohm * 1000 + 500; // Ohms

      // Equivalent source leakage voltage & internal impedance per JIS T 0601-1 design
      // B/BF: floating/grounded patient circuit; CF: ultra-low stray capacitance (~50 pF)
      let rawCurrentUa;
      if (partType === "cf") {
        rawCurrentUa = peIntact ? 4.2 : 26.0;
      } else if (partType === "bf") {
        rawCurrentUa = peIntact ? 28.0 : 185.0;
      } else {
        // B-type non-floating
        rawCurrentUa = peIntact ? 65.0 : 620.0;
      }

      // Scale slightly by patient pathway impedance (higher skin resistance reduces current)
      const zScale = route === "micro" ? 1.15 : 1500 / (bodyR + 1000);
      const patientUa = Math.max(1.2, rawCurrentUa * zScale);

      // JIS T 0601-1 patient leakage limit (normal vs single fault)
      const limitUa = partType === "cf" ? (peIntact ? 10 : 50) : peIntact ? 100 : 500;
      const vfThresholdUa = route === "micro" ? 100 : 100000; // 100 uA vs 100 mA

      const isDanger = patientUa >= vfThresholdUa || patientUa > limitUa;
      const isWarn = !isDanger && (!peIntact || (route === "micro" && partType !== "cf"));

      return { peIntact, skinKohm, patientUa, limitUa, vfThresholdUa, isDanger, isWarn };
    }

    function updateUi() {
      const s = computeSafety();
      if (skinOut) skinOut.textContent = route === "micro" ? "0.5 kΩ (心臓直接)" : `${s.skinKohm.toFixed(1)} kΩ`;
      if (curMetric) {
        curMetric.textContent = s.patientUa >= 1000 ? `${(s.patientUa / 1000).toFixed(2)} mA` : `${s.patientUa.toFixed(1)} μA`;
        curMetric.className = s.isDanger ? "lab-metric-val is-danger" : s.isWarn ? "lab-metric-val is-warn" : "lab-metric-val is-ok";
      }
      if (limitMetric) limitMetric.textContent = `≤ ${s.limitUa} μA`;
      if (judgeMetric) {
        if (s.isDanger) {
          judgeMetric.textContent = "危険（心室細動／規格超過）";
          judgeMetric.className = "lab-metric-val is-danger";
        } else if (s.isWarn) {
          judgeMetric.textContent = "注意（単一故障／適用不適合）";
          judgeMetric.className = "lab-metric-val is-warn";
        } else {
          judgeMetric.textContent = "適合（JIS T 0601-1 安全）";
          judgeMetric.className = "lab-metric-val is-ok";
        }
      }

      if (insightEl) {
        if (s.isDanger) {
          insightEl.className = "lab-insight status-danger";
          insightEl.innerHTML = `<strong>電撃危険（${s.patientUa.toFixed(1)} μA）：</strong>${route === "micro" ? "心臓直接経路ではわずか 100 μA でミクロショック心室細動が起こります！保護接地の維持と CF形装着部の使用が絶対条件です。" : "保護接地線断線により漏れ電流が患者へ迂回し、安全基準を超過しています。"}`;
        } else if (s.isWarn) {
          insightEl.className = "lab-insight status-warn";
          insightEl.innerHTML = `<strong>警戒状態（${s.patientUa.toFixed(1)} μA）：</strong>${route === "micro" && partType !== "cf" ? "心臓への直接適用には B/BF形ではなく必ず CF形装着部（正常時 10 μA 以下）を使用してください。" : "保護接地が断線した単一故障状態です。CF形フローティング絶縁で致命流は抑えていますが直ちに点検が必要です。"}`;
        } else {
          insightEl.className = "lab-insight status-ok";
          insightEl.innerHTML = `<strong>安全適合（${partType.toUpperCase()}形・正常接地）：</strong>漏れ電流の大部分は低抵抗（≤ 0.1 Ω）の保護接地線へ逃げ、フローティング絶縁により患者漏れ電流は ${s.patientUa.toFixed(1)} μA に抑えられています。`;
        }
      }
    }

    partBtns.forEach((b) => {
      b.addEventListener("click", () => {
        partType = b.dataset.safetyPart;
        partBtns.forEach((x) => x.classList.toggle("is-active", x === b));
        updateUi();
      });
    });

    routeBtns.forEach((b) => {
      b.addEventListener("click", () => {
        route = b.dataset.safetyRoute;
        routeBtns.forEach((x) => x.classList.toggle("is-active", x === b));
        skinSlider.disabled = route === "micro";
        updateUi();
      });
    });

    [peCheck, skinSlider].forEach((el) => el && el.addEventListener("input", updateUi));
    skinSlider.disabled = route === "micro";
    updateUi();

    let lastTs = performance.now();
    function animate(now) {
      const dt = Math.min(0.05, (now - lastTs) / 1000);
      lastTs = now;
      animPhase += dt;

      const s = computeSafety();
      const { ctx, width, height } = setupHiDPICanvas(canvas);
      ctx.fillStyle = "#0a161c";
      ctx.fillRect(0, 0, width, height);

      // Top diagram: Mains -> ME Equipment -> PE & Patient
      const boxY = 38;
      const boxH = 88;
      const bx1 = 22;
      const bw1 = width * 0.21;
      const bx2 = bx1 + bw1 + 26;
      const bw2 = width * 0.30;
      const bx3 = bx2 + bw2 + 30;
      const bw3 = width - bx3 - 22;

      // Box 1: AC 100V Mains
      ctx.fillStyle = "#132630";
      ctx.strokeStyle = "rgba(120,195,205,0.35)";
      ctx.lineWidth = 1.5;
      ctx.fillRect(bx1, boxY, bw1, boxH);
      ctx.strokeRect(bx1, boxY, bw1, boxH);
      ctx.fillStyle = "#d9ecf2";
      ctx.font = '700 11px "Noto Sans JP", sans-serif';
      ctx.fillText("医用電源", bx1 + 10, boxY + 24);
      ctx.fillStyle = "#8ba8b5";
      ctx.font = '500 10px "IBM Plex Mono", monospace';
      ctx.fillText("AC 100V", bx1 + 10, boxY + 46);
      ctx.fillText("50/60 Hz", bx1 + 10, boxY + 64);

      // Box 2: ME Device
      ctx.fillStyle = "#132630";
      ctx.strokeStyle = partType === "cf" ? "#36e2b0" : "#67cbff";
      ctx.fillRect(bx2, boxY, bw2, boxH);
      ctx.strokeRect(bx2, boxY, bw2, boxH);
      ctx.fillStyle = "#d9ecf2";
      ctx.font = '700 11px "Noto Sans JP", sans-serif';
      ctx.fillText(`ME機器（${partType.toUpperCase()}形）`, bx2 + 10, boxY + 24);
      ctx.fillStyle = "#8ba8b5";
      ctx.font = '500 10px "IBM Plex Mono", monospace';
      ctx.fillText(partType === "b" ? "患者回路: 接地系" : "患者回路: F形絶縁", bx2 + 10, boxY + 46);
      ctx.fillText(`限度: ≤ ${s.limitUa} μA`, bx2 + 10, boxY + 66);

      // Box 3: Patient
      ctx.fillStyle = s.isDanger ? "rgba(224, 59, 75, 0.22)" : "#132630";
      ctx.strokeStyle = s.isDanger ? "#ff6b7a" : "#36e2b0";
      ctx.fillRect(bx3, boxY, bw3, boxH);
      ctx.strokeRect(bx3, boxY, bw3, boxH);
      ctx.fillStyle = "#ffffff";
      ctx.font = '700 11px "Noto Sans JP", sans-serif';
      ctx.fillText(route === "micro" ? "患者（心臓直接）" : "患者（体表面）", bx3 + 10, boxY + 24);
      ctx.fillStyle = s.isDanger ? "#ff6b7a" : "#36e2b0";
      ctx.font = '700 12px "IBM Plex Mono", monospace';
      ctx.fillText(`${s.patientUa.toFixed(1)} μA`, bx3 + 10, boxY + 50);
      ctx.fillStyle = "#8ba8b5";
      ctx.font = '500 10px "IBM Plex Mono", monospace';
      ctx.fillText(route === "micro" ? "VF閾値 100 μA" : "VF閾値 100 mA", bx3 + 10, boxY + 70);

      // Connection: Mains -> Device
      ctx.strokeStyle = "#f7c244";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(bx1 + bw1, boxY + 34);
      ctx.lineTo(bx2, boxY + 34);
      ctx.moveTo(bx1 + bw1, boxY + 58);
      ctx.lineTo(bx2, boxY + 58);
      ctx.stroke();

      // Connection: Device -> Patient (animated current pulses)
      const patWireY = boxY + 44;
      ctx.strokeStyle = s.isDanger ? "#ff6b7a" : "#36e2b0";
      ctx.lineWidth = s.isDanger ? 3 : 2;
      ctx.beginPath();
      ctx.moveTo(bx2 + bw2, patWireY);
      ctx.lineTo(bx3, patWireY);
      ctx.stroke();

      const speed = Math.min(4.5, 0.6 + Math.log10(s.patientUa + 1) * 1.2);
      const dotPos = ((animPhase * speed) % 1) * (bx3 - (bx2 + bw2));
      ctx.fillStyle = s.isDanger ? "#ff6b7a" : "#36e2b0";
      ctx.beginPath();
      ctx.arc(bx2 + bw2 + dotPos, patWireY, s.isDanger ? 4.2 : 3, 0, Math.PI * 2);
      ctx.fill();

      // Protective Earth (PE) Wire under ME device
      const peX = bx2 + bw2 * 0.5;
      const gndY = boxY + boxH + 42;
      ctx.strokeStyle = s.peIntact ? "#36e2b0" : "#ff6b7a";
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(peX, boxY + boxH);
      if (s.peIntact) {
        ctx.lineTo(peX, gndY);
      } else {
        ctx.lineTo(peX, boxY + boxH + 14);
        ctx.moveTo(peX, boxY + boxH + 28);
        ctx.lineTo(peX, gndY);
      }
      ctx.stroke();

      // Ground symbol
      ctx.strokeStyle = "#8ba8b5";
      ctx.beginPath();
      ctx.moveTo(peX - 14, gndY);
      ctx.lineTo(peX + 14, gndY);
      ctx.moveTo(peX - 9, gndY + 5);
      ctx.lineTo(peX + 9, gndY + 5);
      ctx.moveTo(peX - 4, gndY + 10);
      ctx.lineTo(peX + 4, gndY + 10);
      ctx.stroke();

      ctx.fillStyle = s.peIntact ? "#36e2b0" : "#ff6b7a";
      ctx.font = '600 10px "Noto Sans JP", sans-serif';
      ctx.fillText(s.peIntact ? "保護接地 OK (≤0.1Ω)" : "✕ 接地線断線（単一故障）", peX + 18, boxY + boxH + 24);

      // Bottom: Logarithmic Physiological Current Scale (1 uA -> 100,000 uA = 100 mA)
      const barX = 24;
      const barW = width - 48;
      const barY = height - 86;
      const barH = 26;

      ctx.fillStyle = "#d9ecf2";
      ctx.font = '600 11px "Noto Sans JP", sans-serif';
      ctx.fillText("電撃の生理的影響スケール（対数：1 μA 〜 100 mA）", barX, barY - 12);

      // Gradient bar segments: Safe -> CF Limit -> Microshock VF -> Macroshock Perception -> Macro VF
      const zones = [
        { from: 0, to: 1, color: "#1d8c6e" },    // 1..10 uA (CF Safe)
        { from: 1, to: 2, color: "#2b7ca8" },    // 10..100 uA (BF Safe)
        { from: 2, to: 3, color: "#d99226" },    // 100 uA..1 mA (Microshock VF zone!)
        { from: 3, to: 4, color: "#d95b38" },    // 1..10 mA (Perception / Let-go)
        { from: 4, to: 5.2, color: "#c92a3d" }   // 10..150 mA (Macroshock VF)
      ];
      const maxLog = 5.2;
      zones.forEach((z) => {
        const x0 = barX + (z.from / maxLog) * barW;
        const x1 = barX + (z.to / maxLog) * barW;
        ctx.fillStyle = z.color;
        ctx.fillRect(x0, barY, x1 - x0, barH);
      });

      // Ticks
      const ticks = [
        { log: 0, label: "1μA" },
        { log: 1, label: "10μA(CF)" },
        { log: 2, label: "100μA(ミクロVF)" },
        { log: 3, label: "1mA(感知)" },
        { log: 4, label: "10mA(離脱)" },
        { log: 5, label: "100mA(マクロVF)" }
      ];
      ctx.font = '500 9px "IBM Plex Mono", monospace';
      ctx.textAlign = "center";
      ticks.forEach((tk) => {
        const tx = barX + (tk.log / maxLog) * barW;
        ctx.strokeStyle = "rgba(255,255,255,0.5)";
        ctx.beginPath();
        ctx.moveTo(tx, barY);
        ctx.lineTo(tx, barY + barH + 4);
        ctx.stroke();
        ctx.fillStyle = "#b8ced8";
        ctx.fillText(tk.label, Math.max(barX + 18, Math.min(barX + barW - 32, tx)), barY + barH + 17);
      });

      // Pointer for current patient leakage
      const curLog = Math.max(0, Math.min(maxLog, Math.log10(Math.max(1, s.patientUa))));
      const px = barX + (curLog / maxLog) * barW;
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.moveTo(px, barY - 2);
      ctx.lineTo(px - 6, barY - 10);
      ctx.lineTo(px + 6, barY - 10);
      ctx.closePath();
      ctx.fill();
      ctx.fillRect(px - 1.5, barY, 3, barH);
      ctx.textAlign = "left";

      requestAnimationFrame(animate);
    }

    requestAnimationFrame(animate);
  }

  /* ========================================================================
     8. CHAPTER 07 — HEMODYNAMICS & HAGEN-POISEUILLE STENOSIS LAB
     ======================================================================== */
  function initHemodynamicsLab() {
    const canvas = document.getElementById("hemo-canvas");
    if (!canvas) return;

    const stenSlider = document.getElementById("hemo-stenosis");
    const viscSlider = document.getElementById("hemo-visc");
    const dpSlider = document.getElementById("hemo-dp");

    const stenOut = document.getElementById("hemo-stenosis-val");
    const viscOut = document.getElementById("hemo-visc-val");
    const dpOut = document.getElementById("hemo-dp-val");

    const flowMetric = document.getElementById("hemo-metric-flow");
    const resMetric = document.getElementById("hemo-metric-res");
    const reMetric = document.getElementById("hemo-metric-re");
    const insightEl = document.getElementById("hemo-insight");

    // Particle pool for flowing red blood cells
    const particles = Array.from({ length: 78 }, () => ({
      x: Math.random(),
      yNorm: (Math.random() - 0.5) * 1.78, // -0.89 .. +0.89
      jitter: Math.random() * Math.PI * 2
    }));

    function getParams() {
      const stenosisPct = parseFloat(stenSlider.value); // 0..70% radius reduction
      const rRatio = 1 - stenosisPct / 100;
      const visc = parseFloat(viscSlider.value); // 2.0..6.5 mPa*s (ref 3.5)
      const dp = parseFloat(dpSlider.value); // 20..120 mmHg (ref 60)

      // Poiseuille: Q ∝ ΔP r⁴ / η, R ∝ η / r⁴
      const relRes = (visc / 3.5) / Math.pow(rRatio, 4);
      const relFlow = (dp / 60) / relRes;
      // Local jet velocity at stenosis throat scales with Q / r² (or driven flow speed)
      const jetVelocityRatio = Math.min(8, (dp / 60) * (3.5 / visc) * (1 / Math.max(0.18, rRatio * rRatio)));
      // Representative Reynolds number in an artery (normal ~ 550)
      const reynolds = 550 * (dp / 60) * (3.5 / visc) * (1 / Math.max(0.22, rRatio * rRatio));
      return { stenosisPct, rRatio, visc, dp, relRes, relFlow, jetVelocityRatio, reynolds };
    }

    function updateUi() {
      const p = getParams();
      if (stenOut) stenOut.textContent = `${p.stenosisPct.toFixed(0)} %（半径比 ${(p.rRatio * 100).toFixed(0)}%）`;
      if (viscOut) viscOut.textContent = `${p.visc.toFixed(1)} mPa·s`;
      if (dpOut) dpOut.textContent = `${p.dp.toFixed(0)} mmHg`;

      if (flowMetric) {
        flowMetric.textContent = `${(p.relFlow * 100).toFixed(1)} %`;
        flowMetric.className = p.relFlow < 0.25 ? "lab-metric-val is-danger" : p.relFlow < 0.6 ? "lab-metric-val is-warn" : "lab-metric-val is-ok";
      }
      if (resMetric) resMetric.textContent = `${p.relRes.toFixed(1)} ×`;
      if (reMetric) {
        reMetric.textContent = `Re ≈ ${Math.round(p.reynolds)}`;
        reMetric.className = p.reynolds > 2100 ? "lab-metric-val is-danger" : p.reynolds > 1400 ? "lab-metric-val is-warn" : "lab-metric-val is-info";
      }

      if (insightEl) {
        if (p.stenosisPct >= 50) {
          insightEl.className = "lab-insight status-danger";
          insightEl.innerHTML = `<strong>半径の4乗則（r⁴）の脅威：</strong>内径が ${p.stenosisPct}% 狭窄すると流体抵抗は <strong>${p.relRes.toFixed(1)} 倍</strong> に跳ね上がり、血流量は <strong>${(p.relFlow * 100).toFixed(1)}%</strong> へ激減します。狭窄部後流ではレイノルズ数（Re ≈ ${Math.round(p.reynolds)}）が上昇し乱流・血管雑音が生じやすくなります。`;
        } else if (p.stenosisPct >= 25) {
          insightEl.className = "lab-insight status-warn";
          insightEl.innerHTML = `<strong>中等度狭窄（${p.stenosisPct}%）：</strong>見た目の狭窄以上に抵抗が ${p.relRes.toFixed(1)} 倍へ増加し、流量が ${(p.relFlow * 100).toFixed(1)}% に落ち込んでいます。`;
        } else {
          insightEl.className = "lab-insight status-ok";
          insightEl.innerHTML = `<strong>正常層流（放物線流速プロファイル）：</strong>血管壁付近では粘性により流速ゼロ、中心軸で最大流速となる放物線分布（ハーゲン・ポアズイユ流）を形成しています。`;
        }
      }
    }

    [stenSlider, viscSlider, dpSlider].forEach((el) => el && el.addEventListener("input", updateUi));
    updateUi();

    let lastTs = performance.now();
    function animate(now) {
      const dt = Math.min(0.05, (now - lastTs) / 1000);
      lastTs = now;

      const p = getParams();
      const { ctx, width, height } = setupHiDPICanvas(canvas);
      ctx.fillStyle = "#0a161c";
      ctx.fillRect(0, 0, width, height);

      const midY = height * 0.50;
      const halfR = height * 0.31;

      function radiusAt(nx) {
        // Smooth atherosclerotic plaque centered at nx = 0.5
        const bump = Math.exp(-Math.pow((nx - 0.5) / 0.14, 2));
        return halfR * (1 - (p.stenosisPct / 100) * bump);
      }

      // Draw arterial lumen
      ctx.fillStyle = "rgba(210, 42, 62, 0.22)";
      ctx.beginPath();
      for (let i = 0; i <= 100; i++) {
        const nx = i / 100;
        const x = nx * width;
        const y = midY - radiusAt(nx);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      for (let i = 100; i >= 0; i--) {
        const nx = i / 100;
        const x = nx * width;
        const y = midY + radiusAt(nx);
        ctx.lineTo(x, y);
      }
      ctx.closePath();
      ctx.fill();

      // Draw plaque highlight if stenotic
      if (p.stenosisPct > 2) {
        ctx.fillStyle = "rgba(247, 194, 68, 0.42)";
        [ -1, 1 ].forEach((sign) => {
          ctx.beginPath();
          ctx.moveTo(width * 0.22, midY + sign * halfR);
          for (let i = 22; i <= 78; i++) {
            const nx = i / 100;
            ctx.lineTo(nx * width, midY + sign * radiusAt(nx));
          }
          ctx.lineTo(width * 0.78, midY + sign * halfR);
          ctx.closePath();
          ctx.fill();
        });
      }

      // Outer vessel walls
      ctx.strokeStyle = "#ff6b7a";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(0, midY - halfR);
      ctx.lineTo(width, midY - halfR);
      ctx.moveTo(0, midY + halfR);
      ctx.lineTo(width, midY + halfR);
      ctx.stroke();

      // Inner lumen boundary
      ctx.strokeStyle = "rgba(255, 165, 174, 0.7)";
      ctx.lineWidth = 1.5;
      [-1, 1].forEach((sign) => {
        ctx.beginPath();
        for (let i = 0; i <= 100; i++) {
          const nx = i / 100;
          const x = nx * width;
          const y = midY + sign * radiusAt(nx);
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      });

      // Parabolic velocity profile arrow overlay at inlet (nx = 0.14)
      const px0 = width * 0.14;
      const rIn = radiusAt(0.14);
      ctx.strokeStyle = "rgba(54, 226, 176, 0.75)";
      ctx.lineWidth = 1.6;
      for (let k = -3; k <= 3; k++) {
        const yn = k / 3.6;
        const vy = midY + yn * rIn;
        const len = Math.max(8, (1 - yn * yn) * Math.min(72, 48 * Math.pow(p.relFlow, 0.45)));
        ctx.beginPath();
        ctx.moveTo(px0, vy);
        ctx.lineTo(px0 + len, vy);
        ctx.stroke();
      }

      // Animate Red Blood Cells
      const isTurbulent = p.reynolds > 2100;
      const baseSpeed = 0.10 + Math.min(0.45, p.relFlow * 0.24);
      particles.forEach((pt) => {
        const localR = radiusAt(pt.x);
        const areaBoost = Math.pow(halfR / Math.max(8, localR), 1.6);
        const parabolic = Math.max(0.18, 1 - pt.yNorm * pt.yNorm * 0.82);
        pt.x += dt * baseSpeed * parabolic * Math.min(4.0, areaBoost);
        if (pt.x > 1.02) {
          pt.x = -0.02;
          pt.yNorm = (Math.random() - 0.5) * 1.78;
        }

        // Downstream eddy turbulence when Re is high
        let eddyOffset = 0;
        if (isTurbulent && pt.x > 0.52 && pt.x < 0.88) {
          eddyOffset = Math.sin(now * 0.015 + pt.jitter + pt.x * 24) * 12;
        }

        const rx = pt.x * width;
        const ry = midY + pt.yNorm * (localR - 5) + eddyOffset;
        ctx.fillStyle = isTurbulent && pt.x > 0.52 ? "#f7c244" : "#ff5266";
        ctx.beginPath();
        ctx.ellipse(rx, Math.max(midY - localR + 4, Math.min(midY + localR - 4, ry)), 5.5, 3.2, 0, 0, Math.PI * 2);
        ctx.fill();
      });

      // Labels
      ctx.font = '600 10px "IBM Plex Mono", monospace';
      ctx.fillStyle = "#36e2b0";
      ctx.fillText("層流プロファイル v(r)", 14, 18);
      ctx.fillStyle = "#f7c244";
      ctx.textAlign = "center";
      ctx.fillText(p.stenosisPct > 5 ? `狭窄部（プラーク ${p.stenosisPct}%）` : "正常血管内腔", width * 0.5, 18);
      ctx.fillStyle = isTurbulent ? "#ff6b7a" : "#8ba8b5";
      ctx.textAlign = "right";
      ctx.fillText(isTurbulent ? "乱流・血管雑音発生領域" : "定常層流領域", width - 14, 18);
      ctx.textAlign = "left";

      requestAnimationFrame(animate);
    }

    requestAnimationFrame(animate);
  }

  window.initBiomedicalLabs = function () {
    initHeroMonitor();
    initActionPotentialLab();
    initBiosignalFilterLab();
    initPulseOximeterLab();
    initImagingLab();
    initVentilatorLab();
    initElectricalSafetyLab();
    initHemodynamicsLab();
  };
})();
