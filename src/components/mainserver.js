const express = require('express');
const { exec, spawn } = require('child_process');
const fs = require('fs');
const path = require('path');
const cors = require('cors');
const app = express();
app.use(cors());
app.use(express.json());

// List boards and ports
app.get('/api/boards', (req, res) => {
  exec('arduino-cli board list --format json', (err, stdout) => {
    if (err) return res.status(500).json({ error: err.message });
    try {
      const raw = JSON.parse(stdout);
      // Extract boards from detected_ports
      const boards = [];
      for (const portInfo of raw.detected_ports || []) {
        const port = portInfo.port?.address || portInfo.port?.label || '';
        if (portInfo.matching_boards && portInfo.matching_boards.length > 0) {
          for (const board of portInfo.matching_boards) {
            boards.push({
              port,
              name: board.name || 'Unknown Board',
              fqbn: board.fqbn || ''
            });
          }
        } else {
          // Still add the port for manual FQBN entry
          boards.push({
            port,
            name: 'Unknown Board',
            fqbn: ''
          });
        }
      }
      console.log('Normalized boards sent to frontend:', boards);
      res.json({ boards });
    } catch (e) {
      res.status(500).json({ error: 'Failed to parse board list' });
    }
  });
});

// Compile only
app.post('/api/compile', (req, res) => {
  const { code, board, port } = req.body;
  const sketchDir = path.join(__dirname, 'tmp-sketch');
  const sketchFile = path.join(sketchDir, 'tmp-sketch.ino');
  fs.mkdirSync(sketchDir, { recursive: true });
  fs.writeFileSync(sketchFile, code);

  console.log(`arduino-cli compile --fqbn ${board} "${sketchDir}"`);
  exec(`arduino-cli compile --fqbn ${board} "${sketchDir}"`, (err, stdout, stderr) => {
    const compileOutput = stdout + stderr;
    console.log(compileOutput);
    if (err) {
      console.log('Compile failed:\n', compileOutput);
      return res.json({ success: false, output: compileOutput });
    }
    return res.json({ success: true, output: compileOutput });
  });
});

// Compile and upload
app.post('/api/compile-upload', (req, res) => {
  const { code, board, port } = req.body;
  const sketchDir = path.join(__dirname, 'tmp-sketch');
  const sketchFile = path.join(sketchDir, 'tmp-sketch.ino');
  fs.mkdirSync(sketchDir, { recursive: true });
  fs.writeFileSync(sketchFile, code);

  // compile
  exec(`arduino-cli compile --fqbn ${board} "${sketchDir}"`, (err, stdout, stderr) => {
    const compileOutput = stdout + stderr;
    if (err) {
      console.log('Compile failed:\n', compileOutput);
      return res.json({ success: false, output: compileOutput });
    }

    // upload
    exec(`arduino-cli upload -p ${port} --fqbn ${board} "${sketchDir}"`, (err2, stdout2, stderr2) => {
      const uploadOutput = stdout2 + stderr2;
      const fullOutput = compileOutput + '\n' + uploadOutput;

      if (err2) {
        console.log('Upload failed:\n', fullOutput);
        return res.json({ success: false, output: fullOutput });
      }

      console.log('Upload success:\n', fullOutput);
      res.json({ success: true, output: fullOutput });
    });
  });
});

// Search for libraries
app.get('/api/lib/search', (req, res) => {
  const query = String(req.query.q ?? '').trim();
  console.log(`arduino-cli lib search "${query}" --format json`);
  exec(`arduino-cli lib search "${query}" --format json`, (err, stdout) => {
    if (err) return res.status(500).json({error: err.message});
    try {
      const parsed = JSON.parse(stdout);
      res.json(parsed);
    } catch(e) {
      console.log("JSON parse failed. ");
    }
  });
})

// install library 
app.post(`/api/lib/install`, (req, res) => {
  const {name} = req.body;
  if (!name) return res.status(500).json({error: 'Please input library name. '});

  console.log(`arduino-cli lib install "${name}"`);
  exec(`arduino-cli lib install "${name}"`, (err, stdout, stderr) => {
    const output = stdout + stderr;
    if(err) return res.json({success: false, output});
    res.json({success: true, output});
  });
});

app.get('/api/lib/list', (req, res) => {
  exec('arduino-cli lib list --format json', (err, stdout) => {
    if (err) return res.status(500).json({ error: err.message });

    try {
      const parsed = JSON.parse(stdout);
      const names = (parsed.installed_libraries || []).map(
        item => item.library?.name ?? ''
      );
      res.json({ installed: names });
    } catch {
      
    }
  });
});

// Uninstall a library
app.post('/api/lib/uninstall', (req, res) => {
  const { name } = req.body;
  console.log('Body received:', req.body);

  if (!name) return res.status(400).json({ success: false, output: 'No library name provided' });


  console.log(`arduino-cli lib uninstall "${name}"`);
  exec(`arduino-cli lib uninstall "${name}"`, (err, stdout, stderr) => {
    const output = stdout + stderr;
    if (err) return res.json({ success: false, output });
    res.json({ success: true, output });
  });
});

app.get('/api/serial/:port', (req, res) => {
  const port = decodeURIComponent(req.params.port || '');
  const baud = String(req.query.baud || '9600');
  const fqbn = String(req.query.fqbn || 'arduino:avr:uno');

  if (!port) {
    res.status(400).end('Missing port');
    return;
  }

  console.log(`Starting serial monitor for port: ${port}, baud: ${baud}, fqbn: ${fqbn}`);

  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  res.setHeader('Access-Control-Allow-Origin', '*'); // since EventSource is cross-origin
  res.flushHeaders();

  // Send initial connection message
  res.write(`data: [Serial Monitor] Connecting to ${port} at ${baud} baud...\n\n`);

  const cmd = ['monitor', '-p', port, '-b', fqbn, '--config', `baudrate=${baud}`];
  console.log('Running command:', 'arduino-cli', cmd.join(' '));

  const monitor = spawn('arduino-cli', cmd);

  const ping = setInterval(() => {
    res.write(`event: ping\ndata: keepalive\n\n`);
  }, 15000);

  // Buffer to accumulate serial data
  let serialBuffer = '';

  monitor.stdout.on('data', (data) => {
    const chunk = data.toString();
    serialBuffer += chunk;
    
    // Process complete lines
    const lines = serialBuffer.split('\n');
    // Keep the last incomplete line in the buffer
    serialBuffer = lines.pop() || '';
    
    // Send complete lines
    lines.forEach(line => {
      if (line.trim()) {
        console.log(`Serial output: ${line.trim()}`);
        res.write(`data: ${line.trim()}\n\n`);
      }
    });
  });

  monitor.stderr.on('data', (data) => {
    const error = data.toString().trim();
    console.log(`Serial stderr: ${error}`);
    res.write(`data: [Serial Error] ${error}\n\n`);
  });

  monitor.on('error', (err) => {
    console.log(`Monitor process error: ${err.message}`);
    res.write(`data: [Connection Error] ${err.message}\n\n`);
    clearInterval(ping);
    res.end();
  });

  monitor.on('close', (code) => {
    // Send any remaining buffered data
    if (serialBuffer.trim()) {
      console.log(`Serial output: ${serialBuffer.trim()}`);
      res.write(`data: ${serialBuffer.trim()}\n\n`);
    }
    
    console.log(`Monitor process closed with code: ${code}`);
    if (code === 0) {
      res.write(`data: [Serial Monitor] Connection closed\n\n`);
    } else {
      res.write(`data: [Serial Monitor] Connection failed (exit code: ${code})\n\n`);
    }
    clearInterval(ping);
    res.end();
  });

  req.on('close', () => {
    monitor.kill('SIGTERM');
    clearInterval(ping);
  });
});


app.listen(3001, () => console.log('Backend running on port 3001')); 