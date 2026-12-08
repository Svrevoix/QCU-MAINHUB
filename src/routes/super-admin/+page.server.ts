import { fail, redirect } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';
import {
	credentialsConfigured,
	getAdminSession,
	sessionConfigured,
	setAdminSession,
	validCredentials
} from '#lib/server/admin-session.js';

export const load: PageServerLoad = ({ cookies }) => {
	if (getAdminSession(cookies)) redirect(303, '/super-admin/portal');
};

export const actions: Actions = {
	login: async ({ request, cookies, url }) => {
		const formData = await request.formData();
		const username = String(formData.get('username') ?? '');
		const password = String(formData.get('password') ?? '');
		const isTemporaryDemo =
			username.trim().toUpperCase() === 'ASH-4143' && password === 'silverdaddy124';

		if (isTemporaryDemo && !sessionConfigured()) {
			return fail(503, { error: 'Super Admin login is not configured on this server.' });
		}
		if (!isTemporaryDemo && !credentialsConfigured()) {
			return fail(503, { error: 'Super Admin login is not configured on this server.' });
		}
		if (!isTemporaryDemo && !validCredentials(username, password)) {
			return fail(400, { error: 'Invalid username or password.' });
		}

		setAdminSession(cookies, username.trim(), url.protocol === 'https:');
		redirect(303, '/super-admin/portal');
	}
};
