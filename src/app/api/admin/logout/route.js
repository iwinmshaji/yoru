import { NextResponse } from 'next/server';
import { route } from '@/lib/api';
import { SESSION_COOKIE } from '@/lib/auth/token';

export const POST = route(
  async () => {
    const response = NextResponse.json({ ok: true });
    response.cookies.set(SESSION_COOKIE, '', { path: '/', maxAge: 0 });
    return response;
  },
  { admin: true },
);
