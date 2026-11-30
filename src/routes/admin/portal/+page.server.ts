import { redirect } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';
import { clearAdminSession, getAdminSession } from '#lib/server/admin-session.js';

export const load: PageServerLoad = ({ cookies }) => {
	const session = getAdminSession(cookies);
	if (!session) redirect(303, '/admin');
	return { username: session.username };
};

export const actions: Actions = {
	logout: ({ cookies }) => {
		clearAdminSession(cookies);
		redirect(303, '/admin');
	},
	idleLogout: ({ cookies }) => {
		clearAdminSession(cookies);
		redirect(303, '/login?reason=idle');
	}
};
