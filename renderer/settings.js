const { ipcRenderer } = require("electron");

// дефолтные настройки
const DEFAULT_SETTINGS = {
  size: 96,
  speed: 1,
  color: "",
};

// отправляем команды питомцу
document.querySelectorAll("button[data-cmd]").forEach((btn) => {
  btn.addEventListener("click", () => {
    const command = btn.dataset.cmd;
    ipcRenderer.send("pet-command", command);
  });
});

// функция для отправки настроек
function sendSettings() {
  const settings = {
    size: parseFloat(document.getElementById("size").value),
    speed: parseFloat(document.getElementById("speed").value),
    color: document.getElementById("color").value,
  };
  ipcRenderer.send("pet-settings", settings);
}

// отправляем настройки питомцу
["size", "speed", "color"].forEach((id) => {
  const input = document.getElementById(id);
  input.addEventListener("input", sendSettings);
});

// кнопка сброса ауры
document.getElementById("reset-aura").addEventListener("click", () => {
  document.getElementById("color").value = "";
  sendSettings();
});

// кнопка полного сброса
document.getElementById("reset-all").addEventListener("click", () => {
  document.getElementById("size").value = DEFAULT_SETTINGS.size;
  document.getElementById("speed").value = DEFAULT_SETTINGS.speed;
  document.getElementById("color").value = DEFAULT_SETTINGS.color;
  sendSettings();
});

// кнопка завершения приложения
document.getElementById("quit-app").addEventListener("click", () => {
  ipcRenderer.send("quit-app");
});

// кнопка открытия GitHub
document.getElementById("open-github").addEventListener("click", () => {
  require("electron").shell.openExternal(
    "https://github.com/dkcodec/desktop-pet",
  );
});
