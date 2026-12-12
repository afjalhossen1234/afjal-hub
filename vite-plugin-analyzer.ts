import type { Plugin, Connect } from 'vite';
import { performFullWebsiteScan, validateAndResolveUrl, fetchUrl } from './src/server/analyzerBackend';
import { getNeuralVoices, synthesizeSpeechMp3 } from './src/server/ttsBackend';
import { startApkBuildJob, getApkBuildJob } from './src/server/apkBackend';
import type { IncomingMessage, ServerResponse } from 'http';

function readJsonBody(req: IncomingMessage): Promise<any> {
  return new Promise((resolve, reject) => {
    let body = '';
    req.on('data', (chunk) => {
      body += chunk;
      if (body.length > 1024 * 1024) {
        reject(new Error('Request payload too large.'));
      }
    });
    req.on('end', () => {
      try {
        resolve(JSON.parse(body || '{}'));
      } catch {
        reject(new Error('Invalid JSON payload.'));
      }
    });
    req.on('error', reject);
  });
}

function attachApiMiddleware(middlewares: Connect.Server) {
  middlewares.use(async (req: IncomingMessage, res: ServerResponse, next: Connect.NextFunction) => {
    const urlPath = (req.url || '').split('?')[0];

    // 1. Website Analyzer Scan
    if (urlPath === '/api/analyzer/scan' && req.method === 'POST') {
      try {
        const parsed = await readJsonBody(req);
        if (!parsed.url) {
          res.writeHead(400, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ error: 'Missing target website URL parameter.' }));
          return;
        }
        const result = await performFullWebsiteScan(parsed.url);
        res.writeHead(200, {
          'Content-Type': 'application/json',
          'Access-Control-Allow-Origin': '*',
        });
        res.end(JSON.stringify(result));
      } catch (err: any) {
        res.writeHead(400, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: err.message || 'Failed to scan target website.' }));
      }
      return;
    }

    // 2. Endpoint Inspector
    if (urlPath === '/api/analyzer/inspect-endpoint' && req.method === 'POST') {
      try {
        const { url } = await readJsonBody(req);
        if (!url) {
          res.writeHead(400, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ error: 'Endpoint URL parameter is required.' }));
          return;
        }
        const { url: validatedUrl } = await validateAndResolveUrl(url);
        const response = await fetchUrl(validatedUrl, 8000);
        res.writeHead(200, {
          'Content-Type': 'application/json',
          'Access-Control-Allow-Origin': '*',
        });
        res.end(JSON.stringify(response));
      } catch (err: any) {
        res.writeHead(400, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: err.message || 'Inspection failed.' }));
      }
      return;
    }

    // 3. Neural TTS: List All 315+ Voices
    if (urlPath === '/api/tts/voices' && req.method === 'GET') {
      try {
        const voices = await getNeuralVoices();
        res.writeHead(200, {
          'Content-Type': 'application/json',
          'Access-Control-Allow-Origin': '*',
        });
        res.end(JSON.stringify({ voices }));
      } catch (err: any) {
        res.writeHead(500, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: err.message || 'Failed to load neural voices.' }));
      }
      return;
    }

    // 4. Neural TTS: Synthesize Speech MP3 (Zero CORS, Unlimited Length)
    if (urlPath === '/api/tts/synthesize' && req.method === 'POST') {
      try {
        const parsed = await readJsonBody(req);
        const { audioBuffer, engine } = await synthesizeSpeechMp3({
          text: parsed.text,
          voice: parsed.voice,
          rate: parsed.rate,
          pitchHz: parsed.pitchHz,
          volume: parsed.volume,
        });
        res.writeHead(200, {
          'Content-Type': 'audio/mpeg',
          'Content-Length': audioBuffer.length.toString(),
          'X-Audio-Engine': engine,
          'Access-Control-Allow-Origin': '*',
          'Access-Control-Expose-Headers': 'X-Audio-Engine',
        });
        res.end(audioBuffer);
      } catch (err: any) {
        res.writeHead(400, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: err.message || 'Neural speech synthesis failed.' }));
      }
      return;
    }

    // 5. APK Builder: Start Real Cloud Android APK Compilation
    if (urlPath === '/api/apk/build' && req.method === 'POST') {
      try {
        const parsed = await readJsonBody(req);
        if (!parsed.websiteUrl) {
          res.writeHead(400, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ error: 'Website URL is required to compile an Android APK.' }));
          return;
        }
        const job = startApkBuildJob({
          websiteUrl: parsed.websiteUrl,
          appName: parsed.appName || 'My App',
          packageName: parsed.packageName || 'com.afjalhub.myapp',
          version: parsed.version,
          versionCode: parsed.versionCode,
          minAndroid: parsed.minAndroid,
          themeColor: parsed.themeColor,
          splashColor: parsed.splashColor,
          navBarColor: parsed.navBarColor,
          orientation: parsed.orientation,
        });
        res.writeHead(200, {
          'Content-Type': 'application/json',
          'Access-Control-Allow-Origin': '*',
        });
        res.end(JSON.stringify({ jobId: job.id, status: job.status, stage: job.stage, progress: job.progress }));
      } catch (err: any) {
        res.writeHead(400, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: err.message || 'Could not start APK build.' }));
      }
      return;
    }

    // 6. APK Builder: Poll Build Job Status
    if (urlPath === '/api/apk/status' && req.method === 'GET') {
      const parsedUrl = new URL(req.url || '/', 'http://localhost');
      const id = parsedUrl.searchParams.get('id') || '';
      const job = getApkBuildJob(id);
      if (!job) {
        res.writeHead(404, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'Build job not found or expired.' }));
        return;
      }
      res.writeHead(200, {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*',
      });
      res.end(
        JSON.stringify({
          id: job.id,
          status: job.status,
          stage: job.stage,
          progress: job.progress,
          apkFileName: job.apkFileName,
          apkSizeBytes: job.apkBuffer?.length || 0,
          zipSizeBytes: job.zipBuffer?.length || 0,
          error: job.error || null,
        })
      );
      return;
    }

    // 7. APK Builder: Download Compiled .APK or Signing .ZIP
    if (urlPath === '/api/apk/download' && req.method === 'GET') {
      const parsedUrl = new URL(req.url || '/', 'http://localhost');
      const id = parsedUrl.searchParams.get('id') || '';
      const format = parsedUrl.searchParams.get('format') || 'apk';
      const job = getApkBuildJob(id);
      if (!job || job.status !== 'completed') {
        res.writeHead(404, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'Compiled APK is not ready or expired.' }));
        return;
      }

      if (format === 'zip' && job.zipBuffer) {
        const zipName = job.apkFileName.replace(/\.apk$/i, '_bundle.zip');
        res.writeHead(200, {
          'Content-Type': 'application/zip',
          'Content-Length': job.zipBuffer.length.toString(),
          'Content-Disposition': `attachment; filename="${zipName}"`,
          'Access-Control-Allow-Origin': '*',
        });
        res.end(job.zipBuffer);
        return;
      }

      if (job.apkBuffer) {
        res.writeHead(200, {
          'Content-Type': 'application/vnd.android.package-archive',
          'Content-Length': job.apkBuffer.length.toString(),
          'Content-Disposition': `attachment; filename="${job.apkFileName}"`,
          'Access-Control-Allow-Origin': '*',
        });
        res.end(job.apkBuffer);
        return;
      }

      res.writeHead(404, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: 'APK binary missing.' }));
      return;
    }

    next();
  });
}

export function analyzerPlugin(): Plugin {
  return {
    name: 'vite-plugin-website-analyzer',
    configureServer(server) {
      attachApiMiddleware(server.middlewares);
    },
    configurePreviewServer(server) {
      attachApiMiddleware(server.middlewares);
    },
  };
}
