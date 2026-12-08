import { goto } from '$app/navigation';
import { auth } from './auth.svelte.js';

const API = import.meta.env.VITE_API_URL ?? '/api';

export class ApiError extends Error {
	constructor(
		public status: number,
		public code: string,
		message: string,
		public data: Record<string, unknown> = {}
	) {
		super(message);
	}
}

interface Options {
	method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
	body?: unknown;
	/** Treat 401 as "signed out" and go to the login page. Default true. */
	auth?: boolean;
}

export async function api<T = unknown>(path: string, opts: Options = {}): Promise<T> {
	const { method = 'GET', body, auth: useAuth = true } = opts;
	const headers: Record<string, string> = {};
	if (body !== undefined) headers['Content-Type'] = 'application/json';

	let res: Response;
	try {
		res = await fetch(`${API}${path}`, {
			method,
			headers,
			// The session is an httpOnly cookie the browser attaches; the script never sees a token.
			credentials: 'include',
			body: body === undefined ? undefined : JSON.stringify(body)
		});
	} catch {
		throw new ApiError(0, 'NETWORK', 'Cannot reach the server. Check your connection and try again.');
	}

	const data = res.status === 204 ? {} : await res.json().catch(() => ({}));
	if (res.ok) return data as T;

	if (res.status === 401 && useAuth) {
		auth.clear();
		await goto('/login');
	}
	throw new ApiError(res.status, data.error ?? 'ERROR', data.message ?? 'Something went wrong.', data);
}

/** Fetches a file with the session cookie and hands it to the browser as a download. */
export async function download(path: string, fallbackName: string): Promise<void> {
	let res: Response;
	try {
		res = await fetch(`${API}${path}`, { credentials: 'include' });
	} catch {
		throw new ApiError(0, 'NETWORK', 'Cannot reach the server. Check your connection and try again.');
	}
	if (!res.ok) {
		const data = await res.json().catch(() => ({}));
		throw new ApiError(res.status, data.error ?? 'ERROR', data.message ?? 'Something went wrong.', data);
	}
	const name = /filename=([^;]+)/.exec(res.headers.get('Content-Disposition') ?? '')?.[1] ?? fallbackName;
	const url = URL.createObjectURL(await res.blob());
	const a = document.createElement('a');
	a.href = url;
	a.download = name;
	a.click();
	URL.revokeObjectURL(url);
}
