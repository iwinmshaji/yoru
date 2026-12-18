import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { route, readJson } from '@/lib/api';
import Admin from '@/lib/models/Admin';
import { ApiError } from '@/lib/errors';
import { logger } from '@/lib/logger';
import { getClientIp } from '@/lib/rateLimit';
import { createSessionToken, SESSION_COOKIE } from '@/lib/auth/token';
import { sessionCookieOptions } from '@/lib/auth/session';
import { loginInput } from '@/lib/validators';

const DUMMY_HASH = '$2b$12$Y.fhQCSHx1QmW1WVwU218Oh.w2l7LkVALCCvE9Rw2RHMcEWStXqky';

export const POST = route(
  async ({ request }) => {
    const { username, password } = loginInput.parse(await readJson(request));
    const admin = await Admin.findOne({ username: username.toLowerCase() });
    const passwordMatches = await bcrypt.compare(password, admin?.passwordHash ?? DUMMY_HASH);

    if (!admin || !passwordMatches) {
      logger.warn('admin login failed', { ip: getClientIp(request) });
      throw new ApiError(401, 'Invalid username or password');
    }

    logger.info('admin login', { ip: getClientIp(request) });
    const response = NextResponse.json({ ok: true });
    response.cookies.set(SESSION_COOKIE, await createSessionToken(admin), sessionCookieOptions);
    return response;
  },
  { limit: { name: 'login', limit: 8, windowMs: 15 * 60 * 1000 } },
);
