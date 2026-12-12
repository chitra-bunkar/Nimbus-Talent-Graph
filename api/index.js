// Vercel serverless entry point.
// Wraps the Express app (ESM) from a CommonJS function file.
// The app auto-creates its schema and seeds an empty database on cold start,
// so the demo works even on an ephemeral filesystem (DATABASE_PATH=/tmp/...).

let appPromise;

module.exports = async (req, res) => {
  if (!appPromise) {
    appPromise = import('../server/src/app.js').then((mod) => mod.default);
  }
  const app = await appPromise;
  return app(req, res);
};
