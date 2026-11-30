<script lang="ts">
	import { onMount } from 'svelte';
	import type { LayoutProps } from './$types';

	let { children }: LayoutProps = $props();
	let warningVisible = $state(false);
	let secondsRemaining = $state(60);
	let contextToastVisible = $state(false);
	let logoutForm: HTMLFormElement | undefined = $state();

	const adminContextToastKey = 'identra:admin-context-switch';
	const warningDelay = 4 * 60 * 1000;
	const logoutDelay = 60 * 1000;
	let warningTimeout: ReturnType<typeof setTimeout>;
	let logoutTimeout: ReturnType<typeof setTimeout>;
	let countdownInterval: ReturnType<typeof setInterval>;
	let contextToastTimer: number | undefined;

	function clearTimers() {
		clearTimeout(warningTimeout);
		clearTimeout(logoutTimeout);
		clearInterval(countdownInterval);
	}

	function clearLocalAuthState() {
		const appAuthKey = /(?:auth|session)/i;
		for (const storage of [localStorage, sessionStorage]) {
			for (let index = storage.length - 1; index >= 0; index--) {
				const key = storage.key(index);
				if (key && (/^sb-.+-auth-token$/i.test(key) || appAuthKey.test(key))) {
					storage.removeItem(key);
				}
			}
		}
	}

	function submitIdleLogout() {
		clearTimers();
		warningVisible = false;
		try {
			clearLocalAuthState();
		} catch (error) {
			console.error('Unable to clear client-side auth storage before idle logout.', error);
		}
		const form = logoutForm ?? document.createElement('form');
		form.method = 'POST';
		form.action = '?/idleLogout';
		if (!logoutForm) document.body.append(form);
		form.requestSubmit();
	}

	function scheduleIdleLogout() {
		clearTimers();
		warningVisible = false;
		secondsRemaining = 60;
		warningTimeout = setTimeout(() => {
			warningVisible = true;
			const expiresAt = Date.now() + logoutDelay;
			countdownInterval = setInterval(() => {
				secondsRemaining = Math.max(0, Math.ceil((expiresAt - Date.now()) / 1000));
			}, 250);
			logoutTimeout = setTimeout(submitIdleLogout, logoutDelay);
		}, warningDelay);
	}

	function handleActivity(event: Event) {
		if (
			warningVisible &&
			event.target instanceof Element &&
			event.target.closest('.stay-logged-in')
		) {
			return;
		}
		scheduleIdleLogout();
	}

	function stayLoggedIn() {
		scheduleIdleLogout();
	}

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

		const events: (keyof WindowEventMap)[] = [
			'mousemove',
			'mousedown',
			'keydown',
			'scroll',
			'touchstart'
		];
		events.forEach((name) => window.addEventListener(name, handleActivity, { passive: true }));
		scheduleIdleLogout();
		return () => {
			events.forEach((name) => window.removeEventListener(name, handleActivity));
			clearTimers();
			window.clearTimeout(contextToastTimer);
		};
	});
</script>

{@render children()}

{#if contextToastVisible}
	<div class="context-toast" role="status">Switched to Admin Portal</div>
{/if}

<form
	bind:this={logoutForm}
	method="POST"
	action="?/idleLogout"
	class="logout-form"
	aria-hidden="true"
>
	<button type="submit" tabindex="-1">Sign out</button>
</form>

{#if warningVisible}
	<div class="idle-backdrop">
		<dialog
			class="idle-modal"
			open
			aria-modal="true"
			aria-labelledby="idle-title"
			aria-describedby="idle-description"
		>
			<div class="idle-mark" aria-hidden="true">!</div>
			<h2 id="idle-title">Session Expiring Soon</h2>
			<p id="idle-description">
				For your security, you’ll be signed out after 5 minutes of inactivity.
			</p>
			<p class="countdown" aria-live="polite">
				Signing out in <b>{secondsRemaining}</b>
				{secondsRemaining === 1 ? 'second' : 'seconds'}
			</p>
			<button class="stay-logged-in" type="button" onclick={stayLoggedIn}>Stay Logged In</button>
		</dialog>
	</div>
{/if}

<style>
	.logout-form {
		position: fixed;
		width: 1px;
		height: 1px;
		overflow: hidden;
		clip: rect(0, 0, 0, 0);
		white-space: nowrap;
	}

	.context-toast {
		position: fixed;
		top: 20px;
		right: 20px;
		z-index: 1100;
		padding: 12px 18px;
		border: 1px solid rgba(251, 191, 36, 0.4);
		border-radius: 14px;
		background: #111c33;
		color: #fff;
		box-shadow: 0 12px 32px rgba(0, 0, 0, 0.24);
		font:
			600 14px 'Plus Jakarta Sans',
			system-ui,
			sans-serif;
		animation: idle-fade 0.2s ease both;
	}

	.idle-backdrop {
		position: fixed;
		inset: 0;
		z-index: 1000;
		display: grid;
		place-items: center;
		padding: 20px;
		background: rgba(3, 8, 20, 0.78);
		backdrop-filter: blur(7px);
		animation: idle-fade 0.2s ease both;
	}

	.idle-modal {
		position: relative;
		box-sizing: border-box;
		width: min(100%, 440px);
		margin: 0;
		padding: 30px;
		border: 1px solid rgba(255, 208, 74, 0.36);
		border-radius: 22px;
		background: #0f172a;
		color: #fff;
		box-shadow: 0 28px 80px rgba(0, 0, 0, 0.48);
		text-align: center;
		animation: idle-rise 0.28s ease both;
	}

	.idle-mark {
		width: 50px;
		height: 50px;
		margin: 0 auto 14px;
		display: grid;
		place-items: center;
		border: 1px solid rgba(255, 208, 74, 0.6);
		border-radius: 16px;
		background: rgba(255, 208, 74, 0.12);
		color: #ffd04a;
		font-size: 24px;
		font-weight: 800;
	}

	.idle-modal h2 {
		margin: 0;
		color: #fff;
		font:
			800 22px/1.3 'Plus Jakarta Sans',
			system-ui,
			sans-serif;
	}

	.idle-modal p {
		color: #cbd5e1;
		font:
			500 14px/1.65 'Plus Jakarta Sans',
			system-ui,
			sans-serif;
	}

	.countdown {
		margin: 18px 0;
		font-variant-numeric: tabular-nums;
	}

	.countdown b {
		color: #ffd04a;
		font-size: 20px;
	}

	.stay-logged-in {
		min-height: 46px;
		padding: 0 22px;
		border: 0;
		border-radius: 999px;
		background: linear-gradient(110deg, #f2b824, #ffe27d, #f2a824);
		color: #17203f;
		font:
			800 13px 'Plus Jakarta Sans',
			system-ui,
			sans-serif;
		cursor: pointer;
		transition:
			transform 0.2s,
			box-shadow 0.2s;
	}

	.stay-logged-in:hover {
		transform: translateY(-2px);
		box-shadow: 0 10px 24px rgba(0, 0, 0, 0.28);
	}

	.stay-logged-in:focus-visible {
		outline: 3px solid #ffd04a;
		outline-offset: 3px;
	}

	@keyframes idle-fade {
		from {
			opacity: 0;
		}
		to {
			opacity: 1;
		}
	}

	@keyframes idle-rise {
		from {
			opacity: 0;
			transform: translateY(12px) scale(0.98);
		}
		to {
			opacity: 1;
			transform: none;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.idle-backdrop,
		.idle-modal {
			animation: none;
		}

		.stay-logged-in {
			transition: none;
		}
	}
</style>
