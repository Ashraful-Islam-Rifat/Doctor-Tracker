const BASE = process.env.NEXT_PUBLIC_API_URL;

export async function api(path, { method = 'GET', body, signal } = {}) {
  const token = localStorage.getItem('token');
  const res = await fetch(BASE + path, {
    method, signal,
    headers: { 'Content-Type': 'application/json', ...(token && { Authorization: `Bearer ${token}` }) },
    body: body && JSON.stringify(body),
  });
  const data = res.status === 204 ? null : await res.json().catch(() => ({}));
  if (res.status === 401 && path !== '/auth/login') {
    localStorage.removeItem('token');
    location.href = '/login';
  }
  if (!res.ok) throw new Error(data?.message || 'Request failed. Try again.');
  return data;
}
