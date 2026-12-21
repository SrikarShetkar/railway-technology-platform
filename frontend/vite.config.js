import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
export default defineConfig(({mode}) => {
  const env = loadEnv(mode, process.cwd(), '');
  const proxy = { '/api': { target: env.RAIL_API_PROXY_TARGET || 'http://127.0.0.1:5000', changeOrigin: true,
    configure(proxy) { proxy.on('error', (_err,_req,res) => {
      if (!res.headersSent && typeof res.writeHead === 'function') {
        res.writeHead(502, { 'Content-Type':'application/json' });
        res.end(JSON.stringify({success:false,message:'Railway API unavailable. Start the backend and MongoDB, and check the API port.'}));
      }
    }); }
  }};
  return {plugins:[react()],server:{port:5173,proxy},preview:{port:4173,proxy}};
});
