import { redirect } from '@sveltejs/kit';
import { api, ApiError } from '#lib/api.js';
import { auth, type Teacher } from '#lib/auth.svelte.js';

// Asks the server whether the session cookie is still good; the browser keeps no token to inspect.
export async function load() {
	if (auth.signedIn) return;
	try {
		const { teacher } = await api<{ teacher: Teacher }>('/teacher/me', { auth: false });
		auth.set(teacher);
	} catch (err) {
		if (err instanceof ApiError && err.status === 401) redirect(307, '/login');
		throw err;
	}
}
