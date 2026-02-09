import jwt from "jsonwebtoken";

function must(value, name) {
  if (!value) throw new Error(`Missing ${name}`);
  return value;
}

export function authRequired(req, res, next) {
  try {
    const header = req.headers.authorization || "";
    const [, token] = header.split(" ");
    if (!token) return res.status(401).json({ error: "Missing token" });

    const secret = must(process.env.JWT_SECRET, "JWT_SECRET");
    const payload = jwt.verify(token, secret);

    req.user = {
      id: payload.sub,
      role: payload.role,
      walletAddress: payload.walletAddress
    };

    return next();
  } catch {
    return res.status(401).json({ error: "Invalid token" });
  }
}

