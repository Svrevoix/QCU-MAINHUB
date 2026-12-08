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
	const contextToastKey = 'identra:admin-context-switch';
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
			label: 'QCU Navy & Gold',
			swatch: 'linear-gradient(135deg,#080e1d,#131e3a,#eab308)'
		}
	];

	onMount(() => {
		try {
			const savedTheme = localStorage.getItem('qcu-theme');
			if (savedTheme === 'gold' || savedTheme === 'royal' || savedTheme === 'sky')
				theme = savedTheme;
			if (sessionStorage.getItem(contextToastKey) === '1') {
				sessionStorage.removeItem(contextToastKey);
				contextToastVisible = true;
				contextToastTimer = window.setTimeout(() => (contextToastVisible = false), 3000);
			}
		} catch (error) {
			console.error('Unable to restore the admin login preferences.', error);
		}
		return () => window.clearTimeout(contextToastTimer);
	});

	function selectTheme(nextTheme: Theme) {
		theme = nextTheme;
		try {
			localStorage.setItem('qcu-theme', nextTheme);
		} catch (error) {
			console.error('Unable to save the selected theme.', error);
		}
	}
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
			<div class="theme-picker" role="group" aria-label="Choose a theme">
				{#each themes as option}
					<button
						type="button"
						class:active={theme === option.id}
						aria-label={option.label}
						aria-pressed={theme === option.id}
						title={option.label}
						onclick={() => selectTheme(option.id)}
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
					<div class="portal-badge">ADMIN PORTAL</div>
					<h1>Identra</h1>
					<p class="intro">
						Membership System<br />for Quezon City University Consumers Cooperative
					</p>
					{#if idleLogout}
						<p class="idle-notice" role="status">
							You were signed out after 5 minutes of inactivity.
						</p>
					{/if}

					<label for="username">Username</label>
					<input
						id="username"
						class="field"
						type="text"
						autocomplete="username"
						placeholder="Your username"
						name="username"
						required
					/>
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
		--page: linear-gradient(135deg, #080e1d, #131e3a 58%, #8a6a14);
		--hero: linear-gradient(165deg, #131e3a, #1b2150);
		--card: #0d1528;
		--text: #fff;
		--muted: #c3cbe3;
		--line: rgba(255, 255, 255, 0.14);
		--field: rgba(255, 255, 255, 0.07);
		--fieldline: #7480a6;
		--accent: #facc15;
		--btn: linear-gradient(110deg, #eab308, #facc15, #eab308);
		--btntext: #080e1d;
		--earn: #ffd54a;
		--grow: #3fdc8c;
		min-height: 100vh;
		box-sizing: border-box;
		padding: 32px 16px;
		display: flex;
		align-items: center;
		justify-content: center;
		background: var(--page);
		font-family: 'Plus Jakarta Sans', system-ui, sans-serif;
		color: var(--text);
	}
	.admin-page.royal {
		--page: linear-gradient(135deg, #050b24, #122a7a 50%, #0a6fb8);
		--hero: linear-gradient(165deg, #0b1440, #16307f);
		--card: #0f1a3d;
		--muted: #b9c6ee;
		--fieldline: #6f82bd;
		--accent: #4cc9ff;
		--btn: linear-gradient(110deg, #4cc9ff, #a5e8ff, #38b6ff);
		--btntext: #06163a;
	}
	.admin-page.sky {
		--page: linear-gradient(135deg, #dcecff, #f6fbff 45%, #c9e2fb);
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
		background: radial-gradient(circle, #fff 45%, #ffffff40 70%, transparent 72%);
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
		gap: 16px;
		width: 100%;
		max-width: 400px;
		margin: 0 auto;
	}
	.portal-badge {
		align-self: flex-start;
		font-size: 12px;
		font-weight: 800;
		letter-spacing: 2px;
		padding: 6px 12px;
		border-radius: 999px;
		border: 1px solid var(--accent);
		color: var(--accent);
	}
	h1 {
		margin: 0;
		font-size: 40px;
		font-weight: 800;
		letter-spacing: -1px;
	}
	.intro {
		margin: -10px 0 8px;
		font-size: 15px;
		line-height: 1.6;
		color: var(--muted);
	}
	label {
		display: flex;
		flex-direction: column;
		gap: 8px;
		font-size: 14px;
		font-weight: 700;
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
	}
	.field::placeholder {
		color: var(--muted);
		opacity: 0.85;
	}
	.password-row {
		display: flex;
		gap: 8px;
	}
	.show-button {
		height: 52px;
		padding: 0 16px;
		border-radius: 14px;
		border: 1.5px solid var(--fieldline);
		background: transparent;
		color: var(--text);
		font-weight: 700;
		cursor: pointer;
	}
	.show-button:hover {
		border-color: var(--accent);
	}
	input:focus-visible,
	button:focus-visible {
		outline: 3px solid var(--accent);
		outline-offset: 2px;
	}
	.error {
		min-height: 20px;
		font-size: 14px;
		font-weight: 700;
		color: var(--earn);
	}
	.idle-notice,
	.help-message {
		color: var(--muted);
		font-size: 13px;
	}
	.sign-in {
		height: 54px;
		border: 0;
		border-radius: 999px;
		background: var(--btn);
		color: var(--btntext);
		font:
			800 16px 'Plus Jakarta Sans',
			system-ui,
			sans-serif;
		cursor: pointer;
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
		font-weight: 700;
		cursor: pointer;
	}
	.forgot:hover {
		text-decoration: underline;
	}
	.authorized {
		font-size: 12px;
		text-align: center;
		color: var(--muted);
	}
	.context-toast {
		position: fixed;
		z-index: 20;
		top: 20px;
		right: 20px;
		padding: 12px 18px;
		border: 1px solid var(--line);
		border-radius: 14px;
		background: var(--card);
		color: var(--text);
		box-shadow: 0 12px 32px #0004;
	}
	@keyframes float {
		50% {
			transform: translateY(-12px);
		}
	}
	@keyframes ring {
		100% {
			opacity: 0;
			transform: scale(1.25);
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
		.hero-panel,
		.form-panel {
			flex-basis: 100%;
		}
		.hero-panel {
			padding: 28px 20px;
		}
		.form-panel {
			padding: 32px 22px;
		}
	}
</style>
