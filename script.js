/**
 * ==========================================================================
 * HAPPY BIRTHDAY ANH PHẠM NGỌC HOÀNG — GIÁM ĐỐC ĐƠN VỊ FHM.ADG
 * Interactive AI Copilot, Web Audio Synth, Fireworks/Confetti & 3D Hologram
 * ==========================================================================
 */

(() => {
  "use strict";

  /* ------------------------------------------------------------------------
   * 1. HỆ THỐNG ÂM THANH: PHÁT FILE "Happy Birthday Remix.mp3" TRONG THƯ MỤC
   *    + Hiệu ứng âm thanh tương tác nhẹ khi chạm nút / bắn pháo hoa
   * ------------------------------------------------------------------------ */
  class BirthdayAudioEngine {
    constructor(audioEl) {
      this.audioEl = audioEl;
      this.ctx = null;
      this.isPlaying = false;

      if (this.audioEl) {
        this.audioEl.volume = 1.0;
        this.audioEl.loop = true;

        this.audioEl.addEventListener("play", () => {
          this.isPlaying = true;
          if (typeof syncMusicButtonUI === "function") {
            syncMusicButtonUI(true);
          }
        });

        this.audioEl.addEventListener("pause", () => {
          this.isPlaying = false;
          if (typeof syncMusicButtonUI === "function") {
            syncMusicButtonUI(false);
          }
        });
      }
    }

    initSfx() {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (AudioCtx) {
          this.ctx = new AudioCtx();
        }
      }
      if (this.ctx && this.ctx.state === "suspended") {
        this.ctx.resume();
      }
    }

    playShortTone(freq, startTime, duration, volume = 0.08, type = "triangle") {
      if (!this.ctx) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, startTime);
      gain.gain.setValueAtTime(0.0001, startTime);
      gain.gain.exponentialRampToValueAtTime(volume, startTime + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(startTime);
      osc.stop(startTime + duration + 0.02);
    }

    playPopSound() {
      this.initSfx();
      if (!this.ctx) return;
      const now = this.ctx.currentTime;
      this.playShortTone(659.25, now, 0.08, 0.06, "sine");
      this.playShortTone(987.77, now + 0.045, 0.11, 0.06, "triangle");
    }

    playCelebrationFanfare() {
      this.initSfx();
      if (!this.ctx) return;
      const now = this.ctx.currentTime;
      const chord = [523.25, 659.25, 783.99, 1046.5];
      chord.forEach((f, idx) => {
        this.playShortTone(f, now + idx * 0.05, 0.3, 0.07, "triangle");
      });
    }

    startMelody() {
      if (!this.audioEl) return;
      const playPromise = this.audioEl.play();
      if (playPromise !== undefined) {
        playPromise
          .then(() => {
            this.isPlaying = true;
            if (typeof syncMusicButtonUI === "function") {
              syncMusicButtonUI(true);
            }
          })
          .catch(() => {
            // Trình duyệt di động chờ thao tác chạm trực tiếp của người dùng
            this.isPlaying = false;
            if (typeof syncMusicButtonUI === "function") {
              syncMusicButtonUI(false);
            }
          });
      } else {
        this.isPlaying = true;
      }
    }

    stopMelody() {
      if (!this.audioEl) return;
      this.audioEl.pause();
      this.isPlaying = false;
    }

    toggle() {
      if (!this.audioEl) return false;
      if (!this.audioEl.paused) {
        this.stopMelody();
        return false;
      } else {
        this.startMelody();
        return true;
      }
    }
  }

  const bgMusicEl = document.getElementById("bg-music");
  const audioEngine = new BirthdayAudioEngine(bgMusicEl);

  /* ------------------------------------------------------------------------
   * 2. NEURAL AI NETWORK BACKGROUND & FIREWORKS / CONFETTI FX CANVAS
   * ------------------------------------------------------------------------ */
  const bgCanvas = document.getElementById("bg-canvas");
  const fxCanvas = document.getElementById("fx-canvas");
  const bgCtx = bgCanvas.getContext("2d");
  const fxCtx = fxCanvas.getContext("2d");

  let width = window.innerWidth;
  let height = window.innerHeight;
  let neuralNodes = [];
  let particles = [];
  let rockets = [];
  let shockwaves = [];

  const COLORS = ["#ff7300", "#ffb800", "#ff2e63", "#00e5ff", "#4ade80", "#c084fc", "#ffffff"];

  function resizeCanvases() {
    width = window.innerWidth;
    height = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    [bgCanvas, fxCanvas].forEach((c) => {
      c.width = width * dpr;
      c.height = height * dpr;
      const ctx = c.getContext("2d");
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    });

    initNeuralNodes();
  }

  function initNeuralNodes() {
    const count = width < 640 ? 24 : 46;
    neuralNodes = Array.from({ length: count }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.38,
      vy: (Math.random() - 0.5) * 0.38,
      r: Math.random() * 1.8 + 1,
      hue: Math.random() > 0.5 ? "rgba(0, 229, 255, 0.65)" : "rgba(255, 136, 0, 0.65)"
    }));
  }

  function burstConfetti(originX = width / 2, originY = height * 0.35, count = 55) {
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = Math.random() * 7.5 + 2.2;
      particles.push({
        x: originX,
        y: originY,
        prevX: originX,
        prevY: originY,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 2.2,
        gravity: 0.13,
        drag: 0.985,
        size: Math.random() * 6 + 3.5,
        color: COLORS[Math.floor(Math.random() * COLORS.length)],
        rotation: Math.random() * 360,
        spin: (Math.random() - 0.5) * 11,
        alpha: 1,
        decay: Math.random() * 0.012 + 0.008,
        shape: Math.random() > 0.35 ? "rect" : "circle"
      });
    }
  }

  // Nổ pháo hoa tia sáng rực rỡ trên bầu trời
  function explodeFireworkShell(x, y) {
    const mainColor = COLORS[Math.floor(Math.random() * (COLORS.length - 1))];
    const subColor = COLORS[Math.floor(Math.random() * COLORS.length)];
    const sparkCount = width < 640 ? 52 : 82;

    shockwaves.push({
      x,
      y,
      r: 4,
      maxR: width < 640 ? 64 : 95,
      color: mainColor,
      alpha: 0.85
    });

    for (let i = 0; i < sparkCount; i++) {
      const angle = (Math.PI * 2 * i) / sparkCount + (Math.random() - 0.5) * 0.12;
      const speed = Math.random() * 6.4 + 2.4;
      particles.push({
        x,
        y,
        prevX: x,
        prevY: y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        gravity: 0.075,
        drag: 0.972,
        size: Math.random() * 2.8 + 1.8,
        color: i % 3 === 0 ? subColor : mainColor,
        rotation: 0,
        spin: 0,
        alpha: 1,
        decay: Math.random() * 0.013 + 0.009,
        shape: "spark"
      });
    }
  }

  // Bắn quả pháo hoa từ dưới vút lên trời rồi phát nổ
  function shootSkyrocket(targetX, targetY) {
    const startX = targetX + (Math.random() - 0.5) * 70;
    const startY = height + 10;
    const flightFrames = 32;
    rockets.push({
      x: startX,
      y: startY,
      prevX: startX,
      prevY: startY,
      vx: (targetX - startX) / flightFrames,
      vy: (targetY - startY) / flightFrames,
      targetY,
      color: COLORS[Math.floor(Math.random() * (COLORS.length - 1))]
    });
  }

  function launchGrandFireworks() {
    if (document.hidden) return;
    const spots = [
      [width * (0.18 + Math.random() * 0.12), height * (0.18 + Math.random() * 0.14)],
      [width * (0.44 + Math.random() * 0.12), height * (0.14 + Math.random() * 0.14)],
      [width * (0.70 + Math.random() * 0.14), height * (0.18 + Math.random() * 0.15)]
    ];
    spots.forEach(([x, y], idx) => {
      window.setTimeout(() => {
        shootSkyrocket(x, y);
      }, idx * 210);
    });
  }

  // TỰ ĐỘNG BẮN PHÁO HOA ĐỀU ĐẶN MỖI 5 GIÂY (5000ms) THEO YÊU CẦU
  window.setInterval(() => {
    launchGrandFireworks();
  }, 5000);

  function renderLoop() {
    // Vẽ mạng Neural AI nền
    bgCtx.clearRect(0, 0, width, height);
    const linkDist = width < 640 ? 95 : 135;

    for (let i = 0; i < neuralNodes.length; i++) {
      const n = neuralNodes[i];
      n.x += n.vx;
      n.y += n.vy;

      if (n.x < 0 || n.x > width) n.vx *= -1;
      if (n.y < 0 || n.y > height) n.vy *= -1;

      bgCtx.beginPath();
      bgCtx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
      bgCtx.fillStyle = n.hue;
      bgCtx.fill();

      for (let j = i + 1; j < neuralNodes.length; j++) {
        const m = neuralNodes[j];
        const dx = n.x - m.x;
        const dy = n.y - m.y;
        const dist = Math.hypot(dx, dy);
        if (dist < linkDist) {
          const alpha = (1 - dist / linkDist) * 0.18;
          bgCtx.beginPath();
          bgCtx.moveTo(n.x, n.y);
          bgCtx.lineTo(m.x, m.y);
          bgCtx.strokeStyle = `rgba(0, 229, 255, ${alpha})`;
          bgCtx.lineWidth = 0.8;
          bgCtx.stroke();
        }
      }
    }

    // Vẽ Pháo hoa Skyrocket, Vòng xung kích & Confetti
    fxCtx.clearRect(0, 0, width, height);

    // 1. Vẽ pháo thăng thiên đang bay lên
    for (let i = rockets.length - 1; i >= 0; i--) {
      const r = rockets[i];
      r.prevX = r.x;
      r.prevY = r.y;
      r.x += r.vx;
      r.y += r.vy;

      fxCtx.save();
      fxCtx.strokeStyle = r.color;
      fxCtx.lineWidth = 3;
      fxCtx.lineCap = "round";
      fxCtx.beginPath();
      fxCtx.moveTo(r.prevX, r.prevY);
      fxCtx.lineTo(r.x, r.y);
      fxCtx.stroke();

      fxCtx.fillStyle = "#ffffff";
      fxCtx.beginPath();
      fxCtx.arc(r.x, r.y, 2.5, 0, Math.PI * 2);
      fxCtx.fill();
      fxCtx.restore();

      if (r.y <= r.targetY) {
        explodeFireworkShell(r.x, r.y);
        rockets.splice(i, 1);
      }
    }

    // 2. Vẽ vòng sáng chấn động khi pháo nổ
    for (let i = shockwaves.length - 1; i >= 0; i--) {
      const sw = shockwaves[i];
      sw.r += (sw.maxR - sw.r) * 0.16;
      sw.alpha -= 0.045;
      if (sw.alpha <= 0) {
        shockwaves.splice(i, 1);
        continue;
      }
      fxCtx.save();
      fxCtx.globalAlpha = sw.alpha;
      fxCtx.strokeStyle = sw.color;
      fxCtx.lineWidth = 2;
      fxCtx.beginPath();
      fxCtx.arc(sw.x, sw.y, sw.r, 0, Math.PI * 2);
      fxCtx.stroke();
      fxCtx.restore();
    }

    // 3. Vẽ tia lửa pháo hoa (spark) & giấy kim tuyến (confetti)
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.prevX = p.x;
      p.prevY = p.y;
      p.vx *= p.drag;
      p.vy = p.vy * p.drag + p.gravity;
      p.x += p.vx;
      p.y += p.vy;
      p.rotation += p.spin;
      p.alpha -= p.decay;

      if (p.alpha <= 0 || p.y > height + 40) {
        particles.splice(i, 1);
        continue;
      }

      fxCtx.save();
      fxCtx.globalAlpha = Math.max(0, p.alpha);

      if (p.shape === "spark") {
        fxCtx.strokeStyle = p.color;
        fxCtx.lineWidth = p.size;
        fxCtx.lineCap = "round";
        fxCtx.beginPath();
        fxCtx.moveTo(p.prevX, p.prevY);
        fxCtx.lineTo(p.x, p.y);
        fxCtx.stroke();
      } else {
        fxCtx.translate(p.x, p.y);
        fxCtx.rotate((p.rotation * Math.PI) / 180);
        fxCtx.fillStyle = p.color;
        if (p.shape === "rect") {
          fxCtx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.65);
        } else {
          fxCtx.beginPath();
          fxCtx.arc(0, 0, p.size * 0.45, 0, Math.PI * 2);
          fxCtx.fill();
        }
      }
      fxCtx.restore();
    }

    requestAnimationFrame(renderLoop);
  }

  window.addEventListener("resize", resizeCanvases);
  resizeCanvases();
  requestAnimationFrame(renderLoop);

  /* ------------------------------------------------------------------------
   * 3. MÀN HÌNH LAUNCH & NÚT ĐIỀU KHIỂN NHẠC / PHÁO HOA
   * ------------------------------------------------------------------------ */
  const launchOverlay = document.getElementById("launch-overlay");
  const btnLaunch = document.getElementById("btn-launch");
  const btnMusic = document.getElementById("btn-music");
  const musicIcon = document.getElementById("music-icon");
  const btnFireworks = document.getElementById("btn-fireworks");

  function syncMusicButtonUI(playing) {
    btnMusic.setAttribute("aria-pressed", String(playing));
    musicIcon.textContent = playing ? "🔊" : "🔇";
  }

  btnLaunch.addEventListener("click", () => {
    launchOverlay.classList.add("is-hidden");
    audioEngine.startMelody();
    syncMusicButtonUI(true);
    launchGrandFireworks();
  });

  btnMusic.addEventListener("click", () => {
    const playing = audioEngine.toggle();
    syncMusicButtonUI(playing);
  });

  btnFireworks.addEventListener("click", () => {
    audioEngine.playCelebrationFanfare();
    launchGrandFireworks();
  });

  /* ------------------------------------------------------------------------
   * 4. HIỆU ỨNG HOLOGRAM 3D NGHIÊNG KHUNG ẢNH SẾP (PC MOUSE & MOBILE TOUCH)
   * ------------------------------------------------------------------------ */
  const tiltCard = document.getElementById("tilt-card");

  function applyTilt(clientX, clientY) {
    const rect = tiltCard.getBoundingClientRect();
    const x = (clientX - rect.left) / rect.width - 0.5;
    const y = (clientY - rect.top) / rect.height - 0.5;
    const rotY = x * 14;
    const rotX = -y * 12;
    tiltCard.style.transform = `perspective(900px) rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg)`;
  }

  function resetTilt() {
    tiltCard.style.transform = "perspective(900px) rotateX(0deg) rotateY(0deg)";
  }

  tiltCard.addEventListener("mousemove", (e) => applyTilt(e.clientX, e.clientY));
  tiltCard.addEventListener("mouseleave", resetTilt);
  tiltCard.addEventListener("touchmove", (e) => {
    if (e.touches.length === 1) {
      applyTilt(e.touches[0].clientX, e.touches[0].clientY);
    }
  }, { passive: true });
  tiltCard.addEventListener("touchend", resetTilt);
  tiltCard.addEventListener("click", (e) => {
    audioEngine.playPopSound();
    burstConfetti(e.clientX || width / 2, e.clientY || height * 0.35, 38);
  });

  /* ------------------------------------------------------------------------
   * 5. HOÀNG-GPT: TRỢ LÝ AI TẠO LỜI CHÚC THÔNG MINH (STREAMING TEXT)
   * ------------------------------------------------------------------------ */
  const aiChatBody = document.getElementById("ai-chat-body");
  const aiPromptForm = document.getElementById("ai-prompt-form");
  const aiCustomInput = document.getElementById("ai-custom-input");
  const promptChips = document.querySelectorAll(".prompt-chip");

  const PRESET_PROMPTS = {
    vision: {
      question: "Hãy viết lời chúc tầm nhìn AI-First Leader dành cho Anh Phạm Ngọc Hoàng!",
      answer:
        "🤖 [FHM-GPT Analysis Complete]\n\nChúc mừng sinh nhật Anh Phạm Ngọc Hoàng — vị Giám đốc tiên phong đưa tư duy AI vào từng dòng code và quy trình sản xuất phần mềm tại FHM.ADG!\n\nTuổi mới chúc Anh luôn giữ vững ngọn lửa công nghệ, mỗi quyết định chiến lược đều sắc bén như mô hình AI thế hệ mới nhất, dẫn dắt FHM.ADG chinh phục những siêu dự án toàn cầu! 🚀🧡"
    },
    code: {
      question: "Review 'Source Code' tuổi mới của Sếp Hoàng giúp anh em với!",
      answer:
        "✅ Code Review: Phạm_Ngọc_Hoàng_v2026.ts — LGTM (100/100)!\n\n• Architecture: Vững vàng, bản lĩnh, tầm nhìn xa.\n• AI Integration: 1000% — Biến bài toán khó thành giải pháp siêu tốc.\n• Bugs & Stress: Đã refactor về 0.\n• Output tuổi mới: Sức khỏe dồi dào + Hạnh phúc viên mãn + FHM.ADG tăng trưởng bùng nổ! 💻✨"
    },
    business: {
      question: "Dự báo KPI, doanh số và vận may của FHM.ADG trong tuổi mới của Sếp!",
      answer:
        "📈 [AI Predictive Forecast cho FHM.ADG]\n\nDựa trên dữ liệu lãnh đạo xuất sắc của Anh Phạm Ngọc Hoàng, mô hình AI dự báo trong tuổi mới:\n1. Hợp đồng lớn & Khách hàng chiến lược: Tăng trưởng cấp số nhân.\n2. Năng suất lập trình bằng AI của đơn vị: Đạt đỉnh cao mới.\n3. Chỉ số hài lòng khách hàng (CSAT) & Tinh thần anh em: Tuyệt đối 5 sao! 🌟🏆"
    },
    poem: {
      question: "Hãy sáng tác một bài thơ công nghệ & AI tặng sinh nhật Anh Hoàng!",
      answer:
        "🎂 Thơ AI tặng Sếp Hoàng:\n\n\"FHM rạng rỡ sắc cam hồng,\nADG vững bước thỏa ước mong.\nAnh Hoàng chèo lái đầy tâm huyết,\nLập trình, AI — sếp quá thông!\n\nTuổi mới chúc Anh nhiều thắng lợi,\nCode mượt, dự án chạy băng băng.\nSức khỏe, niềm vui luôn ngập lối,\nVạn sự hanh thông, vạn ánh trăng!\" 🧡🤖"
    }
  };

  function generateSmartCustomReply(userText) {
    const lower = userText.toLowerCase();
    if (lower.includes("sức khỏe") || lower.includes("khoẻ") || lower.includes("khỏe")) {
      return `🛡️ [AI Health Booster cho Anh Hoàng]\n\nTheo yêu cầu "${userText}": Chúc Anh Phạm Ngọc Hoàng tuổi mới có hệ miễn dịch chuẩn Enterprise, năng lượng pin luôn 100%, ngủ ngon không lo cảnh báo hệ thống, thể thao dẻo dai để dẫn dắt FHM.ADG đường dài! 💪🧡`;
    }
    if (lower.includes("bia") || lower.includes("nhậu") || lower.includes("tiệc") || lower.includes("100%")) {
      return `🍻 [Party Protocol Activated]\n\nAI đã phân tích từ khóa "${userText}": Hôm nay riêng chúc mừng sinh nhật Giám đốc Phạm Ngọc Hoàng, mọi KPI tạm gác sang một bên để anh em FHM.ADG nâng ly chúc Sếp tuổi mới rực rỡ, vui hết nấc! 🥂🎉`;
    }
    if (lower.includes("dự án") || lower.includes("khách hàng") || lower.includes("tiền") || lower.includes("lương") || lower.includes("thưởng")) {
      return `💎 [FHM.ADG Growth Engine]\n\nVới prompt "${userText}": Chúc Anh Hoàng tuổi mới ký đâu thắng đó, dự án phần mềm mở rộng liên tục, margin vượt chuẩn, đưa FHM.ADG trở thành ngôi sao sáng nhất FPT Software! 🚀💰`;
    }
    return `✨ [HoangPN1-Ultra-AI Response]\n\nTừ cảm hứng "${userText}": Kính chúc Anh Phạm Ngọc Hoàng — Giám đốc FHM.ADG một tuổi mới bứt phá ngoạn mục! Chúc đam mê lập trình và trí tuệ nhân tạo luôn mang lại cho Anh thật nhiều niềm vui, thành tựu lớn và hạnh phúc trọn vẹn bên gia đình cùng tập thể FHM.ADG! 🤖🎂🧡`;
  }

  let isStreamingAI = false;

  function appendChatMessage(role, content, stream = false) {
    const row = document.createElement("div");
    row.className = `chat-msg ${role === "user" ? "chat-user" : "chat-ai"}`;

    const avatar = document.createElement("div");
    avatar.className = "chat-avatar";
    avatar.textContent = role === "user" ? "🧑‍💻" : "🤖";

    const bubble = document.createElement("div");
    bubble.className = "chat-bubble";

    row.appendChild(avatar);
    row.appendChild(bubble);
    aiChatBody.appendChild(row);
    aiChatBody.scrollTop = aiChatBody.scrollHeight;

    if (!stream) {
      bubble.textContent = content;
      return;
    }

    isStreamingAI = true;
    let idx = 0;
    const step = () => {
      idx += 3;
      bubble.textContent = content.slice(0, idx);
      aiChatBody.scrollTop = aiChatBody.scrollHeight;
      if (idx < content.length) {
        window.setTimeout(step, 18);
      } else {
        isStreamingAI = false;
        burstConfetti(width * 0.5, height * 0.45, 32);
      }
    };
    step();
  }

  promptChips.forEach((chip) => {
    chip.addEventListener("click", () => {
      if (isStreamingAI) return;
      const key = chip.getAttribute("data-prompt");
      const item = PRESET_PROMPTS[key];
      if (!item) return;

      audioEngine.playPopSound();
      appendChatMessage("user", item.question, false);
      window.setTimeout(() => {
        appendChatMessage("ai", item.answer, true);
      }, 220);
    });
  });

  aiPromptForm.addEventListener("submit", (e) => {
    e.preventDefault();
    if (isStreamingAI) return;
    const text = aiCustomInput.value.trim();
    if (!text) return;

    aiCustomInput.value = "";
    audioEngine.playPopSound();
    appendChatMessage("user", text, false);

    const reply = generateSmartCustomReply(text);
    window.setTimeout(() => {
      appendChatMessage("ai", reply, true);
    }, 240);
  });

  /* ------------------------------------------------------------------------
   * 6. TERMINAL DEPLOY SIMULATION
   * ------------------------------------------------------------------------ */
  const btnRunDeploy = document.getElementById("btn-run-deploy");
  const terminalLogs = document.getElementById("terminal-logs");
  let isDeploying = false;

  btnRunDeploy.addEventListener("click", () => {
    if (isDeploying) return;
    isDeploying = true;
    audioEngine.playPopSound();
    terminalLogs.innerHTML = "";

    const steps = [
      { cls: "log-info", icon: "⚡", msg: "Initializing AI Agents for FHM.ADG..." },
      { cls: "log-ok", icon: "✔", msg: "Compiling clean code & leadership modules..." },
      { cls: "log-ok", icon: "✔", msg: "Unit tests: 1,000/1,000 PASSED (0 Bugs)" },
      { cls: "log-party", icon: "🎉", msg: "SUCCESS: Happy Birthday Anh Phạm Ngọc Hoàng!" }
    ];

    steps.forEach((s, index) => {
      window.setTimeout(() => {
        const line = document.createElement("div");
        line.className = "log-line";
        line.innerHTML = `<span class="${s.cls}">${s.icon}</span> ${s.msg}`;
        terminalLogs.appendChild(line);

        if (index === steps.length - 1) {
          audioEngine.playCelebrationFanfare();
          launchGrandFireworks();
          btnRunDeploy.innerHTML = "<span>✔ Deployed! Chạy lại chúc mừng</span>";
          isDeploying = false;
        }
      }, index * 420);
    });
  });

  /* ------------------------------------------------------------------------
   * 7. BÁNH SINH NHẬT TƯƠNG TÁC — THỔI NẾN & MỞ ĐẠI TIỆC
   * ------------------------------------------------------------------------ */
  const cakeStage = document.getElementById("cake-stage");
  const btnBlowCandle = document.getElementById("btn-blow-candle");
  const wishUnlocked = document.getElementById("wish-unlocked");
  const cakeInstruction = document.getElementById("cake-instruction");
  const flames = document.querySelectorAll("[data-flame]");
  const smokes = document.querySelectorAll("[data-smoke]");

  let candlesLit = true;

  function toggleCandles() {
    if (candlesLit) {
      candlesLit = false;
      flames.forEach((f) => f.classList.add("is-out"));
      smokes.forEach((s) => {
        s.classList.remove("is-active");
        void s.offsetWidth;
        s.classList.add("is-active");
      });

      wishUnlocked.hidden = false;
      cakeInstruction.textContent = "Tuyệt vời! Nến đã tắt, pháo hoa đã nở rộ mừng tuổi mới Anh Hoàng!";
      btnBlowCandle.innerHTML = "<span>🕯️ Thắp lại nến để ước thêm điều nữa</span>";

      audioEngine.playCelebrationFanfare();
      if (!audioEngine.isPlaying) {
        audioEngine.startMelody();
        syncMusicButtonUI(true);
      }
      launchGrandFireworks();
    } else {
      candlesLit = true;
      flames.forEach((f) => f.classList.remove("is-out"));
      wishUnlocked.hidden = true;
      cakeInstruction.textContent = "Chạm vào ngọn nến hoặc bấm nút bên dưới để thổi nến & kích hoạt pháo hoa đại tiệc!";
      btnBlowCandle.innerHTML = "<span>💨 Thổi Nến & Mở Đại Tiệc</span>";
      audioEngine.playPopSound();
    }
  }

  cakeStage.addEventListener("click", toggleCandles);
  cakeStage.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      toggleCandles();
    }
  });
  btnBlowCandle.addEventListener("click", toggleCandles);

  /* ------------------------------------------------------------------------
   * 8. FLOATING REACTION DOCK (THẢ TIM & ICON BAY LÊN MÀN HÌNH ĐT)
   * ------------------------------------------------------------------------ */
  const HEART_KEY = "fhm_adg_hoangpn_hearts_v1";
  const heartCounterEl = document.getElementById("heart-counter");
  const dockButtons = document.querySelectorAll(".dock-btn");

  let heartCount = Number(localStorage.getItem(HEART_KEY) || "135");
  heartCounterEl.textContent = String(heartCount);

  function spawnFlyingEmoji(emoji, originX, originY) {
    const el = document.createElement("span");
    el.className = "flying-emoji";
    el.textContent = emoji;
    el.style.left = `${originX}px`;
    el.style.top = `${originY}px`;
    el.style.setProperty("--drift", `${(Math.random() - 0.5) * 90}px`);
    el.style.setProperty("--rot", `${(Math.random() - 0.5) * 36}deg`);
    document.body.appendChild(el);

    window.setTimeout(() => {
      el.remove();
    }, 1700);
  }

  dockButtons.forEach((btn) => {
    btn.addEventListener("click", (e) => {
      const emoji = btn.getAttribute("data-emoji") || "🧡";
      const rect = btn.getBoundingClientRect();
      const x = e.clientX || rect.left + rect.width / 2;
      const y = rect.top;

      heartCount += 1;
      heartCounterEl.textContent = String(heartCount);
      try {
        localStorage.setItem(HEART_KEY, String(heartCount));
      } catch (_) {}

      audioEngine.playPopSound();
      for (let i = 0; i < 3; i++) {
        window.setTimeout(() => {
          spawnFlyingEmoji(emoji, x + (Math.random() - 0.5) * 28, y);
        }, i * 95);
      }
      burstConfetti(x, y - 20, 16);
    });
  });
})();
