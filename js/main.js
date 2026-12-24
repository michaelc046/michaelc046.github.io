const EMAIL = "michaelculos@gmail.com";
const $ = (selettore) => document.querySelector(selettore);

// Menu per telefono
const nav = $("#nav");
const menu = $(".menu");

function apriMenu(aperto) {
  nav.classList.toggle("aperto", aperto);
  menu.setAttribute("aria-expanded", String(aperto));
  menu.textContent = aperto ? "Chiudi" : "Menu";
}

menu.addEventListener("click", () => apriMenu(!nav.classList.contains("aperto")));
nav.addEventListener("click", (e) => { if (e.target.closest("a")) apriMenu(false); });
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && nav.classList.contains("aperto")) {
    apriMenu(false);
    menu.focus();
  }
});

// Riquadro iniziale: scrive a rotazione alcuni esempi di richieste
const ESEMPI = [
  "Vorrei che le email dei clienti si smistassero da sole, con le urgenze in cima",
  "Mi serve un sito per il mio studio, dove i clienti prenotano da soli",
  "Le candidature arrivano ovunque. Le vorrei tutte in un posto solo",
  "Ogni lunedì copio gli ordini in Excel. Vorrei trovarli già pronti",
  "Ho un'officina ma nessun sito. Vorrei farmi trovare online",
  "Vorrei un'app dove la squadra segna le ore dal telefono",
];

const scritto = $("#scritto");
const cursore = $(".cursore");
let visibile = true;

const attendi = (ms) => new Promise((fatto) => setTimeout(fatto, ms));

// Aspetta il tempo indicato, poi resta fermo finché il riquadro non è in vista
async function passo(ms) {
  await attendi(ms);
  while (!visibile || document.hidden) await attendi(200);
}

async function scriviEsempi() {
  cursore.classList.add("fermo");
  await passo(2600);
  for (let i = 1; ; i = (i + 1) % ESEMPI.length) {
    cursore.classList.remove("fermo");
    while (scritto.textContent) {
      scritto.textContent = scritto.textContent.slice(0, -1);
      await passo(14);
    }
    await passo(350);
    for (const lettera of ESEMPI[i]) {
      scritto.textContent += lettera;
      await passo(".,".includes(lettera) ? 320 : 34 + Math.random() * 46);
    }
    cursore.classList.add("fermo");
    await passo(2600);
  }
}

if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
  new IntersectionObserver(([riquadro]) => { visibile = riquadro.isIntersecting; }).observe($(".richiesta"));
  scriviEsempi();
}

// Il modulo prepara un'email: nessun dato viene salvato
$("#modulo").addEventListener("submit", (e) => {
  e.preventDefault();
  const nome = $("#nome").value.trim();
  const azienda = $("#azienda").value.trim();
  const messaggio = $("#messaggio").value.trim();
  const tipo = $('input[name="tipo"]:checked');

  const oggetto = tipo ? `${tipo.value}, richiesta di ${nome}` : `Richiesta di ${nome}`;
  const corpo = `Ciao Michael,\n\n${messaggio}\n\n${nome}${azienda ? `\n${azienda}` : ""}`;

  location.href = `mailto:${EMAIL}?subject=${encodeURIComponent(oggetto)}&body=${encodeURIComponent(corpo)}`;
  $("#esito").textContent = `Controlla la tua app di posta e premi Invia. Se non si è aperta, scrivimi a ${EMAIL}.`;
});

// Copia dell'indirizzo
$("#copia").addEventListener("click", async (e) => {
  const bottone = e.currentTarget;
  try {
    await navigator.clipboard.writeText(EMAIL);
    bottone.textContent = "Copiato";
  } catch {
    getSelection().selectAllChildren($("#indirizzo"));
    bottone.textContent = "Selezionato, ora copialo";
  }
  setTimeout(() => { bottone.textContent = "Copia l'indirizzo"; }, 2500);
});

$("#anno").textContent = new Date().getFullYear();
