import { Request, Response, NextFunction } from "express";
import { db, usersTable } from "@workspace/db";
import { eq } from "drizzle-orm";

const SESSION_SECRET = process.env.SESSION_SECRET || "smartnast_secret_2024";

function base64url(str: string): string {
  return Buffer.from(str).toString("base64url");
}

function decodeBase64url(str: string): string {
  return Buffer.from(str, "base64url").toString("utf8");
}

function sign(payload: object): string {
  const header = base64url(JSON.stringify({ alg: "HS256", typ: "JWT" }));
  const body = base64url(JSON.stringify(payload));
  const sig = base64url(
    require("crypto")
      .createHmac("sha256", SESSION_SECRET)
      .update(`${header}.${body}`)
      .digest("base64url"),
  );
  return `${header}.${body}.${sig}`;
}

function verify(token: string): { id: number; email: string } | null {
  try {
    const [header, body, sig] = token.split(".");
    const expectedSig = base64url(
      require("crypto")
        .createHmac("sha256", SESSION_SECRET)
        .update(`${header}.${body}`)
        .digest("base64url"),
    );
    if (sig !== expectedSig) return null;
    return JSON.parse(decodeBase64url(body));
  } catch {
    return null;
  }
}

export function createToken(id: number, email: string): string {
  return sign({ id, email, iat: Date.now() });
}

export function verifyToken(token: string): { id: number; email: string } | null {
  return verify(token);
}

export async function hashPassword(password: string): Promise<string> {
  const crypto = await import("crypto");
  return crypto
    .createHash("sha256")
    .update(password + SESSION_SECRET)
    .digest("hex");
}

export async function getAuthUser(req: Request): Promise<{ id: number; email: string } | null> {
  const auth = req.headers.authorization;
  if (!auth || !auth.startsWith("Bearer ")) return null;
  const token = auth.slice(7);
  return verifyToken(token);
}

export async function requireAuth(req: Request, res: Response, next: NextFunction): Promise<void> {
  const user = await getAuthUser(req);
  if (!user) {
    res.status(401).json({ message: "غير مصرح" });
    return;
  }
  (req as any).user = user;
  next();
}
