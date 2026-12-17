const book = document.querySelector("#book");
const pages = book.querySelectorAll("section");
const previous = document.querySelector("#prev");
const next = document.querySelector("#next");
const pageNumber = document.querySelector("#number");
let page = 0;

function showPage(index) {
  if (index < 0 || index >= pages.length) return;
  page = index;
  pages.forEach((section, i) => { section.hidden = i !== page; });
  pageNumber.textContent = `${page + 1} von ${pages.length}`;
  previous.disabled = page === 0;
  next.disabled = page === pages.length - 1;
}

previous.addEventListener("click", () => showPage(page - 1));
next.addEventListener("click", () => showPage(page + 1));
book.addEventListener("keydown", (event) => {
  if (event.key === "ArrowLeft") showPage(page - 1);
  if (event.key === "ArrowRight") showPage(page + 1);
});

const cups = document.querySelectorAll(".tower span");
const stack = document.querySelector("#stack");
const count = document.querySelector("#count");
const messages = [
  "Hilfst du Fiona, die vier Becher wieder zu stapeln?",
  "Eins! Der erste Becher steht.",
  "Zwei! Noch ein bisschen höher?",
  "Drei! Nur noch einer …",
  "Vier! Der Turm steht. Teddy klatscht in die Pfoten!"
];
let height = 0;

function showTower(size) {
  height = size;
  cups.forEach((cup, i) => { cup.hidden = i >= height; });
  count.textContent = messages[height];
  stack.textContent = height === cups.length ? "Umwerfen!" : "Becher stapeln";
}

stack.addEventListener("click", () => showTower((height + 1) % (cups.length + 1)));

const verses = [
  ["F wie Füßchen", "Zehn kleine Zehen, die wackeln im Takt. Wer hat die denn in Söckchen gepackt?"],
  ["I wie Igel", "Ein kleiner Igel schläft im Laub. Ich kitzle ihn am Bauch … oder lieber doch nicht?"],
  ["O wie Ohren", "Links ein Ohr und rechts ein Ohr. Flüster mir ein Liedchen vor!"],
  ["N wie Nase", "Meine Nase, deine Nase. Stups! Jetzt kichern wir beide."],
  ["A wie Arme", "Meine Arme sind noch klein. Passt du trotzdem in die Umarmung rein?"]
];
const letters = document.querySelectorAll("#name .letters button");

function showLetter(index) {
  letters.forEach((letter, i) => letter.setAttribute("aria-pressed", i === index));
  const [title, text] = verses[index];
  document.querySelector(".verse h3").textContent = title;
  document.querySelector(".verse p").textContent = text;
}

letters.forEach((letter, i) => letter.addEventListener("click", () => showLetter(i)));

document.querySelectorAll("[data-open]").forEach((button) => {
  const dialog = document.getElementById(button.dataset.open);
  button.addEventListener("click", () => {
    if (dialog === book) {
      showTower(0);
      showPage(0);
    } else {
      showLetter(0);
    }
    dialog.showModal();
    dialog.scrollTop = 0;
  });
});

document.querySelectorAll("dialog").forEach((dialog) => {
  dialog.querySelector(".close").addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", (event) => {
    if (event.target !== dialog) return;
    const rect = dialog.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right ||
        event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
  });
});

// Die Spieluhr spielt einmal und startet nur auf Wunsch.
const music = document.querySelector(".music");
let audio;

function stopMusic() {
  audio?.close();
  audio = null;
  music.setAttribute("aria-pressed", "false");
  music.title = "Spieluhr starten";
}

function playMusic() {
  const context = new AudioContext();
  audio = context;
  music.setAttribute("aria-pressed", "true");
  music.title = "Spieluhr anhalten";
  const melody = [
    72, 76, 79, 83, 81, 79, 76, 74, 72, 67, 72, 76,
    74, 77, 81, 84, 83, 79, 76, 74, 67, 72
  ];
  const start = context.currentTime;
  melody.forEach((note, i) => {
    const time = start + i * 0.42;
    const bell = context.createOscillator();
    const volume = context.createGain();
    bell.frequency.value = 440 * 2 ** ((note - 69) / 12);
    volume.gain.setValueAtTime(0, time);
    volume.gain.linearRampToValueAtTime(0.075, time + 0.018);
    volume.gain.exponentialRampToValueAtTime(0.0001, time + 1.8);
    bell.connect(volume).connect(context.destination);
    bell.start(time);
    bell.stop(time + 1.8);
    if (i === melody.length - 1) {
      bell.onended = () => {
        if (audio === context) stopMusic();
      };
    }
  });
}

music.hidden = !window.AudioContext;
music.addEventListener("click", () => audio ? stopMusic() : playMusic());
document.addEventListener("visibilitychange", () => {
  if (document.hidden && audio) stopMusic();
});
