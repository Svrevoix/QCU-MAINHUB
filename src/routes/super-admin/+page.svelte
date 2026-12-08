<script lang="ts">
	import { enhance } from '$app/forms';
	import { page } from '$app/state';
	import { onMount } from 'svelte';

	type Theme = 'sky' | 'royal' | 'gold';

	let { form }: { form?: { error?: string } } = $props();
	let theme = $state<Theme>('gold');
	let showPassword = $state(false);
	let loading = $state(false);
	let help = $state(false);
	let remember = $state(false);
	let staffId = $state('');
	let password = $state('');
	let shockwave = $state(false);
	const typedCharacters = $derived(staffId.length + password.length);
	let contextToastVisible = $state(false);
	let contextToastTimer: number | undefined;
	const adminContextToastKey = 'identra:admin-context-switch';
	const idleLogout = $derived(page.url.searchParams.get('reason') === 'idle');

	const themes: { id: Theme; label: string; swatch: string }[] = [
		{
			id: 'sky',
			label: 'Campus Sky Mist',
			swatch: '#38BDF8'
		},
		{
			id: 'royal',
			label: 'Midnight Royal',
			swatch: 'linear-gradient(135deg,#11224D 45%,#38BDF8 46%,#FFFFFF)'
		},
		{
			id: 'gold',
			label: 'QCU Navy & Gold',
			swatch: '#EAB308'
		}
	];

	function selectTheme(nextTheme: Theme) {
		theme = nextTheme;
		try {
			localStorage.setItem('qcu-theme', nextTheme);
		} catch (error) {
			console.error('Unable to save the selected theme.', error);
		}
	}

	onMount(() => {
		try {
			const savedTheme = localStorage.getItem('qcu-theme');
			if (savedTheme === 'sky' || savedTheme === 'royal' || savedTheme === 'gold') {
				theme = savedTheme;
			}
			if (sessionStorage.getItem(adminContextToastKey) === '1') {
				sessionStorage.removeItem(adminContextToastKey);
				contextToastVisible = true;
				contextToastTimer = window.setTimeout(() => (contextToastVisible = false), 3000);
			}
			if (localStorage.getItem('qcu-admin-remember') === '1') {
				remember = true;
				staffId = localStorage.getItem('qcu-admin-id') ?? '';
			}
		} catch (error) {
			console.error('Unable to restore the login preferences.', error);
		}

		return () => window.clearTimeout(contextToastTimer);
	});

	function saveRememberedIdentity() {
		try {
			if (remember) {
				localStorage.setItem('qcu-admin-remember', '1');
				localStorage.setItem('qcu-admin-id', staffId);
			} else {
				localStorage.removeItem('qcu-admin-remember');
				localStorage.removeItem('qcu-admin-id');
			}
		} catch (error) {
			console.error('Unable to save the remembered login.', error);
		}
	}

	function fillDemoCredentials() {
		staffId = 'ASH-4143';
		password = 'silverdaddy124';
	}
</script>

<svelte:head>
	<title>Super Admin Control Portal — Login</title>
	<meta
		name="description"
		content="Super Admin login for the Quezon City University Consumers Cooperative control portal."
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
				<div class="logo" aria-label="QCU logo placeholder">LOGO</div>
				<div>
					<div class="brand-name">Quezon City University Consumers Cooperative</div>
					<div class="brand-subtitle">Super Admin &amp; Staff Control Portal</div>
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
			<section class="hero-panel" aria-label="Super Admin mission">
				<svg
					class="compass"
					class:stage-one={typedCharacters >= 1}
					class:stage-five={typedCharacters >= 5}
					class:stage-eleven={typedCharacters >= 11}
					class:shockwave
					viewBox="0 0 330 250"
					role="img"
					aria-label="Compass beneath constellation stars"
				>
					<ellipse cx="165" cy="198" rx="125" ry="30" fill="var(--pedestal)" />
					<ellipse cx="165" cy="190" rx="52" ry="14" fill="#C28430" />
					<polyline class="constellation segment-one" pathLength="1" points="65,60 135,30" />
					<polyline class="constellation segment-two" pathLength="1" points="135,30 215,52" />
					<polyline class="constellation segment-three" pathLength="1" points="215,52 270,92" />
					<polyline
						class="constellation segment-four"
						pathLength="1"
						points="135,30 165,100 215,52"
					/>
					<g class="stars" fill="var(--accent)">
						<path d="M65 52l3 6 6 1-5 4 1 7-5-4-6 4 2-7-5-4 6-1z" />
						<path d="M135 22l3 6 6 1-5 4 1 7-5-4-6 4 2-7-5-4 6-1z" />
						<path d="M215 44l3 6 6 1-5 4 1 7-5-4-6 4 2-7-5-4 6-1z" />
						<path d="M270 84l3 6 6 1-5 4 1 7-5-4-6 4 2-7-5-4 6-1z" />
					</g>
					<circle
						cx="165"
						cy="150"
						r="42"
						fill="var(--card)"
						stroke="var(--pedestal)"
						stroke-width="5"
					/>
					<circle class="compass-ring" cx="165" cy="150" r="42" />
					<g stroke="var(--accent)" stroke-width="2" opacity=".8">
						<path d="M165 112v8M165 180v8M127 150h8M195 150h8" />
					</g>
					<text
						x="165"
						y="126"
						text-anchor="middle"
						font-size="9"
						font-weight="800"
						fill="var(--accent)"
					>
						N
					</text>
					<g class="needle">
						<path d="M165 118l7 32h-14z" fill="var(--accent)" />
						<path d="M165 182l-7-32h14z" fill="var(--needle-south)" />
					</g>
					<circle class="pivot-glow" cx="165" cy="150" r="4" />
					<circle class="shockwave-ring" cx="165" cy="150" r="42" />
				</svg>

				<div class="headline">
					<span>Govern.</span> <span class="gold-word">Audit.</span>
					<span class="sky-word">Scale.</span>
				</div>
				<h2>Unified Cooperative Operations &amp; Oversight</h2>
				<p>Your Cooperative, Managed With Precision</p>
				<p>Restricted Administrative Access for Authorized Personnel</p>

				<div class="capabilities">
					<div>
						<i>01</i><span><b>Accounting</b> – general ledger, trial balance &amp; journals</span>
					</div>
					<div>
						<i>02</i><span><b>Inventory</b> – store stock, warehouse &amp; auto-refill</span>
					</div>
					<div>
						<i>03</i><span><b>Reports Engine</b> – 22 operational &amp; audit .xlsx exports</span>
					</div>
				</div>
			</section>

			<section class="form-panel">
				<form
					method="POST"
					action="?/login"
					use:enhance={() => {
						saveRememberedIdentity();
						loading = true;
						return async ({ result, update }) => {
							loading = false;
							if (result.type === 'redirect') {
								shockwave = true;
								await new Promise((resolve) => window.setTimeout(resolve, 900));
								shockwave = false;
							}
							await update();
						};
					}}
				>
					<h1>Admin sign in</h1>
					<p class="subtitle">Sign in with your authorized cooperative email or Staff ID.</p>

					<label for="username">Staff ID or Email</label>
					<input
						id="username"
						class="field"
						type="text"
						bind:value={staffId}
						autocomplete="username"
						placeholder="admin@qcu.edu.ph or STF-0000"
						name="username"
						required
					/>
					<div class="hint">Authorized role: Super Admin</div>

					<label for="password">Password</label>
					<div class="password-row">
						<input
							id="password"
							class="field"
							type={showPassword ? 'text' : 'password'}
							bind:value={password}
							autocomplete="current-password"
							placeholder="Enter your password"
							name="password"
							required
						/>
						<button
							type="button"
							class="show-button"
							aria-label={showPassword ? 'Hide password' : 'Show password'}
							aria-pressed={showPassword}
							onclick={() => (showPassword = !showPassword)}
						>
							{showPassword ? 'Hide' : 'Show'}
						</button>
					</div>

					<div class="row">
						<label class="remember" for="remember">
							<input id="remember" type="checkbox" bind:checked={remember} />
							Remember session
						</label>
						<button
							type="button"
							class="forgot"
							aria-expanded={help}
							onclick={() => (help = !help)}
						>
							Forgot password?
						</button>
					</div>

					{#if help}
						<div class="help-message" role="status">
							Password resets are handled by the System Administrator.
						</div>
					{/if}

					<div class:error={!!form?.error} class="message" role="alert">
						{form?.error ?? ''}
					</div>
					<button type="submit" class="sign-in" disabled={loading}>
						{loading ? 'Signing in…' : 'Sign In to Console'}
					</button>

					<button type="button" class="demo-pill" onclick={fillDemoCredentials}>
						Temporary demo login: <b>ASH-4143 / silverdaddy124</b>
					</button>
					<div class="role-routing">Role-based routing: Super Admin only</div>
					<div class="security">
						Unauthorized access is logged. Need access? Contact the System Administrator.
					</div>
					{#if idleLogout}
						<div class="idle-notice" role="status">
							You were signed out after 5 minutes of inactivity.
						</div>
					{/if}
				</form>
			</section>
		</div>
	</main>
</div>

{#if contextToastVisible}
	<div class="context-toast" role="status">Switched to Super Admin Portal</div>
{/if}

<style>
	:global(body) {
		margin: 0;
	}
	.admin-page {
		--page: #080e1d;
		--card: #0b1224;
		--hero: #131e3a;
		--field: #1b2742;
		--pedestal: #1e293b;
		--text: #fff;
		--muted: #aab6d3;
		--line: rgba(255, 255, 255, 0.14);
		--accent: #facc15;
		--accent-two: #eab308;
		--sky: #38bdf8;
		--button-text: #0f172a;
		--needle-south: #475578;
		min-height: 100vh;
		box-sizing: border-box;
		display: grid;
		place-items: center;
		padding: 20px;
		background: var(--page);
		color: var(--text);
		font:
			500 14px/1.5 'Plus Jakarta Sans',
			system-ui,
			sans-serif;
		transition: background 0.3s;
	}
	.admin-page.royal {
		--page: #09142e;
		--card: #11224d;
		--hero: #11224d;
		--field: #172d57;
		--pedestal: #1b315e;
		--muted: #c8d6f0;
		--accent: #38bdf8;
		--accent-two: #38bdf8;
		--sky: #38bdf8;
		--needle-south: #9cb0d3;
	}
	.admin-page.sky {
		--page: #f8fafc;
		--card: #ffffff;
		--hero: #e0f2fe;
		--field: #f8fafc;
		--pedestal: #cbd5e1;
		--text: #0f172a;
		--muted: #475578;
		--line: rgba(15, 23, 42, 0.16);
		--accent: #2563eb;
		--accent-two: #38bdf8;
		--sky: #38bdf8;
		--button-text: #fff;
		--needle-south: #94a3b8;
	}
	.admin-page.sky .constellation {
		stroke: #2563eb;
	}
	.admin-page.sky .stars {
		fill: #eab308;
	}
	.admin-page.sky .compass-ring {
		stroke: #eab308;
	}
	.admin-page.sky text {
		fill: #2563eb;
	}
	.admin-page.royal .stars {
		fill: #cbd5e1;
	}
	.admin-page.royal .constellation {
		stroke: #38bdf8;
	}
	.admin-page.gold {
		--page: #080e1d;
		--card: #0d1528;
		--hero: #131e3a;
		--field: #131e3a;
		--pedestal: #1e293b;
		--accent: #facc15;
		--accent-two: #eab308;
		--sky: #38bdf8;
	}
	.login-shell {
		width: 100%;
		max-width: 880px;
		background: var(--card);
		border: 1px solid var(--line);
		border-radius: 22px;
		overflow: hidden;
		box-shadow: 0 30px 80px rgba(0, 0, 0, 0.35);
	}
	.brand-header {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 12px;
		padding: 14px 20px;
		border-bottom: 1px solid var(--line);
	}
	.brand {
		display: flex;
		align-items: center;
		gap: 12px;
		min-width: 0;
	}
	.logo {
		width: 40px;
		height: 40px;
		flex: none;
		display: grid;
		place-items: center;
		border: 1.5px dashed var(--line);
		border-radius: 10px;
		font-size: 9px;
		font-weight: 700;
		color: var(--muted);
	}
	.brand-name {
		font-size: 15px;
		line-height: 1.2;
		font-weight: 800;
	}
	.brand-subtitle {
		font-size: 11px;
		color: var(--muted);
	}
	.theme-picker {
		display: flex;
		gap: 10px;
		flex: none;
	}
	.theme-picker button {
		width: 24px;
		height: 24px;
		border-radius: 50%;
		border: 2px solid transparent;
		padding: 0;
		cursor: pointer;
		box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.2);
	}
	.theme-picker button.active {
		box-shadow:
			0 0 0 2px var(--card),
			0 0 0 4px var(--accent);
	}
	.theme-picker button span {
		display: block;
		width: 100%;
		height: 100%;
		border-radius: 50%;
	}
	button:focus-visible,
	input:focus-visible {
		outline: 2px solid var(--accent);
		outline-offset: 3px;
	}
	.login-grid {
		display: grid;
		grid-template-columns: 1fr 1fr;
	}
	.hero-panel {
		box-sizing: border-box;
		min-width: 0;
		padding: 22px 28px 26px;
		background: var(--hero);
		border-right: 1px solid var(--line);
		display: flex;
		flex-direction: column;
	}
	.compass {
		width: 100%;
		max-width: 330px;
		margin: 0 auto;
		display: block;
		overflow: visible;
	}
	.constellation {
		fill: none;
		stroke: var(--accent);
		stroke-width: 1.4;
		stroke-linecap: round;
		stroke-dasharray: 1;
		stroke-dashoffset: 1;
		transition:
			stroke-dashoffset 1.2s cubic-bezier(0.22, 1, 0.36, 1),
			all 1.2s cubic-bezier(0.22, 1, 0.36, 1);
	}
	.compass.stage-one .segment-one {
		stroke-dashoffset: 0;
	}
	.compass.stage-five .segment-one,
	.compass.stage-five .segment-two,
	.compass.stage-five .segment-three,
	.compass.stage-five .segment-four {
		stroke-dashoffset: 0;
	}
	.compass.stage-five .segment-two {
		transition-delay: 0.12s;
	}
	.compass.stage-five .segment-three {
		transition-delay: 0.24s;
	}
	.compass.stage-five .segment-four {
		transition-delay: 0.36s;
	}
	.stars path {
		animation: bob 4s ease-in-out infinite;
		transform-box: fill-box;
		transform-origin: center;
	}
	.stars path:nth-child(2) {
		animation-delay: -1s;
	}
	.stars path:nth-child(3) {
		animation-delay: -2s;
	}
	.stars path:nth-child(4) {
		animation-delay: -3s;
	}
	.compass-ring {
		fill: none;
		stroke: var(--accent);
		stroke-width: 3;
		opacity: 0.45;
		filter: none;
		transition: all 1.2s cubic-bezier(0.22, 1, 0.36, 1);
	}
	.compass.stage-one .compass-ring {
		opacity: 0.9;
		filter: drop-shadow(0 0 5px var(--accent));
	}
	.compass.stage-eleven .compass-ring {
		opacity: 1;
		filter: drop-shadow(0 0 10px var(--accent));
	}
	.pivot-glow {
		fill: #c28430;
		opacity: 0.65;
		filter: none;
		transition: all 1.2s cubic-bezier(0.22, 1, 0.36, 1);
	}
	.compass.stage-eleven .pivot-glow {
		fill: var(--accent);
		opacity: 1;
		filter: drop-shadow(0 0 9px var(--accent));
	}
	.needle {
		transform-box: fill-box;
		transform-origin: center;
		transform: rotate(-28deg);
		transition:
			transform 1s ease-out,
			all 1.2s cubic-bezier(0.22, 1, 0.36, 1);
	}
	.compass.stage-eleven .needle {
		transform: rotate(0deg);
		transition:
			transform 1.4s ease-out,
			all 1.2s cubic-bezier(0.22, 1, 0.36, 1);
	}
	.compass text {
		transition: all 1.2s cubic-bezier(0.22, 1, 0.36, 1);
	}
	.compass.stage-eleven text {
		fill: var(--accent);
		filter: drop-shadow(0 0 7px var(--accent));
	}
	.shockwave-ring {
		fill: none;
		stroke: #eab308;
		stroke-width: 4;
		opacity: 0;
		transform: scale(1);
		transform-box: fill-box;
		transform-origin: center;
		pointer-events: none;
	}
	.admin-page.royal .shockwave-ring {
		stroke: #38bdf8;
	}
	.admin-page.sky .shockwave-ring {
		stroke: #2563eb;
	}
	.compass.shockwave .shockwave-ring {
		animation: compass-shockwave 900ms cubic-bezier(0.16, 1, 0.3, 1) both;
	}
	.compass.shockwave .compass-ring {
		opacity: 1;
		filter: drop-shadow(0 0 14px var(--accent)) drop-shadow(0 0 24px var(--accent));
	}
	.compass.shockwave text,
	.compass.shockwave .pivot-glow {
		filter: drop-shadow(0 0 14px var(--accent));
	}
	.headline {
		font-size: 36px;
		font-weight: 800;
		letter-spacing: -0.8px;
		line-height: 1.1;
		margin: 6px 0 14px;
	}
	.gold-word {
		color: var(--accent);
	}
	.sky-word {
		color: var(--sky);
	}
	.hero-panel h2 {
		margin: 0 0 4px;
		font-size: 16px;
	}
	.hero-panel p {
		margin: 0;
		font-size: 11.5px;
		color: var(--muted);
	}
	.capabilities {
		margin-top: auto;
		padding-top: 18px;
	}
	.capabilities div {
		display: flex;
		gap: 12px;
		padding: 9px 0;
		border-bottom: 1px solid var(--line);
		font-size: 12px;
		color: var(--muted);
	}
	.capabilities div:last-child {
		border: 0;
	}
	.capabilities i {
		font-style: normal;
		color: var(--accent);
		font-weight: 800;
	}
	.capabilities b {
		color: var(--text);
	}
	.form-panel {
		box-sizing: border-box;
		padding: 36px 36px 28px;
	}
	form {
		width: 100%;
		max-width: 400px;
	}
	h1 {
		margin: 0 0 4px;
		font-size: 28px;
		font-weight: 800;
		letter-spacing: -0.4px;
	}
	.subtitle {
		color: var(--muted);
		font-size: 13px;
		margin: 0 0 22px;
	}
	label {
		display: block;
		font-weight: 700;
		font-size: 12px;
		margin: 14px 0 6px;
	}
	.field {
		box-sizing: border-box;
		width: 100%;
		height: 46px;
		background: var(--field);
		border: 1px solid var(--line);
		border-radius: 12px;
		padding: 0 14px;
		outline: 0;
		color: var(--text);
		font:
			500 14px 'Plus Jakarta Sans',
			system-ui,
			sans-serif;
		transition:
			border-color 0.2s,
			box-shadow 0.2s;
	}
	.field::placeholder {
		color: var(--muted);
	}
	.field:focus {
		border-color: var(--accent);
		box-shadow: 0 0 0 3px color-mix(in srgb, var(--accent) 25%, transparent);
	}
	.hint {
		font-size: 11px;
		color: var(--muted);
		margin-top: 6px;
	}
	.password-row {
		display: flex;
		gap: 10px;
	}
	.show-button {
		height: 46px;
		padding: 0 16px;
		background: var(--field);
		border: 1px solid var(--line);
		border-radius: 12px;
		color: var(--text);
		font-size: 12px;
		font-weight: 700;
		cursor: pointer;
	}
	.show-button:hover {
		border-color: var(--accent);
	}
	.row {
		display: flex;
		justify-content: space-between;
		align-items: center;
		margin: 16px 0 22px;
		font-size: 12.5px;
	}
	.remember {
		display: flex;
		align-items: center;
		gap: 8px;
		margin: 0;
		font-weight: 500;
		cursor: pointer;
	}
	.forgot {
		background: none;
		border: 0;
		color: var(--accent);
		font-weight: 700;
		cursor: pointer;
		padding: 0;
	}
	.forgot:hover {
		text-decoration: underline;
	}
	.help-message {
		margin: -10px 0 14px;
		padding: 10px 14px;
		border: 1px solid var(--line);
		border-radius: 12px;
		font-size: 12px;
		color: var(--muted);
	}
	.message {
		min-height: 20px;
		margin-top: 10px;
		font-size: 12.5px;
		font-weight: 600;
		text-align: center;
	}
	.message.error {
		color: #ff8b94;
	}
	.sign-in {
		width: 100%;
		height: 48px;
		border: 0;
		border-radius: 99px;
		background: linear-gradient(110deg, var(--accent-two), var(--accent), var(--accent-two));
		color: var(--button-text);
		font-size: 14px;
		font-weight: 800;
		cursor: pointer;
		transition:
			transform 0.2s,
			box-shadow 0.2s;
	}
	.sign-in:hover {
		transform: translateY(-2px);
		box-shadow: 0 10px 24px rgba(0, 0, 0, 0.3);
	}
	.sign-in:disabled {
		opacity: 0.6;
		cursor: wait;
	}
	.demo-pill {
		width: 100%;
		margin-top: 12px;
		border: 1px solid var(--line);
		border-radius: 12px;
		padding: 10px 14px;
		background: transparent;
		color: var(--muted);
		font-size: 12px;
		text-align: center;
		cursor: pointer;
	}
	.demo-pill b {
		color: var(--text);
	}
	.demo-pill:hover {
		border-color: var(--accent);
	}
	.role-routing {
		margin-top: 12px;
		border: 1px solid var(--line);
		border-radius: 12px;
		padding: 10px 14px;
		text-align: center;
		font-size: 12px;
		color: var(--muted);
	}
	.security,
	.idle-notice {
		text-align: center;
		font-size: 11.5px;
		color: var(--muted);
		margin-top: 16px;
	}
	.idle-notice {
		padding: 10px;
		border: 1px solid var(--line);
		border-radius: 12px;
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
		font-size: 14px;
		font-weight: 600;
		box-shadow: 0 12px 32px rgba(0, 0, 0, 0.24);
	}
	@keyframes bob {
		50% {
			transform: translateY(-6px);
		}
	}
	@keyframes compass-shockwave {
		0% {
			opacity: 0.9;
			transform: scale(1);
		}
		100% {
			opacity: 0;
			transform: scale(4.5);
		}
	}
	@media (max-width: 780px) {
		.admin-page {
			padding: 16px 10px;
		}
		.login-grid {
			grid-template-columns: 1fr;
		}
		.hero-panel {
			border-right: 0;
			border-bottom: 1px solid var(--line);
		}
		.form-panel {
			padding: 28px 22px;
		}
		.brand-subtitle {
			display: none;
		}
	}
	@media (prefers-reduced-motion: reduce) {
		* {
			animation: none !important;
			transition: none !important;
		}
	}
</style>
