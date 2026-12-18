import RateLimit from './models/RateLimit';
import { ApiError } from './errors';

export function getClientIp(request) {
  return (
    request.headers.get('x-nf-client-connection-ip') ||
    request.headers.get('x-forwarded-for')?.split(',')[0].trim() ||
    'unknown'
  );
}

async function withinLimit(key, limit, windowMs) {
  const now = new Date();
  const active = await RateLimit.findOneAndUpdate(
    { key, expiresAt: { $gt: now } },
    { $inc: { count: 1 } },
    { new: true },
  );
  if (active) return active.count <= limit;

  await RateLimit.updateOne(
    { key },
    { $set: { count: 1, expiresAt: new Date(now.getTime() + windowMs) } },
    { upsert: true },
  );
  return true;
}

export async function enforceRateLimit(request, { name, limit, windowMs }) {
  const allowed = await withinLimit(`${name}:${getClientIp(request)}`, limit, windowMs);
  if (!allowed) throw new ApiError(429, 'Too many attempts. Please wait a few minutes and try again.');
}
