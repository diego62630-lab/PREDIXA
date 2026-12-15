
const http = require("http");
const https = require("https");

const PORT = process.env.PORT || 3000;
const API_KEY = process.env.API_FOOTBALL_KEY;
const API_HOST = "v3.football.api-sports.io";

const server = http.createServer((req, res) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");

  if (req.method === "OPTIONS") {
    res.writeHead(204);
    return res.end();
  }

  const url = new URL(req.url, `http://${req.headers.host}`);

  const allowed = ["/api/fixtures", "/api/standings"];

  if (!allowed.includes(url.pathname)) {
    res.writeHead(404);
    return res.end(JSON.stringify({ error: "Route inconnue" }));
  }

  if (!API_KEY) {
    res.writeHead(500);
    return res.end(JSON.stringify({ error: "Clé API non configurée" }));
  }

  const params = new URLSearchParams();

  if (url.pathname === "/api/fixtures") {
    if (url.searchParams.has("date")) {
      params.set("date", url.searchParams.get("date"));
    }
    if (url.searchParams.has("league")) {
      params.set("league", url.searchParams.get("league"));
    }
    if (url.searchParams.has("season")) {
      params.set("season", url.searchParams.get("season"));
    }
    if (url.searchParams.has("team")) {
      params.set("team", url.searchParams.get("team"));
    }
  }

  if (url.pathname === "/api/standings") {
    for (const key of ["league", "season"]) {
      if (url.searchParams.has(key)) {
        params.set(key, url.searchParams.get(key));
      }
    }
  }

  const path = url.pathname.replace("/api", "") + "?" + params.toString();

  const options = {
    hostname: API_HOST,
    path,
    method: "GET",
    headers: {
      "x-apisports-key": API_KEY
    }
  };

  https.get(options, (apiRes) => {
    let data = "";

    apiRes.on("data", chunk => data += chunk);

    apiRes.on("end", () => {
      res.writeHead(apiRes.statusCode || 200, {
        "Content-Type": "application/json"
      });
      res.end(data);
    });
  }).on("error", () => {
    res.writeHead(502);
    res.end(JSON.stringify({ error: "Erreur API Football" }));
  });
});

server.listen(PORT, () => {
  console.log(`PREDIXA API démarrée sur le port ${PORT}`);
});
