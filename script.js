const screen = document.getElementById("screen");
const controls = document.getElementById("controls");
const topbar = document.getElementById("topbar");
const footerbar = document.getElementById("footerbar");

const music = document.getElementById("music");       // романтичная
const heartbeat = document.getElementById("heartbeat");
const bgm = document.getElementById("bgm");           // фоновая (loop)

const PASSWORD = "Ксюшикс";

let userName = "USER";
let openedFiles = { thoughts: false, why: false, feb: false };
let finalKeyHandlerAttached = false;

let bgmStarted = false;
let heartTimer = null;

/* -------------------- UI helpers (плавность) -------------------- */

function setBars(top = "", bottom = "") {
  topbar.textContent = top;
  footerbar.textContent = bottom;
}

function fadeSwap(el, apply, delay = 140) {
  el.classList.remove("fade-in");
  el.classList.add("fade-out");
  setTimeout(() => {
    apply();
    el.classList.remove("fade-out");
    el.classList.add("fade-in");
  }, delay);
}

function setControls(html) {
  fadeSwap(controls, () => { controls.innerHTML = html; }, 120);
}

function typeText(text, callback, speed = 30) {
  screen.classList.remove("fade-in");
  screen.classList.add("fade-out");

  setTimeout(() => {
    screen.innerHTML = "";
    screen.classList.remove("fade-out");
    screen.classList.add("fade-in");

    let i = 0;
    const interval = setInterval(() => {
      screen.innerHTML += text[i];
      i++;
      if (i >= text.length) {
        clearInterval(interval);
        if (callback) callback();
      }
    }, speed);
  }, 120);
}

/* -------------------- Audio helpers -------------------- */

function safePlay(audioEl) {
  if (!audioEl) return;
  const p = audioEl.play();
  if (p && typeof p.catch === "function") p.catch(() => {});
}

function startBgm() {
  if (!bgm || bgmStarted) return;
  bgmStarted = true;
  bgm.volume = 0.35;
  safePlay(bgm);
}

function fadeOut(audioEl, ms = 900) {
  if (!audioEl) return;
  const startVol = typeof audioEl.volume === "number" ? audioEl.volume : 1;
  const start = Date.now();

  const t = setInterval(() => {
    const k = (Date.now() - start) / ms;
    const v = Math.max(0, startVol * (1 - k));
    audioEl.volume = v;
    if (k >= 1) {
      clearInterval(t);
      try { audioEl.pause(); audioEl.currentTime = 0; } catch (e) {}
    }
  }, 60);
}

function fadeIn(audioEl, targetVol = 1, ms = 1600) {
  if (!audioEl) return;
  try {
    audioEl.volume = 0;
    safePlay(audioEl);
  } catch (e) {}

  const start = Date.now();
  const t = setInterval(() => {
    const k = (Date.now() - start) / ms;
    audioEl.volume = Math.min(targetVol, k * targetVol);
    if (k >= 1) clearInterval(t);
  }, 60);
}

/* -------------------- Utils -------------------- */

function noiseLine(len = 46) {
  const chars = "█▓▒░<>/\\|[]{}()*&^%$#@!~`+=-_:;,.?";
  let out = "";
  for (let i = 0; i < len; i++) out += chars[Math.floor(Math.random() * chars.length)];
  return out;
}

function nowStamp() {
  const d = new Date();
  const pad = (n) => String(n).padStart(2, "0");
  return `${pad(d.getDate())}.${pad(d.getMonth() + 1)}.${d.getFullYear()} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

/* -------------------- START -------------------- */

function boot() {
  setBars("LOVE_OS // boot", "build: 14.02");

  // Не пытаемся насильно стартовать bgm тут — на телефонах это блокируют.
  // Старт будет гарантированно при клике "Войти" (checkPassword).

  typeText(
`LOVE_OS v14.02
----------------
Анализ данных.
Сканирование устройства.

ОШИБКА 14.02
Переполнение... Чувства: █▓▒░<>/\\|[]{}()*&^%$#

Подтвердите личность.`,
    passwordScreen,
    26
  );
}

function passwordScreen() {
  setControls(`
    <input type="password" placeholder="Введите пароль" id="pass">
    <button onclick="checkPassword()">Войти</button>
  `);
}

function checkPassword() {
  // ✅ ГАРАНТИРОВАННЫЙ запуск: это вызывается кликом по кнопке
  startBgm();

  const val = document.getElementById("pass").value;
  if (val === PASSWORD) {
    setControls("");
    typeText(`Доступ разрешён.\n\nРад тебя видеть.`, nameScreen, 26);
  } else {
    alert("Неверный пароль");
  }
}

/* -------------------- Name -------------------- */

function nameScreen() {
  setBars("LOVE_OS // identity", "tip: имя усилит магию ✨");
  setControls(`
    <input type="text" placeholder="Как тебя записать в системе?" id="uname" maxlength="24">
    <button onclick="saveName()">Продолжить</button>
    <button class="secondary" onclick="skipName()">Пропустить</button>
  `);
}

function saveName() {
  const v = (document.getElementById("uname").value || "").trim();
  if (v) userName = v;
  setControls("");
  questionScreen();
}

function skipName() {
  setControls("");
  questionScreen();
}

function questionScreen() {
  setBars(`USER: ${userName}`, "status: connected");
  setControls(`<button onclick="moodQuestion()">Продолжить</button>`);
}

/* -------------------- Mood -------------------- */

function moodQuestion() {
  setBars(`USER: ${userName}`, "mood probe: active");
  setControls(`
    <p>Как ты себя чувствуешь?</p>
    <button onclick="answerMood('Нормально')">Нормально</button>
    <button onclick="answerMood('Взволнованно')">Взволнованно</button>
    <button onclick="answerMood('Немного улыбаюсь')">Немного улыбаюсь</button>
  `);
}

function answerMood(mood) {
  setBars(`USER: ${userName}`, "audit: enabled");
  setControls("");

  typeText(
`Ты выбрал(а): ${mood}

Доступ к конфиденциальной информации получен.
Все действия записываются.

Выбери файл.`,
    openFolder,
    28
  );
}

/* -------------------- Folder -------------------- */

function openFolder() {
  setBars(`USER: ${userName}`, "path: /heart/");
  typeText(
`Каталог: /heart/

1) thoughts.txt
2) why_you.exe
3) 14_february.conf
4) 404`,
    fileButtons,
    24
  );
}

function fileButtons() {
  setControls(`
    <button onclick="openThoughts()">thoughts.txt</button>
    <button onclick="openWhy()">why_you.exe</button>
    <button onclick="openFeb()">14_february.conf</button>
    <button class="secondary" onclick="open404()">404</button>
  `);
}

/* -------------------- Files -------------------- */

function openThoughts() {
  openedFiles.thoughts = true;
  setControls("");
  typeText(`Лучшая девушка которую я встречал`, backToFolder, 26);
}

function openWhy() {
  openedFiles.why = true;
  setControls("");
  typeText(`С тобой мне всегда очень весело`, backToFolder, 26);
}

function openFeb() {
  openedFiles.feb = true;
  setControls("");
  typeText(`Я невероятно дорожу тобой`, backToFolder, 26);
}

function backToFolder() {
  setControls(`<button onclick="checkOverload()">Назад</button>`);
}

/* -------------------- 404 file (fixed progress) -------------------- */

function open404() {
  setBars(`USER: ${userName}`, "file: 404");
  setControls("");

  let idx = 0;
  const steps = [7, 13, 22, 34, 48, 63, 77, 89, 97, 100];

  const t = setInterval(() => {
    const p = steps[idx];

    screen.innerHTML =
`OPENING: /heart/404

READING... ${p}%
${noiseLine(44)}
${noiseLine(44)}

verify: checksum_${Math.floor(1000 + Math.random() * 9000)}`;

    if (p >= 100) {
      clearInterval(t);

      setTimeout(() => {
        typeText(
`404: файл не найден.

Но знаешь что?..
${userName} - найдена. ✅

Система не умеет
объяснять это логикой.

Именно поэтому…

⚠️ требуется сброс.`,
          () => setTimeout(meltdown, 650),
          26
        );
      }, 220);
    } else {
      idx = Math.min(steps.length - 1, idx + 1);
    }
  }, 140);
}

/* -------------------- Overload check -------------------- */

function checkOverload() {
  if (openedFiles.thoughts && openedFiles.why && openedFiles.feb) {
    overloadPrompt();
  } else {
    openFolder();
  }
}

/* -------------------- Reset prompt -------------------- */

function overloadPrompt() {
  setBars(`USER: ${userName}`, "warning: overload");
  setControls("");

  typeText(
`⚠️ СИСТЕМА ПЕРЕГРУЖЕНА

Для продолжения требуется выполнить СБРОС.
Все данные будут удалены.

Выполнить сброс?`,
    () => {
      setControls(`
        <button onclick="confirmReset(true)">Да</button>
        <button class="secondary" onclick="confirmReset(false)">Нет</button>
      `);
    },
    25
  );
}

function confirmReset(isYes) {
  setControls("");

  if (!isYes) {
    screenBreakThenRefuse();
    return;
  }
  meltdown();
}

/* -------------------- Screen break on "Нет" -------------------- */

function screenBreakThenRefuse() {
  setBars(`USER: ${userName}`, "ACCESS: denied");
  screen.classList.add("glitch");

  const start = Date.now();
  const duration = 900;

  const interval = setInterval(() => {
    const t = Date.now() - start;
    screen.innerHTML =
`ACCESS DENIED
${noiseLine()}
${noiseLine()}
${noiseLine()}
${noiseLine()}
${noiseLine()}

[${Math.floor(t)}ms] >>> OVERRIDE...`;
  }, 60);

  setTimeout(() => {
    clearInterval(interval);
    setTimeout(() => screen.classList.remove("glitch"), 250);

    typeText(
`ОТКАЗ НЕВОЗМОЖЕН.

Принудительный сброс инициирован...`,
      meltdown,
      25
    );
  }, duration);
}

/* -------------------- Meltdown -------------------- */

function meltdown() {
  setControls("");
  setBars(`USER: ${userName}`, "crash: imminent");
  screen.classList.add("glitch");

  try {
    heartbeat.currentTime = 0;
    safePlay(heartbeat);
  } catch (e) {}

  let countdown = 5;

  const interval = setInterval(() => {
    screen.innerHTML =
`КРИТИЧЕСКИЙ СБОЙ

Устройство перегружено
ОНО выходит из-под контроля

Автоматический сброс через: ${countdown}`;
    countdown--;

    if (countdown < 0) {
      clearInterval(interval);

      try {
        heartbeat.pause();
        heartbeat.currentTime = 0;
      } catch (e) {}

      screen.classList.remove("glitch");
      resetSystem();
    }
  }, 1000);
}

/* -------------------- Reset (cinematic) -------------------- */

function resetSystem() {
  document.body.classList.add("light");
  setBars("LOVE_OS // restored", `stamp: ${nowStamp()}`);

  screen.classList.remove("wake");
  void screen.offsetWidth;
  screen.classList.add("wake");

  setControls("");

  const certId = `14-02-${Math.floor(1000 + Math.random() * 9000)}`;

  typeText(
`SYSTEM RESTORED ✅
------------------
USER: ${userName}
PRIORITY: MAX
CERTIFICATE_ID: ${certId}

STATUS:
• защита снята
• сердце «без фильтров»
• чувства уязвимы

ЗАПРОС:
Ты будешь моей валентинкой? ❤️`,
    finalButtons,
    22
  );
}

/* -------------------- Final buttons + real delay -------------------- */

function finalButtons() {
  setControls(`
    <button onclick="final()">Принять ❤️</button>
    <button class="secondary" onclick="delayFinal()">Отложить на 5 секунд</button>
    <div class="hint">Этот сайт существует только для тебя</div>
  `);

  if (!finalKeyHandlerAttached) {
    finalKeyHandlerAttached = true;
    window.addEventListener("keydown", (e) => {
      if (document.body.classList.contains("light") && e.key === "Enter") {
        final();
      }
    });
  }
}

function delayFinal() {
  let s = 5;
  setControls(`<button class="secondary" disabled>Отложено… ${s}</button>`);

  const t = setInterval(() => {
    s--;
    setControls(`<button class="secondary" disabled>Отложено… ${s}</button>`);
    if (s <= 0) {
      clearInterval(t);
      final();
    }
  }, 1000);
}

/* -------------------- Final (switch music) -------------------- */

function final() {
  setControls("");
  setBars("LOVE_OS // love mode", `USER: ${userName} ❤️`);

  fadeOut(bgm, 900);           // фоновую выключаем
  try { music.currentTime = 0; } catch (e) {}
  fadeIn(music, 1, 1800);      // романтичную включаем плавно

  heartsRain();

  typeText(
`ПРИНЯТО ✅

${userName}, Только что в мире стало
на одного счастливого человека больше

С 14 февраля ❤️`,
    null,
    32
  );
}

/* -------------------- Hearts -------------------- */

function heartsRain() {
  if (heartTimer) return;
  heartTimer = setInterval(() => {
    const heart = document.createElement("div");
    heart.className = "heart";
    heart.innerText = "❤️";
    heart.style.left = Math.random() * 100 + "vw";
    heart.style.fontSize = (14 + Math.random() * 34) + "px";
    document.body.appendChild(heart);
    setTimeout(() => heart.remove(), 4000);
  }, 140);
}

boot();
