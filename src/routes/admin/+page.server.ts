import { fail, redirect } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';
import {
	credentialsConfigured,
	getAdminSession,
	setAdminSession,
	validCredentials
} from '#lib/server/admin-session.js';

export const load: PageServerLoad = ({ cookies }) => {
	if (getAdminSession(cookies)) redirect(303, '/admin/portal');
};

export const actions: Actions = {
	login: async ({ request, cookies, url }) => {
		const formData = await request.formData();
		const username = String(formData.get('username') ?? '');
		const password = String(formData.get('password') ?? '');

		if (!credentialsConfigured()) {
			return fail(503, { error: 'Admin login is not configured on this server.' });
		}
		if (!validCredentials(username, password)) {
			return fail(400, { error: 'Invalid username or password.' });
		}

		setAdminSession(cookies, username.trim(), url.protocol === 'https:');
		redirect(303, '/admin/portal');
	}
};
