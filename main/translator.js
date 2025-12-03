const MORSE = {
  A: ".-",
  B: "-...",
  C: "-.-.",
  D: "-..",
  E: ".",
  F: "..-.",
  G: "--.",
  H: "....",
  I: "..",
  J: ".---",
  K: "-.-",
  L: ".-..",
  M: "--",
  N: "-.",
  O: "---",
  P: ".--.",
  Q: "--.-",
  R: ".-.",
  S: "...",
  T: "-",
  U: "..-",
  V: "...-",
  W: ".--",
  X: "-..-",
  Y: "-.--",
  Z: "--..",
  "0": "-----",
  "1": ".----",
  "2": "..---",
  "3": "...--",
  "4": "....-",
  "5": ".....",
  "6": "-....",
  "7": "--...",
  "8": "---..",
  "9": "----.",
  ",": "--..--",
  ".": ".-.-.-",
  "?": "..--..",
  "!": "-.-.--",
  "-": "-....-",
  "/": "-..-.",
  ":": "---...",
  "'": ".----.",
  "\"": ".-..-.",
  "@": ".--.-.",
  "&": ".-..."
};

const INV_MORSE = Object.fromEntries(
  Object.entries(MORSE).map(([key, value]) => [value, key])
);

const LETTER_GAP = "   "; // 3 spaces
const WORD_GAP = "       "; // 7 spaces

const modeHints = {
  "text-to-morse": "Ej: Hola mundo → ....   ---   .-..   .-       --   ..-   -.   -..   ---",
  "morse-to-text": "Admite solo puntos (.) y barras (- o _) como señales; todo lo demás cuenta como separación"
};

const buttons = document.querySelectorAll(".mode-btn");
const inputEl = document.getElementById("input");
const outputEl = document.getElementById("output");
const hintEl = document.getElementById("hint");
const statusEl = document.getElementById("status");
const translateBtn = document.getElementById("translate");
const clearBtn = document.getElementById("clear");
const copyBtn = document.getElementById("copy");

let mode = "text-to-morse";
updateHint();

buttons.forEach((btn) => {
  btn.addEventListener("click", () => setMode(btn.dataset.mode));
});

translateBtn.addEventListener("click", handleTranslate);
clearBtn.addEventListener("click", () => {
  inputEl.value = "";
  outputEl.value = "";
  updateStatus("Campos limpiados", "info");
});

copyBtn.addEventListener("click", async () => {
  const text = outputEl.value.trim();
  if (!text) {
    updateStatus("No hay nada para copiar", "warn");
    return;
  }
  try {
    await navigator.clipboard.writeText(text);
    updateStatus("Resultado copiado al portapapeles", "success");
  } catch (err) {
    updateStatus("No se pudo copiar (permiso denegado)", "error");
  }
});

function setMode(newMode) {
  if (mode === newMode) return;
  mode = newMode;
  buttons.forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.mode === mode);
  });
  inputEl.value = "";
  outputEl.value = "";
  updateHint();
  updateStatus(
    mode === "text-to-morse"
      ? "Convertirás texto a código Morse"
      : "Convertirás Morse a texto",
    "info"
  );
}

function handleTranslate() {
  const raw = inputEl.value.trim();
  if (!raw) {
    updateStatus("Escribe algo para traducir", "warn");
    outputEl.value = "";
    return;
  }

  if (mode === "text-to-morse") {
    outputEl.value = textoAMorse(raw);
    updateStatus("Texto convertido a Morse", "success");
  } else {
    outputEl.value = morseATexto(raw);
    updateStatus("Morse convertido a texto", "success");
  }
}

function textoAMorse(texto) {
  return texto
    .toUpperCase()
    .split(/\s+/)
    .map((word) =>
      word
        .split("")
        .map((char) => MORSE[char] || "?")
        .join(LETTER_GAP)
    )
    .join(WORD_GAP);
}

function morseATexto(codigo) {
  const words = [];
  let currentWord = [];
  let currentSymbol = "";
  let separatorRun = 0;

  const pushLetter = () => {
    if (!currentSymbol) return;
    const letter = INV_MORSE[currentSymbol] || "?";
    currentWord.push(letter);
    currentSymbol = "";
  };

  const pushWord = () => {
    pushLetter();
    if (!currentWord.length) return;
    words.push(currentWord.join(""));
    currentWord = [];
  };

  for (const ch of codigo) {
    const isSignal = ch === "." || ch === "-" || ch === "_";
    if (isSignal) {
      if (separatorRun >= 2) {
        pushWord();
      }
      separatorRun = 0;
      currentSymbol += ch === "_" ? "-" : ch;
    } else {
      if (currentSymbol) {
        pushLetter();
      }
      separatorRun += 1;
    }
  }

  pushWord();

  if (!words.length && currentWord.length) {
    words.push(currentWord.join(""));
  }

  return words.join(" ");
}

function updateHint() {
  hintEl.textContent = modeHints[mode];
}

function updateStatus(message, type = "info") {
  statusEl.textContent = message;
  statusEl.dataset.type = type;
}
