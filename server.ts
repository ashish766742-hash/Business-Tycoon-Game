import express from "express";
import path from "path";
import { spawn, ChildProcessWithoutNullStreams } from "child_process";
import fs from "fs";
import { createServer as createViteServer } from "vite";

interface Session {
  child: ChildProcessWithoutNullStreams;
  buffer: string;
  clients: express.Response[];
  lastActive: number;
}

const app = express();
const PORT = 3000;

app.use(express.json());

// Keep active terminal processes indexed by session ID in-memory
const sessions = new Map<string, Session>();

// Periodically prune stagnant sessions (no input/stream for 20 minutes)
setInterval(() => {
  const now = Date.now();
  for (const [sid, sess] of sessions.entries()) {
    if (now - sess.lastActive > 20 * 60 * 1000) {
      console.log(`Pruning stale tycoon session: ${sid}`);
      try {
        sess.child.kill();
      } catch (e) {}
      sessions.delete(sid);
    }
  }
}, 5 * 60 * 1000);

// API endpoint to start/reset a terminal session
app.post("/api/terminal/start", (req, res) => {
  const { sessionId, reset, name, contact, companyName, difficulty } = req.body;
  if (!sessionId) {
    return res.status(400).json({ error: "sessionId is required." });
  }

  // Handle clean reset requests by clearing this user's sandbox directory
  if (reset) {
    console.log(`Clearing game state for session: ${sessionId}`);
    const userDir = path.join(process.cwd(), "data", sessionId);
    const reportsDir = path.join(process.cwd(), "reports", sessionId);
    try {
      if (fs.existsSync(userDir)) {
        fs.rmSync(userDir, { recursive: true, force: true });
      }
      if (fs.existsSync(reportsDir)) {
        fs.rmSync(reportsDir, { recursive: true, force: true });
      }
    } catch (e) {
      console.error(`Failed to clean directories for session ${sessionId}:`, e);
    }
  }

  // Kill existing session if it exists to initiate clean restarts
  if (sessions.has(sessionId)) {
    const existing = sessions.get(sessionId)!;
    try {
      existing.child.kill();
    } catch (e) {}
    sessions.delete(sessionId);
  }

  console.log(`Spawning new Business Tycoon process for: ${sessionId}`);
  try {
    let startCapital = "50000";
    if (difficulty === "easy") startCapital = "100000";
    if (difficulty === "hard") startCapital = "20000";

    // Run python dynamically as package module to preserve relative imports and decorators logic
    const child = spawn("python3", ["-m", "business_tycoon.main"], {
      env: { 
        ...process.env, 
        PYTHONUNBUFFERED: "1",
        SESSION_ID: sessionId,
        CEO_NAME: name || "Tycoon Mogul",
        CEO_CONTACT: contact || "mogul@enterprise.corp",
        COMPANY_NAME: companyName || "Zenith Solutions",
        START_CAPITAL: startCapital
      },
    });

    const session: Session = {
      child,
      buffer: "",
      clients: [],
      lastActive: Date.now(),
    };

    sessions.set(sessionId, session);

    // Stream inputs to buffer and broadcast to listening SSE streams
    child.stdout.on("data", (data) => {
      const text = data.toString();
      session.buffer += text;
      // Truncate memory buffer if it grows excessively
      if (session.buffer.length > 50000) {
        session.buffer = session.buffer.substring(session.buffer.length - 20000);
      }
      // Broadcast to active SSE listeners
      broadcastToSession(sessionId, text);
    });

    child.stderr.on("data", (data) => {
      const text = data.toString();
      session.buffer += text;
      broadcastToSession(sessionId, text);
    });

    child.on("close", (code) => {
      console.log(`Python process closed for session ${sessionId} with exit code ${code}`);
      broadcastToSession(sessionId, `\r\n\x1b[31;1m[SYSTEM ALERT] Business simulation exited with code: ${code}. Press Start New Game to launch a brand new corporate career!\x1b[0m\r\n`);
    });

    return res.json({ status: "started", sessionId });
  } catch (error: any) {
    console.error("Failed to start python child:", error);
    return res.status(500).json({ error: `Could not load python backend: ${error.message}` });
  }
});

// Write terminal inputs to python standard input channels
app.post("/api/terminal/input", (req, res) => {
  const { sessionId, input } = req.body;
  if (!sessionId) {
    return res.status(400).json({ error: "sessionId is required." });
  }

  const session = sessions.get(sessionId);
  if (!session) {
    return res.status(404).json({ error: "Terminal session not active. Please start first." });
  }

  session.lastActive = Date.now();
  // Pass command down to python process followed by newline
  session.child.stdin.write(input + "\n");
  return res.json({ status: "sent" });
});

// SSE endpoint to stream real-time output
app.get("/api/terminal/stream", (req, res) => {
  const sessionId = req.query.sessionId as string;
  if (!sessionId) {
    return res.status(400).send("sessionId is required");
  }

  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");
  res.flushHeaders();

  const session = sessions.get(sessionId);
  if (!session) {
    // Send standard fallback message
    res.write(`data: ${JSON.stringify({ text: "\x1b[33mNo active session found. Spawning new instance...\r\n\x1b[0m" })}\n\n`);
    res.end();
    return;
  }

  // Add client to broadcast list
  session.clients.push(res);
  session.lastActive = Date.now();

  // Send existing buffered terminal text first to let client catch up
  if (session.buffer) {
    res.write(`data: ${JSON.stringify({ text: session.buffer })}\n\n`);
  }

  req.on("close", () => {
    if (sessions.has(sessionId)) {
      const s = sessions.get(sessionId)!;
      s.clients = s.clients.filter((client) => client !== res);
    }
  });
});

// Helper to broadcast string blocks to all active streams
function broadcastToSession(sessionId: string, text: string) {
  const session = sessions.get(sessionId);
  if (session) {
    const payload = JSON.stringify({ text });
    session.clients.forEach((client) => {
      client.write(`data: ${payload}\n\n`);
    });
  }
}

// REST Endpoint to fetch Python's real-time state syncer
app.get("/api/dashboard", (req, res) => {
  const sessionId = req.query.sessionId as string;
  let dashboardPath = path.join(process.cwd(), "data", "dashboard.json");
  if (sessionId) {
    dashboardPath = path.join(process.cwd(), "data", sessionId, "dashboard.json");
  }

  if (fs.existsSync(dashboardPath)) {
    try {
      const data = fs.readFileSync(dashboardPath, "utf-8");
      return res.json(JSON.parse(data));
    } catch (e: any) {
      return res.status(500).json({ error: `Could not parse dashboard data: ${e.message}` });
    }
  }

  // Fallback defaults if Python has not run yet or data is missing
  return res.json({
    day: 1,
    player: {
      name: "Tycoon Mogul",
      contact: "mogul@enterprise.corp",
      company_name: "Zenith Solutions",
      total_money: 50000.0,
      experience_level: 1,
      level_title: "Small Startup"
    },
    branches: ["Main Headquarters"],
    financials: {
      net_worth: 50000.0,
      cash: 50000.0,
      inventory_valuation: 6400.0,
      investments_valuation: 0.0,
      debts_outstanding: 0.0,
      tax_bracket_percentage: 5.0
    },
    products_count: 3,
    products_list: [
      { id: "PR1", name: "Eco Notebook", category: "Stationery", cost_price: 120, selling_price: 220, quantity: 20, profit_margin: 100 },
      { id: "PR2", name: "Cotton Tote Bag", category: "Apparel", cost_price: 200, selling_price: 380, quantity: 15, profit_margin: 180 },
      { id: "PR3", name: "Bamboo Cutlery", category: "Kitchenware", cost_price: 100, selling_price: 180, quantity: 30, profit_margin: 80 }
    ],
    employees_list: [
      { id: "EMP1", name: "Aarav Sharma", designation: "Junior Sales clerk", salary: 400, performance_score: 75.0, bonus: 32.0 },
      { id: "EMP2", name: "Nisha Patel", designation: "Product Supervisor", salary: 600, performance_score: 82.0, bonus: 90.0 }
    ],
    loans_list: [],
    investments_list: [],
    campaigns_list: []
  });
});

// REST Endpoint to audit generated CSV outputs
app.get("/api/reports/list", (req, res) => {
  const sessionId = req.query.sessionId as string;
  let reportsDir = path.join(process.cwd(), "reports");
  if (sessionId) {
    reportsDir = path.join(process.cwd(), "reports", sessionId);
  }

  if (!fs.existsSync(reportsDir)) {
    return res.json([]);
  }

  try {
    const files = fs.readdirSync(reportsDir);
    const csvFiles = files
      .filter((file) => file.endsWith(".csv"))
      .map((file) => {
        const stats = fs.statSync(path.join(reportsDir, file));
        return {
          filename: file,
          sizeBytes: stats.size,
          mtime: stats.mtime,
        };
      });
    return res.json(csvFiles);
  } catch (e: any) {
    return res.status(500).json({ error: `Could not list reports: ${e.message}` });
  }
});

// REST Endpoint to download a specific report spreadsheet
app.get("/api/reports/download", (req, res) => {
  const filename = req.query.file as string;
  const sessionId = req.query.sessionId as string;
  if (!filename) {
    return res.status(400).send("file query parameter is required.");
  }

  // Clean filename to prevent path traversal exploits
  const safeName = path.basename(filename);
  let filePath = path.join(process.cwd(), "reports", safeName);
  if (sessionId) {
    filePath = path.join(process.cwd(), "reports", sessionId, safeName);
  }

  if (fs.existsSync(filePath)) {
    res.setHeader("Content-Disposition", `attachment; filename="${safeName}"`);
    res.setHeader("Content-Type", "text/csv");
    return fs.createReadStream(filePath).pipe(res);
  } else {
    return res.status(404).send("CSV report not found.");
  }
});

// Vite server integrations
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Express server + Vite middleware online at http://localhost:${PORT}`);
  });
}

startServer();
