import bcrypt from 'bcryptjs';
import { route, readJson } from '@/lib/api';
import Admin from '@/lib/models/Admin';
import { ApiError } from '@/lib/errors';
import { getAdminSession } from '@/lib/auth/session';
import { passwordInput } from '@/lib/validators';

export const POST = route(
  async ({ request }) => {
    const { currentPassword, newPassword } = passwordInput.parse(await readJson(request));
    const session = await getAdminSession();
    const admin = await Admin.findById(session.sub);
    if (!admin || !(await bcrypt.compare(currentPassword, admin.passwordHash))) {
      throw new ApiError(400, 'Current password is incorrect');
    }
    admin.passwordHash = await bcrypt.hash(newPassword, 12);
    await admin.save();
    return { ok: true };
  },
  { admin: true, limit: { name: 'password', limit: 5, windowMs: 15 * 60 * 1000 } },
);
