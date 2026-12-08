import {
	IDENTRA_ADMIN_PASSWORD,
	IDENTRA_ADMIN_USERNAME,
	IDENTRA_SESSION_SECRET
} from '$app/env/private';
import { createHmac, timingSafeEqual } from 'node:crypto';

const SESSION_COOKIE = 'identra-admin-session';
const SESSION_DURATION = 8 * 60 * 60;

function sessionSecret() {
	const secret = IDENTRA_SESSION_SECRET;
	return secret && secret.length >= 32 ? secret : null;
}

function sign(payload: string, secret: string) {
	return createHmac('sha256', secret).update(payload).digest('base64url');
}

function safeEqual(left: string, right: string) {
	const a = Buffer.from(left);
	const b = Buffer.from(right);
	return a.length === b.length && timingSafeEqual(a, b);
}

export function validCredentials(username: string, password: string) {
	const expectedUsername = IDENTRA_ADMIN_USERNAME;
	const expectedPassword = IDENTRA_ADMIN_PASSWORD;
	return Boolean(
		expectedUsername &&
		expectedPassword &&
		safeEqual(username.trim().toUpperCase(), expectedUsername.trim().toUpperCase()) &&
		safeEqual(password, expectedPassword)
	);
}

export function sessionConfigured() {
	return Boolean(sessionSecret());
}

export function credentialsConfigured() {
	return Boolean(IDENTRA_ADMIN_USERNAME && IDENTRA_ADMIN_PASSWORD && sessionSecret());
}

export function createAdminSession(username: string) {
	const secret = sessionSecret();
	if (!secret) throw new Error('IDENTRA_SESSION_SECRET must be set to at least 32 characters.');

	const payload = Buffer.from(
		JSON.stringify({ username, expiresAt: Date.now() + SESSION_DURATION * 1000 })
	).toString('base64url');
	return `${payload}.${sign(payload, secret)}`;
}

export function readAdminSession(token: string | undefined) {
	const secret = sessionSecret();
	if (!secret || !token) return null;

	const [payload, signature, extra] = token.split('.');
	if (!payload || !signature || extra !== undefined) return null;
	if (!safeEqual(signature, sign(payload, secret))) return null;

	try {
		const session: unknown = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
		if (
			typeof session !== 'object' ||
			session === null ||
			!('username' in session) ||
			typeof session.username !== 'string' ||
			!('expiresAt' in session) ||
			typeof session.expiresAt !== 'number' ||
			session.expiresAt <= Date.now()
		) {
			return null;
		}
		return { username: session.username };
	} catch {
		return null;
	}
}

export function setAdminSession(
	cookies: import('@sveltejs/kit').Cookies,
	username: string,
	secure: boolean
) {
	cookies.set(SESSION_COOKIE, createAdminSession(username), {
		path: '/',
		httpOnly: true,
		sameSite: 'lax',
		secure,
		maxAge: SESSION_DURATION
	});
}

export function getAdminSession(cookies: import('@sveltejs/kit').Cookies) {
	return readAdminSession(cookies.get(SESSION_COOKIE));
}

export function clearAdminSession(cookies: import('@sveltejs/kit').Cookies) {
	cookies.delete(SESSION_COOKIE, { path: '/' });
}
