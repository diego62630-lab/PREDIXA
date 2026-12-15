
const API_URL = "https://predixa-1.onrender.com";

// Affichage de la date
const dateNode = document.getElementById("today");

const today = new Date();
const dateString = [
  today.getFullYear(),
  String(today.getMonth() + 1).padStart(2, "0"),
  String(today.getDate()).padStart(2, "0")
].join("-");

if (dateNode) {
  dateNode.textContent = new Intl.DateTimeFormat("fr-FR", {
    weekday: "short",
    day: "numeric",
    month: "short"
  }).format(today);
}

// Évite l'insertion de texte HTML non sécurisé
function safeText(value) {
  return String(value ?? "").replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[char]);
}

// Chargement des vrais matchs
async function loadMatches() {
  const container = document.getElementById("matches");
  if (!container) return;

  container.innerHTML = `
    <div class="ball-icon">⚽</div>
    <h3>Chargement des rencontres...</h3>
    <p>Connexion à la source officielle des données.</p>
  `;

  try {
    const response = await fetch(
      `${API_URL}/api/fixtures?date=${dateString}`
    );

    if (!response.ok) {
      throw new Error("Erreur serveur : " + response.status);
    }

    const data = await response.json();

    if (data.errors && Object.keys(data.errors).length > 0) {
      throw new Error("La source football a signalé une erreur.");
    }

    const matches = data.response || [];

    if (matches.length === 0) {
      container.innerHTML = `
        <div class="ball-icon">⚽</div>
        <h3>Aucun match trouvé</h3>
        <p>Aucune rencontre n'est disponible pour cette date.</p>
        <span class="status-tag">DONNÉES ACTUALISÉES</span>
      `;
      return;
    }

    container.className = "matches-list";

    container.innerHTML = `
      <div class="matches-summary">
        <strong>${matches.length} rencontre(s)</strong>
        <span class="status-tag">DONNÉES RÉELLES</span>
      </div>
      ${matches.map(match => {
        const home = match.teams?.home || {};
        const away = match.teams?.away || {};
        const league = match.league?.name || "Compétition";
        const time = match.fixture?.date
          ? new Date(match.fixture.date).toLocaleTimeString("fr-FR", {
              hour: "2-digit",
              minute: "2-digit",
              timeZone: "Europe/Paris"
            })
          : "--:--";

        const status = match.fixture?.status?.short || "";
        const isFinished = ["FT", "AET", "PEN"].includes(status);
        const isLive = ["1H", "2H", "HT", "ET", "LIVE"].includes(status);

        let score = time;

        if (isFinished || isLive) {
          score = `${match.goals?.home ?? 0} - ${match.goals?.away ?? 0}`;
        }

        return `
          <article class="match-card">
            <div class="match-league">
              ${safeText(league)}
              · ${safeText(match.league?.country || "")}
            </div>
            <div class="match-teams">
              <div class="match-team">
                ${home.logo ? `<img src="${safeText(home.logo)}" alt="" loading="lazy">` : ""}
                <strong>${safeText(home.name || "Équipe")}</strong>
              </div>
              <div class="match-score">${safeText(score)}</div>
              <div class="match-team">
                ${away.logo ? `<img src="${safeText(away.logo)}" alt="" loading="lazy">` : ""}
                <strong>${safeText(away.name || "Équipe")}</strong>
              </div>
            </div>
            <div class="match-status">
              ${isLive ? "🔴 EN DIRECT" : isFinished ? "TERMINÉ" : "À VENIR"}
            </div>
          </article>
        `;
      }).join("")}
    `;
  } catch (error) {
    container.innerHTML = `
      <div class="ball-icon">⚠️</div>
      <h3>Connexion impossible</h3>
      <p>${safeText(error.message)}</p>
      <button onclick="loadMatches()">Réessayer</button>
    `;
  }
}

loadMatches();

// Service worker
if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./sw.js").catch(() => {});
  });
}
