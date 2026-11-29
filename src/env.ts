import { defineEnvVars } from '@sveltejs/kit/env';

export const variables = defineEnvVars({
	IDENTRA_ADMIN_USERNAME: { schema: (value: string | undefined) => value },
	IDENTRA_ADMIN_PASSWORD: { schema: (value: string | undefined) => value },
	IDENTRA_SESSION_SECRET: { schema: (value: string | undefined) => value }
});
