const http = require("http");
const fs = require("fs");
const path = require("path");

let facts = [
  "Octopuses have three hearts.",
  "Bananas are technically berries.",
  "Cats cannot taste sweetness.",
  "Venus spins in the opposite direction to most planets."
];

const server = http.createServer((req, res) => {
  // STATIK DOSYALAR
  if (req.method === "GET") {
    let filePath = req.url === "/" ? "/index.html" : req.url;
    let fullPath = path.join(__dirname, "public", filePath);

    if (fs.existsSync(fullPath)) {
      const ext = path.extname(fullPath);
      const types = {
        ".html": "text/html",
        ".css": "text/css",
        ".js": "application/javascript"
      };
      res.writeHead(200, { "Content-Type": types[ext] || "text/plain" });
      fs.createReadStream(fullPath).pipe(res);
      return;
    }

    if (req.url === "/fact") {
      const randomFact = facts[Math.floor(Math.random() * facts.length)];
      res.writeHead(200, { "Content-Type": "application/json" });
      res.end(JSON.stringify({ fact: randomFact }));
      return;
    }
  }

  // FACT EKLEME (YAZAR)
  if (req.method === "POST" && req.url === "/add") {
    let body = "";
    req.on("data", chunk => (body += chunk));
    req.on("end", () => {
      const { fact } = JSON.parse(body);
      if (fact && fact.trim()) facts.push(fact.trim());
      res.writeHead(200, { "Content-Type": "application/json" });
      res.end(JSON.stringify({ ok: true }));
    });
    return;
  }

  res.writeHead(404);
  res.end("Not found");
});

const PORT = process.env.PORT || 3000;

server.listen(PORT, () => {
  console.log("Daily Fact running on port " + PORT);
});