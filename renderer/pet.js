const { ipcRenderer } = require("electron");

// ---- НАСТРОЙКИ ----
let SPRITE = 96; // размер гифки на экране (px)
let SPEED_WALK = 50; // px/сек (реалистичная скорость ходьбы)
const RANDOM_EVENT_EVERY_MS = 10000; // раз в N мс кидаем “рандомное настроение”
const EDGE_PADDING = 0; // отступ от краёв (если нужно)

// ---- DOM ----
const container = document.createElement("div");
container.style.position = "absolute";
container.style.left = "0px";
container.style.bottom = "0px";
container.style.width = SPRITE + "px";
container.style.height = SPRITE + "px";
container.style.pointerEvents = "none";
document.body.appendChild(container);

const img = document.createElement("img");
img.style.width = "100%";
img.style.height = "100%";
img.style.imageRendering = "pixelated";
img.style.display = "block";
container.appendChild(img);

const overlay = document.createElement("div");
overlay.style.position = "absolute";
overlay.style.top = "0";
overlay.style.left = "0";
overlay.style.width = "100%";
overlay.style.height = "100%";
overlay.style.opacity = "0.3";
overlay.style.pointerEvents = "none";
overlay.style.backgroundColor = "transparent";
container.appendChild(overlay);

// ---- СПРАЙТЫ ----
const actions = {
  idle: ["cat_seat.gif", "cat_seat_look_right.gif"],
  clean: ["cat_seat_cleaning_paw.gif", "cat_seat_cleaning_tongue.gif"],
  run: ["cat_run.gif", "cat_run_jumping.gif"],
  happy: ["cat_paw_touch.gif", "cat_over_jump_smth.gif"],
  sleep: ["cat_sleep.gif"],
  cough: ["cat_cough.gif"],
};

// ---- УТИЛИТЫ ----
function pick(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}
function setAnim(state) {
  const list = actions[state] || actions.idle;
  img.src = `assets/${pick(list)}`;
}

// ---- СОСТОЯНИЯ ----
const State = {
  RUN: "run",
  IDLE: "idle",
  CLEAN: "clean",
  HAPPY: "happy",
  SLEEP: "sleep",
  COUGH: "cough",
};

// текущее состояние и контекст
let state = State.IDLE;
let prevStateBeforeEvent = State.IDLE;
let x = 0; // текущая позиция по X (внутри окна)
let dir = 1; // 1 → вправо, -1 → влево
let vy = 0; // вертикальная скорость для “прыжков” в run
let limit = Math.max(0, window.innerWidth - SPRITE - EDGE_PADDING);

// если окно ресайзнули (редко, но вдруг)
window.addEventListener("resize", () => {
  limit = Math.max(0, window.innerWidth - SPRITE - EDGE_PADDING);
  x = Math.min(x, limit);
  container.style.left = `${Math.round(x)}px`;
});

// Машина состояний с назначением анимации и скоростей
function enter(next) {
  state = next;
  // развороты/анимации
  switch (state) {
    case State.RUN:
      setAnim(State.RUN);
      // ходьба: включаем скорость; вертикаль сбрасываем
      vy = 0;
      break;
    case State.IDLE:
      setAnim(State.IDLE);
      // стоим на месте
      vy = 0;
      break;
    case State.CLEAN:
      setAnim(State.CLEAN);
      vy = 0;
      break;
    case State.HAPPY:
      setAnim(State.HAPPY);
      vy = 0;
      break;
    case State.SLEEP:
      setAnim(State.SLEEP);
      vy = 0;
      break;
    case State.COUGH:
      setAnim(State.COUGH);
      vy = 0;
      break;
  }
}

// Публичные переходы по командам
function setStateFromCommand(cmd) {
  if (!(cmd in State)) {
    // алиасы: feed -> happy
    if (cmd === "feed") cmd = State.HAPPY;
  }
  // события (cough) не должны “залипать” надолго — вернёмся обратно
  if (cmd === State.COUGH) {
    prevStateBeforeEvent = state;
    enter(State.COUGH);
    // через 1.2с вернуться к предыдущему
    setTimeout(() => {
      enter(prevStateBeforeEvent);
    }, 3000);
    return;
  }

  // обычные состояния
  if (cmd === State.SLEEP) enter(State.SLEEP);
  else if (cmd === State.HAPPY) enter(State.HAPPY);
  else if (cmd === State.CLEAN) enter(State.CLEAN);
  else if (cmd === State.IDLE) enter(State.IDLE);
  else if (cmd === State.RUN) enter(State.RUN);
}

// старт: немного реализма — начнём с idle, потом сами пойдём гулять
enter(State.IDLE);
setTimeout(() => enter(State.RUN), 2000);

// ---- ДВИЖОК АНИМАЦИИ (dt) ----
let lastTs = performance.now();
function tick(ts) {
  const dt = Math.min(0.05, (ts - lastTs) / 1000); // delta в секундах (кэп 50мс)
  lastTs = ts;

  if (state === State.RUN) {
    // горизонтальное перемещение
    x += dir * SPEED_WALK * dt;

    // границы и разворот
    if (x <= 0) {
      x = 0;
      dir = 1;
      container.style.transform = "scaleX(1)"; // смотрим вправо
    } else if (x >= limit) {
      x = limit;
      dir = -1;
      container.style.transform = "scaleX(-1)"; // смотрим влево
    }

    // иногда немного подпрыгивать, чтобы было “живее”
    // const now = performance.now();
    // if (now >= canJumpAt && Math.random() < 0.02) {
    //   canJumpAt = now + JUMP_COOLDOWN_MS;
    //   vy = -220; // единицы: px/s (отрицательная — вверх)
    // }

    // вертикальная динамика прыжка (без гравитации он не упадёт)
    if (vy !== 0) {
      vy += 600 * dt; // гравитация, px/s^2
      // визуально прыжок: меняем bottom через translateY
      const dy = Math.max(0, -vy * 0.1); // простая псевдо-парабола
      container.style.bottom = `${Math.max(0, dy)}px`;
      if (vy > 0 && Math.abs(dy) < 1) {
        vy = 0;
        container.style.bottom = `0px`;
      }
    } else {
      container.style.bottom = `0px`;
    }
  } else {
    // стоячие состояния: x не меняется, но разворот сохраняем (по желанию)
    // чтобы кот "смотрел" туда, куда шёл
  }

  container.style.left = `${Math.round(x)}px`;
  requestAnimationFrame(tick);
}
requestAnimationFrame(tick);

// ---- РАНДОМНЫЕ СОБЫТИЯ (не мешают sleep) ----
setInterval(() => {
  if (state === State.SLEEP) return; // спящего не трогаем
  // небольшой шанс на короткое “событие”
  if (Math.random() < 0.25) {
    prevStateBeforeEvent = state;
    enter(State.COUGH);
    setTimeout(() => enter(prevStateBeforeEvent), 1000);
  } else {
    // иначе — короткий “поведенческий паттерн”: постоять/почиститься/порадоваться и обратно в run
    const transient = pick([State.IDLE, State.CLEAN, State.HAPPY]);
    prevStateBeforeEvent = State.RUN;
    enter(transient);
    setTimeout(() => enter(State.RUN), 2000 + Math.random() * 1500);
  }
}, RANDOM_EVENT_EVERY_MS);

// ---- КОМАНДЫ ИЗ CLI ----
ipcRenderer.on("pet-action", (_, raw) => {
  const cmd = String(raw);
  setStateFromCommand(cmd);
});

ipcRenderer.on("pet-command", (_, cmd) => {
  console.log("Command:", cmd);
  setStateFromCommand(cmd);
});

ipcRenderer.on("pet-settings", (_, settings) => {
  console.log("Settings:", settings);

  // обновляем размер спрайта
  if (settings.size) {
    SPRITE = settings.size;
    container.style.width = `${SPRITE}px`;
    container.style.height = `${SPRITE}px`;
    limit = Math.max(0, window.innerWidth - SPRITE - EDGE_PADDING);
  }

  // обновляем скорость
  if (settings.speed) {
    SPEED_WALK = 50 * settings.speed;
  }

  // обновляем цвет (оверлей)
  if (settings.color) {
    overlay.style.backgroundColor = "transparent";
    img.style.filter = `drop-shadow(0 0 8px ${settings.color})`;
  }
});

// на старте — смотрим вправо
container.style.transform = "scaleX(1)";
