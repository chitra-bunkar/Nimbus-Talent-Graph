import app from './app.js';
import { aiStatus } from './services/extractor.ai.js';

const PORT = Number(process.env.PORT) || 4000;

app.listen(PORT, () => {
  console.log(`\n  Nimbus Talent API  →  http://localhost:${PORT}`);
  console.log(`  AI: ${aiStatus().label}`);
  console.log(`  Client dev server (Vite) proxies /api here.\n`);
});
