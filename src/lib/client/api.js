export async function apiFetch(url, { method = 'GET', body, signal } = {}) {
  const response = await fetch(url, {
    method,
    signal,
    headers: body ? { 'Content-Type': 'application/json' } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    if (response.status === 401 && url.startsWith('/api/admin') && !url.endsWith('/login')) {
      window.location.assign('/admin/login');
    }
    throw new Error(data.error || 'Request failed');
  }
  return data;
}
