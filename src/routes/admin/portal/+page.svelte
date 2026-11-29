<script lang="ts">
	import type { PageData } from './$types';

	type Theme = 'gold' | 'royal' | 'sky';
	type View =
		| 'dash'
		| 'members'
		| 'form'
		| 'profile'
		| 'loans'
		| 'loan'
		| 'dividends'
		| 'withdrawals'
		| 'Organization'
		| 'Departments'
		| 'Reports'
		| 'My account';
	type Modal = '' | 'unsaved' | 'email' | 'withdraw' | 'loan' | 'declare';
	type Payment = { date: string; amount: number; method: string; reference: string };
	type Member = {
		id: string;
		last: string;
		first: string;
		mi: string;
		suffix: string;
		role: string;
		status: 'Active' | 'Withdrawn';
		joined: string;
		capital: number;
		email: string;
		phone: string;
		city: string;
		barangay: string;
		office: string;
		gender: string;
		civil: string;
		birthday: string;
		province: string;
		zip: string;
		nationality: string;
		occupation: string;
		group: string;
		employment: string;
		coopEmployee: string;
		house?: string;
		street?: string;
	};
	type Loan = {
		no: number;
		memberId: string;
		principal: number;
		term: number;
		released: string;
		payments: Payment[];
		claimed: boolean;
		guarantor?: string;
	};

	let { data }: { data: PageData } = $props();
	let theme = $state<Theme>('gold');
	let view = $state<View>('dash');
	let menu = $state(false);
	let modal = $state<Modal>('');
	let toast = $state('');
	let toastTimer: ReturnType<typeof setTimeout> | undefined;
	let pendingView = $state<View>('members');
	let period = $state('year');
	let from = $state(`${new Date().getFullYear()}-01-01`);
	let to = $state(new Date().toISOString().slice(0, 10));
	let appliedRange = $state<[string, string]>([
		`${new Date().getFullYear()}-01-01`,
		new Date().toISOString().slice(0, 10)
	]);
	let query = $state('');
	let memberFilter = $state('all');
	let showChanges = $state(false);
	let memberId = $state('2026-0004');
	let form = $state<Record<string, string | number | undefined>>({});
	let formDirty = $state(false);
	let formError = $state('');
	let memberKind = $state<'Individual' | 'Organization'>('Individual');
	let editingId = $state<string | null>(null);
	let loanFilter = $state('Active loans');
	let loanNo = $state(2);
	let paymentAmount = $state('');
	let paymentMethod = $state('Cash');
	let referenceType = $state('Sales Invoice No.');
	let reference = $state('');
	let paymentDate = $state('');
	let paymentError = $state('');
	let withdrawReason = $state('');
	let withdrawalSearch = $state('');
	let withdrawalFilter = $state('all');
	let changesModalText = $state('');
	let newLoan = $state({
		memberId: '',
		product: '',
		principal: '',
		term: '',
		release: '',
		guarantor: ''
	});
	let loanError = $state('');
	let dividendYear = $state(String(new Date().getFullYear()));
	let dividendRate = $state('100');
	let members = $state<Member[]>([
		makeMember('2026-0001', 'Santos', 'Maria', 'Member', 4000),
		makeMember('2026-0002', 'Reyes', 'Jose', 'Member', 4000),
		makeMember('2026-0003', 'Cruz', 'Ana', 'Education committee', 4000),
		makeMember('2026-0004', 'Dela Cruz', 'Juan', 'Member', 4000),
		makeMember('2026-0005', 'Ramos', 'Liza', 'Audit committee', 0)
	]);
	let loans = $state<Loan[]>([
		{
			no: 1,
			memberId: '2026-0001',
			principal: 10000,
			term: 6,
			released: '2026-03-02',
			payments: [{ date: '2026-08-31', amount: 10000, method: 'Cash', reference: 'SI-SAMPLE-1' }],
			claimed: true
		},
		{
			no: 2,
			memberId: '2026-0004',
			principal: 25000,
			term: 12,
			released: '2026-11-09',
			payments: [],
			claimed: false
		},
		{
			no: 4,
			memberId: '2026-0001',
			principal: 30000,
			term: 12,
			released: '2026-11-16',
			payments: [],
			claimed: false
		}
	]);
	let applications = $state([{ no: 3, memberId: '2026-0002', amount: 35000, term: 60 }]);
	let withdrawals = $state<{ id: string; name: string; date: string; reason: string }[]>([]);
	let dividendRuns = $state([
		{ year: 2026, rate: 5, status: 'Paid', members: 4, gross: 800, declared: '11/20/2026' }
	]);

	const themeNames: Record<Theme, string> = {
		gold: 'Navy & Gold',
		royal: 'Midnight Royal',
		sky: 'Sky Mist'
	};
	const navItems: { id: View; label: string }[] = [
		{ id: 'dash', label: 'Dashboard' },
		{ id: 'members', label: 'Members' },
		{ id: 'loans', label: 'Loans' },
		{ id: 'dividends', label: 'Dividends' },
		{ id: 'withdrawals', label: 'Withdrawals' },
		{ id: 'Organization', label: 'Organization' },
		{ id: 'Departments', label: 'Departments' },
		{ id: 'Reports', label: 'Reports' }
	];
	const monthNames = [
		'Jan',
		'Feb',
		'Mar',
		'Apr',
		'May',
		'Jun',
		'Jul',
		'Aug',
		'Sep',
		'Oct',
		'Nov',
		'Dec'
	];
	const periods = [
		['month', 'This month'],
		['last', 'Last month'],
		['quarter', 'Quarter'],
		['year', 'Year'],
		['custom', 'Custom']
	];
	const history: [number, number, number | null][] = [
		[0, 0, null],
		[0, 0, null],
		[10000, 0, null],
		[0, 1600, 100],
		[0, 1600, 90],
		[0, 1700, null],
		[0, 1700, 100],
		[0, 3400, 95],
		[0, 0, null],
		[0, 0, null],
		[55000, 0, null],
		[0, 0, null]
	];
	const memberFields = [
		['last', 'Surname *'],
		['first', 'First Name *'],
		['mi', 'M.I.'],
		['suffix', 'Suffix'],
		['birthday', 'Birthday *', 'date'],
		['gender', 'Gender *'],
		['civil', 'Civil Status'],
		['nationality', 'Nationality'],
		['email', 'Email *', 'email'],
		['phone', 'Contact Number *', 'tel'],
		['house', 'House/Unit/Room No.'],
		['street', 'Street Name'],
		['city', 'City/Municipality *'],
		['barangay', 'Barangay *'],
		['province', 'Province *'],
		['zip', 'ZIP Code *'],
		['role', 'Cooperative Role *'],
		['office', 'Office *'],
		['group', 'Employment Group *'],
		['employment', 'Employment Status *'],
		['occupation', 'Occupation']
	] as const;

	function makeMember(
		id: string,
		last: string,
		first: string,
		role: string,
		capital: number
	): Member {
		return {
			id,
			last,
			first,
			mi: '',
			suffix: '',
			role,
			status: 'Active',
			joined: '03/04/2024',
			capital,
			email: `${first.toLowerCase()}@example.com`,
			phone: '+63 999 999 9999',
			city: 'Quezon City',
			barangay: 'San Bartolome',
			office: 'COOP',
			gender: first === 'Jose' || first === 'Juan' ? 'Male' : 'Female',
			civil: 'Single',
			birthday: '1995-03-15',
			province: 'Metro Manila',
			zip: '1116',
			nationality: 'Filipino',
			occupation: 'Services managers not elsewhere classified (PSOC 1439)',
			group: 'Admin',
			employment: 'Plantilla',
			coopEmployee: 'No'
		};
	}

	const peso = (value: number) =>
		'₱' + value.toLocaleString('en-PH', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
	const amountValue = (value: string) => Number(value.replace(/,/g, '')) || 0;
	function moneyDraft(value: string) {
		const cents = Number(value.replace(/\D/g, '').slice(0, 11)) || 0;
		return (cents / 100).toLocaleString('en-PH', {
			minimumFractionDigits: 2,
			maximumFractionDigits: 2
		});
	}
	const today = () => new Date().toISOString().slice(0, 10);
	const usDate = (value: string) =>
		value ? `${value.slice(5, 7)}/${value.slice(8, 10)}/${value.slice(0, 4)}` : '—';
	const fullName = (member: Member) => `${member.first} ${member.last}`.trim();
	const initials = (member: Member) =>
		`${member.first[0] ?? ''}${member.last[0] ?? ''}`.toUpperCase();
	const memberFor = (id: string) => members.find((member) => member.id === id) ?? members[0];
	const activeMembers = $derived(members.filter((member) => member.status === 'Active'));
	const activeLoans = $derived(loans.filter((loan) => loanBalance(loan) > 0));
	const totalOutstanding = $derived(activeLoans.reduce((sum, loan) => sum + loanBalance(loan), 0));
	const activeMember = $derived(memberFor(memberId));
	const selectedLoan = $derived(loans.find((loan) => loan.no === loanNo) ?? loans[0]);
	const selectedLoanMember = $derived(memberFor(selectedLoan?.memberId ?? memberId));
	const selectedLoanPaid = $derived(
		selectedLoan?.payments.reduce((sum, payment) => sum + payment.amount, 0) ?? 0
	);
	const selectedLoanBalance = $derived(selectedLoan ? loanBalance(selectedLoan) : 0);
	const loanInterest = $derived((selectedLoan?.principal ?? 0) * 0.01 * (selectedLoan?.term ?? 0));
	const latestDividend = $derived(
		[...dividendRuns].sort((a, b) => b.year - a.year)[0] ?? {
			year: new Date().getFullYear(),
			status: 'Draft',
			gross: 0,
			members: 0
		}
	);
	const filteredMembers = $derived(
		members
			.filter((member) =>
				`${fullName(member)} ${member.id} ${member.email}`
					.toLowerCase()
					.includes(query.trim().toLowerCase())
			)
			.filter((member) => {
				if (memberFilter === 'missing') return !member.birthday;
				if (memberFilter === 'admission') return member.joined === '—';
				if (memberFilter === 'occupation') return !member.occupation;
				return true;
			})
	);
	const filteredWithdrawals = $derived(
		withdrawals.filter((entry) =>
			`${entry.name} ${entry.id}`.toLowerCase().includes(withdrawalSearch.toLowerCase())
		)
	);
	const selectedNav = $derived(
		view === 'form' || view === 'profile' ? 'members' : view === 'loan' ? 'loans' : view
	);
	const greeting = $derived(
		new Date().getHours() < 12
			? 'Good morning'
			: new Date().getHours() < 18
				? 'Good afternoon'
				: 'Good evening'
	);
	const displayUser = $derived(data.username);

	function loanBalance(loan: Loan) {
		return Math.max(
			0,
			loan.principal - loan.payments.reduce((sum, payment) => sum + payment.amount, 0)
		);
	}

	function say(message: string) {
		if (toastTimer) clearTimeout(toastTimer);
		toast = message;
		toastTimer = setTimeout(() => (toast = ''), 2800);
	}

	function show(viewToShow: View) {
		view = viewToShow;
		menu = false;
		modal = '';
		formDirty = false;
		formError = '';
		paymentError = '';
		loanError = '';
		window.scrollTo(0, 0);
	}

	function go(viewToShow: View) {
		if (view === 'form' && formDirty) {
			pendingView = viewToShow;
			modal = 'unsaved';
			menu = false;
			return;
		}
		show(viewToShow);
	}

	function editMember(member?: Member) {
		editingId = member?.id ?? null;
		memberKind = member?.role === 'Organization' ? 'Organization' : 'Individual';
		form = member ? { ...member } : { coopEmployee: 'No' };
		formDirty = false;
		formError = '';
		show('form');
	}

	function saveMember(event: SubmitEvent) {
		event.preventDefault();
		const required =
			memberKind === 'Individual'
				? [
						'last',
						'first',
						'birthday',
						'gender',
						'city',
						'barangay',
						'province',
						'zip',
						'email',
						'phone',
						'role',
						'office',
						'group',
						'employment'
					]
				: ['org', 'last', 'first', 'city', 'barangay'];
		if (required.some((key) => !String(form[key] ?? '').trim())) {
			formError = 'Fill in all fields marked with *.';
			return;
		}
		if (memberKind === 'Individual' && !String(form.email).includes('@')) {
			formError = 'Enter a valid e-mail address.';
			return;
		}

		const id = editingId ?? `2026-${String(members.length + 1).padStart(4, '0')}`;
		const original = editingId ? memberFor(id) : makeMember(id, '', '', 'Member', 0);
		const saved = {
			...original,
			...form,
			id,
			joined: editingId ? original.joined : usDate(today()),
			first: memberKind === 'Organization' ? String(form.org) : String(form.first),
			last: memberKind === 'Organization' ? '' : String(form.last),
			role: memberKind === 'Organization' ? 'Organization' : String(form.role)
		} as Member;
		members = editingId
			? members.map((member) => (member.id === id ? saved : member))
			: [...members, saved];
		memberId = id;
		show('profile');
		say('Member saved (preview only)');
	}

	function filteredMemberLoans(member: Member) {
		return loans.filter((loan) => loan.memberId === member.id);
	}

	function loanRows() {
		return members
			.map((member) => {
				const own = loans.filter(
					(loan) =>
						loan.memberId === member.id &&
						(loanFilter === 'All loans' ||
							(loanFilter === 'Active loans' ? loanBalance(loan) > 0 : loanBalance(loan) === 0))
				);
				if (!own.length) return null;
				return {
					member,
					loans: own,
					balance: own.reduce((sum, loan) => sum + loanBalance(loan), 0)
				};
			})
			.filter((row): row is NonNullable<typeof row> => row !== null);
	}

	function beginLoan() {
		newLoan = {
			memberId: '',
			product: '',
			principal: '',
			term: '',
			release: today(),
			guarantor: ''
		};
		loanError = '';
		modal = 'loan';
	}

	function createLoan() {
		const principal = amountValue(newLoan.principal);
		const term = Number(newLoan.term);
		if (!newLoan.memberId) {
			loanError = 'Search and pick a member.';
			return;
		}
		if (!newLoan.product || principal <= 0 || term <= 0 || !newLoan.release) {
			loanError = 'Choose a product and enter amount, term and release date.';
			return;
		}
		if (principal - principal * 0.01 * term - principal * 0.02 <= 0) {
			loanError = 'Deductions are equal to or more than the principal. Shorten the term.';
			return;
		}

		const nextNo =
			Math.max(0, ...loans.map((loan) => loan.no), ...applications.map((app) => app.no)) + 1;
		applications = [
			...applications,
			{ no: nextNo, memberId: newLoan.memberId, amount: principal, term }
		];
		modal = '';
		say('Draft application created (preview)');
	}

	function recordPayment() {
		const amount = amountValue(paymentAmount);
		if (amount <= 0) {
			paymentError = 'Enter an amount.';
			return;
		}
		if (amount > selectedLoanBalance) {
			paymentError = 'Amount is more than the total due.';
			return;
		}
		if (!reference.trim()) {
			paymentError = `Enter the ${referenceType}.`;
			return;
		}
		if (paymentDate && (paymentDate < selectedLoan.released || paymentDate > today())) {
			paymentError = 'Payment date must be between the release date and today.';
			return;
		}
		loans = loans.map((loan) =>
			loan.no === selectedLoan.no
				? {
						...loan,
						payments: [
							...loan.payments,
							{
								date: paymentDate || today(),
								amount,
								method: paymentMethod,
								reference: reference.trim()
							}
						]
					}
				: loan
		);
		paymentAmount = '';
		reference = '';
		paymentDate = '';
		paymentError = '';
		say('Payment recorded (preview)');
	}

	function applyCustomRange() {
		if (!from || !to || from > to) {
			say('Choose a valid date range.');
			return;
		}
		appliedRange = [from, to];
	}

	function periodRange() {
		const now = new Date();
		const year = now.getFullYear();
		const month = now.getMonth();
		if (period === 'custom') return appliedRange;
		if (period === 'month')
			return [
				new Date(year, month, 1).toISOString().slice(0, 10),
				new Date(year, month + 1, 0).toISOString().slice(0, 10)
			];
		if (period === 'last')
			return [
				new Date(year, month - 1, 1).toISOString().slice(0, 10),
				new Date(year, month, 0).toISOString().slice(0, 10)
			];
		if (period === 'quarter') {
			const start = Math.floor(month / 3) * 3;
			return [
				new Date(year, start, 1).toISOString().slice(0, 10),
				new Date(year, start + 3, 0).toISOString().slice(0, 10)
			];
		}
		return [`${year}-01-01`, `${year}-12-31`];
	}

	const rangeText = $derived.by(() => {
		const range = periodRange();
		return `From ${usDate(range[0])} to ${usDate(range[1])}`;
	});

	const periodHistory = $derived.by(() => {
		const [start, end] = periodRange();
		return history
			.map((item, index) => ({ item, index }))
			.filter(({ index }) => {
				const key = `2026-${String(index + 1).padStart(2, '0')}`;
				return key >= start.slice(0, 7) && key <= end.slice(0, 7);
			});
	});
	const rates = $derived(
		periodHistory.map(({ item }) => item[2]).filter((value): value is number => value !== null)
	);
	const efficiency = $derived(
		rates.length ? Math.round(rates.reduce((sum, value) => sum + value, 0) / rates.length) : null
	);
	const linePath = $derived.by(() => {
		let open = false;
		return periodHistory
			.map(({ item }, index) => {
				if (item[2] === null) {
					open = false;
					return '';
				}
				const x = periodHistory.length > 1 ? 46 + index * (372 / (periodHistory.length - 1)) : 232;
				const y = 180 - item[2] * 1.6;
				const command = `${open ? 'L' : 'M'}${x} ${y}`;
				open = true;
				return command;
			})
			.join('');
	});
	const bars = $derived(
		periodHistory.map(({ item, index }) => ({
			month: monthNames[index],
			disbursed: Math.max(3, (item[0] / 55000) * 160),
			collected: Math.max(3, (item[1] / 55000) * 160),
			title: `${monthNames[index]}: disbursed ${peso(item[0])}, collected ${peso(item[1])}`
		}))
	);

	function submitWithdrawal() {
		if (!withdrawReason.trim()) return;
		withdrawals = [
			{
				id: activeMember.id,
				name: fullName(activeMember),
				date: usDate(today()),
				reason: withdrawReason.trim()
			},
			...withdrawals
		];
		members = members.map((member) =>
			member.id === activeMember.id ? { ...member, status: 'Withdrawn' } : member
		);
		modal = '';
		say('Member marked as Withdrawn (preview)');
	}

	function buildDividend() {
		const year = Number(dividendYear);
		const rate = Number(dividendRate);
		const exists = dividendRuns.some((run) => run.year === year && run.status === 'Paid');
		if (!/^20\d{2}$/.test(dividendYear) || rate <= 0 || rate > 100 || exists) return;
		const membersWithCapital = activeMembers.filter((member) => member.capital > 0);
		const gross =
			membersWithCapital.reduce((sum, member) => sum + member.capital, 0) * (rate / 100);
		dividendRuns = [
			...dividendRuns.filter((run) => run.year !== year),
			{ year, rate, status: 'Draft', members: membersWithCapital.length, gross, declared: '—' }
		];
		modal = '';
		say('Draft run built (preview)');
	}

	function modalTitle(): string {
		return {
			unsaved: 'Unsaved changes',
			email: 'E-mail a password link',
			withdraw: 'Withdraw Member',
			loan: 'New Loan Application',
			declare: 'Declare Dividend Run'
		}[modal as Exclude<Modal, ''>];
	}

	function closeModal() {
		modal = '';
	}
</script>

<svelte:head>
	<title>COOP Admin Portal</title>
	<meta name="description" content="Identra cooperative staff administration portal." />
	<link
		rel="stylesheet"
		href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;700&display=swap"
	/>
</svelte:head>

<div class="portal {theme}">
	<header class="topbar">
		<div class="topline">
			<div class="brand">
				<img src="/identra-shield.png" alt="" />
				<div><b>COOP Membership System</b><span>by QCU Consumers Coop</span></div>
			</div>
			<div class="institution">Quezon City University Consumers Cooperative</div>
			<div class="account">
				<button
					class="opt"
					type="button"
					onclick={() => (theme = theme === 'gold' ? 'royal' : theme === 'royal' ? 'sky' : 'gold')}
				>
					{themeNames[theme]}
				</button>
				<button
					class="opt account-trigger"
					type="button"
					aria-expanded={menu}
					onclick={() => (menu = !menu)}
				>
					<span class="avatar small">SS</span>{displayUser} · Staff ▾
				</button>
				{#if menu}
					<div class="account-menu card">
						<button class="opt" type="button" onclick={() => go('My account')}>My account</button>
						<form method="POST" action="?/logout">
							<button class="opt" type="submit">Logout</button>
						</form>
					</div>
				{/if}
			</div>
		</div>
		<nav aria-label="Main">
			{#each navItems as item}
				<button
					type="button"
					class="opt nav-button"
					aria-current={selectedNav === item.id ? 'page' : undefined}
					onclick={() => go(item.id)}
				>
					{item.label}
				</button>
			{/each}
		</nav>
	</header>

	{#if view === 'dash'}
		<main class="wrap">
			<div>
				<h1 class="h1">{greeting}, {displayUser}!</h1>
				<p class="muted">Here's an overview of your cooperative membership system</p>
			</div>
			<div class="grid">
				<div class="card lift">
					<div class="label">Active members</div>
					<div class="big">{activeMembers.length}</div>
					<p class="muted">of {members.length} on record</p>
				</div>
				<div class="card lift">
					<div class="label">Committees</div>
					<div class="big">8</div>
					<p class="muted">Active committees</p>
				</div>
				<div class="card lift">
					<div class="label">Capital contributions</div>
					<div class="big">{peso(members.reduce((sum, member) => sum + member.capital, 0))}</div>
					<p class="muted">Total across members</p>
				</div>
				<div class="card lift">
					<div class="label">Loans outstanding</div>
					<div class="big">{peso(totalOutstanding)}</div>
					<p class="muted">{activeLoans.length} active loans</p>
				</div>
			</div>

			<div class="wide">
				<div class="card empty-card">
					<h2>Birthday Celebrants</h2>
					<svg viewBox="0 0 24 24" aria-hidden="true">
						<path
							d="M4 21v-8h16v8zM3 21h18M4 16c3 3 5-2 8 0s5 3 8 0M8 13V9M12 13V9M16 13V9M8 6V5M12 6V5M16 6V5"
						></path>
					</svg>
					<b>No upcoming birthdays</b>
					<p class="muted">Within the next 30 days</p>
				</div>
				<div class="card empty-card">
					<h2>My Pending Approvals</h2>
					<svg viewBox="0 0 24 24" aria-hidden="true">
						<path d="M6 3h12M6 21h12M7 3c0 6 10 6 10 9s-10 3-10 9M17 3c0 6-10 6-10 9s10 3 10 9"
						></path>
					</svg>
					<b>No pending approvals</b>
					<p class="muted">Changes you submit for approval will appear here.</p>
				</div>
			</div>

			<section class="card">
				<div class="row">
					<h2>Portfolio overview</h2>
					<div class="row start" role="group" aria-label="Period">
						{#each periods as [id, label]}
							<button
								type="button"
								class="opt"
								aria-pressed={period === id}
								onclick={() => (period = id)}
							>
								{label}
							</button>
						{/each}
					</div>
				</div>
				{#if period === 'custom'}
					<div class="row start range-fields">
						<label class="lab">From<input class="in" type="date" bind:value={from} /></label><label
							class="lab"
						>
							To<input class="in" type="date" bind:value={to} />
						</label><button class="btn" type="button" onclick={applyCustomRange}>Apply</button>
					</div>
				{/if}
				<p class="muted range-label">{rangeText} · Chart history is sample data.</p>
			</section>

			<div class="wide">
				<section class="card">
					<h2>Collection rate trend</h2>
					{#if rates.length}
						<svg
							class="trend draw"
							viewBox="0 0 440 210"
							role="img"
							aria-label={rates.map((rate, index) => `${monthNames[index]} ${rate}%`).join(', ')}
						>
							<path d="M34 20H430M34 100H430M34 180H430" stroke="var(--line)" fill="none"></path>
							<g fill="var(--muted)" font-size="10">
								<text x="4" y="23">100%</text><text x="10" y="103">50%</text><text x="16" y="183">
									0%
								</text>
							</g>
							<path
								d="M34 28H430"
								stroke="var(--warn)"
								stroke-width="1.5"
								stroke-dasharray="6 5"
								fill="none"
							></path>
							<path
								d={linePath || 'M0 0'}
								stroke="var(--blue)"
								stroke-width="3"
								fill="none"
								stroke-linejoin="round"
								stroke-linecap="round"
							></path>
						</svg>
						<div class="month-labels">
							{#each periodHistory as { index }}<span>{monthNames[index]}</span>{/each}
						</div>
						<p class="muted">• 95% target · Gaps: nothing was due</p>
					{:else}
						<div class="no-data">
							<b>No installments were due in this period</b>
							<p class="muted">{rangeText}</p>
							<p class="muted">Try a wider date range.</p>
						</div>
					{/if}
				</section>

				<section class="card">
					<h2>Collection efficiency</h2>
					<p class="muted">{rangeText}</p>
					<div class="efficiency-row">
						<div
							class="donut"
							role="img"
							aria-label={efficiency === null ? 'Nothing due' : `${efficiency}% collected`}
							style={`--eff:${efficiency ?? 0}%`}
						>
							<div>
								<b>{efficiency === null ? '—%' : `${efficiency}%`}</b><span class="muted">
									collected
								</span>
							</div>
						</div>
						<div class="efficiency-info">
							<div class="label">As of today</div>
							<div class="kv">
								<span>Efficiency</span><b>{efficiency === null ? '—%' : `${efficiency}%`}</b>
							</div>
							<div class="kv"><span>Outstanding</span><b>{peso(totalOutstanding)}</b></div>
							<div class="kv"><span>Active loans</span><b>{activeLoans.length}</b></div>
						</div>
					</div>
				</section>
				<section class="card">
					<h2>Disbursements vs collections</h2>
					<div class="bars">
						{#each bars as bar}<div title={bar.title} class="bar-pair">
								<span class="bar disbursed" style={`height:${bar.disbursed}px`}></span><span
									class="bar collected"
									style={`height:${bar.collected}px`}
								></span>
							</div>{/each}
					</div>
					<div class="month-labels">
						{#each bars as bar}<span>{bar.month}</span>{/each}
					</div>
					<p class="muted">
						<span class="blue-dot">●</span> Disbursed &nbsp; <span class="green-dot">●</span> Collected
					</p>
				</section>
				<section class="card">
					<h2>Portfolio at risk</h2>
					<div class="riskbar"><span style="width:100%"></span></div>
					<div class="kv">
						<span><span class="green-dot">●</span> Current</span><span class="spacer">
							{peso(totalOutstanding)}
						</span><b>{totalOutstanding ? '100' : '0'}%</b>
					</div>
					{#each [['1–30 days', 'var(--blue)'], ['31–60 days', 'var(--warn)'], ['61–90 days', '#ff8a3d'], ['90+ days', 'var(--bad)']] as [label, color]}
						<div class="kv">
							<span><span style={`color:${color}`}>●</span> {label}</span><span class="spacer">
								{peso(0)}
							</span><b>0%</b>
						</div>
					{/each}
					<div class="kv"><b>PAR &gt; 30 days</b><b>₱0.00</b></div>
				</section>
			</div>
			<div class="card recovery">
				<div class="row">
					<h2>✧ Recovery &amp; write-offs</h2>
					<span class="tag">Coming soon</span>
				</div>
				<b>Not yet tracked</b>
				<p class="muted">Write-offs aren't recorded in QCU Coop yet.</p>
			</div>
		</main>
	{:else if view === 'members'}
		<main class="wrap">
			<div class="row">
				<div>
					<h1 class="h1">Members</h1>
					<p class="muted">{activeMembers.length} active members</p>
				</div>
				<div class="row start">
					<button
						type="button"
						class="opt"
						aria-pressed={showChanges}
						onclick={() => (showChanges = !showChanges)}
					>
						Changes by members
					</button><button type="button" class="btn" onclick={() => editMember()}>
						+ Add new member
					</button>
				</div>
			</div>
			{#if showChanges}
				<section class="card">
					<h2>Changes made by members</h2>
					<p class="muted">
						What members saved themselves on the member portal, newest first. Nothing here needs
						approval. To correct a value, open the member and use Edit.
					</p>
					<div class="scroll">
						<table>
							<thead><tr><th>When</th><th>Member</th><th>What changed</th></tr></thead><tbody>
								<tr><td>11/29/2026, 10:12 AM</td><td>Juan Dela Cruz</td><td>Address</td></tr><tr>
									<td>11/27/2026, 3:40 PM</td><td>Maria Santos</td><td>Office</td>
								</tr>
							</tbody>
						</table>
					</div>
				</section>
			{/if}
			<div class="row start search-row">
				<input
					class="in search-input"
					type="search"
					aria-label="Search members"
					placeholder="Search by name, ID, or email..."
					bind:value={query}
				/><label class="row start filter-label">
					Show<select class="in" bind:value={memberFilter}>
						<option value="all">All members</option><option value="missing">
							Missing details
						</option><option value="admission">Admission date not confirmed</option><option
							value="occupation"
						>
							No occupation yet
						</option>
					</select>
				</label>
			</div>
			<section class="card scroll">
				<table>
					<thead>
						<tr>
							<th>ID</th><th>Name</th><th>Role</th><th>Status</th><th>Joined</th><th class="num">
								Capital
							</th>
						</tr>
					</thead><tbody>
						{#each filteredMembers as member}
							<tr>
								<td>{member.id}</td><td>
									<button
										class="link"
										type="button"
										onclick={() => {
											memberId = member.id;
											show('profile');
										}}
									>
										{fullName(member)}
									</button>
								</td><td>{member.role}</td><td>
									<span class:bad={member.status === 'Withdrawn'} class="tag status">
										{member.status}
									</span>
								</td><td>{member.joined}</td><td class="num">{peso(member.capital)}</td>
							</tr>
						{/each}
					</tbody>
				</table>
				{#if !filteredMembers.length}<p class="muted centered pad">No members match.</p>{/if}
			</section>
		</main>
	{:else if view === 'form'}
		<main class="wrap form-wrap">
			<div>
				<h1 class="h1">{editingId ? 'Update member information' : 'Add new member'}</h1>
				<p class="muted">Fill in the member information below</p>
			</div>
			<section class="card">
				<div class="label field-title">Member type</div>
				<div class="row start">
					<button
						type="button"
						class="opt"
						aria-pressed={memberKind === 'Individual'}
						onclick={() => (memberKind = 'Individual')}
					>
						Individual
					</button><button
						type="button"
						class="opt"
						aria-pressed={memberKind === 'Organization'}
						onclick={() => (memberKind = 'Organization')}
					>
						Organization
					</button>
				</div>
				{#if memberKind === 'Organization'}<p class="muted range-label">
						For organizational members (companies, associations, etc.)
					</p>{/if}
			</section>
			<form onsubmit={saveMember}>
				{#if memberKind === 'Organization'}
					<section class="card">
						<h2>Organization Information</h2>
						<div class="form-grid">
							{#each [['org', 'Organization Name *'], ['regNo', 'Registration No.'], ['orgAddress', 'Organization Address'], ['rep', 'Representative Name'], ['phone', 'Contact Number', 'tel'], ['last', 'Contact Last Name *'], ['first', 'Contact First Name *'], ['city', 'City/Municipality *'], ['barangay', 'Barangay *']] as [key, label, type]}
								<label class="lab">
									{label}<input
										class="in"
										type={type ?? 'text'}
										value={form[key] ?? ''}
										oninput={(event) => {
											form[key] = event.currentTarget.value;
											formDirty = true;
										}}
									/>
								</label>
							{/each}
						</div>
					</section>
				{:else}
					{#each [['Personal Information', memberFields.slice(0, 8)], ['Address', memberFields.slice(10, 16)], ['Contact', memberFields.slice(8, 10)], ['Cooperative details', memberFields.slice(16)]] as [section, fields]}
						<section class="card">
							<h2>{section}</h2>
							<div class="form-grid">
								{#each fields as [key, label, type]}
									<label class="lab">
										{label}
										{#if key === 'gender'}
											<select
												class="in"
												value={form[key] ?? ''}
												oninput={(event) => {
													form[key] = event.currentTarget.value;
													formDirty = true;
												}}
											>
												<option value="">Select</option><option>Female</option><option>Male</option>
											</select>
										{:else if key === 'civil'}
											<select
												class="in"
												value={form[key] ?? ''}
												oninput={(event) => {
													form[key] = event.currentTarget.value;
													formDirty = true;
												}}
											>
												<option value="">Select</option><option>Single</option><option>
													Married
												</option><option>Widowed</option><option>Separated</option>
											</select>
										{:else if key === 'role'}
											<select
												class="in"
												value={form[key] ?? ''}
												oninput={(event) => {
													form[key] = event.currentTarget.value;
													formDirty = true;
												}}
											>
												<option value="">
													Select
												</option>{#each ['Member', 'Board of director', 'Audit committee', 'Election committee', 'Treasurer', 'Secretary', 'Education committee', 'Med-con committee', 'Ethics committee', 'GAD committee', 'Other committee'] as option}<option>
														{option}
													</option>{/each}
											</select>
										{:else if key === 'office'}
											<select
												class="in"
												value={form[key] ?? ''}
												oninput={(event) => {
													form[key] = event.currentTarget.value;
													formDirty = true;
												}}
											>
												<option value="">
													Select
												</option>{#each ['BSA - Bautista Bldg', 'COOP - Bautista Bldg', 'EDUC - Bautista Bldg', 'ENGINEERING - Bautista Bldg', 'ENTREP - Bautista Bldg', 'I.T - Bautista Bldg', 'FARM - SOIL', 'FINANCE - Admin', 'HR - Admin', 'REGISTRAR - Admin'] as option}<option>
														{option}
													</option>{/each}
											</select>
										{:else if key === 'group' || key === 'employment'}
											<select
												class="in"
												value={form[key] ?? ''}
												oninput={(event) => {
													form[key] = event.currentTarget.value;
													formDirty = true;
												}}
											>
												<option value="">
													Select
												</option>{#each key === 'group' ? ['Faculty', 'Admin'] : ['Plantilla', 'C.O.S.'] as option}<option>
														{option}
													</option>{/each}
											</select>
										{:else if key === 'occupation'}
											<input
												class="in"
												list="occupation-options"
												type="text"
												value={form[key] ?? ''}
												oninput={(event) => {
													form[key] = event.currentTarget.value;
													formDirty = true;
												}}
											/><datalist id="occupation-options">
												{#each ['Managers', 'Professionals', 'Technicians and associate professionals', 'Clerical support workers', 'Service and sales workers', 'Skilled agricultural, forestry and fishery workers', 'Craft and related trades workers', 'Plant and machine operations, and assemblers', 'Elementary occupations', 'Armed forces occupations'] as option}<option
														value={option}
													></option>{/each}
											</datalist>
										{:else}
											<input
												class="in"
												type={type ?? 'text'}
												value={form[key] ?? ''}
												oninput={(event) => {
													form[key] = event.currentTarget.value;
													formDirty = true;
												}}
											/>
										{/if}
									</label>
								{/each}
							</div>
						</section>
					{/each}
				{/if}
				<section class="card">
					<h2>Membership &amp; Financials</h2>
					<p class="muted">
						Membership date: today · Capital: ₱0.00 — only an administrator can change these.
					</p>
				</section>
				<div class="error-text" role="alert">{formError}</div>
				<div class="row end">
					<button type="button" class="opt" onclick={() => go(editingId ? 'profile' : 'members')}>
						Cancel
					</button><button type="submit" class="btn">Save Member</button>
				</div>
			</form>
		</main>
	{:else if view === 'profile'}
		<main class="wrap">
			<button type="button" class="link" onclick={() => show('members')}>← Members</button>
			<section class="card row">
				<div>
					<b>Membership ID: {activeMember.id}</b>
					<p class="muted">
						Announcement e-mails: on<br />Member portal: active, last sign-in 11/29/2026, 10:10 AM
					</p>
				</div>
				<div class="row start">
					<button class="opt" type="button" onclick={() => (modal = 'email')}>
						E-mail password link
					</button><button
						class="opt"
						type="button"
						onclick={() => say('Preview only — nothing was printed.')}
					>
						Print Certificate
					</button><button class="opt" type="button" onclick={() => editMember(activeMember)}>
						Edit
					</button><button
						class="opt danger"
						type="button"
						disabled={activeMember.status === 'Withdrawn'}
						onclick={() => {
							withdrawReason = '';
							modal = 'withdraw';
						}}
					>
						Withdraw
					</button>
				</div>
			</section>
			<section class="card profile-card row start">
				<span class="avatar profile-avatar member-profile-avatar">{initials(activeMember)}</span>
				<div class="profile-main">
					<h2>
						{activeMember.last
							? `${activeMember.last.toUpperCase()}, `
							: ''}{activeMember.first}{activeMember.mi ? ` ${activeMember.mi}` : ''}
					</h2>
					<div class="muted">
						{`${activeMember.last.charAt(0)}${activeMember.first}${activeMember.mi}${activeMember.suffix}`
							.toLowerCase()
							.replace(/[^a-z0-9]/g, '')}
					</div>
					<span class:bad={activeMember.status === 'Withdrawn'} class="tag status">
						{activeMember.status}
					</span>
					<p class="muted">
						{activeMember.email} · {activeMember.phone}<br />{activeMember.city}<br />Joined: {activeMember.joined}
						· ID: {activeMember.id}
					</p>
				</div>
				<div class="row start">
					<button
						type="button"
						class="opt"
						onclick={() => say('Photo upload is not part of this preview.')}
					>
						Change
					</button><button type="button" class="opt" onclick={() => say('Showing initials.')}>
						Remove
					</button>
				</div>
			</section>
			<div class="wide profile-details">
				<section class="card">
					<h2>Personal Information</h2>
					<div class="kv">
						<span>Full Name</span><b>
							{[activeMember.last, activeMember.first, activeMember.mi, activeMember.suffix]
								.filter(Boolean)
								.join(', ')}
						</b>
					</div>
					<div class="kv"><span>Birthday</span><b>{usDate(activeMember.birthday)}</b></div>
					<div class="kv"><span>Gender</span><b>{activeMember.gender || '—'}</b></div>
					<div class="kv"><span>Civil Status</span><b>{activeMember.civil || '—'}</b></div>
					<div class="kv"><span>Nationality</span><b>{activeMember.nationality || '—'}</b></div>
					<div class="kv"><span>Coop Employee</span><b>{activeMember.coopEmployee || 'No'}</b></div>
				</section>
				<section class="card">
					<h2>Address</h2>
					<div class="kv"><span>House/Unit/Room</span><b>{activeMember.house || '—'}</b></div>
					<div class="kv"><span>Street</span><b>{activeMember.street || '—'}</b></div>
					<div class="kv"><span>Barangay</span><b>{activeMember.barangay || '—'}</b></div>
					<div class="kv"><span>City/Municipality</span><b>{activeMember.city || '—'}</b></div>
					<div class="kv">
						<span>Province</span><b>{activeMember.province || 'Metro Manila'}</b>
					</div>
					<div class="kv"><span>ZIP Code</span><b>{activeMember.zip || '—'}</b></div>
					<p class="muted">Changed by the member on 11/29/2026, 10:12 AM (sample)</p>
				</section>
				<section class="card">
					<h2>Employment &amp; Cooperative</h2>
					<div class="kv">
						<span>Committee</span><b>{activeMember.role === 'Member' ? '—' : activeMember.role}</b>
					</div>
					<div class="kv"><span>Employment Group</span><b>{activeMember.group}</b></div>
					<div class="kv"><span>Employment Status</span><b>{activeMember.employment}</b></div>
					<div class="kv"><span>Cooperative Role</span><b>{activeMember.role}</b></div>
					<div class="kv"><span>Office</span><b>{activeMember.office}</b></div>
					<div class="kv"><span>Occupation</span><b>{activeMember.occupation || '—'}</b></div>
				</section>
				<section class="card">
					<h2>Financials</h2>
					<div class="kv"><span>Capital Contribution</span><b>{peso(activeMember.capital)}</b></div>
				</section>
			</div>
			<section class="card">
				<h2>Loans</h2>
				{#each filteredMemberLoans(activeMember) as loan}
					<button
						type="button"
						class="person"
						onclick={() => {
							loanNo = loan.no;
							show('loan');
						}}
					>
						<span class="person-main">
							<b>Loan #{loan.no}</b><span class="muted block">{usDate(loan.released)}</span>
						</span><span class="person-balance">
							<b>{peso(loanBalance(loan))}</b><span class="muted block">Outstanding</span>
						</span><span class="tag status">{loanBalance(loan) > 0 ? 'Active' : 'Paid'}</span><b>
							›
						</b>
					</button>
				{/each}
				{#if !filteredMemberLoans(activeMember).length}<p class="muted">No loans.</p>{/if}
			</section>
			<section class="card">
				<h2>Certificates</h2>
				<p class="muted">
					Printed by the member from the member portal, newest first (the last 5). Certificates
					printed here at the counter are not recorded.
				</p>
				<div class="kv">
					<span>Ref. QVNQJ-EWFG7 (example)</span><b>November 29, 2026 · Member portal</b>
				</div>
				<p class="muted">
					Printed as {fullName(activeMember).toUpperCase()} · No. {activeMember.id} · admitted {activeMember.joined}
				</p>
			</section>
			<section class="card">
				<h2>Changes made by the member</h2>
				<p class="muted">
					What the member saved themselves on the member portal, newest first (the last 20).
				</p>
				<div class="scroll">
					<table>
						<thead><tr><th>Type</th><th>Details (old → new)</th><th>When</th></tr></thead><tbody>
							<tr>
								<td>Office</td><td>[Old office] → {activeMember.office}</td><td>
									11/29/2026, 10:12 AM
								</td>
							</tr>
						</tbody>
					</table>
				</div>
			</section>
		</main>
	{:else if view === 'loans'}
		<main class="wrap">
			<div class="row">
				<div>
					<h1 class="h1">Loans</h1>
					<p class="muted">{loanRows().length} borrowers</p>
				</div>
				<button type="button" class="btn" onclick={beginLoan}>+ New application</button>
			</div>
			<div class="row start">
				{#each ['Active loans', 'Paid loans', 'All loans'] as filter}<button
						type="button"
						class="opt"
						aria-pressed={loanFilter === filter}
						onclick={() => (loanFilter = filter)}
					>
						{filter}
					</button>{/each}
			</div>
			{#if applications.length}
				<section class="card pending">
					<div class="row start">
						<span class="pending-icon">◷</span>
						<div>
							<b>Awaiting disbursement</b>
							<div class="muted">
								{applications.length} application{applications.length === 1 ? '' : 's'} with no loan released
								yet
							</div>
						</div>
					</div>
					{#each applications as app}
						<button
							type="button"
							class="person"
							onclick={() => say('Application review screen is not designed yet.')}
						>
							<span class="person-main">
								<b>{fullName(memberFor(app.memberId))}</b><span class="muted block">
									Application #{app.no} · {app.term} periods
								</span>
							</span><span class="person-balance">
								<b>{peso(app.amount)}</b><span class="muted block">Submitted</span>
							</span>
						</button>
					{/each}
				</section>
			{/if}
			<section class="card list-card">
				{#each loanRows() as row}
					<button
						type="button"
						class="person"
						onclick={() => {
							loanNo = row.loans[row.loans.length - 1].no;
							show('loan');
						}}
					>
						<span class="avatar">{initials(row.member)}</span><span class="person-main">
							<b>{fullName(row.member)}</b>
							<span class="tag">
								{row.loans.length} loan{row.loans.length === 1 ? '' : 's'}
							</span><span class="muted block">
								{row.member.id} · <span class="green-dot">●</span>
								{row.balance ? 'Active' : 'Paid'}
							</span>
						</span><span class="person-balance">
							<b>{peso(row.balance)}</b><span class="muted block">Total outstanding</span>
						</span><b>›</b>
					</button>
				{/each}
				{#if !loanRows().length}<p class="muted centered pad">No loans match this filter.</p>{/if}
			</section>
		</main>
	{:else if view === 'loan'}
		<main class="wrap">
			<button type="button" class="link" onclick={() => show('loans')}>← Loans</button>
			<section class="card">
				<div class="row">
					<div>
						<h1 class="h1">Loan #{selectedLoan.no}</h1>
						<p class="muted">{fullName(selectedLoanMember)} · Standard Loan</p>
					</div>
					<div class="row start">
						<button
							class="opt"
							type="button"
							onclick={() => say('Preview only — no e-mail was sent.')}
						>
							Email SOA (PDF)
						</button><button
							class="opt"
							type="button"
							onclick={() => say('Preview only — no PDF is generated.')}
						>
							Statement of Account
						</button><button
							class="opt"
							type="button"
							aria-label="More options"
							onclick={() => say('No extra options in this preview.')}
						>
							…
						</button>
						<div class="loan-outstanding">
							<div class="label">Outstanding principal</div>
							<b>{peso(selectedLoanBalance)}</b>
						</div>
					</div>
				</div>
				<div class="row check-row">
					<div>
						<div class="label">
							Check · {selectedLoan.claimed ? 'Claimed' : 'Not requested yet'}
						</div>
					</div>
					<div class="row start">
						<button
							class="opt"
							type="button"
							onclick={() => say('Preview only — no e-mail was sent.')}
						>
							Email: check ready to claim
						</button><button
							class="btn"
							type="button"
							disabled={selectedLoan.claimed}
							onclick={() => {
								loans = loans.map((loan) =>
									loan.no === selectedLoan.no ? { ...loan, claimed: true } : loan
								);
							}}
						>
							Mark check as claimed
						</button>
					</div>
				</div>
			</section>
			<section class="card">
				<div class="row profile-card">
					<div class="row start">
						<span class="avatar profile-avatar">{initials(selectedLoanMember)}</span>
						<div>
							<b>{fullName(selectedLoanMember).toUpperCase()}</b>
							<span class="tag status">{selectedLoanBalance ? 'Active' : 'Paid'}</span>
							<p class="muted">
								{selectedLoanMember.email} · {selectedLoanMember.phone}<br />Guarantor: {selectedLoan.guarantor ||
									'[Guarantor name]'}
							</p>
						</div>
					</div>
					<div class="muted right">
						Loan No: <b>{selectedLoan.no}</b><br />Member No: <b>{selectedLoanMember.id}</b><br
						/>Released {usDate(selectedLoan.released)}
					</div>
				</div>
				<div class="financial-row">
					<div>
						<div class="label">Principal</div>
						<b>{peso(selectedLoan.principal)}</b>
					</div>
					<div class="negative">
						<div class="label">Interest (upfront)</div>
						<b>−{peso(loanInterest)}</b>
					</div>
					<div class="negative">
						<div class="label">Service fee</div>
						<b>−{peso(selectedLoan.principal * 0.02)}</b>
					</div>
					<div class="net">
						<div class="label">Net release</div>
						<b>{peso(selectedLoan.principal - loanInterest - selectedLoan.principal * 0.02)}</b>
					</div>
				</div>
				<div class="terms">Terms: Payable in {selectedLoan.term} months, Int. - 12% p.a.;</div>
				<div class="scroll">
					<table class="mono">
						<thead>
							<tr>
								<th>Month</th><th>Day</th><th>Particulars</th><th class="num">Debit</th><th
									class="num"
								>
									Credit
								</th><th class="num">Balance</th>
							</tr>
						</thead><tbody>
							<tr>
								<td>{monthNames[Number(selectedLoan.released.slice(5, 7)) - 1]}</td><td>
									{selectedLoan.released.slice(8, 10)}
								</td><td>Loan release</td><td class="num">{peso(selectedLoan.principal)}</td><td
								></td><td class="num">{peso(selectedLoan.principal)}</td>
							</tr>
							{#each selectedLoan.payments as payment}<tr>
									<td>{monthNames[Number(payment.date.slice(5, 7)) - 1]}</td><td>
										{payment.date.slice(8, 10)}
									</td><td>Payment · {payment.reference}</td><td></td><td class="num">
										{peso(payment.amount)}
									</td><td class="num">
										{peso(
											Math.max(
												0,
												selectedLoan.principal -
													selectedLoan.payments
														.slice(0, selectedLoan.payments.indexOf(payment) + 1)
														.reduce((sum, item) => sum + item.amount, 0)
											)
										)}
									</td>
								</tr>{/each}
							<tr>
								<td colspan="3"><b>Totals</b></td><td class="num">
									<b>{peso(selectedLoan.principal)}</b>
								</td><td class="num"><b>{peso(selectedLoanPaid)}</b></td><td></td>
							</tr>
						</tbody>
					</table>
				</div>
				<div class="kv">
					<b>Closing balance / Outstanding principal</b><b>{peso(selectedLoanBalance)}</b>
				</div>
			</section>
			{#if selectedLoanBalance > 0}
				<section class="card">
					<h2>Record Payment</h2>
					<div class="kv"><span>Outstanding principal</span><b>{peso(selectedLoanBalance)}</b></div>
					<div class="kv"><span>Penalty due (as of today)</span><b>₱0.00</b></div>
					<div class="kv"><span>Total due</span><b>{peso(selectedLoanBalance)}</b></div>
					<div class="form-grid payment-grid">
						<label class="lab">
							Amount (₱)<input
								class="in"
								inputmode="numeric"
								placeholder="0.00"
								value={paymentAmount}
								oninput={(event) => (paymentAmount = moneyDraft(event.currentTarget.value))}
							/>
						</label><label class="lab">
							Method<select class="in" bind:value={paymentMethod}>
								<option>Cash</option><option>Check</option><option>Bank transfer</option>
							</select>
						</label><label class="lab">
							Reference type<select class="in" bind:value={referenceType}>
								<option>Sales Invoice No.</option><option>Check no.</option><option>
									Bank reference
								</option>
							</select>
						</label><label class="lab">
							{referenceType}<input class="in" bind:value={reference} />
						</label><label class="lab">
							Payment Date<input class="in" type="date" bind:value={paymentDate} />
						</label>
					</div>
					<p class="muted">Optional. Leave blank to record as today; changes the penalty owed.</p>
					<div class="error-text" role="alert">{paymentError}</div>
					<button type="button" class="btn" onclick={recordPayment}>Record Payment</button>
				</section>
			{/if}
			<section class="card scroll">
				<table>
					<thead>
						<tr><th>Date</th><th class="num">Amount</th><th>Method</th><th>Reference</th></tr>
					</thead><tbody>
						{#each selectedLoan.payments as payment}<tr>
								<td>{usDate(payment.date)}</td><td class="num">{peso(payment.amount)}</td><td>
									{payment.method}
								</td><td>{payment.reference}</td>
							</tr>{/each}
					</tbody>
				</table>
				{#if !selectedLoan.payments.length}<p class="muted centered">
						No payments recorded yet.
					</p>{/if}
			</section>
		</main>
	{:else if view === 'dividends'}
		<main class="wrap">
			<div class="row">
				<div>
					<h1 class="h1">Dividends</h1>
					<p class="muted">
						{dividendRuns.length} dividend run{dividendRuns.length === 1 ? '' : 's'} on record
					</p>
				</div>
				<button
					type="button"
					class="btn"
					onclick={() => {
						dividendYear = String(new Date().getFullYear());
						dividendRate = '100';
						modal = 'declare';
					}}
				>
					+ Declare
				</button>
			</div>
			<div class="six">
				{#each [['Latest year', latestDividend.year], ['Latest status', latestDividend.status], ['Total gross', peso(latestDividend.gross)], ['Total cash', peso(latestDividend.gross)], ['Total loan offset', peso(0)], ['Member count', latestDividend.members]] as [label, value]}<div
						class="card kpi"
					>
						<div class="label">{label}</div>
						<b>{value}</b>
					</div>{/each}
			</div>
			<section class="card scroll">
				<table>
					<thead>
						<tr>
							<th>Year</th><th class="num">Rate %</th><th>Status</th><th class="num">Members</th><th
								class="num"
							>
								Total gross
							</th><th class="num">Merchandise</th><th class="num">Total cash</th><th class="num">
								Loan offset
							</th><th>Declared</th>
						</tr>
					</thead><tbody>
						{#each dividendRuns as run}<tr>
								<td>{run.year}</td><td class="num">{run.rate}</td><td>
									<span class="tag status">{run.status}</span>
								</td><td class="num">{run.members}</td><td class="num">{peso(run.gross)}</td><td
									class="num"
								>
									₱0.00
								</td><td class="num">{peso(run.gross)}</td><td class="num">₱0.00</td><td>
									{run.declared}
								</td>
							</tr>{/each}
					</tbody>
				</table>
			</section>
			<p class="muted">Dividend figures are sample data.</p>
		</main>
	{:else if view === 'withdrawals'}
		<main class="wrap">
			<div>
				<h1 class="h1">Withdrawals</h1>
				<p class="muted">{withdrawals.length} withdrawn members</p>
			</div>
			<div class="row start search-row">
				<input
					class="in search-input"
					type="search"
					aria-label="Search withdrawals"
					placeholder="Search by name or ID"
					bind:value={withdrawalSearch}
				/><label class="row start filter-label">
					Show<select class="in" bind:value={withdrawalFilter}>
						<option value="all">All withdrawals</option><option value="unclaimed">
							Not yet claimed
						</option>
					</select>
				</label>
			</div>
			<p class="muted">
				Check is recorded for withdrawals on or after 10/11/2026; earlier ones show “—”.
			</p>
			<section class="card scroll">
				<table>
					<thead>
						<tr><th>ID</th><th>Name</th><th>Withdrawal date</th><th>Reason</th><th>Check</th></tr>
					</thead><tbody>
						{#each filteredWithdrawals as entry}<tr>
								<td>{entry.id}</td><td>{entry.name}</td><td>{entry.date}</td><td>
									{entry.reason}
								</td><td>Not yet claimed</td>
							</tr>{/each}
					</tbody>
				</table>
				{#if !filteredWithdrawals.length}<p class="muted centered pad">
						{withdrawals.length ? 'No withdrawals match your search.' : 'No withdrawals yet.'}
					</p>{/if}
			</section>
		</main>
	{:else}
		<main class="wrap">
			<section class="card soon">
				<h1 class="h1">{view}</h1>
				<p class="muted">This section will be designed next.</p>
			</section>
		</main>
	{/if}

	<div class="toast-region" role="status">
		{#if toast}<div class="card toast">{toast}</div>{/if}
	</div>

	{#if modal}
		<div
			class="modal-backdrop"
			role="presentation"
			onclick={(event) => {
				if (event.target === event.currentTarget) closeModal();
			}}
		>
			<dialog open class="card modal" aria-label={modalTitle()}>
				<div class="row modal-heading">
					<h2>{modalTitle()}</h2>
					<button type="button" class="opt close-button" aria-label="Close" onclick={closeModal}>
						×
					</button>
				</div>
				{#if modal === 'unsaved'}
					<p class="muted">You have unsaved changes. Leave without saving?</p>
					<div class="row end">
						<button class="opt" type="button" onclick={closeModal}>Stay</button><button
							class="btn"
							type="button"
							onclick={() => show(pendingView)}
						>
							Leave
						</button>
					</div>
				{:else if modal === 'email'}
					<p class="muted">
						COOP will e-mail {fullName(activeMember)} ({activeMember.id}) a link to choose their own
						password for the member portal. Nobody else, including you, sees the password.
					</p>
					<b>To: {activeMember.email}</b>
					<p class="muted">
						The link works once, for 3 days. Until the member uses it, any password they already
						have keeps working.<br />This member already has a portal password; the link lets them
						choose a new one.
					</p>
					<div class="row end">
						<button class="opt" type="button" onclick={closeModal}>Cancel</button><button
							class="btn"
							type="button"
							onclick={() => {
								closeModal();
								say('Preview only — no e-mail was sent.');
							}}
						>
							Send link
						</button>
					</div>
				{:else if modal === 'withdraw'}
					<p class="muted">This will set {fullName(activeMember)}'s status to Withdrawn.</p>
					<label class="lab">
						Reason for Withdrawal *<textarea
							class="in"
							rows="4"
							placeholder="Enter the reason for withdrawal..."
							bind:value={withdrawReason}></textarea>
					</label>
					<p class="muted">A reason is required and is recorded on the member's withdrawal.</p>
					<div class="row end">
						<button class="opt" type="button" onclick={closeModal}>Cancel</button><button
							class="btn"
							type="button"
							disabled={!withdrawReason.trim()}
							onclick={submitWithdrawal}
						>
							Confirm withdrawal
						</button>
					</div>
				{:else if modal === 'loan'}
					<p class="muted">Create a draft application for an existing member.</p>
					<label class="lab">
						Member<select class="in" bind:value={newLoan.memberId}>
							<option value="">
								Search and select a member
							</option>{#each activeMembers as member}<option value={member.id}>
									{fullName(member)} · {member.id}
								</option>{/each}
						</select>
					</label>
					<div class="form-grid">
						<label class="lab">
							Loan Product<select class="in" bind:value={newLoan.product}>
								<option value="">Select a product</option><option>Standard Loan</option>
							</select>
						</label><label class="lab">
							Principal Amount<input
								class="in"
								inputmode="numeric"
								placeholder="PHP 0.00"
								value={newLoan.principal}
								oninput={(event) =>
									(newLoan = { ...newLoan, principal: moneyDraft(event.currentTarget.value) })}
							/>
						</label><label class="lab">
							Terms (Months)<input
								class="in"
								inputmode="numeric"
								placeholder="e.g. 12"
								bind:value={newLoan.term}
							/>
						</label><label class="lab">
							Release Date<input class="in" type="date" bind:value={newLoan.release} />
						</label>
					</div>
					<p class="muted">
						Amount builds from the right as centavos. Whole months only. The release date is when
						the money is released; the first instalment is one month after it.
					</p>
					<div class="calc-box">
						<div class="kv">
							<span>Interest (1% / month)</span><b>
								{newLoan.principal && newLoan.term
									? peso(amountValue(newLoan.principal) * 0.01 * Number(newLoan.term))
									: '—'}
							</b>
						</div>
						<div class="kv">
							<span>Processing Fee (2%)</span><b>
								{newLoan.principal ? peso(amountValue(newLoan.principal) * 0.02) : '—'}
							</b>
						</div>
						<div class="kv">
							<span>Net Proceeds</span><b>
								{newLoan.principal && newLoan.term
									? peso(
											amountValue(newLoan.principal) -
												amountValue(newLoan.principal) * 0.01 * Number(newLoan.term) -
												amountValue(newLoan.principal) * 0.02
										)
									: '—'}
							</b>
						</div>
						<p class="muted">Deductions are taken from the principal before release.</p>
					</div>
					<label class="lab">
						Guarantor Name<input
							class="in"
							placeholder="Guarantor name"
							bind:value={newLoan.guarantor}
						/>
					</label><label class="lab">
						Notes (optional)<textarea class="in" rows="2"></textarea>
					</label>
					<div class="error-text" role="alert">{loanError}</div>
					<div class="row end">
						<button class="opt" type="button" onclick={closeModal}>Cancel</button><button
							class="btn"
							type="button"
							onclick={createLoan}
						>
							Create Application
						</button>
					</div>
				{:else if modal === 'declare'}
					<p class="muted">Calculate a dividend run for one year from members' share capital.</p>
					<div class="form-grid">
						<label class="lab">
							Year<input class="in" inputmode="numeric" bind:value={dividendYear} />
						</label><label class="lab">
							Rate (%)<input class="in" inputmode="decimal" bind:value={dividendRate} />
						</label>
					</div>
					<p class="muted">100% = full capital. Enter the rate approved for this year.</p>
					{#if dividendRuns.some((run) => run.year === Number(dividendYear) && run.status === 'Paid') || !/^20\d{2}$/.test(dividendYear) || Number(dividendRate) <= 0 || Number(dividendRate) > 100}
						<div class="warning">
							Enter a four-digit year and a rate above 0 up to 100. A paid run for this year cannot
							be rebuilt.
						</div>
					{/if}
					<div class="row end">
						<button class="opt" type="button" onclick={closeModal}>Cancel</button><button
							class="btn"
							type="button"
							disabled={dividendRuns.some(
								(run) => run.year === Number(dividendYear) && run.status === 'Paid'
							) ||
								!/^20\d{2}$/.test(dividendYear) ||
								Number(dividendRate) <= 0 ||
								Number(dividendRate) > 100}
							onclick={buildDividend}
						>
							Rebuild run
						</button>
					</div>
				{/if}
			</dialog>
		</div>
	{/if}
</div>

<style>
	.portal {
		--bg: #0a1126;
		--bg2: #101a36;
		--card: #17213f;
		--text: #fff;
		--muted: #bcc6e2;
		--line: rgba(255, 255, 255, 0.14);
		--accent: #ffd04a;
		--btn: linear-gradient(110deg, #f2b824, #ffe27d, #f2a824);
		--btntext: #17203f;
		--ok: #3fdc8c;
		--warn: #ffb84a;
		--bad: #ff7b86;
		--blue: #5aa8ff;
		--nav: rgba(13, 21, 45, 0.88);
		min-height: 100vh;
		background: var(--bg);
		color: var(--text);
		font-family: 'Plus Jakarta Sans', system-ui, sans-serif;
	}
	.portal.royal {
		--bg: #06102e;
		--bg2: #0b1a47;
		--card: #11245c;
		--muted: #bacbf2;
		--line: rgba(255, 255, 255, 0.16);
		--accent: #5fd2ff;
		--btn: linear-gradient(110deg, #4cc9ff, #a5e8ff, #38b6ff);
		--btntext: #06163a;
		--ok: #4de39a;
		--warn: #ffc05c;
		--bad: #ff8b94;
		--blue: #67b4ff;
		--nav: rgba(8, 20, 58, 0.88);
	}
	.portal.sky {
		--bg: #eef5ff;
		--bg2: #e3efff;
		--card: #fff;
		--text: #10214a;
		--muted: #43557f;
		--line: rgba(16, 33, 74, 0.15);
		--accent: #1253bd;
		--btn: linear-gradient(110deg, #1253bd, #2270d6, #0f4aa8);
		--btntext: #fff;
		--ok: #0d6e3d;
		--warn: #8a5200;
		--bad: #b3202c;
		--blue: #1a66d6;
		--nav: rgba(255, 255, 255, 0.9);
	}
	* {
		box-sizing: border-box;
	}
	button,
	input,
	select,
	textarea {
		font: inherit;
	}
	button:focus-visible,
	.in:focus-visible {
		outline: 3px solid var(--accent);
		outline-offset: 2px;
	}
	.topbar {
		position: sticky;
		top: 0;
		z-index: 30;
		background: var(--nav);
		backdrop-filter: blur(14px);
		border-bottom: 1px solid var(--line);
	}
	.topline {
		position: relative;
		max-width: 1180px;
		margin: auto;
		padding: 10px 18px;
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 12px;
	}
	.brand {
		display: flex;
		align-items: center;
		gap: 12px;
	}
	.brand img {
		width: 44px;
		height: 42px;
		object-fit: contain;
	}
	.brand b {
		display: block;
		font-size: 16px;
	}
	.brand span {
		display: block;
		color: var(--muted);
		font-size: 13px;
	}
	.institution,
	.label {
		color: var(--muted);
		font-size: 11px;
		font-weight: 800;
		letter-spacing: 1px;
		text-transform: uppercase;
	}
	.institution {
		color: var(--accent);
	}
	.account {
		position: relative;
		display: flex;
		align-items: center;
		gap: 8px;
	}
	.opt,
	.btn {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		gap: 8px;
		min-height: 44px;
		padding: 0 18px;
		border-radius: 999px;
		font-size: 13px;
		font-weight: 800;
		white-space: nowrap;
		cursor: pointer;
		transition:
			transform 0.2s,
			box-shadow 0.2s,
			border-color 0.2s;
	}
	.opt {
		border: 1.5px solid var(--line);
		background: transparent;
		color: var(--text);
	}
	.opt:hover {
		border-color: var(--accent);
		transform: translateY(-2px);
	}
	.opt[aria-pressed='true'],
	.opt[aria-current='page'] {
		background: var(--btn);
		color: var(--btntext);
		border-color: transparent;
	}
	.btn {
		border: 0;
		color: var(--btntext);
		background: var(--btn);
		background-size: 200% 100%;
		animation: shine 6s ease infinite;
	}
	.btn:hover {
		transform: translateY(-2px);
		box-shadow: 0 10px 24px rgba(0, 0, 0, 0.28);
	}
	.btn:disabled {
		opacity: 0.4;
		cursor: not-allowed;
		transform: none;
		box-shadow: none;
	}
	.account-trigger {
		padding-left: 4px;
	}
	.account-menu {
		position: absolute;
		right: 0;
		top: 52px;
		width: 190px;
		padding: 8px;
		display: flex;
		flex-direction: column;
		gap: 6px;
		box-shadow: 0 20px 40px rgba(0, 0, 0, 0.35);
	}
	.account-menu form,
	.account-menu button {
		width: 100%;
	}
	nav {
		max-width: 1180px;
		margin: auto;
		padding: 0 18px 10px;
		display: flex;
		flex-wrap: wrap;
		gap: 4px;
	}
	.nav-button {
		border-color: transparent;
		padding: 0 12px;
	}
	.wrap {
		max-width: 1180px;
		margin: auto;
		padding: 26px 18px 80px;
		display: flex;
		flex-direction: column;
		gap: 18px;
		animation: up 0.4s ease both;
	}
	.card {
		min-width: 0;
		padding: 20px;
		border: 1px solid var(--line);
		border-radius: 20px;
		background: var(--card);
	}
	.lift {
		transition:
			transform 0.3s,
			border-color 0.3s,
			box-shadow 0.3s;
	}
	.lift:hover {
		transform: translateY(-4px);
		border-color: var(--accent);
		box-shadow: 0 16px 34px rgba(0, 0, 0, 0.22);
	}
	.grid {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 220px), 1fr));
		gap: 16px;
	}
	.wide {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 420px), 1fr));
		gap: 16px;
	}
	.six {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
		gap: 12px;
	}
	h1,
	h2,
	p {
		margin-top: 0;
	}
	h2 {
		margin-bottom: 4px;
		font-size: 18px;
	}
	.h1 {
		margin: 0;
		font-size: clamp(24px, 3.4vw, 34px);
		font-weight: 800;
		letter-spacing: -0.5px;
	}
	.muted {
		color: var(--muted);
		font-size: 13px;
		line-height: 1.6;
		margin-bottom: 0;
	}
	.big {
		margin: 6px 0;
		font-size: 30px;
		font-weight: 800;
		font-variant-numeric: tabular-nums;
	}
	.row {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: 12px;
	}
	.row.start {
		justify-content: flex-start;
	}
	.row.end {
		justify-content: flex-end;
	}
	.empty-card {
		text-align: center;
	}
	.empty-card svg {
		display: block;
		width: 42px;
		height: 42px;
		margin: 12px auto;
		fill: none;
		stroke: var(--accent);
		stroke-width: 1.7;
		stroke-linecap: round;
	}
	.range-fields {
		margin-top: 12px;
		align-items: end;
	}
	.range-label {
		margin-top: 8px;
	}
	.lab {
		display: flex;
		flex-direction: column;
		gap: 6px;
		min-width: 0;
		font-size: 13px;
		font-weight: 700;
	}
	.in {
		width: 100%;
		min-width: 0;
		min-height: 46px;
		padding: 10px 14px;
		border: 1.5px solid var(--line);
		border-radius: 12px;
		background: var(--bg2);
		color: var(--text);
		font-size: 14px;
	}
	.in::placeholder {
		color: var(--muted);
	}
	.trend {
		width: 100%;
		margin-top: 10px;
	}
	.month-labels {
		display: flex;
		justify-content: space-between;
		padding-left: 28px;
		color: var(--muted);
		font-size: 11px;
	}
	.no-data {
		padding: 46px 10px;
		text-align: center;
	}
	.efficiency-row {
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		align-items: center;
		gap: 26px;
		margin-top: 10px;
	}
	.donut {
		width: 150px;
		height: 150px;
		border-radius: 50%;
		display: flex;
		align-items: center;
		justify-content: center;
		background: conic-gradient(var(--ok) 0 var(--eff), var(--line) 0 100%);
	}
	.donut > div {
		width: 114px;
		height: 114px;
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		border-radius: 50%;
		background: var(--card);
	}
	.donut b {
		font-size: 28px;
	}
	.donut span {
		color: var(--muted);
		font-size: 13px;
	}
	.efficiency-info {
		flex: 1;
		min-width: 200px;
	}
	.kv {
		display: flex;
		justify-content: space-between;
		gap: 14px;
		padding: 10px 0;
		border-top: 1px solid var(--line);
		font-size: 14px;
	}
	.kv b {
		text-align: right;
		font-variant-numeric: tabular-nums;
		overflow-wrap: anywhere;
	}
	.bars {
		height: 170px;
		margin-top: 12px;
		border-bottom: 1px solid var(--line);
		display: flex;
		align-items: flex-end;
		justify-content: space-between;
	}
	.bar-pair {
		display: flex;
		align-items: flex-end;
		gap: 3px;
	}
	.bar {
		display: inline-block;
		width: 12px;
		border-radius: 5px 5px 0 0;
		transform-origin: bottom;
		animation: growy 0.9s ease both;
	}
	.disbursed {
		background: var(--blue);
	}
	.collected {
		background: var(--ok);
	}
	.blue-dot {
		color: var(--blue);
	}
	.green-dot {
		color: var(--ok);
	}
	.riskbar {
		height: 16px;
		margin: 14px 0;
		overflow: hidden;
		border-radius: 16px;
		background: var(--line);
	}
	.riskbar span {
		display: block;
		height: 100%;
		background: var(--ok);
	}
	.spacer {
		margin-left: auto;
		font-variant-numeric: tabular-nums;
	}
	.recovery {
		text-align: center;
		border-style: dashed;
	}
	.recovery .row {
		margin-bottom: 18px;
		text-align: left;
	}
	.tag {
		display: inline-block;
		padding: 3px 10px;
		border: 1px solid currentColor;
		border-radius: 999px;
		color: var(--muted);
		font-size: 11px;
		font-weight: 800;
		white-space: nowrap;
	}
	.status {
		color: var(--ok);
	}
	.status.bad,
	.danger {
		color: var(--bad);
	}
	.danger:disabled {
		opacity: 0.5;
		cursor: not-allowed;
	}
	.scroll {
		overflow-x: auto;
	}
	table {
		width: 100%;
		border-collapse: collapse;
		font-size: 13px;
		font-variant-numeric: tabular-nums;
	}
	th {
		padding: 10px;
		border-bottom: 1px solid var(--line);
		color: var(--muted);
		font-size: 11px;
		letter-spacing: 1px;
		text-align: left;
		text-transform: uppercase;
		white-space: nowrap;
	}
	td {
		padding: 10px;
		border-bottom: 1px solid var(--line);
		white-space: nowrap;
	}
	.num {
		text-align: right;
	}
	.link {
		min-height: 44px;
		padding: 0;
		border: 0;
		background: none;
		color: var(--accent);
		font-size: 14px;
		font-weight: 800;
		text-align: left;
		cursor: pointer;
	}
	.link:hover {
		text-decoration: underline;
	}
	.search-row {
		align-items: center;
	}
	.search-input {
		flex: 1;
		width: auto;
		min-width: 220px;
	}
	.filter-label {
		font-size: 13px;
		font-weight: 700;
	}
	.filter-label select {
		width: auto;
	}
	.centered {
		text-align: center;
	}
	.pad {
		padding: 20px;
	}
	.form-wrap {
		max-width: 900px;
	}
	.field-title {
		margin-bottom: 8px;
	}
	form {
		min-width: 0;
	}
	.form-grid {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 230px), 1fr));
		gap: 14px;
		align-items: start;
	}
	.form-grid .in {
		margin-top: 0;
	}
	.error-text {
		min-height: 22px;
		color: var(--bad);
		font-weight: 700;
	}
	.avatar {
		flex: 0 0 40px;
		width: 40px;
		height: 40px;
		display: inline-flex;
		align-items: center;
		justify-content: center;
		border-radius: 50%;
		background: var(--btn);
		color: var(--btntext);
		font-size: 13px;
		font-weight: 800;
	}
	.avatar.small {
		width: 36px;
		height: 36px;
	}
	.person {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 12px;
		width: 100%;
		padding: 14px 4px;
		border: 0;
		border-top: 1px solid var(--line);
		background: none;
		color: var(--text);
		text-align: left;
		cursor: pointer;
		transition: transform 0.2s;
	}
	.person:hover {
		transform: translateX(6px);
	}
	.person-main {
		flex: 1;
		min-width: 180px;
	}
	.person-balance {
		text-align: right;
	}
	.block {
		display: block;
	}
	.profile-avatar {
		width: 84px;
		height: 84px;
		font-size: 26px;
	}
	.member-profile-avatar {
		flex: 0 0 64px;
		width: 64px;
		height: 64px;
		aspect-ratio: 1;
		align-self: flex-start;
	}
	.profile-card {
		gap: 20px;
	}
	.profile-main {
		flex: 1;
		min-width: 220px;
	}
	.profile-main h2 {
		margin-top: 0;
		font-size: 24px;
	}
	.profile-details {
		align-items: start;
	}
	.pending {
		border-color: var(--warn);
		background: rgba(245, 158, 11, 0.1);
	}
	.pending-icon {
		color: var(--warn);
		font-size: 28px;
	}
	.list-card {
		padding-top: 4px;
		padding-bottom: 4px;
	}
	.loan-outstanding {
		text-align: right;
	}
	.loan-outstanding b {
		font-size: 24px;
		font-variant-numeric: tabular-nums;
	}
	.check-row {
		margin-top: 14px;
		padding-top: 14px;
		border-top: 1px solid var(--line);
	}
	.right {
		text-align: right;
	}
	.financial-row {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 26px;
		margin: 14px 0;
		padding: 14px;
		border-radius: 14px;
		background: var(--bg2);
	}
	.negative {
		color: var(--bad);
	}
	.negative .label {
		color: var(--bad);
	}
	.net {
		padding-left: 26px;
		border-left: 2px solid var(--line);
	}
	.net b {
		font-size: 20px;
	}
	.terms {
		padding: 10px 14px;
		border: 1px solid var(--line);
		border-radius: 10px;
		font-size: 13px;
		font-weight: 700;
	}
	.mono {
		font-family: 'JetBrains Mono', monospace;
	}
	.payment-grid {
		margin-top: 14px;
	}
	.kpi {
		padding: 14px;
	}
	.kpi b {
		display: block;
		margin-top: 8px;
		font-size: 18px;
		font-variant-numeric: tabular-nums;
	}
	.soon {
		padding: 70px 20px;
		border-style: dashed;
		text-align: center;
	}
	.toast-region {
		position: fixed;
		right: 16px;
		bottom: 16px;
		z-index: 70;
		max-width: 340px;
	}
	.toast {
		padding: 14px 18px;
		border-color: var(--accent);
		font-weight: 700;
	}
	.modal-backdrop {
		position: fixed;
		inset: 0;
		z-index: 60;
		display: flex;
		align-items: flex-start;
		justify-content: center;
		overflow-y: auto;
		padding: 30px 16px;
		background: rgba(3, 8, 20, 0.72);
	}
	.modal {
		position: relative;
		width: 100%;
		max-width: 560px;
		margin: auto;
		display: flex;
		flex-direction: column;
		gap: 12px;
		animation: up 0.25s ease both;
	}
	.modal-heading {
		flex-wrap: nowrap;
	}
	.modal-heading h2 {
		margin: 0;
	}
	.close-button {
		padding: 0 14px;
		font-size: 20px;
	}
	.calc-box {
		padding: 4px 14px 10px;
		border-radius: 14px;
		background: var(--bg2);
	}
	.warning {
		padding: 12px 14px;
		border: 1px solid var(--bad);
		border-radius: 12px;
		background: rgba(220, 38, 60, 0.14);
		color: var(--bad);
		font-weight: 700;
	}
	@keyframes up {
		from {
			opacity: 0;
			transform: translateY(16px);
		}
		to {
			opacity: 1;
			transform: none;
		}
	}
	@keyframes fade {
		from {
			opacity: 0;
		}
		to {
			opacity: 1;
		}
	}
	@keyframes growy {
		from {
			transform: scaleY(0);
		}
		to {
			transform: scaleY(1);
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
	.draw {
		animation: fade 1s ease both;
	}
	@media (max-width: 760px) {
		.topline {
			flex-wrap: wrap;
		}
		.institution {
			display: none;
		}
		.account {
			margin-left: auto;
		}
		nav {
			overflow-x: auto;
			flex-wrap: nowrap;
		}
		.nav-button {
			flex: 0 0 auto;
		}
		.wrap {
			padding: 20px 12px 60px;
		}
		.card {
			padding: 16px;
		}
		.account > .opt:first-child {
			display: none;
		}
		.profile-card > .row {
			align-items: flex-start;
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.portal *,
		.portal *::before,
		.portal *::after {
			animation: none !important;
			transition: none !important;
		}
	}
</style>
