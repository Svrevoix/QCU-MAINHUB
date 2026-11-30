<script lang="ts">
	import AdminLogin from '../admin/+page.svelte';
	import type { PageProps } from './$types';

	let { form }: PageProps = $props();
</script>

<AdminLogin form={form ?? undefined} />
