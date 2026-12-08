<script lang="ts">
	import { onMount } from 'svelte';
	import QRCode from 'qrcode';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	type Note = {
		id: number;
		author: string;
		time: string;
		message: string;
		status: 'Open' | 'Resolved';
	};
	type Client = { name: string; studentNo: string; course: string; email: string; points: number };
	type PointEntry = {
		client: string;
		when: string;
		date: string;
		amount: number;
		kind: 'Award' | 'Redeem';
	};
	type InventoryItem = {
		sku: string;
		name: string;
		category: string;
		store: number;
		warehouse: number;
		price: number;
	};
	type PortalTheme = 'gold' | 'royal' | 'sky';
	type StaffUser = {
		name: string;
		username: string;
		role: string;
		lastSignIn: string;
		blocked: boolean;
	};
	type ExpenseBill = {
		type: string;
		vendor: string;
		account: string;
		period: string;
		due: string;
		amount: number;
		status: 'Pending' | 'Paid';
	};

	const navigation = [
		{ group: 'Shop', items: ['overview', 'entries', 'accounting'] },
		{ group: 'Team', items: ['shift notes', 'schedule'] },
		{
			group: 'Public',
			items: ['clients', 'door qr', 'ratings', 'suggestions', 'points', 'points report']
		},
		{ group: 'Admin', items: ['users', 'pendings', 'performance', 'security', 'pricing'] },
		{ group: 'Super Admin', items: ['operations', 'operational expenses', 'inventory', 'reports'] }
	];
	const labels: Record<string, string> = {
		overview: 'Overview',
		entries: 'Entries',
		accounting: 'Accounting',
		'shift notes': 'Shift notes',
		schedule: 'Schedule',
		clients: 'Clients',
		'door qr': 'Door QR',
		ratings: 'Ratings',
		suggestions: 'Suggestions',
		points: 'Points',
		'points report': 'Points report',
		users: 'Users',
		pendings: 'Pendings',
		performance: 'Performance',
		security: 'Security',
		pricing: 'Pricing',
		operations: 'Operations',
		'operational expenses': 'Operational expenses',
		inventory: 'Inventory',
		reports: 'Reports'
	};
	const accountingTabs = [
		'Overview',
		'Accounts',
		'Journal',
		'Ledger',
		'Trial balance',
		'Adjusting',
		'Adjusted TB',
		'Worksheet',
		'Statements'
	];
	const reportGroups: Record<string, string[]> = {
		'Sales Reports': [
			'Daily Cashier Cash-Out',
			'Weekly Summary',
			'Monthly Summary',
			'Detailed Sales Report',
			'Detailed Sales by Item',
			'Summarized Sales',
			'Monthly Sales Analysis',
			'Annual Sales Analysis',
			'Daily Product Analysis',
			'Best-Selling Products'
		],
		'Inventory Reports': [
			'Inventory Balance Report',
			'Inventory Cost by Item',
			'Inventory Movement Report',
			'Stock Level Report',
			'Detailed Receiving by Item',
			'Product Alert Report',
			'Slow-Moving Products'
		],
		'Audit Reports': ['Audit Trail Logs', 'Variance Report', 'Paid Out Logs'],
		'System Reports': ['Historical Posted Transactions', 'Dynamic Price Lists']
	};
	const currencies = (amount: number) =>
		`₱${amount.toLocaleString('en-PH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
	const reportNames = Object.values(reportGroups).flat();
	const reportColumns: Record<string, string[]> = {
		'Inventory Balance Report': ['SKU', 'Product', 'Warehouse', 'On hand', 'Available'],
		'Inventory Cost by Item': ['SKU', 'Product', 'Category', 'Unit cost', 'Units', 'Total cost'],
		'Inventory Movement Report': ['Date', 'SKU', 'Product', 'Movement', 'From', 'To', 'Quantity'],
		'Stock Level Report': ['SKU', 'Product', 'Store', 'Warehouse', 'Reorder point', 'Status'],
		'Detailed Receiving by Item': [
			'Received at',
			'SKU',
			'Product',
			'Supplier',
			'Quantity',
			'Received by'
		],
		'Product Alert Report': ['SKU', 'Product', 'Store stock', 'Warehouse stock', 'Alert'],
		'Slow-Moving Products': ['SKU', 'Product', 'Last sale', 'Units sold', 'On hand'],
		'Weekly Summary': ['Week', 'Transactions', 'Gross sales', 'Expenses', 'Net income'],
		'Monthly Summary': ['Month', 'Transactions', 'Gross sales', 'Expenses', 'Net income'],
		'Detailed Sales Report': ['Date', 'Receipt', 'Cashier', 'Payment method', 'Items', 'Amount'],
		'Detailed Sales by Item': ['Date', 'SKU', 'Product', 'Quantity', 'Unit price', 'Total'],
		'Summarized Sales': ['Period', 'Category', 'Transactions', 'Units', 'Gross sales'],
		'Monthly Sales Analysis': ['Month', 'Revenue', 'Expenses', 'Net income', 'Change'],
		'Annual Sales Analysis': ['Year', 'Revenue', 'Expenses', 'Net income', 'Change'],
		'Daily Product Analysis': ['Date', 'Product', 'Units sold', 'Gross sales', 'Average price'],
		'Best-Selling Products': ['Rank', 'Product', 'Units sold', 'Revenue', 'Share'],
		'Audit Trail Logs': ['Timestamp', 'User', 'Action', 'Module', 'Reference', 'Result'],
		'Variance Report': ['Date', 'Reference', 'Expected', 'Actual', 'Variance', 'Reviewed by'],
		'Paid Out Logs': ['Date', 'Reference', 'Reason', 'Paid to', 'Amount', 'Approved by'],
		'Historical Posted Transactions': ['Posted at', 'Receipt', 'Cashier', 'Status', 'Amount'],
		'Dynamic Price Lists': ['SKU', 'Product', 'Category', 'Cost', 'Price', 'Updated at'],
		'Daily Cashier Cash-Out': [
			'Cashier',
			'Transactions',
			'Payment method',
			'Cash collected',
			'Variance'
		]
	};

	let activeTab = $state('overview');
	let theme = $state<PortalTheme>('gold');
	let sidebarOpen = $state(false);
	let websiteOpen = $state(true);
	let subTab = $state('7 days');
	let period = $state('7 days');
	let leaderboardPeriod = $state('This Week');
	let showCreditSettings = $state(false);
	let creditRecipient = $state('Happiness');
	let leaderboardMessage = $state('');
	let noteFilter = $state('Open');
	let noteSearch = $state('');
	let noteDraft = $state('');
	let clientFilter = $state('Enrolled clients');
	let clientSearch = $state('');
	let suggestionFilter = $state('Open');
	let suggestionSearch = $state('');
	let suggestionDraft = $state('');
	let reportCategory = $state('Sales Reports');
	let selectedReport = $state('Daily Cashier Cash-Out');
	let reportSearch = $state('');
	let inventoryTab = $state('Stock overview');
	let expenseTab = $state('Bills');
	let securityPeriod = $state('24 hours');
	let reportPeriod = $state('Today');
	let reportRange = $state('This Month');
	let reportStart = $state('');
	let reportEnd = $state('');
	let performancePeriod = $state('This Month');
	let cleanlinessScores = $state<Record<string, number>>({ happy: 0, dinavelb: 0 });
	let ratingFilter = $state('All reactions');
	let ratingsVerifiedOnly = $state(true);
	let userRoleFilter = $state('All roles');
	let activeModal = $state<'client' | 'user' | 'item' | null>(null);
	let clientDraft = $state({ name: '', studentNo: '', course: '', email: '', feePaid: false });
	let userDraft = $state({ name: '', username: '', role: 'Print Operator' });
	let itemDraft = $state({ name: '', category: '', price: '', sku: '' });
	let selectedItemSku = $state('');
	let pendingDeletions = $state<{ name: string; studentNo: string }[]>([]);
	let userMessage = $state('');
	let clientMessage = $state('');
	let inventoryMessage = $state('');
	let shiftStartedAt = $state('');
	let attendanceDays = $state<number[]>([]);
	let expectedDays = $state(['Mon', 'Tue', 'Wed', 'Thu', 'Fri']);
	let selectedCalendarDate = $state<number | null>(null);
	let pointReportStart = $state('');
	let pointReportEnd = $state('');
	let pointsRate = $state(16.88);
	let membershipFee = $state(50);
	let memberDiscount = $state(25);
	let adjustmentMemo = $state('');
	let adjustmentAmount = $state('');
	let adjustmentSearch = $state('');
	let adjustmentEntries = $state<{ memo: string; amount: number; time: string }[]>([]);
	let accountSearch = $state('');
	let equipmentDraft = $state({ name: '', cost: '' });
	let registeredEquipment = $state<{ name: string; cost: number }[]>([]);
	let selectedLedgerAccount = $state('1110 Cash on Hand');
	let accountGroupOpen = $state<Record<string, boolean>>({
		Assets: true,
		Liabilities: true,
		Equity: true,
		Revenue: true,
		Expenses: true
	});
	let expenseAccountDraft = $state({ name: '', vendor: '', code: '' });
	let billDraft = $state({ type: '', vendor: '', account: '', amount: '', due: '' });
	let showExpenseForm = $state(false);
	let itemTransferAmount = $state<Record<string, string>>({});
	let restockDraft = $state({ sku: '', quantity: '20' });
	let websiteStatusMessage = $state('');
	let qrDataUrl = $state('');
	let awardClientId = $state('');
	let awardAmount = $state('');
	let redeemClientId = $state('');
	let redeemAmount = $state('');
	let pointsMessage = $state('');
	let journalMemo = $state('');
	let journalLines = $state([
		{ account: '', debit: '', credit: '' },
		{ account: '', debit: '', credit: '' }
	]);
	let postedEntries = $state<
		{
			memo: string;
			amount: number;
			time: string;
			accounts: string[];
			revenue: number;
			expenses: number;
			lines?: { account: string; debit: number; credit: number }[];
		}[]
	>([]);
	let refreshTime = $state(new Date());
	let noteId = 2;
	let notes = $state<Note[]>([
		{
			id: 1,
			author: 'Dinavel Binongo',
			time: 'Sep 1 · 3:54 PM',
			message: 'may nag iwan ng reg form',
			status: 'Open'
		}
	]);
	let clients = $state<Client[]>([
		{
			name: 'Bautista, Gerardo Alcantara II',
			studentNo: '1998-0922',
			course: 'BSIT',
			email: 'email on file',
			points: 4.97
		},
		{
			name: 'Reyes, Angela A',
			studentNo: '2000-1998',
			course: 'BSIT',
			email: 'email on file',
			points: 0
		}
	]);
	let waitingClients = $state([{ name: 'Dela Cruz, Juan (sample)', studentNo: '2022-0014' }]);
	let staffUsers = $state<StaffUser[]>([
		{
			name: 'Super Admin',
			username: 'superadmin',
			role: 'Admin',
			lastSignIn: 'Today 3:29 PM',
			blocked: false
		},
		{
			name: 'Dinavel Binongo',
			username: 'dinavelb',
			role: 'Print Operator',
			lastSignIn: 'Sep 1 3:36 PM',
			blocked: false
		},
		{
			name: 'Happiness',
			username: 'happy',
			role: 'Print Operator',
			lastSignIn: 'Aug 27 3:02 PM',
			blocked: false
		},
		{
			name: 'Carla Reyes',
			username: 'carla',
			role: 'Registrar',
			lastSignIn: 'Aug 27 2:40 PM',
			blocked: false
		}
	]);
	let blockedEmails = $state(['failed.delivery@example.com']);
	let expenseBills = $state<ExpenseBill[]>([
		{
			type: 'Electricity',
			vendor: 'Meralco',
			account: 'QCU Cooperative Electricity',
			period: 'Nov 2026',
			due: 'Dec 15, 2026',
			amount: 4800,
			status: 'Pending'
		},
		{
			type: 'Water',
			vendor: 'Maynilad',
			account: 'QCU Cooperative Water',
			period: 'Nov 2026',
			due: 'Dec 15, 2026',
			amount: 1350,
			status: 'Pending'
		},
		{
			type: 'Internet',
			vendor: 'PLDT',
			account: 'QCU Cooperative Internet',
			period: 'Nov 2026',
			due: 'Dec 15, 2026',
			amount: 1699,
			status: 'Pending'
		},
		{
			type: 'Electricity',
			vendor: 'Meralco',
			account: 'QCU Cooperative Electricity',
			period: 'Oct 2026',
			due: 'Nov 15, 2026',
			amount: 4400,
			status: 'Paid'
		}
	]);
	let expenseAccounts = $state([
		{ name: 'Electricity', vendor: 'Meralco', code: 'MER-001', status: 'Active' },
		{ name: 'Water', vendor: 'Maynilad', code: 'MAY-001', status: 'Active' },
		{ name: 'Internet', vendor: 'PLDT', code: 'PLDT-001', status: 'Active' }
	]);
	let pointsEntries = $state<PointEntry[]>([
		{
			client: 'Bautista, Gerardo Alcantara II',
			when: 'Sep 1 · 3:59 PM',
			date: '2026-09-01',
			amount: 4,
			kind: 'Award'
		},
		{
			client: 'Bautista, Gerardo Alcantara II',
			when: 'Sep 1 · 3:44 PM',
			date: '2026-09-01',
			amount: 3,
			kind: 'Redeem'
		}
	]);
	let inventoryItems = $state<InventoryItem[]>([
		{
			sku: 'IT00001',
			name: 'Ballpen - BLACK',
			category: 'Stationery',
			store: 16,
			warehouse: 30,
			price: 10
		},
		{
			sku: 'IT00002',
			name: 'Ballpen - BLUE',
			category: 'Stationery',
			store: 40,
			warehouse: 30,
			price: 10
		},
		{
			sku: 'IT00003',
			name: 'Notebook',
			category: 'Stationery',
			store: 20,
			warehouse: 30,
			price: 35
		},
		{ sku: 'IT00004', name: 'Pencil #2', category: 'Stationery', store: 3, warehouse: 0, price: 8 },
		{ sku: 'IT00005', name: 'Bond Paper - A4', category: 'Paper', store: 0, warehouse: 0, price: 3 }
	]);
	let recentSuggestion = $state<
		{ id: number; name: string; studentNo: string; message: string; status: 'Open' | 'Resolved' }[]
	>([
		{
			id: 1,
			name: 'Bautista, Gerardo Alcantara II',
			studentNo: '1998-0922',
			message: 'hello',
			status: 'Open' as const
		}
	]);

	const subTabs = $derived(
		activeTab === 'accounting'
			? accountingTabs
			: activeTab === 'shift notes'
				? ['Open notes', 'Archived', 'All notes']
				: activeTab === 'clients'
					? ['Enrolled clients', 'Waiting for activation']
					: activeTab === 'suggestions'
						? ['Open', 'Resolved', 'All suggestions']
						: activeTab === 'inventory'
							? ['Stock overview', 'Item catalogue']
							: activeTab === 'operational expenses'
								? ['Bills', 'Expense accounts']
								: activeTab === 'reports'
									? Object.keys(reportGroups)
									: activeTab === 'performance'
										? ['This Week', 'This Month']
										: activeTab === 'security'
											? ['24 hours', '3 days', '7 days']
											: activeTab === 'points report'
												? ['Today', 'Yesterday', 'This Month', 'Custom']
												: activeTab === 'overview'
													? ['Today', '7 days', 'Month', '12 months']
													: []
	);
	const debitTotal = $derived(
		journalLines.reduce((total, line) => total + (Number(line.debit) || 0), 0)
	);
	const creditTotal = $derived(
		journalLines.reduce((total, line) => total + (Number(line.credit) || 0), 0)
	);
	const journalReady = $derived(
		journalLines.length >= 2 &&
			journalLines.every((line) => {
				const debit = Number(line.debit) || 0;
				const credit = Number(line.credit) || 0;
				return Boolean(line.account) && debit > 0 !== credit > 0;
			}) &&
			debitTotal > 0 &&
			debitTotal === creditTotal
	);
	const postedRevenue = $derived(
		3450 + postedEntries.reduce((total, entry) => total + entry.revenue, 0)
	);
	const postedExpenses = $derived(
		500 + postedEntries.reduce((total, entry) => total + entry.expenses, 0)
	);
	const filteredNotes = $derived(
		notes.filter(
			(note) =>
				(noteFilter === 'All notes' ||
					(noteFilter === 'Open notes' ? note.status === 'Open' : note.status === noteFilter)) &&
				`${note.author} ${note.message}`.toLowerCase().includes(noteSearch.toLowerCase())
		)
	);
	const filteredClients = $derived(
		clients.filter((client) =>
			`${client.name} ${client.studentNo} ${client.course}`
				.toLowerCase()
				.includes(clientSearch.toLowerCase())
		)
	);
	const filteredSuggestions = $derived(
		recentSuggestion.filter(
			(item) =>
				(suggestionFilter === 'All suggestions' ||
					(item.status === 'Open'
						? suggestionFilter === 'Open'
						: suggestionFilter === 'Resolved')) &&
				`${item.name} ${item.studentNo} ${item.message}`
					.toLowerCase()
					.includes(suggestionSearch.toLowerCase())
		)
	);
	const filteredInventory = $derived(
		inventoryItems.filter((item) =>
			`${item.sku} ${item.name} ${item.category}`.toLowerCase().includes(reportSearch.toLowerCase())
		)
	);
	const filteredPoints = $derived(
		pointsEntries.filter((entry) => {
			if (reportPeriod === 'Yesterday')
				return entry.date === new Date(Date.now() - 86400000).toISOString().slice(0, 10);
			if (reportPeriod === 'Today') return entry.date === new Date().toISOString().slice(0, 10);
			if (reportPeriod === 'Custom' && pointReportStart && pointReportEnd) {
				return entry.date >= pointReportStart && entry.date <= pointReportEnd;
			}
			if (reportPeriod === 'This Month')
				return entry.date.slice(0, 7) === new Date().toISOString().slice(0, 7);
			return true;
		})
	);
	const filteredUsers = $derived(
		staffUsers.filter((user) => userRoleFilter === 'All roles' || user.role === userRoleFilter)
	);
	const visibleAccounts = $derived(
		[
			{
				group: 'Assets',
				accounts: [
					['1110', 'Cash on Hand'],
					['1120', 'Cash in Bank'],
					['1130', 'Accounts Receivable'],
					['1210', 'Inventory'],
					['1510', 'Equipment'],
					['1520', 'Accumulated Depreciation'],
					['1530', 'Office Equipment']
				]
			},
			{
				group: 'Liabilities',
				accounts: [
					['2110', 'Accounts Payable'],
					['2120', 'Accrued Expenses'],
					['2130', 'Unearned Revenue'],
					['2140', 'Membership Deposits']
				]
			},
			{
				group: 'Equity',
				accounts: [
					['3110', 'Share Capital'],
					['3120', 'Retained Earnings']
				]
			},
			{
				group: 'Revenue',
				accounts: [
					['4150', 'Service Income'],
					['4200', 'Membership Fee Income'],
					['4210', 'Printing Income'],
					['4220', 'Other Income']
				]
			},
			{
				group: 'Expenses',
				accounts: [
					['6110', 'Wages and Allowances'],
					['6120', 'Utilities Expense'],
					['6130', 'Supplies Expense'],
					['6140', 'Depreciation Expense']
				]
			}
		].map((group) => ({
			...group,
			accounts: group.accounts.filter((account) =>
				`${account[0]} ${account[1]}`.toLowerCase().includes(accountSearch.toLowerCase())
			)
		}))
	);
	const selectedInventoryItem = $derived(
		inventoryItems.find((item) => item.sku === selectedItemSku)
	);
	const filteredAdjustments = $derived(
		adjustmentEntries.filter((entry) =>
			entry.memo.toLowerCase().includes(adjustmentSearch.toLowerCase())
		)
	);

	onMount(() => {
		try {
			const savedTheme =
				localStorage.getItem('qcu-super-admin-theme') ?? localStorage.getItem('qcu-theme');
			theme =
				savedTheme === 'light' || savedTheme === 'sky'
					? 'sky'
					: savedTheme === 'royal'
						? 'royal'
						: 'gold';
		} catch (error) {
			console.error('Unable to restore the portal theme.', error);
		}
		void QRCode.toDataURL('https://printing.qcucooperative.com/employee/printing/status', {
			width: 440,
			margin: 2,
			color: { dark: '#0a1126', light: '#ffffff' }
		})
			.then((dataUrl) => (qrDataUrl = dataUrl))
			.catch((error: unknown) =>
				console.error('Unable to generate the public status QR code.', error)
			);
	});

	function openTab(tab: string) {
		activeTab = tab;
		sidebarOpen = false;
		subTab =
			tab === 'accounting'
				? 'Overview'
				: tab === 'clients'
					? 'Enrolled clients'
					: tab === 'inventory'
						? 'Stock overview'
						: tab === 'operational expenses'
							? 'Bills'
							: tab === 'reports'
								? 'Sales Reports'
								: tab === 'shift notes'
									? 'Open notes'
									: tab === 'points report'
										? 'Today'
										: tab === 'performance'
											? 'This Month'
											: tab === 'security'
												? '24 hours'
												: tab === 'overview'
													? '7 days'
													: 'Overview';
		if (tab === 'reports') selectedReport = reportGroups['Sales Reports'][0];
	}

	function selectSubTab(tab: string) {
		subTab = tab;
		if (activeTab === 'reports') {
			reportCategory = tab;
			selectedReport = reportGroups[tab][0];
		} else if (activeTab === 'accounting' || activeTab === 'overview') {
			if (activeTab === 'overview') period = tab;
		} else if (activeTab === 'shift notes') {
			noteFilter =
				tab === 'All notes' ? 'All notes' : tab === 'Archived' ? 'Resolved' : 'Open notes';
		} else if (activeTab === 'clients') clientFilter = tab;
		else if (activeTab === 'suggestions') suggestionFilter = tab;
		else if (activeTab === 'inventory') inventoryTab = tab;
		else if (activeTab === 'operational expenses') expenseTab = tab;
		else if (activeTab === 'performance') performancePeriod = tab;
		else if (activeTab === 'security') securityPeriod = tab;
		else if (activeTab === 'points report') reportPeriod = tab;
	}

	function setTheme(nextTheme: PortalTheme) {
		theme = nextTheme;
		try {
			localStorage.setItem('qcu-super-admin-theme', theme);
		} catch (error) {
			console.error('Unable to save the portal theme.', error);
		}
	}

	function addClient() {
		if (!clientDraft.name.trim() || !clientDraft.studentNo.trim()) {
			clientMessage = 'Name and student number are required.';
			return;
		}
		if (clients.some((client) => client.studentNo === clientDraft.studentNo.trim())) {
			clientMessage = 'A client with that student number already exists.';
			return;
		}
		if (clientDraft.feePaid) {
			const name = clientDraft.name.trim();
			clients = [
				...clients,
				{
					name,
					studentNo: clientDraft.studentNo.trim(),
					course: clientDraft.course.trim() || '—',
					email: clientDraft.email.trim() || 'no email',
					points: 0
				}
			];
			postedEntries = [
				{
					memo: `Membership fee — ${name}`,
					amount: membershipFee,
					time: new Date().toLocaleTimeString(),
					accounts: ['1110 Cash on Hand', '4200 Membership Fee Income'],
					revenue: membershipFee,
					expenses: 0,
					lines: [
						{ account: '1110 Cash on Hand', debit: membershipFee, credit: 0 },
						{ account: '4200 Membership Fee Income', debit: 0, credit: membershipFee }
					]
				},
				...postedEntries
			];
			clientMessage = 'Client enrolled and membership fee recorded.';
		} else {
			waitingClients = [
				...waitingClients,
				{ name: clientDraft.name.trim(), studentNo: clientDraft.studentNo.trim() }
			];
			clientMessage = 'Client added to the activation queue.';
		}
		clientDraft = { name: '', studentNo: '', course: '', email: '', feePaid: false };
		activeModal = null;
	}

	function addUser() {
		if (!userDraft.name.trim() || !userDraft.username.trim()) {
			userMessage = 'Name and username are required.';
			return;
		}
		if (
			staffUsers.some(
				(user) => user.username.toLowerCase() === userDraft.username.trim().toLowerCase()
			)
		) {
			userMessage = 'That username is already in use.';
			return;
		}
		staffUsers = [
			...staffUsers,
			{
				name: userDraft.name.trim(),
				username: userDraft.username.trim(),
				role: userDraft.role,
				lastSignIn: 'Never',
				blocked: false
			}
		];
		userDraft = { name: '', username: '', role: 'Print Operator' };
		userMessage = 'User added to the staff roster.';
		activeModal = null;
	}

	function saveInventoryItem() {
		if (!itemDraft.name.trim() || !itemDraft.category.trim() || Number(itemDraft.price) < 0) return;
		if (
			!selectedItemSku &&
			itemDraft.sku.trim() &&
			inventoryItems.some((item) => item.sku.toLowerCase() === itemDraft.sku.trim().toLowerCase())
		) {
			inventoryMessage = 'That SKU already exists. Enter a unique SKU.';
			return;
		}
		if (selectedItemSku) {
			const item = inventoryItems.find((entry) => entry.sku === selectedItemSku);
			if (item) {
				item.name = itemDraft.name.trim();
				item.category = itemDraft.category.trim();
				item.price = Number(itemDraft.price) || 0;
			}
		} else {
			inventoryItems = [
				...inventoryItems,
				{
					sku: itemDraft.sku.trim() || `IT${String(inventoryItems.length + 1).padStart(5, '0')}`,
					name: itemDraft.name.trim(),
					category: itemDraft.category.trim(),
					store: 0,
					warehouse: 0,
					price: Number(itemDraft.price) || 0
				}
			];
		}
		activeModal = null;
		selectedItemSku = '';
		itemDraft = { name: '', category: '', price: '', sku: '' };
		inventoryMessage = '';
	}

	function setWebsiteOpen(open: boolean) {
		websiteOpen = open;
		websiteStatusMessage = `Public website is now ${open ? 'open' : 'closed'}.`;
	}

	function toggleExpectedDay(day: string) {
		expectedDays = expectedDays.includes(day)
			? expectedDays.filter((expectedDay) => expectedDay !== day)
			: [...expectedDays, day];
	}

	function addMention(mention: string) {
		noteDraft = `${noteDraft}${noteDraft && !noteDraft.endsWith(' ') ? ' ' : ''}${mention} `;
	}

	function toggleShift() {
		if (!shiftStartedAt) {
			shiftStartedAt = new Date().toLocaleTimeString();
			pointsMessage = `Time-in recorded at ${shiftStartedAt}.`;
			return;
		}
		const date = new Date();
		attendanceDays = [...new Set([...attendanceDays, date.getDate()])];
		pointsMessage = `Shift recorded: ${shiftStartedAt} – ${date.toLocaleTimeString()}.`;
		shiftStartedAt = '';
	}

	async function copyPublicLink() {
		const link = 'https://printing.qcucooperative.com/employee/printing/status';
		try {
			await navigator.clipboard.writeText(link);
			websiteStatusMessage = 'Public status link copied.';
		} catch (error) {
			console.error('Unable to copy the public status link.', error);
			websiteStatusMessage = 'Copy failed. Select and copy the link above.';
		}
	}

	function addExpenseAccount() {
		if (!expenseAccountDraft.name.trim() || !expenseAccountDraft.code.trim()) return;
		expenseAccounts = [...expenseAccounts, { ...expenseAccountDraft, status: 'Active' }];
		expenseAccountDraft = { name: '', vendor: '', code: '' };
		showExpenseForm = false;
	}

	function addBill() {
		const amount = Number(billDraft.amount);
		if (!billDraft.vendor.trim() || !billDraft.account.trim() || amount <= 0) return;
		expenseBills = [
			{
				type: billDraft.type.trim() || 'Other',
				vendor: billDraft.vendor.trim(),
				account: billDraft.account.trim(),
				period: 'Dec 2026',
				due: billDraft.due || 'Dec 31, 2026',
				amount,
				status: 'Pending'
			},
			...expenseBills
		];
		billDraft = { type: '', vendor: '', account: '', amount: '', due: '' };
		showExpenseForm = false;
	}

	function registerEquipment() {
		const cost = Number(equipmentDraft.cost);
		if (!equipmentDraft.name.trim() || cost <= 0) return;
		registeredEquipment = [...registeredEquipment, { name: equipmentDraft.name.trim(), cost }];
		equipmentDraft = { name: '', cost: '' };
	}

	function postAdjustment() {
		const amount = Number(adjustmentAmount);
		if (!adjustmentMemo.trim() || amount <= 0) return;
		adjustmentEntries = [
			{ memo: adjustmentMemo.trim(), amount, time: new Date().toLocaleTimeString() },
			...adjustmentEntries
		];
		postedEntries = [
			{
				memo: `Adjusting entry — ${adjustmentMemo.trim()}`,
				amount,
				time: new Date().toLocaleTimeString(),
				accounts: ['6110 Wages and Allowances', '2120 Accrued Expenses'],
				revenue: 0,
				expenses: amount,
				lines: [
					{ account: '6110 Wages and Allowances', debit: amount, credit: 0 },
					{ account: '2120 Accrued Expenses', debit: 0, credit: amount }
				]
			},
			...postedEntries
		];
		adjustmentMemo = '';
		adjustmentAmount = '';
	}

	function moveStock(item: InventoryItem) {
		const quantity = Number(itemTransferAmount[item.sku]);
		if (!Number.isInteger(quantity) || quantity <= 0 || item.warehouse < quantity) {
			inventoryMessage = `Enter a quantity from 1 to ${item.warehouse} for ${item.name}.`;
			return;
		}
		item.warehouse -= quantity;
		item.store += quantity;
		itemTransferAmount[item.sku] = '';
		inventoryMessage = `${quantity} unit(s) transferred to the store for ${item.name}.`;
	}

	function restockWarehouse() {
		const item = inventoryItems.find((entry) => entry.sku === restockDraft.sku);
		const quantity = Number(restockDraft.quantity);
		if (!item || !Number.isInteger(quantity) || quantity <= 0) return;
		item.warehouse += quantity;
		restockDraft = { sku: '', quantity: '20' };
	}

	function editInventoryItem(item: InventoryItem) {
		selectedItemSku = item.sku;
		itemDraft = {
			name: item.name,
			category: item.category,
			price: String(item.price),
			sku: item.sku
		};
		activeModal = 'item';
	}

	function addNote() {
		const message = noteDraft.trim();
		if (!message) return;
		notes = [
			{
				id: noteId++,
				author: data.username,
				time: `Today · ${refreshTime.toLocaleTimeString()}`,
				message,
				status: 'Open'
			},
			...notes
		];
		noteDraft = '';
	}

	function addJournalLine() {
		journalLines = [...journalLines, { account: '', debit: '', credit: '' }];
	}

	function postJournalEntry() {
		if (!journalReady) return;
		postedEntries = [
			{
				memo: journalMemo.trim() || '(no memo)',
				amount: debitTotal,
				time: refreshTime.toLocaleTimeString(),
				accounts: journalLines.map((line) => line.account).filter(Boolean),
				revenue: journalLines.reduce(
					(total, line) =>
						total + (/income|revenue/i.test(line.account) ? Number(line.credit) || 0 : 0),
					0
				),
				expenses: journalLines.reduce(
					(total, line) =>
						total + (/expense|wages|utilities/i.test(line.account) ? Number(line.debit) || 0 : 0),
					0
				),
				lines: journalLines.map((line) => ({
					account: line.account,
					debit: Number(line.debit) || 0,
					credit: Number(line.credit) || 0
				}))
			},
			...postedEntries
		];
		journalLines = [
			{ account: '', debit: '', credit: '' },
			{ account: '', debit: '', credit: '' }
		];
		journalMemo = '';
	}

	function recordPoints(kind: 'Award' | 'Redeem') {
		const clientCode = kind === 'Award' ? awardClientId : redeemClientId;
		const enteredAmount = Number(kind === 'Award' ? awardAmount : redeemAmount);
		const amount = kind === 'Award' ? enteredAmount / pointsRate : enteredAmount;
		const client = clients.find((item) => item.studentNo === clientCode.trim());
		if (
			!client ||
			enteredAmount <= 0 ||
			pointsRate <= 0 ||
			(kind === 'Redeem' && amount > client.points)
		) {
			pointsMessage = 'Check the client code and amount, then try again.';
			return;
		}
		client.points += kind === 'Award' ? amount : -amount;
		pointsEntries = [
			{
				client: client.name,
				when: `Today · ${refreshTime.toLocaleTimeString()}`,
				date: new Date().toISOString().slice(0, 10),
				amount,
				kind
			},
			...pointsEntries
		];
		pointsMessage = `${kind === 'Award' ? `Awarded ${amount.toFixed(2)} points from ${currencies(enteredAmount)} in purchases` : `Redeemed ${amount.toFixed(2)} points`} for ${client.name}.`;
		awardClientId = '';
		awardAmount = '';
		redeemClientId = '';
		redeemAmount = '';
	}

	function setPeriod(periodName: string) {
		selectSubTab(periodName);
	}

	function saveCreditSettings() {
		leaderboardMessage = `Sales credit assigned to ${creditRecipient} for ${leaderboardPeriod.toLowerCase()}.`;
		showCreditSettings = false;
	}
</script>

<svelte:head>
	<title>Limbag Gantimpala · SuperAdmin Portal</title>
	<meta name="description" content="Limbag Gantimpala Super Admin operations portal." />
	<link
		rel="stylesheet"
		href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;700&display=swap"
	/>
</svelte:head>

<div class="portal {theme}">
	<aside class:open={sidebarOpen} aria-label="Portal navigation">
		<div class="brand">
			<div class="logo">G</div>
			<div>
				Limbag Gantimpala
				<div class="mut brand-sub">Admin portal</div>
			</div>
		</div>
		{#each navigation as group}
			<div class="grp">{group.group}</div>
			{#each group.items as item}
				<button
					class="nv"
					aria-current={activeTab === item ? 'page' : undefined}
					onclick={() => openTab(item)}
				>
					{labels[item]}
				</button>
			{/each}
		{/each}
		<div class="sidebar-bottom">
			<div class="site">
				<span>Website {websiteOpen ? 'open' : 'closed'}</span>
				<button
					class="sw"
					aria-pressed={websiteOpen}
					aria-label="Open or close website"
					onclick={() => setWebsiteOpen(!websiteOpen)}
				></button>
			</div>
			<div class="theme-switcher" aria-label="Theme">
				<div class="grp">Theme</div>
				{#each [{ id: 'gold', name: 'QCU Navy & Gold', color: '#ffd04a' }, { id: 'royal', name: 'Midnight Royal', color: '#2563eb' }, { id: 'sky', name: 'Campus Sky Mist', color: '#1253bd' }] as option}
					<button
						class="theme-option"
						class:selected={theme === option.id}
						aria-pressed={theme === option.id}
						onclick={() => setTheme(option.id as PortalTheme)}
					>
						<i style={`--swatch:${option.color}`}></i>{option.name}
					</button>
				{/each}
			</div>
			<form method="POST" action="?/logout">
				<button type="submit" class="logout">Sign out</button>
			</form>
		</div>
	</aside>
	{#if sidebarOpen}
		<button
			class="drawer-backdrop"
			aria-label="Close navigation"
			onclick={() => (sidebarOpen = false)}
		></button>
	{/if}

	<main>
		<button class="lk menu" onclick={() => (sidebarOpen = !sidebarOpen)} aria-label="Open menu">
			☰ Menu
		</button>
		<div class="top">
			<div>
				<div class="eb">
					{activeTab === 'overview'
						? 'Shop'
						: navigation.find((group) => group.items.includes(activeTab))?.group}
				</div>
				<h1>{labels[activeTab]}</h1>
				<div class="mut">
					Updated {refreshTime.toLocaleTimeString()} ·
					<button class="lk" onclick={() => (refreshTime = new Date())}>Refresh</button>
				</div>
			</div>
			{#if subTabs.length}
				<div class="pills" role="group" aria-label={`${labels[activeTab]} views`}>
					{#each subTabs as tab}
						<button aria-pressed={subTab === tab} onclick={() => setPeriod(tab)}>
							{tab}{#if activeTab === 'reports'}
								· {reportGroups[tab]?.length ?? 0}{/if}
						</button>
					{/each}
				</div>
			{/if}
		</div>

		{#key `${activeTab}-${subTab}`}
			<div class="screen">
				{#if activeTab === 'overview'}
					<section class="kpis">
						{#each [['Period revenue', currencies(period === 'Today' ? 0 : postedRevenue), `${period === 'Today' ? 0 : 2 + postedEntries.length} entries`], ['Period expenses', currencies(period === 'Today' ? 0 : postedExpenses), `${period === 'Today' ? 0 : 1 + postedEntries.length} entries`], ['Net income', currencies(period === 'Today' ? 0 : postedRevenue - postedExpenses), 'in profit this period'], ["Today's net", currencies(0), 'Mon, Dec 7 · today’s balance']] as metric}
							<div class="kpi">
								<div class="eb">{metric[0]}</div>
								<div class="big">{metric[1]}</div>
								<div class="mut">{metric[2]}</div>
							</div>
						{/each}
					</section>
					<section class="card">
						<div class="hd">
							<h2>Revenue vs Expenses</h2>
							<div class="lg">
								<span>
									<i class="dot ok-bg"></i>Revenue {currencies(
										period === 'Today' ? 0 : postedRevenue
									)}
								</span><span>
									<i class="dot bad-bg"></i>Expenses {currencies(
										period === 'Today' ? 0 : postedExpenses
									)}
								</span><span class="badge">
									Net {currencies(period === 'Today' ? 0 : postedRevenue - postedExpenses)}
								</span>
							</div>
						</div>
						<svg
							class="chart"
							viewBox="0 0 640 200"
							role="img"
							aria-label="Revenue versus expenses chart"
						>
							{#each [0, 1, 2, 3, 4, 5, 6] as day, i}
								<line x1="40" x2="620" y1={30 + i * 24} y2={30 + i * 24} stroke="var(--line)" />
								<text x={40 + i * 90} y="190" fill="var(--muted)" font-size="11">
									{['Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun', 'Mon'][i]}
								</text>
							{/each}
							<polyline
								class="trend-line"
								points="40,170 130,166 220,50 310,165 400,157 490,168 580,170"
								fill="none"
								stroke="var(--ok)"
								stroke-width="3"
							/>
							<polyline
								class="trend-line"
								points="40,177 130,177 220,171 310,177 400,177 490,177 580,177"
								fill="none"
								stroke="var(--bad)"
								stroke-width="3"
							/>
						</svg>
						<div class="three">
							<div>
								<div class="mut">Avg Revenue / Day</div>
								<b class="ok">{currencies(period === 'Today' ? 0 : 492.86)}</b>
							</div>
							<div>
								<div class="mut">Avg Expense / Day</div>
								<b class="bad">{currencies(period === 'Today' ? 0 : 71.43)}</b>
							</div>
							<div>
								<div class="mut">Avg Net / Day</div>
								<b>{currencies(period === 'Today' ? 0 : 421.43)}</b>
							</div>
						</div>
					</section>
					<div class="two">
						<section class="card">
							<div class="hd">
								<div>
									<h2>Typical day of the week</h2>
									<div class="mut">
										Average takings per weekday, last 180 days · Wed is strongest
									</div>
								</div>
							</div>
							{#each [['Wed', 3350, 100], ['Fri', 100, 3]] as item}<div class="wd">
									<b>{item[0]}</b>
									<div class="bar"><i style={`width:${item[2]}%`}></i></div>
									<span>{currencies(Number(item[1]))} <small class="mut">n=1</small></span>
								</div>{/each}
							<div class="amber">
								Wed has only 1 past sample — treat that row as a guess, not a pattern.
							</div>
						</section>
						<section class="card">
							<div class="hd">
								<h2>Sales leaderboard</h2>
								<div class="pills">
									{#each ['This Week', 'This Month'] as range}
										<button
											aria-pressed={leaderboardPeriod === range}
											onclick={() => (leaderboardPeriod = range)}
										>
											{range}
										</button>
									{/each}
								</div>
							</div>
							{#each ['Happiness', 'Dinavel Binongo'] as name, i}<div class="lb">
									<span class="md">#{i + 1}</span>
									<div class="av">{name.slice(0, 1)}</div>
									<b>{name}</b>
									<div class="bar"><i style="width:0%"></i></div>
									<b class="ok">{currencies(0)}</b>
								</div>{/each}
							<button class="lk" onclick={() => (showCreditSettings = !showCreditSettings)}>
								Fix who gets credit…
							</button>
							{#if showCreditSettings}
								<div class="credit-settings">
									<label>
										Credit sales to<select bind:value={creditRecipient}>
											{#each ['Happiness', 'Dinavel Binongo'] as operator}<option>
													{operator}
												</option>{/each}
										</select>
									</label>
									<button class="opt" onclick={saveCreditSettings}>Save assignment</button>
								</div>
							{/if}
							{#if leaderboardMessage}<div class="info">{leaderboardMessage}</div>{/if}
						</section>
					</div>
				{:else if activeTab === 'entries'}
					<div class="two">
						<section class="card">
							<div class="hd">
								<div>
									<span class="eb">General journal</span>
									<button class="lk" onclick={addJournalLine}>+ Add line</button>
								</div>
								<input type="date" value="2026-12-07" aria-label="Entry date" />
							</div>
							<table>
								<thead>
									<tr>
										<th>Account</th><th class="r">Debit</th><th class="r">Credit</th><th></th>
									</tr>
								</thead><tbody>
									{#each journalLines as line, i}
										<tr>
											<td>
												<select bind:value={line.account}>
													<option value="">
														Choose account
													</option>{#each ['1110 Cash on Hand', '1120 Cash in Bank', '3110 Share Capital', '4150 Service Income', '4200 Membership Fee Income', '6110 Wages and Allowances'] as account}<option>
															{account}
														</option>{/each}
												</select>
											</td><td>
												<input class="n" type="number" min="0" bind:value={line.debit} />
											</td><td>
												<input class="n" type="number" min="0" bind:value={line.credit} />
											</td><td>
												<button
													class="x"
													aria-label="Remove line"
													onclick={() =>
														(journalLines = journalLines.filter((_, index) => index !== i))}
												>
													×
												</button>
											</td>
										</tr>
									{/each}
								</tbody>
							</table>
							<input class="memo" placeholder="What this entry was for" bind:value={journalMemo} />
							<div class="hd mono">
								<span>Totals</span><span>{debitTotal.toFixed(2)} / {creditTotal.toFixed(2)}</span>
							</div>
							<div class:ok={journalReady} class:warn={!journalReady}>
								{journalReady
									? 'Balanced — ready to post.'
									: debitTotal !== creditTotal
										? 'Debits must equal credits; each line must be balanced.'
										: 'Select an account and enter either a debit or a credit for every line.'}
							</div>
							<button class="btn" disabled={!journalReady} onclick={postJournalEntry}>
								Post entry →
							</button>
						</section>
						<section class="card">
							<div class="hd">
								<h2>Recent journal entries</h2>
								<span class="eb">Last 7 days</span>
							</div>
							{#if postedEntries.length}{#each postedEntries as entry}<div class="post">
										<b>{entry.memo}</b>
										<div class="mut">{entry.time}</div>
										<b class="mono">{currencies(entry.amount)}</b>
									</div>{/each}{:else}<div class="empty">
									Nothing posted in the last seven days. Entries you post appear here.
								</div>{/if}
						</section>
					</div>
				{:else if activeTab === 'accounting'}
					{#if subTab === 'Overview'}
						<div class="eb">Accounting</div>
						<p class="mut">
							The state of the books, as at December 7, 2026. Every figure here is cumulative from
							inception.
						</p>
						<div class="ban">
							<span class="ok">The books balance.</span><span>Assets = Liabilities + Equity</span>
						</div>
						<div class="kpis two-kpis">
							{#each [['Total assets', currencies(67025)], ['Net income (to date)', currencies(2950)], ['Journal entries', `${5 + postedEntries.length}`], ['Accounts', '21']] as metric}<div
									class="kpi"
								>
									<div class="mut">{metric[0]}</div>
									<div class="big">{metric[1]}</div>
								</div>{/each}
						</div>
						<section class="card">
							<h2>Corrections raised</h2>
							<p class="mut">Adjusting entries per month, 0 in total.</p>
							<svg class="chart" viewBox="0 0 300 60">
								<line x1="10" x2="290" y1="40" y2="40" stroke="var(--line)" /><text
									x="80"
									y="56"
									fill="var(--muted)"
								>
									Aug
								</text><text x="200" y="56" fill="var(--muted)">Sep</text>
							</svg>
						</section>
					{:else if subTab === 'Accounts'}
						<section class="card">
							<div class="hd">
								<div>
									<h2>Chart of Accounts</h2>
									<div class="mut">21 active accounts · grouped by account type</div>
								</div>
								<input
									class="account-search"
									placeholder="Search accounts"
									bind:value={accountSearch}
								/>
							</div>
							{#each visibleAccounts as group}
								<div class="account-group">
									<button
										class="account-group-title"
										aria-expanded={accountGroupOpen[group.group]}
										onclick={() => (accountGroupOpen[group.group] = !accountGroupOpen[group.group])}
									>
										<span>{accountGroupOpen[group.group] ? '−' : '+'} {group.group}</span><span>
											{group.accounts.length} accounts
										</span>
									</button>
									{#if accountGroupOpen[group.group]}
										{#each group.accounts as account}
											<div class="account-row">
												<span class="mono">{account[0]}</span><b>{account[1]}</b><span class="grow"
												></span><span class="mono mut">
													{group.group === 'Revenue'
														? currencies(3300)
														: group.group === 'Expenses'
															? currencies(500)
															: '—'}
												</span>
											</div>
										{/each}
									{/if}
								</div>
							{/each}
							{#each registeredEquipment as equipment}
								<div class="account-row">
									<span class="mono">1510</span><b>{equipment.name}</b><span class="grow"
									></span><span class="mono">{currencies(equipment.cost)}</span>
								</div>
							{/each}
						</section>
						<section class="card">
							<h2>Register equipment…</h2>
							<form
								class="inline-form"
								onsubmit={(event) => {
									event.preventDefault();
									registerEquipment();
								}}
							>
								<label>
									Equipment description<input required bind:value={equipmentDraft.name} />
								</label>
								<label>
									Purchase cost<input
										required
										type="number"
										min="0.01"
										step="0.01"
										bind:value={equipmentDraft.cost}
									/>
								</label>
								<button class="opt" type="submit">Register equipment</button>
							</form>
						</section>
					{:else if subTab === 'Adjusting'}
						<section class="card">
							<div class="hd">
								<div>
									<h2>ADJUSTING ENTRY</h2>
									<div class="mut">Create a balanced adjustment for approval.</div>
								</div>
								<input placeholder="Search adjusting entries" bind:value={adjustmentSearch} />
								<span class="badge">{adjustmentEntries.length} posted</span>
							</div>
							<form
								class="inline-form"
								onsubmit={(event) => {
									event.preventDefault();
									postAdjustment();
								}}
							>
								<label>
									Memo<input
										required
										bind:value={adjustmentMemo}
										placeholder="Accrue utilities expense"
									/>
								</label>
								<label>
									Adjustment amount<input
										required
										type="number"
										min="0.01"
										step="0.01"
										bind:value={adjustmentAmount}
									/>
								</label>
								<button class="opt" type="submit">Post adjustment →</button>
							</form>
							{#each filteredAdjustments as entry}<div class="post">
									<b>{entry.memo}</b>
									<div class="mut">{entry.time} · Adjustment entry</div>
									<b class="mono">{currencies(entry.amount)}</b>
								</div>{:else}<div class="empty">No adjusting entries have been posted.</div>{/each}
						</section>
					{:else if subTab === 'Worksheet'}
						<section class="card">
							<div class="hd">
								<div>
									<h2>Accounting Worksheet</h2>
									<div class="mut">December 2026 · Six-column work sheet</div>
								</div>
								<button class="opt" onclick={() => window.print()}>Print</button>
							</div>
							<div class="scroll">
								<table class="worksheet">
									<thead>
										<tr>
											<th rowspan="2">Account</th><th colspan="2">Trial balance</th><th colspan="2">
												Adjustments
											</th><th colspan="2">Adjusted balance</th><th colspan="2">
												Income statement
											</th><th colspan="2">Balance sheet</th>
										</tr><tr>
											{#each ['Debit', 'Credit', 'Debit', 'Credit', 'Debit', 'Credit', 'Debit', 'Credit', 'Debit', 'Credit'] as column}<th>
													{column}
												</th>{/each}
										</tr>
									</thead>
									<tbody>
										{#each [['Cash on Hand', 2950, 0], ['Cash in Bank', 64075, 0], ['Share Capital', 0, 64075], ['Service Income', 0, 3300], ['Wages and Allowances', 500, 0]] as row}<tr>
												<td>{row[0]}</td><td class="r mono">{row[1] || ''}</td><td class="r mono">
													{row[2] || ''}
												</td><td></td><td></td><td class="r mono">{row[1] || ''}</td><td
													class="r mono"
												>
													{row[2] || ''}
												</td><td class="r mono">
													{row[0] === 'Wages and Allowances' ? row[1] : ''}
												</td><td class="r mono">{row[0] === 'Service Income' ? row[2] : ''}</td><td
													class="r mono"
												>
													{row[0] === 'Cash on Hand' || row[0] === 'Cash in Bank' ? row[1] : ''}
												</td><td class="r mono">{row[0] === 'Share Capital' ? row[2] : ''}</td>
											</tr>{/each}
										<tr>
											<td><b>Net income extension</b></td><td colspan="5"></td><td class="r mono">
												{currencies(2800)}
											</td><td class="r mono">{currencies(2800)}</td><td colspan="2"></td>
										</tr>
									</tbody>
								</table>
							</div>
						</section>
					{:else if subTab === 'Ledger'}
						<div class="ledger-layout">
							<section class="card ledger-accounts">
								<div class="eb">ACCOUNT · BALANCE</div>
								{#each [['1110 Cash on Hand', 2950], ['1120 Cash in Bank', 64075], ['3110 Share Capital', 64075], ['4150 Service Income', 3300], ['6110 Wages and Allowances', 500]] as account}
									<button
										class="ledger-account"
										class:selected={selectedLedgerAccount === account[0]}
										onclick={() => (selectedLedgerAccount = String(account[0]))}
									>
										<b>{account[0]}</b><span class="mono">{currencies(Number(account[1]))}</span>
									</button>
								{/each}
							</section>
							<section class="card">
								<h2>{selectedLedgerAccount}</h2>
								<div class="mut">Running balance · December 2026</div>
								{#each [['Dec 1', 'Opening balance', 2950], ['Dec 1', 'Share capital contribution', 64075], ['Dec 7', 'Printing services', 3300]] as row}<div
										class="ledger-entry"
									>
										<div>
											<b>{row[1]}</b>
											<div class="mut">{row[0]} · General journal</div>
										</div>
										<b class="mono">{currencies(Number(row[2]))}</b>
									</div>{/each}
							</section>
						</div>
					{:else if subTab === 'Trial balance' || subTab === 'Adjusted TB'}
						<section class="card stmt">
							<div class="logo centered-logo">G</div>
							<h2>Limbag Gantimpala, Inc.</h2>
							<div class="mut">A wholly owned subsidiary of QCU Consumers Cooperative</div>
							<b>{subTab === 'Trial balance' ? 'Unadjusted' : 'Adjusted'} Trial Balance</b>
							<div class="mut">As at December 7, 2026</div>
							<table>
								<thead>
									<tr>
										<th>No.</th><th>Account title</th><th class="r">Debit</th><th class="r">
											Credit
										</th>
									</tr>
								</thead><tbody>
									{#each [['1110', 'Cash on Hand', 2950, 0], ['1120', 'Cash in Bank', 64075, 0], ['3110', 'Share Capital', 0, 64075], ['4150', 'Service Income', 0, 3300], ['4200', 'Membership Fee Income', 0, 150], ['6110', 'Wages and Allowances', 500, 0]] as row}<tr>
											<td>{row[0]}</td><td>{row[1]}</td><td class="r mono">
												{row[2] ? currencies(Number(row[2])) : ''}
											</td><td class="r mono">{row[3] ? currencies(Number(row[3])) : ''}</td>
										</tr>{/each}<tr>
										<td></td><td><b>Totals</b></td><td class="r mono dbl">
											{currencies(67525)}
										</td><td class="r mono dbl">
											{currencies(67525)}
										</td>
									</tr>
								</tbody>
							</table>
						</section>
						<div class="amber">
							Debits equal credits. That proves no posting was lost — it cannot tell you an amount
							was mistyped, posted twice or never made.
						</div>
					{:else if subTab === 'Statements'}
						{#each ['Income Statement', 'Statement of Changes in Equity', 'Statement of Financial Position', 'Statement of Cash Flows'] as statement}
							<section class="card stmt">
								<div class="logo centered-logo">G</div>
								<h2>Limbag Gantimpala, Inc.</h2>
								<b>{statement}</b>
								<div class="mut">For the Period December 1, 2026 to December 7, 2026</div>
								<table>
									<tbody>
										<tr><td>Total Revenues</td><td class="r mono">{currencies(0)}</td></tr><tr>
											<td>Total Expenses</td><td class="r mono">{currencies(0)}</td>
										</tr><tr>
											<td><b>Net Income</b></td><td class="r mono dbl">{currencies(0)}</td>
										</tr>
									</tbody>
								</table>
							</section>
						{/each}
					{:else}
						<section class="card">
							<div class="hd">
								<div>
									<h2>{subTab === 'Journal' ? 'GENERAL JOURNAL' : subTab}</h2>
									<div class="mut">Accounting records and reports · December 2026</div>
								</div>
								<button class="opt" onclick={() => window.print()}>Print</button>
							</div>
							<table>
								<thead>
									<tr>
										<th>Account</th><th>Reference</th><th>Date</th><th class="r">Debit</th><th
											class="r"
										>
											Credit
										</th>
									</tr>
								</thead><tbody>
									{#each [['1110 Cash on Hand', 'Opening balance', 'Dec 1, 2026', currencies(2950), '—'], ['1120 Cash in Bank', 'Share capital', 'Dec 1, 2026', currencies(64075), '—'], ['4150 Service Income', 'Printing services', 'Dec 7, 2026', '—', currencies(3300)]] as row}<tr>
											{#each row as cell}<td>{cell}</td>{/each}
										</tr>{/each}
									{#if subTab === 'Journal'}
										{#each [...postedEntries].reverse() as entry}
											{#each entry.lines ?? [] as line}
												<tr class="journal-line">
													<td>{line.account}</td><td class="journal-indent">{entry.memo}</td><td>
														{entry.time}
													</td>
													<td class="r mono">{line.debit ? currencies(line.debit) : '—'}</td>
													<td class="r mono">{line.credit ? currencies(line.credit) : '—'}</td>
												</tr>
											{/each}
										{/each}
									{/if}
								</tbody>
							</table>
							<div class="empty">Accounting data shown is sample data for this portal preview.</div>
						</section>
					{/if}
				{:else if activeTab === 'shift notes'}
					<div class="two">
						<section class="card">
							<div class="hd">
								<h2>{subTab}</h2>
								<input placeholder="Search notes or author" bind:value={noteSearch} />
							</div>
							{#each filteredNotes as note}<div class="post">
									<div class="lb">
										<div class="av">{note.author.slice(0, 1)}</div>
										<div class="grow">
											<b>{note.author}</b>
											<div class="mut">{note.time}</div>
										</div>
										<span class="badge">{note.status}</span>
									</div>
									<p>{note.message}</p>
									{#if note.status === 'Open'}<button
											class="opt"
											onclick={() => (note.status = 'Resolved')}
										>
											✓ Resolve &amp; archive
										</button>{/if}
								</div>{:else}<div class="empty">No notes here.</div>{/each}
						</section>
						<section class="card">
							<h2>Leave a note for the next shift</h2>
							<p class="mut">A useful handover starts with the details.</p>
							<textarea maxlength="2000" placeholder="Write a shift note…" bind:value={noteDraft}
							></textarea>
							<div class="hd">
								<span class="mut">{noteDraft.length} / 2000</span><button
									class="btn bt"
									onclick={addNote}
								>
									+ Add note
								</button>
							</div>
							<div class="mention-chips" aria-label="Insert a team mention">
								{#each ['@Happiness', '@Dinavel', '@Super Admin'] as mention}
									<button class="chip" onclick={() => addMention(mention)}>{mention}</button>
								{/each}
							</div>
							<div class="info">Type an operational note to pass context between shifts.</div>
						</section>
					</div>
				{:else if activeTab === 'schedule'}
					<div class="two">
						<section class="card">
							<h2>Time clock</h2>
							<div class="mut">Monday, December 7</div>
							<div class="card inner">
								<div class="eb">{shiftStartedAt ? 'Shift in progress' : 'No one is on duty'}</div>
								<div class="big">
									{shiftStartedAt ? `Started ${shiftStartedAt}` : 'Ready for the next shift.'}
								</div>
								<div class="mut">Attendance is recorded when the time clock records it.</div>
								<button class="btn" onclick={toggleShift}>
									{shiftStartedAt ? 'Time out' : 'Time in'}
								</button>
								{#if pointsMessage}<div class="info">{pointsMessage}</div>{/if}
							</div>
							<h2>Expected working days</h2>
							<div class="lg day-pills">
								{#each ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'] as day}<button
										class="chip"
										aria-pressed={expectedDays.includes(day)}
										onclick={() => toggleExpectedDay(day)}
									>
										{day}
									</button>{/each}
							</div>
						</section>
						<section class="card">
							<div class="hd">
								<div>
									<h2>Attendance calendar</h2>
									<div class="mut">Recorded attendance, never advance scheduling.</div>
								</div>
								<span class="badge">December 2026</span>
							</div>
							<div class="cal">
								{#each ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] as day}<b class="mut">
										{day}
									</b>{/each}{#each Array.from({ length: 35 }) as _, i}
									{@const date = i - 1}
									<button
										class:today={date === 7}
										class:attended={attendanceDays.includes(date)}
										class="cd"
										disabled={date < 1 || date > 31}
										aria-pressed={selectedCalendarDate === date}
										onclick={() => (selectedCalendarDate = date)}
									>
										{date > 0 && date <= 31 ? date : ''}
										{#if attendanceDays.includes(date)}<small>Shift logged</small>{/if}
									</button>
								{/each}
							</div>
							<div class="empty">
								{selectedCalendarDate ? `December ${selectedCalendarDate}: ` : ''}
								{attendanceDays.length
									? `${attendanceDays.length} attendance day(s) recorded.`
									: 'Days fill in as the time clock records them.'}
							</div>
						</section>
					</div>
				{:else if activeTab === 'clients'}
					<section class="kpis three-kpis">
						{#each [['Enrolled clients', clients.length, 'Student reward wallets'], ['Active members', clients.length, 'Can earn and redeem points'], ['Awaiting activation', waitingClients.length, 'Registered at membership desk']] as metric}<div
								class="kpi"
							>
								<div class="eb">{metric[0]}</div>
								<div class="big">{metric[1]}</div>
								<div class="mut">{metric[2]}</div>
							</div>{/each}
					</section>
					<section class="card">
						<div class="hd">
							<h2>{clientFilter}</h2>
							<input
								placeholder="Search name, student no. or course"
								bind:value={clientSearch}
							/><button
								class="opt"
								onclick={() => {
									clientMessage = '';
									activeModal = 'client';
								}}
							>
								+ Add client
							</button>
						</div>
						{#if clientMessage}<div class="info">{clientMessage}</div>{/if}
						{#if clientFilter === 'Waiting for activation'}{#each waitingClients as client, i}<div
									class="lb"
								>
									<div class="av">{client.name.slice(0, 1)}</div>
									<div class="grow">
										<b>{client.name}</b>
										<div class="mut">{client.studentNo}</div>
									</div>
									<button
										class="opt"
										onclick={() => {
											clients = [
												...clients,
												{
													name: client.name,
													studentNo: client.studentNo,
													course: '—',
													email: 'email on file',
													points: 0
												}
											];
											waitingClients = waitingClients.filter((_, index) => index !== i);
										}}
									>
										Activate
									</button><button
										class="opt"
										onclick={() => {
											pendingDeletions = [...pendingDeletions, client];
											waitingClients = waitingClients.filter((_, index) => index !== i);
										}}
									>
										Delete
									</button>
								</div>{:else}<div class="empty">Nobody is waiting.</div>{/each}{:else}<div
								class="scroll"
							>
								<table>
									<thead>
										<tr>
											<th>Client</th><th>Student no.</th><th>Course</th><th>Email</th><th class="r">
												Points
											</th><th>Actions</th>
										</tr>
									</thead><tbody>
										{#each filteredClients as client}<tr>
												<td><b>{client.name}</b></td><td>{client.studentNo}</td><td>
													{client.course}
												</td><td>{client.email}</td><td class="r mono">
													{client.points.toFixed(2)}
												</td>
												<td>
													<button
														class="opt"
														onclick={() => {
															pendingDeletions = [
																...pendingDeletions,
																{ name: client.name, studentNo: client.studentNo }
															];
															clients = clients.filter(
																(entry) => entry.studentNo !== client.studentNo
															);
														}}
													>
														Delete
													</button>
												</td>
											</tr>{:else}<tr>
												<td colspan="6" class="empty">No enrolled clients found.</td>
											</tr>{/each}
									</tbody>
								</table>
							</div>{/if}
					</section>
					<div class="info">
						A digital wallet is sent by email. Public wallets show only first name and initial.
					</div>
				{:else if activeTab === 'door qr'}
					<section class="card door">
						<div class="qr-placeholder">
							{#if qrDataUrl}<img
									src={qrDataUrl}
									alt="QR code for the public printing status page"
								/>{:else}
								<span class="mut">Generating QR…</span>
							{/if}
						</div>
						<div class="door-copy">
							<div class="eb">
								Currently showing <b class:ok={websiteOpen} class:bad={!websiteOpen}>
									{websiteOpen ? 'OPEN' : 'CLOSED'}
								</b>
							</div>
							<h2>Door QR — public status</h2>
							<p class="mut">
								Print this and tape it to the door. Students can scan it to check whether the
								counter is open before walking over.
							</p>
							<code class="url">https://printing.qcucooperative.com/employee/printing/status</code>
							<div class="lg">
								<button class="opt" onclick={copyPublicLink}> Copy link </button><button
									class="opt"
									onclick={() => setWebsiteOpen(!websiteOpen)}
								>
									Toggle website status
								</button>
							</div>
							{#if websiteStatusMessage}<div class="info">{websiteStatusMessage}</div>{/if}
						</div>
					</section>
				{:else if activeTab === 'ratings'}
					<section class="kpis three-kpis">
						{#each [['Total ratings', '2', 'All time · verified wallets only'], ['Positive feedback', '50%', 'Love it! + Pretty good'], ['Most picked', 'Love it!', 'Can’t wait to print here']] as metric}<div
								class="kpi"
							>
								<div class="eb">{metric[0]}</div>
								<div class="big">{metric[1]}</div>
								<div class="mut">{metric[2]}</div>
							</div>{/each}
					</section>
					<div class="two">
						<section class="card">
							<h2>How the visits felt</h2>
							<p class="mut">Four honest reactions from client wallets.</p>
							{#each [['😍', 'Love it!', 1], ['🙂', 'Pretty good', 0], ['😐', 'It’s okay', 1], ['😕', 'Needs work', 0]] as reaction}<div
									class="lb"
								>
									<div class="av">{reaction[0]}</div>
									<b class="grow">{reaction[1]}</b>
									<div class="bar"><i style={`width:${Number(reaction[2]) * 50}%`}></i></div>
									<b>{Number(reaction[2])}</b>
								</div>{/each}
						</section>
						<section class="card">
							<div class="hd">
								<h2>Recent ratings</h2>
								<select bind:value={ratingFilter}>
									<option>All reactions</option><option>Love it!</option><option>
										Pretty good
									</option><option>Needs work</option>
								</select>
							</div>
							<label class="check-row">
								<input type="checkbox" bind:checked={ratingsVerifiedOnly} /> Verified only
							</label>
							{#if ratingFilter === 'All reactions' || ratingFilter === 'Love it!'}
								<div class="post">
									<b>Bautista, Gerardo Alcantara II</b>
									<div class="mut">Sep 1 · 3:59 PM · Verified wallet</div>
									<span class="badge">Love it! · Can’t wait to print here</span>
								</div>
							{/if}
							{#if (ratingFilter === 'All reactions' || ratingFilter === 'Needs work') && !ratingsVerifiedOnly}
								<div class="post">
									<b>Client</b>
									<div class="mut">Aug 27 · 3:07 PM · Unverified</div>
									<span class="badge">Needs work</span>
								</div>
							{/if}
							{#if ratingFilter !== 'All reactions' && ratingFilter !== 'Love it!' && ratingFilter !== 'Needs work'}<div
									class="empty"
								>
									No ratings for this reaction yet.
								</div>{/if}
							<div class="mut">Ratings are read-only and come from client wallets.</div>
						</section>
					</div>
					<div class="info">
						Every rating is tied to a verified client wallet and a purchase history.
					</div>
				{:else if activeTab === 'suggestions'}
					<section class="kpis three-kpis">
						{#each [['Open suggestions', recentSuggestion.filter((item) => item.status === 'Open').length, 'Ready for review'], ['Resolved', recentSuggestion.filter((item) => item.status === 'Resolved').length, 'Kept in review history'], ['Source', 'Client wallets', 'Verified student feedback']] as metric}<div
								class="kpi"
							>
								<div class="eb">{metric[0]}</div>
								<div class="big">{metric[1]}</div>
								<div class="mut">{metric[2]}</div>
							</div>{/each}
					</section>
					<div class="two">
						<section class="card">
							<div class="hd">
								<h2>{suggestionFilter}</h2>
								<input
									placeholder="Search suggestion, client or student no."
									bind:value={suggestionSearch}
								/>
							</div>
							{#each filteredSuggestions as item}<div class="post">
									<div class="hd"><b>{item.name}</b><span class="badge">{item.status}</span></div>
									<div class="mut">{item.studentNo}</div>
									<p>{item.message}</p>
									<button
										class="opt"
										onclick={() => (item.status = item.status === 'Open' ? 'Resolved' : 'Open')}
									>
										{item.status === 'Open' ? '✓ Mark reviewed' : 'Reopen'}
									</button>
								</div>{:else}<div class="empty">No suggestions here.</div>{/each}
						</section>
						<section class="card">
							<h2>A small idea can make a difference</h2>
							<p class="mut">Review the idea with the team, then track its status here.</p>
							<textarea placeholder="Add a preview suggestion…" bind:value={suggestionDraft}
							></textarea><button
								class="btn"
								onclick={() => {
									const message = suggestionDraft.trim();
									if (message) {
										recentSuggestion = [
											{
												id: Date.now(),
												name: data.username,
												studentNo: '—',
												message,
												status: 'Open'
											},
											...recentSuggestion
										];
										suggestionDraft = '';
									}
								}}
							>
								Add suggestion
							</button>
						</section>
					</div>
				{:else if activeTab === 'points'}
					<section class="kpis">
						{#each [['Points issued', pointsEntries
									.filter((entry) => entry.kind === 'Award')
									.reduce((sum, entry) => sum + entry.amount, 17.89)
									.toFixed(2), `this semester · ₱${pointsRate.toFixed(2)} = 1 pt`], ['Points redeemed', pointsEntries
									.filter((entry) => entry.kind === 'Redeem')
									.reduce((sum, entry) => sum + entry.amount, 12.92)
									.toFixed(2), '72% of issued'], ['Outstanding balance', clients
									.reduce((sum, client) => sum + client.points, 0)
									.toFixed(2), '≈ liability · 1 pt = ₱1'], ['Active clients', clients.length, '0 new this month']] as metric}<div
								class="kpi"
							>
								<div class="eb">{metric[0]}</div>
								<div class="big">{metric[1]}</div>
								<div class="mut">{metric[2]}</div>
							</div>{/each}
					</section>
					{#if pointsMessage}<div class="info">{pointsMessage}</div>{/if}
					<div class="two">
						<section class="card">
							<h2>Award Points</h2>
							<p class="mut">
								₱{pointsRate.toFixed(2)} spent earns 1 point, independent of the daily Entries log.
							</p>
							<label>
								Client code<input
									placeholder="Scan or type · 2022-0014"
									bind:value={awardClientId}
								/>
							</label><label>
								Purchase amount (₱)<input
									type="number"
									min="0"
									step="0.01"
									bind:value={awardAmount}
								/>
							</label><button class="btn" onclick={() => recordPoints('Award')}>Award</button>
							<h2 class="section-title">Recent awards</h2>
							{#each pointsEntries
								.filter((entry) => entry.kind === 'Award')
								.slice(0, 4) as entry}<div class="post">
									<b>{entry.client}</b><span class="ok"> +{entry.amount.toFixed(2)} pts</span>
									<div class="mut">{entry.when}</div>
								</div>{/each}
						</section>
						<section class="card">
							<h2>Redeem Points</h2>
							<p class="mut">1 pt = ₱1 off the total. Balance cannot go below ₱0.</p>
							<label>
								Client code<input
									placeholder="Just scan — no need to click"
									bind:value={redeemClientId}
								/>
							</label><label>
								Points to redeem<input
									type="number"
									min="0"
									step="0.01"
									bind:value={redeemAmount}
								/>
							</label><button class="btn danger-btn" onclick={() => recordPoints('Redeem')}>
								Redeem
							</button>
							<h2 class="section-title">Active Promos</h2>
							<div class="lb">
								<span class="md">+4</span><b>Rate</b><span class="badge ok">Active</span>
							</div>
							<p class="mut">
								Every ₱{pointsRate.toFixed(2)} spent = 1 point · 1 pt = ₱1 off at redemption.
							</p>
						</section>
					</div>
					<section class="card">
						<h2>Top Earners</h2>
						{#each clients as client}<div class="lb">
								<div class="av">{client.name.slice(0, 1)}</div>
								<b class="grow">{client.name}</b><span class="mut">
									{client.points.toFixed(2)} pts
								</span>
							</div>{/each}
					</section>
				{:else if activeTab === 'points report'}
					<section class="card">
						<div class="hd">
							<div>
								<h2>Points Report</h2>
								<div class="mut">{reportPeriod} · who availed</div>
							</div>
						</div>
						{#if reportPeriod === 'Custom'}<div class="lg">
								<input type="date" aria-label="Start date" bind:value={pointReportStart} />
								<span>to</span><input
									type="date"
									aria-label="End date"
									bind:value={pointReportEnd}
								/>
							</div>{/if}
						<div class="scroll">
							<table>
								<thead><tr><th>Client</th><th>When</th><th class="r">Points</th></tr></thead><tbody>
									{#each filteredPoints as entry}<tr>
											<td><b>{entry.client}</b></td><td class="mut">{entry.when}</td><td
												class="r mono"
												class:ok={entry.kind === 'Award'}
												class:bad={entry.kind === 'Redeem'}
											>
												{entry.kind === 'Award' ? '+' : '−'}{entry.amount.toFixed(2)}
											</td>
										</tr>{:else}<tr>
											<td colspan="3" class="empty">
												Nobody availed in this range. Points activity appears here once clients earn
												or redeem.
											</td>
										</tr>{/each}
								</tbody>
							</table>
						</div>
					</section>
				{:else if activeTab === 'users'}
					<section class="kpis">
						{#each [['Staff accounts', staffUsers.length, 'Everyone on the roster'], ['Print operators', staffUsers.filter((user) => user.role === 'Print Operator').length, 'The counter team'], ['Administrators', staffUsers.filter((user) => user.role === 'Admin').length, 'Admin and Super Admin'], ['Sign-in not set up', 0, 'Every account has a sign-in email']] as metric}<div
								class="kpi"
							>
								<div class="eb">{metric[0]}</div>
								<div class="big">{metric[1]}</div>
								<div class="mut">{metric[2]}</div>
							</div>{/each}
					</section>
					<section class="card">
						<div class="hd">
							<div>
								<h2>People behind the counter</h2>
								<div class="mut">Roles decide what each person can open.</div>
							</div>
							<select aria-label="Filter users by role" bind:value={userRoleFilter}>
								{#each ['All roles', 'Admin', 'Print Operator', 'Registrar'] as role}<option>
										{role}
									</option>{/each}
							</select>
							<button
								class="opt"
								onclick={() => {
									userMessage = '';
									activeModal = 'user';
								}}
							>
								+ Add user
							</button>
						</div>
						{#if userMessage}<div class="info">{userMessage}</div>{/if}
						<div class="scroll">
							<table>
								<thead>
									<tr>
										<th>Staff member</th><th>Role</th><th>Last sign-in</th><th>Status</th><th>
											Actions
										</th>
									</tr>
								</thead><tbody>
									{#each filteredUsers as user}<tr>
											<td>
												<b>{user.name}</b>
												<div class="mut">@{user.username}</div>
											</td><td><span class="badge">{user.role}</span></td><td>
												{user.lastSignIn}
											</td><td>
												<span class="badge" class:warn={user.blocked} class:ok={!user.blocked}>
													{user.blocked ? 'Blocked' : 'Active'}
												</span>
											</td><td>
												<button
													class="lk"
													onclick={() =>
														(userMessage = `Access for ${user.name}: ${user.role === 'Admin' ? 'all portal modules' : `assigned ${user.role} permissions`}`)}
												>
													View access
												</button>
											</td>
										</tr>{:else}<tr>
											<td colspan="5" class="empty">No users match this role.</td>
										</tr>{/each}
								</tbody>
							</table>
						</div>
					</section>
					<section class="card">
						<div class="hd">
							<h2>Email delivery</h2>
							<span class="badge warn">{blockedEmails.length} blocked</span>
						</div>
						<div class="amber">
							Mail to blocked addresses is paused after repeated failures. Review delivery before
							allowing again.
						</div>
						{#each blockedEmails as email}
							<div class="lb">
								<span class="mono grow">{email}</span><button
									class="opt"
									onclick={() => {
										blockedEmails = blockedEmails.filter((blockedEmail) => blockedEmail !== email);
										userMessage = `${email} may receive messages again.`;
									}}
								>
									Allow again
								</button>
							</div>
						{/each}
					</section>
				{:else if activeTab === 'pendings'}
					<section class="card">
						<div class="hd">
							<div>
								<h2>Adjusting entries</h2>
								<div class="mut">
									Corrections raised by an operator enter the journal only when approved.
								</div>
							</div>
							<span class="eb">0 awaiting</span>
						</div>
						<div class="empty">No corrections waiting.</div>
					</section>
					<section class="card">
						<div class="hd">
							<div>
								<h2>Pending deletions</h2>
								<div class="mut">Requested client removals await approval.</div>
							</div>
							<span class="eb">{pendingDeletions.length} awaiting</span>
						</div>
						{#each pendingDeletions as client}<div class="lb">
								<b class="grow">{client.name}</b><span class="mut">{client.studentNo}</span><button
									class="opt"
									onclick={() =>
										(pendingDeletions = pendingDeletions.filter((item) => item !== client))}
								>
									Approve deletion
								</button><button
									class="opt"
									onclick={() => {
										clients = [
											...clients,
											{
												name: client.name,
												studentNo: client.studentNo,
												course: '—',
												email: 'email on file',
												points: 0
											}
										];
										pendingDeletions = pendingDeletions.filter((item) => item !== client);
									}}
								>
									Restore
								</button>
							</div>{:else}<div class="empty">Nothing pending.</div>{/each}
					</section>
				{:else if activeTab === 'performance'}
					<section class="card hd">
						<div>
							<h2>Operator Scorecard</h2>
							<div class="mut">Weighted monthly composite · December 2026</div>
						</div>
						<span class="badge">{performancePeriod}</span>
					</section>
					{#each [['Happiness', 'happy', 'H'], ['Dinavel Binongo', 'dinavelb', 'DB']] as operator}<section
							class="card two scorecard"
						>
							<div class="score-profile">
								<div class="av">{operator[2]}</div>
								<div class="eb">{operator[0]} · @{operator[1]} · Print Operator</div>
								<span class="badge">RANK #1</span>
								<span class="badge ok">▲ +0 vs November</span>
								<div class="score-gauge">
									<svg
										viewBox="0 0 120 120"
										role="img"
										aria-label={`${Math.round(cleanlinessScores[operator[1]] * 0.35)} out of 100`}
									>
										<circle class="gauge-track" cx="60" cy="60" r="48" />
										<circle
											class="gauge-progress"
											cx="60"
											cy="60"
											r="48"
											style={`stroke-dashoffset:${301.6 - Math.round(cleanlinessScores[operator[1]] * 0.35) * 3.016}`}
										/>
									</svg>
									<div>
										<b>{Math.round(cleanlinessScores[operator[1]] * 0.35)}</b><small>
											OUT OF 100
										</small>
									</div>
								</div>
								<div class="eb">SCORE MIX BY WEIGHT</div>
								<div class="score-mix" aria-label="Score mix by metric weight">
									<i
										class="score-seg cleanliness"
										style={`width:${cleanlinessScores[operator[1]] * 0.35}%`}
									></i>
									<i class="score-seg awaiting" style="width:30%"></i>
									<i class="score-seg awaiting" style="width:15%"></i>
									<i class="score-seg awaiting" style="width:10%"></i>
									<i class="score-seg awaiting" style="width:10%"></i>
								</div>
								<div class="mut">Awaiting recorded activity</div>
							</div>
							<div>
								<h2>Metric breakdown · 5 weighted · 1 bonus</h2>
								{#each [['Cleanliness', '35%'], ['Punctuality', '30%'], ['Sales per shift', '15%'], ['Enrollment', '10%'], ['Accuracy', '10%']] as metric, index}<div
										class="lb"
									>
										<b class="grow">{metric[0]} <small class="mut">{metric[1]}</small></b>
										{#if index === 0}
											<select
												class="score-select"
												aria-label={`Set ${operator[0]} cleanliness score`}
												bind:value={cleanlinessScores[operator[1]]}
											>
												{#each Array.from({ length: 11 }, (_, i) => i * 10) as score}<option
														value={score}
													>
														{score} / 100
													</option>{/each}
											</select>
										{:else}
											<div class="awaiting-track"><i></i></div>
											<span class="badge warn">AWAITING DATA</span>
										{/if}
									</div>{/each}
								<div class="client-rating">
									<b>Client rating</b><span class="badge ok">+35 bonus</span>
									<div class="mut">No verified ratings in this period yet.</div>
								</div>
							</div>
						</section>{/each}
					<section class="card">
						<h2>How each score is captured</h2>
						<p class="mut">
							Cleanliness is scored monthly; punctuality comes from time clock records; sales,
							enrollment and accuracy come from recorded activity. Client rating bonus is capped at
							35.
						</p>
					</section>
				{:else if activeTab === 'security'}
					<div class="ban">
						<span class="ok">Quiet — nothing needs attention</span><span>
							0 failed sign-ins · {securityPeriod}
						</span>
					</div>
					<section class="kpis">
						{#each [['Failed sign-ins', 0, `in the last ${securityPeriod}`], ['Source addresses', 0, 'distinct IPs failing auth'], ['Rate-limited', 580, 'requests refused'], ['Blocked IPs', 0, 'in Supabase blocklist']] as metric}<div
								class="kpi"
							>
								<div class="eb">{metric[0]}</div>
								<div class="big">{metric[1]}</div>
								<div class="mut">{metric[2]}</div>
							</div>{/each}
					</section>
					<section class="card">
						<h2>Failed sign-ins over time</h2>
						<p class="mut">One bar per hour — review anomalous patterns and rate-limit pressure.</p>
						<div class="empty">No failed sign-ins to plot for this window.</div>
					</section>
					<div class="two">
						<section class="card">
							<h2>System health</h2>
							{#each [['Migrations', 'OK'], ['Audit retention purge', 'PAUSED'], ['Audit hash backfill', 'DONE'], ['Security watch', 'ATTENTION'], ['Audit log writes', 'OK'], ['Email delivery queue', 'OK'], ['Points reconciliation', 'OK'], ['Inventory sync', 'OK']] as item}<div
									class="lb"
								>
									<b class="grow">{item[0]}</b><span class="badge">{item[1]}</span>
								</div>{/each}
						</section>
						<section class="card">
							<h2>Password hashing</h2>
							<p class="mut">
								Managed by Supabase Auth · updated {refreshTime.toLocaleTimeString()}
							</p>
							<button class="opt" onclick={() => (refreshTime = new Date())}>Refresh</button>
							<div class="amber">
								IP blocking is managed through Supabase / edge configuration. Verify campus-wide IPs
								before applying a block.
							</div>
						</section>
					</div>
					<section class="card">
						<div class="hd">
							<div>
								<h2>Rate limits</h2>
								<div class="mut">Request pressure by protected service</div>
							</div>
							<span class="badge">Live preview</span>
						</div>
						{#each [['Authentication', 22], ['Public status', 8], ['Points operations', 14]] as limit}
							<div class="rate-row">
								<b>{limit[0]}</b>
								<div class="bar"><i style={`width:${limit[1]}%`}></i></div>
								<span class="mono">{limit[1]}%</span>
							</div>
						{/each}
					</section>
				{:else if activeTab === 'pricing'}
					<section class="card">
						<h2>Membership</h2>
						<p class="mut">One price everywhere — website, receipt, and books.</p>
						<div class="inline-setting">
							<label>
								Fee ₱<input type="number" min="0" step="0.01" bind:value={membershipFee} />
							</label>
							<button
								class="opt"
								onclick={() =>
									(pointsMessage = `Membership fee set to ${currencies(membershipFee)}.`)}
							>
								Set
							</button>
						</div>
					</section>
					<section class="card">
						<h2>Points</h2>
						<p class="mut">Pesos spent per point earned. Lower it for promo days.</p>
						<div class="inline-setting">
							<label>
								₱ per point<input type="number" min="0.01" step="0.01" bind:value={pointsRate} />
							</label>
							<button
								class="opt"
								onclick={() =>
									(pointsMessage = `Points conversion set to ${currencies(pointsRate)} per point.`)}
							>
								Set
							</button>
						</div>
					</section>
					<section class="card">
						<h2>Discounts</h2>
						<p class="mut">Advertising rates staff apply manually at the counter.</p>
						<div class="inline-setting">
							<label>
								Coop member %<input
									type="number"
									min="0"
									max="100"
									step="1"
									bind:value={memberDiscount}
								/>
							</label>
							<button
								class="opt"
								onclick={() => (pointsMessage = `Coop member discount set to ${memberDiscount}%.`)}
							>
								Set
							</button>
						</div>
					</section>
					{#if pointsMessage}<div class="info">{pointsMessage}</div>{/if}
				{:else if activeTab === 'operations'}
					<section class="kpis">
						{#each [['Gross sales · December 2026', currencies(0), '↓ 100.0% vs last month'], ['Units moved this month', 0, 'From recorded sales'], ['Low stock items', inventoryItems.filter((item) => item.store <= 5).length, 'At or below reorder level'], ['No sales in 30 days', 16, 'Active catalog items']] as metric}<div
								class="kpi"
							>
								<div class="eb">{metric[0]}</div>
								<div class="big">{metric[1]}</div>
								<div class="mut">{metric[2]}</div>
							</div>{/each}
					</section>
					<div class="two">
						<section class="card">
							<div class="hd">
								<div>
									<h2>Recent sales</h2>
									<div class="mut">Latest recorded sale items</div>
								</div>
								<button class="opt" onclick={() => openTab('reports')}>View reports</button>
							</div>
							<table>
								<thead>
									<tr>
										<th>Item / Description</th><th>Category</th><th class="r">Qty</th><th class="r">
											Amount
										</th>
									</tr>
								</thead><tbody>
									<tr>
										<td>
											Ballpen - BLACK
											<div class="mut mono">POS-20261125-567877CF · 2026-11-25</div>
										</td><td>Stationery</td><td class="r">1</td><td class="r mono">
											{currencies(10)}
										</td>
									</tr>
								</tbody>
							</table>
							<div class="sales-trend">
								<div class="hd">
									<h2>Sales trend</h2>
									<span class="mut">Last 7 days</span>
								</div>
								<svg
									class="chart"
									viewBox="0 0 640 150"
									role="img"
									aria-label="Seven-day sales trend"
								>
									{#each [0, 1, 2, 3] as row}<line
											x1="25"
											x2="615"
											y1={25 + row * 32}
											y2={25 + row * 32}
											stroke="var(--line)"
										/>{/each}
									<polyline
										class="trend-line"
										points="25,118 123,92 221,104 319,52 417,76 515,42 615,24"
										fill="none"
										stroke="var(--accent)"
										stroke-width="3"
									/>
									{#each ['Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun', 'Mon'] as day, index}<text
											x={25 + index * 98}
											y="145"
											fill="var(--muted)"
											font-size="11"
										>
											{day}
										</text>{/each}
								</svg>
							</div>
						</section>
						<section class="card">
							<h2>Operational summary</h2>
							{#each [['Outstanding expense balance', currencies(11549)], ['Next unpaid bill due', 'Dec 15, 2026'], ['Active expense accounts', '3 / 3 active'], ['Paid this year', currencies(10299)]] as item}<div
									class="lb"
								>
									<span class="grow">{item[0]}</span><b>{item[1]}</b>
								</div>{/each}<button class="lk" onclick={() => openTab('operational expenses')}>
								View operational expenses →
							</button>
						</section>
					</div>
					<div class="quick-links">
						{#each [['Entries', 'Post daily sales and expenses', 'entries'], ['Clients', 'Manage member wallets', 'clients'], ['Inventory', 'Monitor store and warehouse stock', 'inventory']] as module}
							<button class="card quick-link" onclick={() => openTab(module[2])}>
								<span class="eb">QUICK JUMP</span><b>{module[0]} →</b><span class="mut">
									{module[1]}
								</span>
							</button>
						{/each}
					</div>
					<section class="card">
						<div class="hd">
							<div>
								<h2>Low stock items</h2>
								<div class="mut">Reorder point is 5 units</div>
							</div>
							<button class="lk" onclick={() => openTab('inventory')}>Open inventory →</button>
						</div>
						{#each inventoryItems.filter((item) => item.store <= 5) as item}
							<div class="lb">
								<b class="grow">{item.name}</b><span class="mono">{item.store} in store</span><span
									class="badge warn"
								>
									{item.warehouse} in warehouse
								</span>
							</div>
						{:else}<div class="empty">No items below the reorder point.</div>{/each}
					</section>
					<section class="card">
						<h2>Recent activity</h2>
						{#each ['Added Expense Bill', 'Generated Sales Report', 'Archived Membership', 'Stock Adjustment', 'Approved Purchase Order'] as activity}<div
								class="post"
							>
								<b>{activity}</b>
								<div class="mut">Today · Super Admin · Logged</div>
							</div>{/each}
					</section>
				{:else if activeTab === 'operational expenses'}
					<section class="card">
						<div class="hd">
							<div>
								<h2>{expenseTab}</h2>
								<div class="mut">Recurring bills and store overhead · December 2026</div>
							</div>
							<button class="opt" onclick={() => (showExpenseForm = !showExpenseForm)}>
								+ Add {expenseTab === 'Bills' ? 'bill' : 'account'}
							</button>
						</div>
						{#if showExpenseForm && expenseTab === 'Bills'}
							<form
								class="inline-form"
								onsubmit={(event) => {
									event.preventDefault();
									addBill();
								}}
							>
								<label>
									Type<input required bind:value={billDraft.type} placeholder="Electricity" />
								</label>
								<label>Vendor<input required bind:value={billDraft.vendor} /></label>
								<label>
									Account<select required bind:value={billDraft.account}>
										<option value="">Choose account</option>
										{#each expenseAccounts as account}<option>{account.name}</option>{/each}
									</select>
								</label>
								<label>
									Amount<input
										required
										type="number"
										min="0.01"
										step="0.01"
										bind:value={billDraft.amount}
									/>
								</label>
								<label>Due date<input type="date" bind:value={billDraft.due} /></label>
								<button class="opt" type="submit">Save bill</button>
							</form>
						{:else if showExpenseForm}
							<form
								class="inline-form"
								onsubmit={(event) => {
									event.preventDefault();
									addExpenseAccount();
								}}
							>
								<label>Account name<input required bind:value={expenseAccountDraft.name} /></label>
								<label>Vendor<input required bind:value={expenseAccountDraft.vendor} /></label>
								<label>Account code<input required bind:value={expenseAccountDraft.code} /></label>
								<button class="opt" type="submit">Save account</button>
							</form>
						{/if}
						{#if expenseTab === 'Bills'}<div class="scroll">
								<table>
									<thead>
										<tr>
											<th>Type</th><th>Vendor</th><th>Expense account</th><th>Period</th><th>
												Due
											</th><th class="r"> Amount </th><th>Status</th><th>Actions</th>
										</tr>
									</thead><tbody>
										{#each expenseBills as bill}<tr>
												<td>{bill.type}</td><td>{bill.vendor}</td><td>{bill.account}</td><td>
													{bill.period}
												</td><td>{bill.due}</td>
												<td class="r mono">{currencies(bill.amount)}</td><td>
													<span class="badge" class:ok={bill.status === 'Paid'}>{bill.status}</span>
												</td>
												<td>
													{#if bill.status === 'Pending'}<button
															class="opt"
															onclick={() => (bill.status = 'Paid')}
														>
															Mark paid
														</button>{/if}
												</td>
											</tr>{/each}
									</tbody>
								</table>
							</div>{:else}<div class="scroll">
								<table>
									<thead>
										<tr>
											<th>Expense account</th><th>Vendor</th><th>Account code</th><th>Status</th>
										</tr>
									</thead><tbody>
										{#each expenseAccounts as account}<tr>
												<td>{account.name}</td><td>{account.vendor}</td><td class="mono">
													{account.code}
												</td><td>{account.status}</td>
											</tr>{/each}
									</tbody>
								</table>
							</div>{/if}
					</section>
				{:else if activeTab === 'inventory'}
					<section class="kpis">
						{#each [['Inventory items', inventoryItems.length, 'Active catalog'], ['Store units', inventoryItems.reduce((sum, item) => sum + item.store, 0), 'Available at counter'], ['Warehouse units', inventoryItems.reduce((sum, item) => sum + item.warehouse, 0), 'Ready to transfer'], ['Stock alerts', inventoryItems.filter((item) => item.store <= 5).length, 'At or below reorder level']] as metric}
							<div class="kpi">
								<div class="eb">{metric[0]}</div>
								<div class="big">{metric[1]}</div>
								<div class="mut">{metric[2]}</div>
							</div>
						{/each}
					</section>
					{#if inventoryItems.some((item) => item.store <= 5)}
						<div class="amber">
							Stock alert: {inventoryItems
								.filter((item) => item.store <= 5)
								.map((item) => item.name)
								.join(', ')} is at or below the reorder threshold.
						</div>
					{/if}
					{#if inventoryMessage}<div class="info">{inventoryMessage}</div>{/if}
					<section class="card">
						<div class="hd">
							<div>
								<h2>{inventoryTab}</h2>
								<div class="mut">{filteredInventory.length} of {inventoryItems.length} items</div>
							</div>
							<input
								placeholder="Search items — name, SKU, or category"
								bind:value={reportSearch}
							/>
							<button
								class="opt"
								onclick={() => {
									selectedItemSku = '';
									itemDraft = { name: '', category: '', price: '', sku: '' };
									inventoryMessage = '';
									activeModal = 'item';
								}}
							>
								+ Add item
							</button>
						</div>
						{#if selectedInventoryItem}
							<div class="item-profile">
								<button class="lk" onclick={() => (selectedItemSku = '')}>
									← Back to Inventory
								</button>
								<div class="hd">
									<div>
										<h2>{selectedInventoryItem.name}</h2>
										<div class="mut mono">{selectedInventoryItem.sku}</div>
									</div>
									<button class="opt" onclick={() => editInventoryItem(selectedInventoryItem)}>
										Edit
									</button>
								</div>
								<div class="kpis three-kpis">
									<div class="kpi">
										<div class="eb">Store</div>
										<div class="big">{selectedInventoryItem.store}</div>
									</div>
									<div class="kpi">
										<div class="eb">Warehouse</div>
										<div class="big">{selectedInventoryItem.warehouse}</div>
									</div>
									<div class="kpi">
										<div class="eb">Price</div>
										<div class="big mono">{currencies(selectedInventoryItem.price)}</div>
									</div>
								</div>
								<div class="mut">
									Category: {selectedInventoryItem.category} · Reorder at 5 · Auto refill at 5, +20
								</div>
							</div>
						{:else if inventoryTab === 'Stock overview'}
							<form
								class="inline-form"
								onsubmit={(event) => {
									event.preventDefault();
									restockWarehouse();
								}}
							>
								<label>
									Restock warehouse<select required bind:value={restockDraft.sku}>
										<option value="">Choose item</option>{#each inventoryItems as item}<option
												value={item.sku}
											>
												{item.name} · {item.sku}
											</option>{/each}
									</select>
								</label>
								<label>
									Quantity<input
										type="number"
										min="1"
										step="1"
										required
										bind:value={restockDraft.quantity}
									/>
								</label>
								<button class="opt" type="submit">Receive stock</button>
							</form>
							<div class="scroll">
								<table>
									<thead>
										<tr>
											<th>Item</th><th>Category</th><th class="r">Store</th><th class="r">
												Warehouse
											</th><th>Auto refill</th><th class="r">Price</th><th>Status</th><th></th>
										</tr>
									</thead><tbody>
										{#each filteredInventory as item}<tr>
												<td>
													<b>{item.name}</b>
													<div class="mut mono">{item.sku}</div>
												</td><td>{item.category}</td><td class="r">{item.store}</td><td class="r">
													{item.warehouse}
												</td><td>At 5, add 20</td><td class="r mono">
													{currencies(item.price)}
												</td><td>
													<span class="badge" class:warn={item.store <= 5}>
														{item.store <= 0
															? 'Out of stock'
															: item.store <= 5
																? 'Low stock'
																: 'In stock'}
													</span>
												</td><td>
													<button
														class="opt"
														onclick={() => {
															const index = inventoryItems.findIndex(
																(entry) => entry.sku === item.sku
															);
															inventoryItems[index].warehouse += 1;
														}}
													>
														Receive
													</button>
													<div class="stock-transfer">
														<input
															type="number"
															min="1"
															max={item.warehouse}
															aria-label={`Quantity to transfer for ${item.name}`}
															bind:value={itemTransferAmount[item.sku]}
														/>
														<button
															class="opt"
															disabled={item.store <= 0}
															onclick={() => moveStock(item)}
														>
															To store
														</button>
													</div>
												</td>
											</tr>{/each}
									</tbody>
								</table>
							</div>{:else}<div class="scroll">
								<table>
									<thead>
										<tr>
											<th>Item / SKU</th><th>Category</th><th class="r">Cost</th><th class="r">
												Price
											</th><th>Stock / Reorder</th><th>Status</th><th></th>
										</tr>
									</thead><tbody>
										{#each filteredInventory as item}<tr>
												<td>
													<b>{item.name}</b>
													<div class="mut mono">{item.sku}</div>
												</td><td>{item.category}</td><td class="r">
													{currencies(item.price * 0.8)}
												</td><td class="r">{currencies(item.price)}</td><td>
													{item.store}
													<div class="mut">Reorder at 5 · Auto refill at 5, +20</div>
												</td> <td>Active</td><td>
													<button class="opt" onclick={() => (selectedItemSku = item.sku)}>
														Open
													</button>
												</td>
											</tr>{/each}
									</tbody>
								</table>
							</div>{/if}
					</section>
				{:else if activeTab === 'reports'}
					<section class="kpis">
						{#each [['Report', selectedReport, reportCategory], ['Records', selectedReport === 'Inventory Balance Report' ? filteredInventory.length : postedEntries.length, `${reportRange} · filtered`], ['Gross total', currencies(selectedReport === 'Inventory Balance Report' ? filteredInventory.reduce((sum, item) => sum + item.price * (item.store + item.warehouse), 0) : postedEntries.reduce((sum, entry) => sum + entry.amount, 0)), 'Sample ledger value'], ['Generated', refreshTime.toLocaleTimeString(), refreshTime.toLocaleDateString()]] as metric}
							<div class="kpi">
								<div class="eb">{metric[0]}</div>
								<div class="big report-kpi">{metric[1]}</div>
								<div class="mut">{metric[2]}</div>
							</div>
						{/each}
					</section>
					<section class="card">
						<div class="hd">
							<div>
								<h2>{reportCategory}</h2>
								<div class="mut">Select a report to preview records.</div>
							</div>
							<select bind:value={selectedReport}>
								{#each reportGroups[reportCategory] as report}<option>{report}</option>{/each}
							</select>
						</div>
						<div class="pills report-list">
							{#each reportNames as report}<button
									aria-pressed={selectedReport === report}
									onclick={() => {
										selectedReport = report;
										reportCategory =
											Object.keys(reportGroups).find((key) => reportGroups[key].includes(report)) ??
											'Sales Reports';
										subTab = reportCategory;
									}}
								>
									{report}
								</button>{/each}
						</div>
						<div class="report-filters">
							<label>
								Period<select bind:value={reportRange}>
									{#each ['Today', '7 days', 'Month', '12 months', 'Custom'] as range}<option>
											{range}
										</option>{/each}
								</select>
							</label>
							{#if reportRange === 'Custom'}
								<label>From<input type="date" bind:value={reportStart} /></label>
								<label>To<input type="date" bind:value={reportEnd} /></label>
							{/if}
						</div>
						<div class="hd">
							<div>
								<h2>{selectedReport}</h2>
								<div class="mut">Generated {refreshTime.toLocaleString()} · Sample records</div>
							</div>
							<input placeholder="Search this report" bind:value={reportSearch} /><button
								class="opt"
								onclick={() => window.print()}
							>
								Print / Export
							</button>
						</div>
						<div class="scroll">
							<table>
								<thead>
									<tr>
										{#each reportColumns[selectedReport] ?? ['Record', 'Detail', 'Date', 'Amount'] as column}<th>
												{column}
											</th>{/each}
									</tr>
								</thead><tbody>
									{#if selectedReport === 'Inventory Balance Report' || selectedReport === 'Inventory Cost by Item' || selectedReport === 'Stock Level Report' || selectedReport === 'Product Alert Report' || selectedReport === 'Slow-Moving Products'}
										{#each filteredInventory as item}
											<tr>
												{#if selectedReport === 'Inventory Balance Report'}
													<td>{item.sku}</td><td>{item.name}</td><td>Main warehouse</td><td>
														{item.store + item.warehouse}
													</td><td>{item.store}</td>
												{:else if selectedReport === 'Inventory Cost by Item'}
													<td>{item.sku}</td><td>{item.name}</td><td>{item.category}</td><td>
														{currencies(item.price * 0.8)}
													</td><td>{item.store + item.warehouse}</td><td>
														{currencies(item.price * 0.8 * (item.store + item.warehouse))}
													</td>
												{:else if selectedReport === 'Stock Level Report'}
													<td>{item.sku}</td><td>{item.name}</td><td>{item.store}</td><td>
														{item.warehouse}
													</td><td>5</td><td>{item.store <= 5 ? 'Low stock' : 'In stock'}</td>
												{:else if selectedReport === 'Product Alert Report'}
													<td>{item.sku}</td><td>{item.name}</td><td>{item.store}</td><td>
														{item.warehouse}
													</td><td>{item.store <= 5 ? 'Reorder' : 'Normal'}</td>
												{:else}
													<td>{item.sku}</td><td>{item.name}</td><td>—</td><td>0</td><td>
														{item.store + item.warehouse}
													</td>
												{/if}
											</tr>
										{:else}
											<tr>
												<td colspan={reportColumns[selectedReport].length} class="empty">
													No inventory records match the selected report filter.
												</td>
											</tr>
										{/each}
									{:else if selectedReport === 'Daily Cashier Cash-Out' || selectedReport === 'Historical Posted Transactions'}
										{#each postedEntries as entry}
											<tr>
												{#if selectedReport === 'Daily Cashier Cash-Out'}
													<td>{data.username}</td><td>1</td><td>Cash</td><td>
														{currencies(entry.amount)}
													</td><td>{currencies(0)}</td>
												{:else}
													<td>{entry.time}</td><td>JRN-{postedEntries.indexOf(entry) + 1}</td><td>
														{data.username}
													</td><td>Posted</td><td>{currencies(entry.amount)}</td>
												{/if}
											</tr>
										{:else}
											<tr>
												<td colspan={reportColumns[selectedReport].length} class="empty">
													No posted journal entries fall within this report.
												</td>
											</tr>
										{/each}
									{:else if selectedReport === 'Audit Trail Logs'}
										<tr>
											<td>{refreshTime.toLocaleString()}</td><td>{data.username}</td><td>
												Portal session
											</td><td>Super Admin</td><td>SESSION</td><td>OK</td>
										</tr>
									{:else}<tr>
											<td
												colspan={(
													reportColumns[selectedReport] ?? ['Record', 'Detail', 'Date', 'Amount']
												).length}
												class="empty"
											>
												No records for this report yet. Data will appear as the related transactions
												are recorded.
											</td>
										</tr>{/if}
								</tbody>
							</table>
						</div>
						<div class="mut">Showing sample data · Database rows appear when connected</div>
					</section>
				{/if}
			</div>
		{/key}
		<footer>QCU Consumers Cooperative</footer>
	</main>
	{#if activeModal}
		<div
			class="modal-backdrop"
			role="presentation"
			onclick={(event) => {
				if (event.target === event.currentTarget) activeModal = null;
			}}
		>
			<div
				class="modal"
				role="dialog"
				tabindex="-1"
				aria-modal="true"
				aria-labelledby="modal-title"
			>
				<div class="hd">
					<h2 id="modal-title">
						{activeModal === 'client'
							? 'Add client'
							: activeModal === 'user'
								? 'Add user'
								: selectedItemSku
									? 'Edit item'
									: 'Add item'}
					</h2>
					<button class="x" aria-label="Close dialog" onclick={() => (activeModal = null)}>
						×
					</button>
				</div>
				{#if activeModal === 'client'}
					<form
						onsubmit={(event) => {
							event.preventDefault();
							addClient();
						}}
					>
						<label>Full name<input required bind:value={clientDraft.name} /></label>
						<label>Student number<input required bind:value={clientDraft.studentNo} /></label>
						<label>Course<input bind:value={clientDraft.course} /></label>
						<label>Email<input type="email" bind:value={clientDraft.email} /></label>
						<label class="check-row">
							<input type="checkbox" bind:checked={clientDraft.feePaid} /> Membership fee received
						</label>
						{#if clientMessage}<div class="form-error" role="alert">{clientMessage}</div>{/if}
						<button class="btn" type="submit">Save client</button>
					</form>
				{:else if activeModal === 'user'}
					<form
						onsubmit={(event) => {
							event.preventDefault();
							addUser();
						}}
					>
						<label>Full name<input required bind:value={userDraft.name} /></label>
						<label>Username<input required bind:value={userDraft.username} /></label>
						<label>
							Role<select bind:value={userDraft.role}>
								{#each ['Print Operator', 'Registrar', 'Admin'] as role}<option>
										{role}
									</option>{/each}
							</select>
						</label>
						{#if userMessage}<div class="form-error" role="alert">{userMessage}</div>{/if}
						<button class="btn" type="submit">Create user</button>
					</form>
				{:else}
					<form
						onsubmit={(event) => {
							event.preventDefault();
							saveInventoryItem();
						}}
					>
						<label>Item name<input required bind:value={itemDraft.name} /></label>
						<label>Category<input required bind:value={itemDraft.category} /></label>
						<label>
							SKU<input bind:value={itemDraft.sku} disabled={Boolean(selectedItemSku)} />
						</label>
						<label>
							Price<input required type="number" min="0" step="0.01" bind:value={itemDraft.price} />
						</label>
						<button class="btn" type="submit">Save item</button>
					</form>
				{/if}
			</div>
		</div>
	{/if}
</div>

<style>
	:global(body) {
		margin: 0;
	}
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
		min-height: 100vh;
		background: var(--bg);
		color: var(--text);
		font:
			500 14px/1.55 'Plus Jakarta Sans',
			system-ui,
			sans-serif;
	}
	.portal.royal {
		--bg: #07142f;
		--bg2: #0c1d40;
		--card: #12264d;
		--text: #f8fbff;
		--muted: #b7c8e8;
		--line: rgba(226, 239, 255, 0.15);
		--accent: #38bdf8;
		--btn: linear-gradient(110deg, #1d4ed8, #38bdf8);
		--btntext: #fff;
		--ok: #56e1ae;
		--warn: #ffd166;
		--bad: #ff8291;
		--blue: #38bdf8;
	}
	.portal.sky {
		--bg: #eef5ff;
		--bg2: #e4efff;
		--card: #fff;
		--text: #10214a;
		--muted: #526484;
		--line: rgba(16, 33, 74, 0.13);
		--accent: #1253bd;
		--btn: linear-gradient(110deg, #1253bd, #2270d6);
		--btntext: #fff;
		--ok: #0d6e3d;
		--warn: #8a5200;
		--bad: #b3202c;
		--blue: #1a66d6;
	}
	.portal :global(*) {
		box-sizing: border-box;
	}
	.portal button,
	.portal input,
	.portal select,
	.portal textarea {
		font: inherit;
		color: inherit;
	}
	.portal aside {
		display: flex;
		flex-direction: column;
		position: sticky;
		top: 0;
		float: left;
		width: 240px;
		height: 100vh;
		overflow: auto;
		padding: 18px 12px;
		background: var(--bg2);
		border-right: 1px solid var(--line);
		scrollbar-width: none;
	}
	.sidebar-bottom {
		position: sticky;
		bottom: -18px;
		margin-top: auto;
		padding-bottom: 8px;
		background: var(--bg2);
	}
	.portal aside::-webkit-scrollbar,
	.portal .pills::-webkit-scrollbar,
	.portal .scroll::-webkit-scrollbar,
	.portal .report-list::-webkit-scrollbar {
		display: none;
	}
	.portal .scroll::-webkit-scrollbar {
		display: none;
	}
	.brand {
		display: flex;
		align-items: center;
		gap: 10px;
		padding: 0 8px 16px;
		font-weight: 800;
	}
	.brand-sub {
		font-weight: 500;
		font-size: 12px;
	}
	.logo {
		width: 34px;
		height: 34px;
		border-radius: 10px;
		background: var(--btn);
		color: var(--btntext);
		display: grid;
		place-items: center;
		font-weight: 800;
		flex: none;
	}
	.grp {
		padding: 14px 10px 4px;
		color: var(--muted);
		font-size: 11px;
		font-weight: 700;
		letter-spacing: 0.8px;
		text-transform: uppercase;
	}
	.nv {
		display: block;
		width: 100%;
		padding: 9px 12px;
		border: 0;
		border-radius: 10px;
		background: none;
		color: var(--muted);
		text-align: left;
		font-weight: 600;
		cursor: pointer;
		text-transform: capitalize;
		transition:
			color 180ms ease,
			background-color 180ms ease,
			box-shadow 220ms cubic-bezier(0.22, 1, 0.36, 1);
	}
	.nv:hover {
		background: var(--card);
		color: var(--text);
	}
	.nv[aria-current='page'] {
		background: var(--card);
		color: var(--accent);
		box-shadow: inset 3px 0 var(--accent);
	}
	.site {
		display: flex;
		align-items: center;
		justify-content: space-between;
		margin: 18px 8px 0;
		font-size: 13px;
		font-weight: 700;
	}
	.theme-switcher {
		margin-top: 20px;
	}
	.theme-option {
		display: flex;
		width: 100%;
		align-items: center;
		gap: 9px;
		padding: 7px 10px;
		border: 1px solid transparent;
		border-radius: 9px;
		background: transparent;
		color: var(--muted);
		text-align: left;
		font-size: 12px !important;
		cursor: pointer;
	}
	.theme-option:hover,
	.theme-option.selected {
		border-color: var(--line);
		background: var(--card);
		color: var(--text);
	}
	.theme-option i {
		width: 13px;
		height: 13px;
		border: 2px solid rgba(255, 255, 255, 0.7);
		border-radius: 50%;
		background: var(--swatch);
		box-shadow:
			0 0 0 2px var(--bg2),
			0 0 0 3px transparent;
	}
	.theme-option.selected i {
		box-shadow:
			0 0 0 2px var(--bg2),
			0 0 0 3px var(--accent);
	}
	.sw {
		position: relative;
		width: 42px;
		height: 24px;
		border: 0;
		border-radius: 99px;
		background: var(--line);
		cursor: pointer;
	}
	.sw::after {
		content: '';
		position: absolute;
		top: 3px;
		left: 3px;
		width: 18px;
		height: 18px;
		border-radius: 50%;
		background: var(--muted);
		transition: 0.2s;
	}
	.sw[aria-pressed='true'] {
		background: var(--ok);
	}
	.sw[aria-pressed='true']::after {
		left: 21px;
		background: #fff;
	}
	.logout {
		margin: 20px 8px;
		padding: 8px 12px;
		border: 1px solid var(--line);
		border-radius: 99px;
		background: none;
		color: var(--muted);
		cursor: pointer;
	}
	.portal main {
		width: calc(100% - 240px);
		max-width: 1340px;
		margin-left: 240px;
		padding: 28px clamp(16px, 3vw, 40px) 60px;
	}
	.screen {
		animation: screen-in 220ms cubic-bezier(0.22, 1, 0.36, 1) both;
	}
	@keyframes screen-in {
		from {
			opacity: 0;
			transform: translateY(6px);
		}
		to {
			opacity: 1;
			transform: translateY(0);
		}
	}
	.top,
	.hd {
		display: flex;
		align-items: center;
		justify-content: space-between;
		flex-wrap: wrap;
		gap: 10px;
	}
	.top {
		align-items: flex-end;
		margin-bottom: 20px;
	}
	h1 {
		margin: 0;
		font-size: clamp(26px, 3.4vw, 34px);
		font-weight: 800;
		letter-spacing: -0.5px;
	}
	h2 {
		margin: 0;
		font-size: 17px;
		font-weight: 800;
	}
	.eb {
		color: var(--blue);
		font-size: 11px;
		font-weight: 800;
		letter-spacing: 1px;
		text-transform: uppercase;
	}
	.mut {
		color: var(--muted);
		font-size: 13px;
	}
	.lk {
		padding: 0;
		border: 0;
		background: none;
		color: var(--accent);
		font-weight: 700;
		text-decoration: underline;
		cursor: pointer;
	}
	.pills {
		display: inline-flex;
		gap: 0;
		padding: 3px;
		border: 1px solid var(--line);
		border-radius: 99px;
		background: var(--bg2);
		overflow: auto;
		max-width: 100%;
		scrollbar-width: none;
	}
	.pills button {
		padding: 7px 14px;
		border: 0;
		border-radius: 99px;
		background: none;
		color: var(--muted);
		font-weight: 700;
		cursor: pointer;
		white-space: nowrap;
	}
	.pills button[aria-pressed='true'] {
		background: var(--btn);
		color: var(--btntext);
	}
	.card {
		margin-bottom: 16px;
		padding: 20px;
		border: 1px solid var(--line);
		border-radius: 18px;
		background: var(--card);
		transition:
			transform 180ms ease,
			box-shadow 180ms ease,
			border-color 180ms ease;
	}
	.card:hover {
		border-color: color-mix(in srgb, var(--accent) 38%, var(--line));
		box-shadow: 0 12px 32px rgba(0, 0, 0, 0.1);
		transform: translateY(-2px);
	}
	.kpis {
		display: grid;
		grid-template-columns: repeat(4, minmax(0, 1fr));
		margin-bottom: 16px;
		overflow: hidden;
		border: 1px solid var(--line);
		border-radius: 18px;
		background: var(--card);
	}
	.kpi {
		min-width: 0;
		padding: 18px 20px;
		border-left: 1px solid var(--line);
	}
	.kpi:first-child {
		border-left: 0;
	}
	.big {
		margin: 2px 0;
		font-size: 26px;
		font-weight: 800;
		font-variant-numeric: tabular-nums;
	}
	.kpi .big {
		font-family: 'JetBrains Mono', monospace;
	}
	.ok {
		color: var(--ok);
	}
	.bad {
		color: var(--bad);
	}
	.warn {
		color: var(--warn);
	}
	.lg {
		display: flex;
		align-items: center;
		flex-wrap: wrap;
		gap: 14px;
		font-size: 12px;
		font-weight: 700;
	}
	.dot {
		display: inline-block;
		width: 9px;
		height: 9px;
		margin-right: 5px;
		border-radius: 50%;
	}
	.ok-bg {
		background: var(--ok);
	}
	.bad-bg {
		background: var(--bad);
	}
	.badge {
		padding: 2px 10px;
		border: 1px solid var(--line);
		border-radius: 99px;
		font-size: 12px;
		font-weight: 700;
	}
	svg.chart {
		display: block;
		width: 100%;
		height: auto;
	}
	.three {
		display: grid;
		grid-template-columns: repeat(3, 1fr);
		gap: 10px;
		margin-top: 12px;
		padding-top: 12px;
		border-top: 1px solid var(--line);
	}
	.wd,
	.lb {
		display: flex;
		align-items: center;
		gap: 12px;
		padding: 10px 0;
		border-top: 1px solid var(--line);
	}
	.wd b {
		width: 36px;
	}
	.wd span {
		min-width: 120px;
		text-align: right;
		font-variant-numeric: tabular-nums;
	}
	.bar {
		flex: 1;
		height: 10px;
		overflow: hidden;
		border-radius: 9px;
		background: var(--bg2);
	}
	.bar i {
		display: block;
		height: 100%;
		border-radius: inherit;
		background: var(--blue);
		transition: width 0.5s;
	}
	.amber {
		margin-top: 10px;
		padding: 10px 14px;
		border: 1px solid rgba(255, 184, 74, 0.35);
		border-radius: 12px;
		background: rgba(255, 184, 74, 0.12);
		color: var(--warn);
		font-weight: 600;
	}
	.md {
		padding: 2px 7px;
		border-radius: 6px;
		background: var(--btn);
		color: var(--btntext);
		font-size: 11px;
		font-weight: 800;
	}
	.av {
		display: grid;
		width: 38px;
		height: 38px;
		flex: none;
		place-items: center;
		border: 1px solid var(--line);
		border-radius: 50%;
		background: var(--bg2);
		font-weight: 800;
	}
	.two {
		display: grid;
		grid-template-columns: 1.2fr 1fr;
		gap: 16px;
		align-items: start;
	}
	.two-kpis {
		grid-template-columns: 1fr 1fr;
	}
	.three-kpis {
		grid-template-columns: repeat(3, minmax(0, 1fr));
	}
	table {
		width: 100%;
		border-collapse: collapse;
	}
	th {
		padding: 8px 6px;
		border-bottom: 1px solid var(--line);
		color: var(--muted);
		text-align: left;
		font-size: 11px;
		letter-spacing: 0.8px;
		text-transform: uppercase;
		white-space: nowrap;
	}
	td {
		padding: 8px 6px;
		border-bottom: 1px solid var(--line);
	}
	.r {
		text-align: right;
	}
	.mono,
	input.n {
		font-family: 'JetBrains Mono', monospace;
		font-variant-numeric: tabular-nums;
	}
	.portal input,
	.portal select,
	.portal textarea {
		width: 100%;
		padding: 8px 10px;
		border: 1px solid var(--line);
		border-radius: 10px;
		background: var(--bg2);
	}
	.portal input.n {
		text-align: right;
	}
	.portal input:focus-visible,
	.portal button:focus-visible,
	.portal select:focus-visible,
	.portal textarea:focus-visible {
		outline: 2px solid var(--accent);
		outline-offset: 2px;
	}
	.portal button:not(:disabled) {
		transition:
			transform 160ms ease,
			filter 160ms ease,
			border-color 160ms ease;
	}
	.portal button:not(:disabled):hover {
		filter: brightness(1.06);
	}
	.portal .btn:not(:disabled):active {
		transform: scale(0.985);
	}
	.inline-form {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
		align-items: end;
		gap: 12px;
		margin: 14px 0;
		padding: 14px;
		border: 1px solid var(--line);
		border-radius: 14px;
		background: var(--bg2);
	}
	.inline-form label {
		display: grid;
		gap: 6px;
		color: var(--muted);
		font-size: 12px;
		font-weight: 700;
	}
	.inline-form .opt {
		min-height: 40px;
	}
	.btn {
		width: 100%;
		min-height: 46px;
		margin-top: 10px;
		border: 0;
		border-radius: 99px;
		background: var(--btn);
		color: var(--btntext) !important;
		font-weight: 800;
		cursor: pointer;
	}
	.btn:disabled {
		opacity: 0.35;
		cursor: not-allowed;
	}
	.btn.bt {
		width: auto;
		padding: 0 20px;
	}
	.opt,
	.chip {
		padding: 7px 14px;
		border: 1.5px solid var(--line);
		border-radius: 99px;
		background: none;
		font-weight: 700;
		cursor: pointer;
	}
	.opt:hover,
	.chip:hover {
		border-color: var(--accent);
	}
	.chip[aria-pressed='true'] {
		background: var(--blue);
		color: #06163a;
	}
	.x {
		border: 0;
		background: none;
		color: var(--muted);
		font-size: 18px;
		cursor: pointer;
	}
	.memo {
		margin: 12px 0;
		font-style: italic;
	}
	.post {
		padding: 10px 0;
		border-top: 1px solid var(--line);
	}
	.empty {
		padding: 14px 0;
		color: var(--muted);
	}
	.info {
		margin-top: 12px;
		padding: 12px 14px;
		border: 1px solid rgba(90, 168, 255, 0.35);
		border-radius: 12px;
		background: rgba(90, 168, 255, 0.12);
		font-size: 13px;
	}
	.ban {
		display: flex;
		justify-content: space-between;
		flex-wrap: wrap;
		gap: 8px;
		margin-bottom: 16px;
		padding: 14px 16px;
		border: 1px solid var(--line);
		border-left: 4px solid var(--ok);
		border-radius: 12px;
		font-weight: 700;
	}
	.stmt {
		text-align: center;
	}
	.stmt h2 {
		margin: 4px 0;
	}
	.stmt table {
		margin-top: 14px;
		text-align: left;
	}
	.centered-logo {
		margin: auto;
	}
	.dbl {
		border-bottom: 4px double var(--text);
	}
	.portal textarea {
		min-height: 130px;
		resize: vertical;
		font: inherit;
	}
	.grow {
		flex: 1;
	}
	.section-title {
		margin-top: 22px;
	}
	.danger-btn {
		background: #8c3a45;
		color: #fff !important;
	}
	.inner {
		background: var(--bg2);
	}
	.day-pills {
		margin: 14px 0;
	}
	.cal {
		display: grid;
		grid-template-columns: repeat(7, 1fr);
		gap: 4px;
		text-align: center;
	}
	.cd {
		width: 100%;
		background: var(--bg2);
		color: var(--text);
		cursor: pointer;
	}
	.cd {
		min-height: 50px;
		padding: 5px;
		border: 1px solid var(--line);
		border-radius: 8px;
		text-align: left;
		font-size: 12px;
	}
	.cd.today {
		outline: 2px solid var(--blue);
	}
	.cd small {
		display: block;
		color: var(--ok);
		font-weight: 700;
	}
	.door {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 28px;
	}
	.qr-placeholder {
		display: grid;
		width: 220px;
		aspect-ratio: 1;
		place-items: center;
		padding: 8px;
		border: 1px solid var(--line);
		border-radius: 14px;
		background: #fff;
	}
	.qr-placeholder img {
		width: 100%;
		height: 100%;
		object-fit: contain;
	}
	.door-copy {
		flex: 1;
		min-width: 260px;
	}
	.url {
		display: block;
		padding: 8px 12px;
		border: 1px solid var(--line);
		border-radius: 10px;
		background: var(--bg2);
		font:
			12px 'JetBrains Mono',
			monospace;
		word-break: break-all;
	}
	.inline-setting {
		display: flex;
		align-items: end;
		gap: 12px;
		max-width: 360px;
	}
	.inline-setting label {
		flex: 1;
		color: var(--muted);
		font-size: 12px;
	}
	.score {
		margin: 20px 0 4px;
		font-size: 56px;
		font-weight: 800;
		color: var(--accent);
	}
	.score-profile {
		display: grid;
		justify-items: start;
		gap: 9px;
		padding: 18px;
		border-radius: 16px;
		background: var(--bg2);
	}
	.score-gauge {
		position: relative;
		display: grid;
		width: 150px;
		aspect-ratio: 1;
		place-items: center;
		margin: 4px auto;
	}
	.score-gauge svg {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		transform: rotate(-90deg);
	}
	.score-gauge circle {
		fill: none;
		stroke-width: 8;
	}
	.gauge-track {
		stroke: var(--line);
	}
	.gauge-progress {
		stroke: var(--accent);
		stroke-linecap: round;
		stroke-dasharray: 301.6;
		transition: stroke-dashoffset 500ms ease-out;
	}
	.score-gauge div {
		display: grid;
		justify-items: center;
	}
	.score-gauge b {
		font-size: 34px;
		font-weight: 800;
	}
	.score-gauge small {
		color: var(--muted);
		font-size: 9px;
		font-weight: 800;
		letter-spacing: 0.8px;
	}
	.score-mix,
	.awaiting-track {
		height: 9px;
		flex: 1;
		overflow: hidden;
		border-radius: 99px;
		background: var(--line);
	}
	.score-mix {
		display: flex;
		gap: 2px;
		background: transparent;
	}
	.score-mix i {
		display: block;
		flex: none;
		height: 100%;
		border-radius: 3px;
		transition: width 500ms ease-out;
	}
	.score-mix .cleanliness {
		background: var(--accent);
	}
	.score-mix .awaiting {
		background: repeating-linear-gradient(135deg, var(--line) 0 3px, transparent 3px 6px);
	}
	.awaiting-track {
		background: repeating-linear-gradient(135deg, var(--line) 0 5px, transparent 5px 10px);
	}
	.score-select {
		max-width: 140px;
	}
	.client-rating {
		display: grid;
		grid-template-columns: 1fr auto;
		gap: 8px;
		padding: 12px;
		border: 1px solid var(--line);
		border-radius: 12px;
	}
	.client-rating .mut {
		grid-column: 1 / -1;
	}
	.account-search {
		max-width: 280px;
	}
	.account-group {
		border-top: 1px solid var(--line);
	}
	.account-group-title,
	.ledger-account {
		display: flex;
		width: 100%;
		justify-content: space-between;
		gap: 12px;
		padding: 12px 8px;
		border: 0;
		border-radius: 8px;
		background: transparent;
		color: var(--text);
		text-align: left;
		cursor: pointer;
	}
	.account-row {
		display: flex;
		align-items: center;
		gap: 14px;
		padding: 9px 16px;
		border-top: 1px solid var(--line);
	}
	.ledger-layout {
		display: grid;
		grid-template-columns: minmax(220px, 0.8fr) minmax(0, 2fr);
		gap: 16px;
	}
	.ledger-account {
		margin-top: 6px;
		border: 1px solid transparent;
		color: var(--muted);
	}
	.ledger-account.selected {
		border-color: var(--accent);
		background: color-mix(in srgb, var(--accent) 10%, var(--card));
		color: var(--text);
	}
	.ledger-entry {
		display: flex;
		justify-content: space-between;
		gap: 12px;
		padding: 14px 0;
		border-top: 1px solid var(--line);
	}
	.worksheet {
		min-width: 1050px;
	}
	.worksheet th {
		text-align: center;
	}
	.quick-links {
		display: grid;
		grid-template-columns: repeat(3, minmax(0, 1fr));
		gap: 14px;
	}
	.quick-link {
		display: grid;
		gap: 8px;
		color: var(--text);
		text-align: left;
		cursor: pointer;
	}
	.sales-trend {
		margin-top: 18px;
		padding-top: 14px;
		border-top: 1px solid var(--line);
	}
	.trend-line {
		stroke-dasharray: 900;
		stroke-dashoffset: 900;
		animation: chart-sweep 900ms ease-out forwards;
	}
	@keyframes chart-sweep {
		to {
			stroke-dashoffset: 0;
		}
	}
	.rate-row {
		display: grid;
		grid-template-columns: minmax(120px, 1fr) 2fr 50px;
		align-items: center;
		gap: 12px;
		padding: 10px 0;
		border-top: 1px solid var(--line);
	}
	.stock-transfer {
		display: flex;
		gap: 6px;
		margin-top: 6px;
	}
	.stock-transfer input {
		width: 72px;
	}
	.item-profile {
		display: grid;
		gap: 16px;
		padding-top: 14px;
	}
	.report-kpi {
		overflow-wrap: anywhere;
		font-size: clamp(14px, 2vw, 22px);
	}
	.score small {
		font-size: 10px;
		color: var(--muted);
	}
	.scorecard {
		grid-template-columns: 1fr 2fr;
	}
	.chart-placeholder {
		display: grid;
		min-height: 120px;
		margin-top: 16px;
		place-items: center;
		border: 1px dashed var(--line);
		border-radius: 12px;
		color: var(--muted);
	}
	.scroll {
		overflow-x: auto;
		scrollbar-width: none;
	}
	.report-list {
		width: 100%;
		flex-wrap: nowrap;
		justify-content: flex-start;
		margin: 12px 0 18px;
		border-radius: 14px;
		overflow-x: auto;
	}
	.report-list button {
		border-radius: 10px;
	}
	.report-filters,
	.credit-settings {
		display: flex;
		flex-wrap: wrap;
		align-items: end;
		gap: 12px;
		margin: 12px 0;
	}
	.report-filters label,
	.credit-settings label {
		display: grid;
		min-width: 150px;
		gap: 5px;
		color: var(--muted);
		font-size: 12px;
		font-weight: 700;
	}
	footer {
		display: flex;
		align-items: center;
		gap: 6px;
		margin-top: 28px;
		padding-top: 8px;
		border-top: 1px solid var(--line);
		color: var(--muted);
		font-size: 11px;
	}
	.modal-backdrop {
		position: fixed;
		z-index: 40;
		inset: 0;
		display: grid;
		place-items: center;
		padding: 18px;
		background: rgba(3, 8, 20, 0.68);
		animation: backdrop-in 180ms ease both;
	}
	@keyframes backdrop-in {
		from {
			opacity: 0;
		}
		to {
			opacity: 1;
		}
	}
	.modal {
		width: min(100%, 480px);
		max-height: min(90vh, 760px);
		overflow-y: auto;
		padding: 22px;
		border: 1px solid var(--line);
		border-radius: 20px;
		background: var(--card);
		box-shadow: 0 24px 80px rgba(0, 0, 0, 0.35);
		animation: modal-in 180ms cubic-bezier(0.22, 1, 0.36, 1) both;
	}
	@keyframes modal-in {
		from {
			opacity: 0;
			transform: scale(0.96) translateY(8px);
		}
		to {
			opacity: 1;
			transform: scale(1) translateY(0);
		}
	}
	.modal form,
	.modal label {
		display: grid;
		gap: 8px;
	}
	.form-error {
		color: var(--bad);
		font-size: 13px;
		font-weight: 700;
	}
	.modal form {
		gap: 14px;
		margin-top: 16px;
	}
	.modal label {
		color: var(--muted);
		font-size: 13px;
		font-weight: 700;
	}
	.modal .check-row {
		display: flex;
		align-items: center;
	}
	.check-row {
		display: flex;
		align-items: center;
		gap: 8px;
		color: var(--muted);
	}
	.check-row input[type='checkbox'] {
		width: auto;
		accent-color: var(--accent);
	}
	.modal input[type='checkbox'] {
		width: auto;
		accent-color: var(--accent);
	}
	.mention-chips {
		display: flex;
		flex-wrap: wrap;
		gap: 8px;
		margin-top: 10px;
	}
	.cd.attended {
		background: color-mix(in srgb, var(--ok) 16%, var(--card));
	}
	.cd:disabled {
		visibility: hidden;
	}
	.menu {
		display: none;
		margin-bottom: 12px;
	}
	.drawer-backdrop {
		display: none;
	}
	@media (max-width: 980px) {
		.portal aside {
			position: fixed;
			z-index: 20;
			left: -270px;
			width: 260px;
			transition: left 0.25s;
		}
		.portal aside.open {
			left: 0;
		}
		.drawer-backdrop {
			position: fixed;
			z-index: 19;
			inset: 0;
			display: block;
			border: 0;
			background: rgba(3, 8, 20, 0.56);
		}
		.portal main {
			width: 100%;
			margin-left: 0;
			padding-top: 18px;
		}
		.menu {
			display: inline-block;
		}
		.kpis {
			grid-template-columns: 1fr 1fr;
		}
		.kpi:nth-child(3) {
			border-left: 0;
		}
	}
	@media (max-width: 700px) {
		.two,
		.scorecard,
		.ledger-layout {
			grid-template-columns: 1fr;
		}
		.quick-links {
			grid-template-columns: 1fr;
		}
		.three {
			grid-template-columns: 1fr;
		}
		.kpi {
			padding: 14px;
		}
		.top {
			align-items: flex-start;
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.portal *,
		.portal *::before {
			transition: none !important;
			animation-duration: 0.01ms !important;
			animation-iteration-count: 1 !important;
		}
	}
</style>
