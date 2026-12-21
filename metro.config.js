const { getDefaultConfig } = require("expo/metro-config");

const config = getDefaultConfig(__dirname);
const enhance = config.server.enhanceMiddleware;
const routes = new Map([
  ["GET /__ozzzle/auth/me", "/auth/me"],
  ["PATCH /__ozzzle/users/me", "/users/me"],
  ["DELETE /__ozzzle/users/me", "/users/me"],
]);

// Browser development only. Never accept an arbitrary upstream or forward cookies.
config.server.enhanceMiddleware = (middleware, server) => {
  const next = enhance ? enhance(middleware, server) : middleware;
  return async (req, res, done) => {
    if (!req.url.startsWith("/__ozzzle/")) return next(req, res, done);
    const path = routes.get(req.method + " " + req.url);
    const { host, origin, authorization } = req.headers;
    res.setHeader("Cache-Control", "no-store");
    res.setHeader("Content-Type", "application/json");
    const fail = (status, message) => {
      res.statusCode = status;
      res.end(JSON.stringify({ message }));
    };
    if (!path) return fail(404, "Unknown route");
    if (!/^(localhost|127\.0\.0\.1):\d+$/.test(host) ||
        (origin && origin !== "http://" + host)) {
      return fail(403, "Local requests only");
    }
    if (!authorization?.startsWith("Bearer ")) return fail(401, "Sign in required");
    try {
      let body;
      if (req.method === "PATCH") {
        const chunks = [];
        let size = 0;
        for await (const chunk of req) {
          size += chunk.length;
          if (size > 65536) return fail(413, "Profile too large");
          chunks.push(chunk);
        }
        body = Buffer.concat(chunks);
      }
      const result = await fetch("https://ozzzle.yoon-g.cloud" + path, {
        method: req.method,
        headers: { Authorization: authorization, "Content-Type": "application/json" },
        body,
        redirect: "error",
        signal: AbortSignal.timeout(15000),
      });
      const payload = await result.text();
      res.statusCode = result.status;
      res.end(payload);
    } catch {
      fail(502, "Could not reach the Ozzzle API");
    }
  };
};

module.exports = config;