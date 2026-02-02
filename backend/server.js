const express = require('express');
const { exec, spawn } = require('child_process');
const fs = require('fs');
const path = require('path');
const cors = require("cors");
const { sendMessage } = require('./openai');
const app = express();

app.use(express.json());
app.use(cors());

// LLM
app.post("/chat", async(req, res) => {
  const {messages} = req.body
  console.log("[user message]", messages)
  try{
    const response = await sendMessage(messages)
    console.log("[ai output]", response)
    res.json({response})
  } catch (e) {
    res.status(500).json({ error: "LLM failed to generate. " });
  }
})

// ARDUINO
const CODE = path.join(__dirname, "code/code.ino");

app.get("/api/boards", (req, res) => {
  exec("arduino-cli board list --format json", (err, stdout, stderr) => {
    if (err) return res.status(500).json({ error: err.message });

    try {
      const raw = JSON.parse(stdout);

      res.json({
        detected_ports: raw.detected_ports || []
      });

    } catch (e) {
      res.status(500).json({ error: "No board is detected. " });
    }
  });
});

app.post("/api/compile", (req, res) => {
  const { code, board } = req.body;
  fs.writeFileSync(CODE, code);

  exec(`arduino-cli compile --fqbn ${board} "${path.dirname(CODE)}"`, (err, stdout, stderr) => {
    const output = stdout + stderr;
    res.json({ success: !err, output });
  });
});

app.post("/api/compile-upload", (req, res) => {
  const { code, board, port } = req.body;
  fs.writeFileSync(CODE, code);

  exec(`arduino-cli compile --fqbn ${board} "${path.dirname(CODE)}"`, (err, stdout, stderr) => {
    const compileOutput = stdout + stderr;
    if (err) return res.json({ success: false, output: compileOutput });

    exec(`arduino-cli upload -p ${port} --fqbn ${board} "${path.dirname(CODE)}"`, (err2, stdout2, stderr2) => {
      const uploadOutput = stdout2 + stderr2;
      const fullOutput = compileOutput + "\n" + uploadOutput;
      res.json({ success: !err2, output: fullOutput });
    });
  });
});

app.get('/api/lib/search', (req, res) => {
  const query = String(req.query.q || '').trim();
  const child = spawn("arduino-cli", ["lib", "search", query, "--format", "json"]);

  let out = "";
  let errOut = "";

  child.stdout.on("data", (d) => (out += d.toString()));
  child.stderr.on("data", (d) => (errOut += d.toString()));

  child.on("close", (code) => {
    if (code !== 0) return res.status(500).json({ error: err.message, stderr: errOut });

    try {
      res.json(JSON.parse(out));
    } catch (e) {
      res.status(500).json({ error: 'No search results' });
    }
  });
});

app.post('/api/lib/install', (req, res) => {
  const { name } = req.body;
  if (!name) return res.status(400).json({ success: false, output: 'Missing library name' });
  exec(`arduino-cli lib install "${name}"`, (err, stdout, stderr) => {
    res.json({ success: !err, output: stdout + stderr });
  });
});

app.get('/api/lib/list', (req, res) => {
  exec('arduino-cli lib list --format json', (err, stdout) => {
    if (err) return res.status(500).json({ error: err.message });

    try {
      const parsed = JSON.parse(stdout);
      const installed = (parsed.installed_libraries || []).map(
        lib => lib.library?.name || ''
      );
      res.json({ installed });
    } catch {
      res.status(500).json({ error: 'Failed to parse installed libraries' });
    }
  });
});

app.post('/api/lib/uninstall', (req, res) => {
  const { name } = req.body;
  if (!name) return res.json({ success: false, output: 'Missing library name' });
  exec(`arduino-cli lib uninstall "${name}"`, (err, stdout, stderr) => {
    res.json({ success: !err, output: stdout + stderr });
  });
});

app.get('/api/serial/:port', (req, res) => {
  const port = decodeURIComponent(req.params.port);
  const baud = String(req.query.baud || '9600');
  const fqbn = String(req.query.fqbn || 'arduino:avr:uno');

  if (!port) return res.status(400).end('Missing port');

  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.flushHeaders();

  res.write(`data: [Serial] Connecting to ${port} at ${baud}\n\n`);

  const monitor = spawn('arduino-cli', [
    'monitor', '-p', port, '-b', fqbn, '--config', `baudrate=${baud}`
  ]);

  const ping = setInterval(() => {
    res.write(`event: ping\ndata: keepalive\n\n`);
  }, 15000);

  let buffer = '';

  monitor.stdout.on('data', (data) => {
    buffer += data.toString();
    const lines = buffer.split('\n');
    buffer = lines.pop();
    lines.forEach(line => {
      if (line.trim()) res.write(`data: ${line.trim()}\n\n`);
    });
  });

  monitor.stderr.on('data', (data) => {
    res.write(`data: [Error] ${data.toString().trim()}\n\n`);
  });

  monitor.on('close', () => {
    if (buffer.trim()) res.write(`data: ${buffer.trim()}\n\n`);
    res.write(`data: [Serial] Connection closed\n\n`);
    clearInterval(ping);
    res.end();
  });

  req.on('close', () => {
    monitor.kill('SIGTERM');
    clearInterval(ping);
  });
});


app.listen(3000, () => console.log('Backend connected'));
