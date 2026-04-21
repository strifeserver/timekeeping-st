import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import fs from 'fs';
import net from 'net';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const rootDir = join(__dirname, '..');
const apiPortFile = join(rootDir, '.api-port');

const app = express();
const port = 5001;

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Debug Middleware
app.use((req, res, next) => {
  if (req.url.startsWith('/api')) {
    console.log(`[API REQUEST] ${req.method} ${req.url}`);
  }
  next();
});

const apiDir = join(rootDir, 'api');

// Robust Router for dynamic path resolving
const router = express.Router();

async function scanRoutes(dir, baseRoute = '') {
  if (!fs.existsSync(dir)) return;
  const items = fs.readdirSync(dir);

  for (const item of items) {
    const fullPath = join(dir, item);
    const stat = fs.statSync(fullPath);

    if (stat.isDirectory()) {
      if (item === 'lib') continue;
      await scanRoutes(fullPath, `${baseRoute}/${item}`);
    } else if (item.endsWith('.js')) {
      const fileName = item.replace('.js', '').replace('index', '');
      const routePath = `${baseRoute}/${fileName}`.replace(/\/$/, '') || '/';
      
      const modulePath = `file://${fullPath.replace(/\\/g, '/').replace(/ /g, '%20')}`;
      
      router.all(routePath, async (req, res) => {
        try {
          console.log(`🎯 Route Matched: ${routePath}`);
          const { default: handler } = await import(`${modulePath}?update=${Date.now()}`);
          
          // Re-parse query for absolute safety on Windows
          const urlObj = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
          const params = {};
          urlObj.searchParams.forEach((v, k) => { params[k] = v; });

          const finalQuery = { ...params, ...req.query, ...req.params };
          Object.defineProperty(req, 'query', {
            value: finalQuery,
            writable: true,
            configurable: true,
            enumerable: true
          });

          if (typeof handler === 'function') {
            return await handler(req, res);
          }
          res.status(500).json({ error: 'Handler not exportable' });
        } catch (err) {
          console.error(`❌ Handler Error in ${routePath}:`, err);
          if (!res.headersSent) res.status(500).json({ error: err.message });
        }
      });
      
      console.log(`🚀 Mounted: ${routePath}`);
    }
  }
}

async function start() {
  console.log('🏗️ Starting API Emulator (Direct Router Build)...');
  try {
    await scanRoutes(apiDir);
    
    // Mount the dynamic router under /api
    app.use('/api', router);
    
    // 404 handler for /api
    app.use('/api', (req, res) => {
      console.warn(`[404] Resource not found: ${req.url}`);
      res.status(404).json({ error: 'Not Found', path: req.url });
    });

    app.listen(port, '0.0.0.0', () => {
      console.log('=========================================');
      console.log(`✅ API Emulator is LIVE at http://localhost:${port}`);
      console.log('=========================================');
      fs.writeFileSync(apiPortFile, port.toString());
    });

  } catch (err) {
    console.error('❌ Boot Error:', err);
  }
}

start();
process.stdin.resume();
