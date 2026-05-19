const BASE = process.env.NEXT_PUBLIC_API_BASE_URL ?? "";

/** Central HTTP entry — point `NEXT_PUBLIC_API_BASE_URL` at Railway/Supabase later. */
export async function http(path: string, init?: RequestInit) {
  const url = `${BASE}${path}`;
  return fetch(url, init);
}
