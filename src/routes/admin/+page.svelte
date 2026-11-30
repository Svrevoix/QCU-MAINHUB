<script lang="ts">
	import { enhance } from '$app/forms';
	import { page } from '$app/state';
	import { onMount } from 'svelte';

	type Theme = 'gold' | 'royal' | 'sky';

	let { form }: { form?: { error?: string } } = $props();
	let theme = $state<Theme>('gold');
	let showPassword = $state(false);
	let loading = $state(false);
	let help = $state(false);
	let contextToastVisible = $state(false);
	let contextToastTimer: number | undefined;
	const adminContextToastKey = 'identra:admin-context-switch';
	const idleLogout = $derived(page.url.searchParams.get('reason') === 'idle');

	const themes: { id: Theme; label: string; swatch: string }[] = [
		{
			id: 'royal',
			label: 'Midnight Royal',
			swatch: 'linear-gradient(135deg,#0b1440,#2563eb,#22d3ee)'
		},
		{
			id: 'sky',
			label: 'Campus Sky Mist',
			swatch: 'linear-gradient(135deg,#bfdbfe,#ffffff,#bfdbfe)'
		},
		{
			id: 'gold',
			label: 'QCU Navy and Gold',
			swatch: 'linear-gradient(135deg,#0b1330,#1e2a55,#e9b52c)'
		}
	];

	onMount(() => {
		try {
			if (sessionStorage.getItem(adminContextToastKey) === '1') {
				sessionStorage.removeItem(adminContextToastKey);
				contextToastVisible = true;
				contextToastTimer = window.setTimeout(() => (contextToastVisible = false), 3000);
			}
		} catch (error) {
			console.error('Unable to display the admin portal context-switch notification.', error);
		}

		return () => window.clearTimeout(contextToastTimer);
	});
</script>

<svelte:head>
	<title>Identra Admin Login</title>
	<meta
		name="description"
		content="Identra staff and administrator login for Quezon City University Consumers Cooperative."
	/>
	<link
		rel="stylesheet"
		href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap"
	/>
</svelte:head>

<div class="admin-page {theme}">
	<main class="login-shell">
		<header class="brand-header">
			<div class="brand">
				<img src="/identra-shield.png" alt="Identra shield logo" />
				<div>
					<div class="brand-name">Identra</div>
					<div class="brand-subtitle">
						Membership System · Quezon City University Consumers Cooperative
					</div>
				</div>
			</div>

			<div class="theme-picker" aria-label="Choose a theme">
				{#each themes as option}
					<button
						type="button"
						class:active={theme === option.id}
						aria-label={option.label}
						aria-pressed={theme === option.id}
						title={option.label}
						onclick={() => (theme = option.id)}
					>
						<span style={`background: ${option.swatch}`}></span>
					</button>
				{/each}
			</div>
		</header>

		<div class="login-grid">
			<section class="hero-panel" aria-label="Identra mission">
				<div class="shield-wrap">
					<span class="ring-blue ring" aria-hidden="true"></span>
					<span class="ring-green ring" aria-hidden="true"></span>
					<span class="shield-disc" aria-hidden="true"></span>
					<img src="/identra-shield.png" alt="" />
				</div>
				<div class="slogan">
					<span>HELP</span> · <span class="earn">EARN</span> · <span class="grow">GROW</span>
				</div>
				<div class="hero-title">Empowering Members Through Digital Services</div>
				<div class="hero-subtitle">Your Cooperative, Your Partner in Progress</div>
			</section>

			<section class="form-panel">
				<form
					method="POST"
					action="?/login"
					use:enhance={() => {
						loading = true;
						return async ({ update }) => {
							loading = false;
							await update();
						};
					}}
				>
					<div class="form-heading">
						<div class="portal-badge">ADMIN PORTAL</div>
						<h1>Identra</h1>
						<p>
							Membership System<br />
							for Quezon City University Consumers Cooperative
						</p>
						{#if idleLogout}
							<p class="idle-notice" role="status">
								You were signed out after 5 minutes of inactivity.
							</p>
						{/if}
					</div>

					<label>
						<span>Username</span>
						<input
							class="field"
							type="text"
							autocomplete="username"
							placeholder="Your username"
							name="username"
							required
						/>
					</label>

					<div class="password-group">
						<label for="password">Password</label>
						<div class="password-row">
							<input
								id="password"
								class="field"
								type={showPassword ? 'text' : 'password'}
								autocomplete="current-password"
								placeholder="Enter your password"
								name="password"
								required
							/>
							<button
								type="button"
								class="show-button"
								onclick={() => (showPassword = !showPassword)}
							>
								{showPassword ? 'Hide' : 'Show'}
							</button>
						</div>
					</div>

					<div class="error" role="alert">{form?.error ?? ''}</div>
					<button type="submit" class="sign-in" disabled={loading}>
						{loading ? 'Signing in…' : 'Sign In'}
					</button>
					<button type="button" class="forgot" aria-expanded={help} onclick={() => (help = !help)}>
						Forgot Password?
					</button>
					{#if help}
						<div class="help-message" role="status">
							Please contact your system administrator to reset your password.
						</div>
					{/if}
					<div class="authorized">For authorized cooperative staff only.</div>
				</form>
			</section>
		</div>
	</main>
</div>
{#if contextToastVisible}
	<div class="context-toast" role="status">Switched to Admin Portal</div>
{/if}

<style>
	:global(body) {
		margin: 0;
	}

	.admin-page {
		--page: linear-gradient(135deg, #070d1f 0%, #17264d 58%, #8a6a14 100%);
		--hero: linear-gradient(165deg, #131c3a, #1b2150);
		--card: #111a33;
		--text: #fff;
		--muted: #c3cbe3;
		--line: rgba(255, 255, 255, 0.14);
		--field: rgba(255, 255, 255, 0.07);
		--fieldline: #7480a6;
		--accent: #ffd04a;
		--btn: linear-gradient(110deg, #f2b824, #ffe27d, #f2a824);
		--btntext: #17203f;
		--earn: #ffd54a;
		--grow: #3fdc8c;
		min-height: 100vh;
		box-sizing: border-box;
		padding: 32px 16px;
		display: flex;
		align-items: center;
		justify-content: center;
		background: var(--page);
		background-size: 180% 180%;
		animation: drift 16s ease infinite;
		font-family: 'Plus Jakarta Sans', system-ui, sans-serif;
		color: var(--text);
	}

	.admin-page.royal {
		--page: linear-gradient(135deg, #050b24 0%, #122a7a 50%, #0a6fb8 100%);
		--hero: linear-gradient(165deg, #0b1440, #16307f);
		--card: #0f1a3d;
		--muted: #b9c6ee;
		--fieldline: #6f82bd;
		--accent: #4cc9ff;
		--btn: linear-gradient(110deg, #4cc9ff, #a5e8ff, #38b6ff);
		--btntext: #06163a;
	}

	.admin-page.sky {
		--page: linear-gradient(135deg, #dcecff 0%, #f6fbff 45%, #c9e2fb 100%);
		--hero: linear-gradient(165deg, #eaf4ff, #cfe4fb);
		--card: #fff;
		--text: #11214a;
		--muted: #43557f;
		--line: rgba(17, 33, 74, 0.14);
		--field: #f4f8fe;
		--fieldline: #7787ab;
		--accent: #1458c9;
		--btn: linear-gradient(110deg, #1458c9, #1d6fd8, #0f4aa8);
		--btntext: #fff;
		--earn: #8a5700;
		--grow: #0f7a45;
	}

	.login-shell {
		width: 100%;
		max-width: 1080px;
		border-radius: 28px;
		overflow: hidden;
		background: var(--card);
		border: 1px solid var(--line);
		box-shadow: 0 30px 80px rgba(0, 0, 0, 0.35);
		animation: rise 0.7s ease both;
	}

	.brand-header {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: 16px;
		padding: 20px 28px;
		border-bottom: 1px solid var(--line);
	}

	.brand {
		display: flex;
		align-items: center;
		gap: 14px;
	}

	.brand img {
		width: 54px;
		height: 52px;
		object-fit: contain;
	}

	.brand > div {
		display: flex;
		flex-direction: column;
		gap: 2px;
	}

	.brand-name {
		font-size: 20px;
		font-weight: 800;
	}

	.brand-subtitle {
		font-size: 13px;
		color: var(--muted);
	}

	.theme-picker {
		display: flex;
		align-items: center;
		gap: 4px;
	}

	.theme-picker button {
		width: 44px;
		height: 44px;
		border-radius: 50%;
		border: 2px solid transparent;
		background: transparent;
		padding: 7px;
		cursor: pointer;
	}

	.theme-picker button.active {
		border-color: var(--accent);
	}

	.theme-picker button span {
		display: block;
		width: 100%;
		height: 100%;
		border-radius: 50%;
	}

	.login-grid {
		display: flex;
		flex-wrap: wrap;
	}

	.hero-panel,
	.form-panel {
		box-sizing: border-box;
	}

	.hero-panel {
		flex: 1 1 420px;
		min-width: 0;
		padding: 40px 36px;
		background: var(--hero);
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		text-align: center;
		gap: 18px;
	}

	.shield-wrap {
		position: relative;
		width: 250px;
		height: 250px;
		display: flex;
		align-items: center;
		justify-content: center;
	}

	.shield-wrap img {
		position: relative;
		width: 190px;
		height: auto;
		animation: float 5s ease-in-out infinite;
	}

	.ring,
	.shield-disc {
		position: absolute;
		border-radius: 50%;
	}

	.ring {
		inset: 0;
		animation: ring 3s ease-out infinite;
	}

	.ring-blue {
		border: 2px solid var(--accent);
	}

	.ring-green {
		border: 2px solid var(--grow);
		animation-delay: 1.5s;
	}

	.shield-disc {
		inset: 16px;
		background: radial-gradient(circle, #fff 45%, rgba(255, 255, 255, 0.25) 70%, transparent 72%);
	}

	.slogan {
		font-size: 38px;
		font-weight: 800;
		letter-spacing: 1px;
	}

	.earn {
		color: var(--earn);
	}

	.grow {
		color: var(--grow);
	}

	.hero-title {
		font-size: 20px;
		font-weight: 700;
		line-height: 1.35;
	}

	.hero-subtitle {
		font-size: 15px;
		color: var(--muted);
	}

	.form-panel {
		flex: 1 1 380px;
		min-width: 0;
		padding: 48px 36px;
		display: flex;
		flex-direction: column;
		justify-content: center;
	}

	form {
		display: flex;
		flex-direction: column;
		gap: 18px;
		width: 100%;
		max-width: 400px;
		margin: 0 auto;
	}

	.portal-badge {
		display: inline-block;
		font-size: 12px;
		font-weight: 800;
		letter-spacing: 2px;
		padding: 6px 12px;
		border-radius: 999px;
		border: 1px solid var(--accent);
		color: var(--accent);
	}

	h1 {
		margin: 14px 0 4px;
		font-size: 40px;
		font-weight: 800;
		letter-spacing: -1px;
	}

	.form-heading p {
		margin: 0;
		font-size: 15px;
		line-height: 1.6;
		color: var(--muted);
	}

	label,
	.password-group {
		display: flex;
		flex-direction: column;
		gap: 8px;
		font-size: 14px;
		font-weight: 700;
	}

	.password-row {
		display: flex;
		gap: 8px;
	}

	.field {
		box-sizing: border-box;
		width: 100%;
		min-width: 0;
		height: 52px;
		padding: 0 16px;
		border-radius: 14px;
		border: 1.5px solid var(--fieldline);
		background: var(--field);
		color: var(--text);
		font:
			500 16px 'Plus Jakarta Sans',
			system-ui,
			sans-serif;
		transition:
			border-color 0.25s,
			box-shadow 0.25s;
	}

	.field::placeholder {
		color: var(--muted);
		opacity: 0.85;
	}

	.field:focus {
		border-color: var(--accent);
		box-shadow: 0 0 0 4px var(--line);
	}

	input:focus-visible,
	button:focus-visible {
		outline: 3px solid var(--accent);
		outline-offset: 2px;
	}

	.show-button,
	.back-button {
		height: 52px;
		padding: 0 16px;
		border-radius: 14px;
		border: 1.5px solid var(--fieldline);
		background: transparent;
		color: var(--text);
		font:
			700 13px 'Plus Jakarta Sans',
			system-ui,
			sans-serif;
		cursor: pointer;
		transition:
			transform 0.2s,
			border-color 0.2s;
	}

	.show-button {
		width: 76px;
	}

	.show-button:hover,
	.back-button:hover {
		transform: translateY(-2px);
		border-color: var(--accent);
	}

	.error {
		min-height: 20px;
		font-size: 14px;
		font-weight: 700;
		color: var(--earn);
	}
	.idle-notice {
		padding: 10px 12px;
		border: 1px solid rgba(255, 208, 74, 0.45);
		border-radius: 12px;
		background: rgba(255, 208, 74, 0.1);
		color: var(--text);
		font-size: 13px;
	}
	.context-toast {
		position: fixed;
		z-index: 20;
		top: 20px;
		right: 20px;
		padding: 12px 18px;
		border: 1px solid rgba(251, 191, 36, 0.4);
		border-radius: 14px;
		background: #111c33;
		color: #fff;
		font-size: 14px;
		font-weight: 600;
		box-shadow: 0 12px 32px rgba(0, 0, 0, 0.24);
		animation: context-toast-in 0.25s ease both;
	}

	@keyframes context-toast-in {
		from {
			opacity: 0;
			transform: translateY(-8px);
		}
		to {
			opacity: 1;
			transform: translateY(0);
		}
	}

	.sign-in {
		height: 54px;
		border: 0;
		border-radius: 999px;
		background: var(--btn);
		background-size: 220% 100%;
		color: var(--btntext);
		font:
			800 16px 'Plus Jakarta Sans',
			system-ui,
			sans-serif;
		cursor: pointer;
		animation: shine 5s ease infinite;
		transition:
			transform 0.25s,
			box-shadow 0.25s;
	}

	.sign-in:hover {
		transform: translateY(-3px);
		box-shadow: 0 14px 30px rgba(0, 0, 0, 0.3);
	}

	.sign-in:active {
		transform: scale(0.98);
	}

	.sign-in:disabled {
		cursor: wait;
		opacity: 0.75;
	}

	.forgot {
		min-height: 44px;
		border: 0;
		background: none;
		color: var(--accent);
		font:
			700 14px 'Plus Jakarta Sans',
			system-ui,
			sans-serif;
		cursor: pointer;
	}

	.forgot:hover {
		text-decoration: underline;
	}

	.help-message {
		padding: 14px 16px;
		border-radius: 14px;
		border: 1px solid var(--line);
		background: var(--field);
		font-size: 14px;
		line-height: 1.6;
		animation: rise 0.3s ease both;
	}

	.authorized {
		font-size: 12px;
		text-align: center;
		color: var(--muted);
	}

	@keyframes drift {
		0%,
		100% {
			background-position: 0% 50%;
		}
		50% {
			background-position: 100% 50%;
		}
	}

	@keyframes rise {
		from {
			opacity: 0;
			transform: translateY(18px);
		}
		to {
			opacity: 1;
			transform: none;
		}
	}

	@keyframes float {
		0%,
		100% {
			transform: translateY(0);
		}
		50% {
			transform: translateY(-12px);
		}
	}

	@keyframes ring {
		0% {
			opacity: 0.7;
			transform: scale(0.75);
		}
		100% {
			opacity: 0;
			transform: scale(1.25);
		}
	}

	@keyframes shine {
		0%,
		100% {
			background-position: 0 0;
		}
		50% {
			background-position: 100% 0;
		}
	}

	@media (max-width: 760px) {
		.admin-page {
			padding: 16px 10px;
		}

		.brand-header {
			padding: 16px;
		}

		.brand-subtitle {
			max-width: 220px;
		}

		.hero-panel {
			padding: 32px 20px;
		}

		.shield-wrap {
			width: 210px;
			height: 210px;
		}

		.shield-wrap img {
			width: 158px;
		}

		.slogan {
			font-size: 30px;
		}

		.form-panel {
			padding: 40px 20px;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.admin-page,
		.admin-page * {
			animation: none !important;
			transition: none !important;
		}
	}
</style>
