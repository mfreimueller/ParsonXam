export interface Teacher {
	id: number;
	email: string;
	displayName: string;
}

// The session itself is an httpOnly cookie. Only the non-secret profile lives here, in memory;
// the (app) layout asks the server who is signed in on every page load.
class Auth {
	teacher = $state<Teacher | null>(null);

	constructor() {
		// Earlier versions kept the session token here. Remove that leftover.
		try {
			localStorage.removeItem('parsonxam.teacher.session');
		} catch {
			// Storage blocked: nothing to remove.
		}
	}

	get signedIn(): boolean {
		return this.teacher !== null;
	}

	set(teacher: Teacher): void {
		this.teacher = teacher;
	}

	clear(): void {
		this.teacher = null;
	}
}

export const auth = new Auth();
