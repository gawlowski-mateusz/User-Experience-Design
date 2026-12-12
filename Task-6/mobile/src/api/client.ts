import { useAuth } from '../store/auth';

/**
 * Adres API. Na emulatorze Androida serwer na komputerze ma adres 10.0.2.2,
 * na telefonie – adres IP komputera w sieci Wi-Fi (np. http://192.168.1.20:8080).
 */
export const API_URL = (process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:8080').replace(/\/$/, '');

/** Błąd API z komunikatem dla użytkownika i błędami przy polach formularza. */
export class ApiError extends Error {
  status: number;
  fields: Record<string, string>;

  constructor(status: number, message: string, fields: Record<string, string> = {}) {
    super(message);
    this.status = status;
    this.fields = fields;
  }
}

interface Options {
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  body?: unknown;
  form?: FormData;
  auth?: boolean;
}

export async function api<T>(path: string, opts: Options = {}): Promise<T> {
  const { method = 'GET', body, form, auth = true } = opts;
  const headers: Record<string, string> = { Accept: 'application/json' };
  const token = useAuth.getState().token;
  if (auth && token) headers.Authorization = `Bearer ${token}`;
  if (body !== undefined) headers['Content-Type'] = 'application/json';

  let res: Response;
  try {
    res = await fetch(API_URL + path, {
      method,
      headers,
      body: form ?? (body !== undefined ? JSON.stringify(body) : undefined),
    });
  } catch {
    throw new ApiError(0, 'Brak połączenia z serwerem. Sprawdź internet i spróbuj ponownie.');
  }

  if (res.status === 401 && auth && token) {
    useAuth.getState().signOut('Sesja wygasła. Zaloguj się ponownie.');
    throw new ApiError(401, 'Sesja wygasła. Zaloguj się ponownie.');
  }

  const text = await res.text();
  const data = text ? safeJson(text) : null;
  if (!res.ok) {
    const problem = (data && typeof data === 'object' ? data : {}) as { detail?: unknown; fields?: unknown };
    const message =
      typeof problem.detail === 'string' && problem.detail ? problem.detail : 'Coś poszło nie tak. Spróbuj ponownie.';
    const fields =
      problem.fields && typeof problem.fields === 'object' ? (problem.fields as Record<string, string>) : {};
    throw new ApiError(res.status, message, fields);
  }
  return data as T;
}

function safeJson(text: string): unknown {
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}

/** Komunikat błędu do pokazania użytkownikowi. */
export function errorMessage(e: unknown): string {
  if (e instanceof ApiError) return e.message;
  return 'Coś poszło nie tak. Spróbuj ponownie.';
}
