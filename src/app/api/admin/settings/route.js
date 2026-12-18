import { route, readJson } from '@/lib/api';
import { getSettings, saveSettings } from '@/lib/queries/settings';
import { settingsInput } from '@/lib/validators';

export const GET = route(async () => getSettings(), { admin: true });

export const PUT = route(
  async ({ request }) => {
    const values = settingsInput.parse(await readJson(request));
    await saveSettings(values);
    return values;
  },
  { admin: true },
);
