import { NextResponse } from 'next/server';
import mongoose from 'mongoose';
import { ZodError } from 'zod';
import { ApiError } from './errors';
import { connectDb } from './db';
import { getAdminSession } from './auth/session';
import { enforceRateLimit } from './rateLimit';
import { logger } from './logger';

const PUBLIC_CACHE = 'public, s-maxage=30, stale-while-revalidate=120';

function errorResponse(error, request) {
  if (error instanceof ApiError) {
    return NextResponse.json({ error: error.message }, { status: error.status });
  }
  if (error instanceof ZodError) {
    const issue = error.issues[0];
    const field = issue.path.join('.');
    return NextResponse.json(
      { error: field ? `${field}: ${issue.message}` : issue.message },
      { status: 400 },
    );
  }
  if (error instanceof mongoose.Error.CastError) {
    return NextResponse.json({ error: 'Invalid identifier' }, { status: 400 });
  }
  if (error?.code === 11000) {
    return NextResponse.json({ error: 'That record already exists' }, { status: 409 });
  }
  logger.error('unhandled api error', error, { path: new URL(request.url).pathname });
  return NextResponse.json({ error: 'Something went wrong. Please try again.' }, { status: 500 });
}

export function route(handler, { admin = false, limit, cache = false } = {}) {
  return async (request, context) => {
    try {
      await connectDb();
      if (admin && !(await getAdminSession())) throw new ApiError(401, 'Unauthorized');
      if (limit) await enforceRateLimit(request, limit);

      const params = context?.params ? await context.params : {};
      const result = await handler({ request, params });
      if (result instanceof Response) return result;

      const response = NextResponse.json(result);
      if (cache) response.headers.set('Cache-Control', PUBLIC_CACHE);
      return response;
    } catch (error) {
      return errorResponse(error, request);
    }
  };
}

export async function readJson(request) {
  try {
    return await request.json();
  } catch {
    throw new ApiError(400, 'Request body must be valid JSON');
  }
}

export function assertObjectId(id) {
  if (!mongoose.isValidObjectId(id)) throw new ApiError(404, 'Not found');
  return id;
}
