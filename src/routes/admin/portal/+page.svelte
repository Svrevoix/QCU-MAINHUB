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
	type Modal =
		| ''
		| 'unsaved'
		| 'email'
		| 'withdraw'
		| 'loan'
		| 'declare'
		| 'logout'
		| 'roster'
		| 'confirm'
		| 'committee'
		| 'department';
	type Payment = { date: string; amount: number; method: string; reference: string };
	type Member = {
		id: string;
		last: string;
		first: string;
		mi: string;
		suffix: string;
		role: string;
		status: 'Active' | 'Inactive' | 'Withdrawn';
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
	type Site = { name: string; site: boolean; floors: number };
	type Department = { name: string; building: string; level: number; label: string };
	type Seat = { id: string; role: string; took: string; ends?: string };
	type Committee = {
		code: string;
		name: string;
		tier: 'board' | 'oversight' | 'operational';
		role: string;
		desc: string;
		seats: Seat[];
		past: string[];
	};
	type DepartmentDraft = Department & {
		original: string | null;
		floors: number;
		site: boolean;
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
	let currentPassword = $state('');
	let newPassword = $state('');
	let confirmPassword = $state('');
	let passwordVisible = $state(false);
	let passwordError = $state('');
	let departmentQuery = $state('');
	let hideEmptyReports = $state(false);
	let reportGroup = $state('All');
	let reportDecisionPreview = $state(false);
	let committees = $state<Committee[]>([
		makeCommittee('AUD', 'Audit Committee', 'oversight', 'Audit committee'),
		makeCommittee('BOD', 'Board of Directors', 'board', 'Board of director'),
		makeCommittee('ELEC', 'Election Committee', 'oversight', 'Election committee'),
		makeCommittee('EDUC', 'Education Committee', 'operational', 'Education committee'),
		makeCommittee('MEDCON', 'Med-Con Committee', 'operational', 'Med-con committee'),
		makeCommittee('ETHICS', 'Ethics Committee', 'operational', 'Ethics committee'),
		makeCommittee('GAD', 'GAD Committee', 'operational', 'GAD committee'),
		makeCommittee('OTHER', 'Other Committee', 'operational', 'Other committee')
	]);
	let sites = $state<Site[]>([
		{ name: 'Bautista Bldg', site: false, floors: 6 },
		{ name: 'Admin', site: false, floors: 2 },
		{ name: 'SOIL', site: true, floors: 0 }
	]);
	let departments = $state<Department[]>(
		[
			['I.T', 'Bautista Bldg', 6],
			['ENGINEERING', 'Bautista Bldg', 5],
			['EDUC', 'Bautista Bldg', 4],
			['ENTREP', 'Bautista Bldg', 3],
			['BSA', 'Bautista Bldg', 2],
			['COOP', 'Bautista Bldg', 0],
			['REGISTRAR', 'Admin', 0],
			['FINANCE', 'Admin', 1],
			['HR', 'Admin', 2],
			['FARM', 'SOIL', 0]
		].map(([name, building, level]) => ({
			name: String(name),
			building: String(building),
			level: Number(level),
			label: ''
		}))
	);
	let rosterTitle = $state('');
	let rosterMembers = $state<Member[]>([]);
	let confirmText = $state('');
	let confirmAction = $state<(() => void) | null>(null);
	let committeeDraft = $state<Committee & { original: string | null }>({
		...makeCommittee('', '', 'operational', ''),
		original: null
	});
	let committeeStep = $state(1);
	let committeeError = $state('');
	let seatDraft = $state<Seat & { name: string }>({
		id: '',
		name: '',
		role: 'Member',
		took: new Date().toISOString().slice(0, 10)
	});
	let departmentDraft = $state<DepartmentDraft>({
		name: '',
		building: '',
		level: 0,
		label: '',
		original: null,
		floors: 1,
		site: false
	});
	let departmentError = $state('');
	let reportOpen = $state<Record<string, boolean>>({});
	let pickedReportSegments = $state<Record<string, string>>({});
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
	const psocMajors: [string, string, string[]][] = [
		[
			'1',
			'Managers',
			[
				'11 Senior government officials, legislators, and chief executives',
				'12 Administrative and commercial management roles',
				'13 Production and specialized service management roles',
				'14 Hospitality, retail, and other service management roles'
			]
		],
		[
			'2',
			'Professionals',
			[
				'21 Science and engineering specialists',
				'22 Healthcare professionals',
				'23 Educators and teaching professionals',
				'24 Business and administration specialists',
				'25 Information and communications technology (ICT) professionals',
				'26 Legal, social, and cultural specialists'
			]
		],
		[
			'3',
			'Technicians and Associate Professionals',
			[
				'31 Science and engineering associate technicians',
				'32 Healthcare associate technicians',
				'33 Business and administration associate professionals',
				'34 Legal, social, and cultural associate professionals',
				'35 ICT technicians'
			]
		],
		[
			'4',
			'Clerical Support Workers',
			[
				'41 General and keyboard office clerks',
				'42 Customer service clerks',
				'43 Numerical and material recording clerks',
				'44 Other clerical support staff'
			]
		],
		[
			'5',
			'Service and Sales Workers',
			[
				'51 Personal service workers',
				'52 Retail and sales workers',
				'53 Personal care workers',
				'54 Protective services personnel'
			]
		],
		[
			'6',
			'Skilled Agricultural, Forestry, and Fishery Workers',
			[
				'61 Market-oriented agricultural workers',
				'62 Market-oriented forestry, fishery, and hunting workers',
				'63 Subsistence farmers, fishers, and gatherers'
			]
		],
		[
			'7',
			'Craft and Related Trades Workers',
			[
				'71 Building and construction trades (excluding electricians)',
				'72 Metal, machinery, and related trades',
				'73 Handicraft and printing workers',
				'74 Electrical and electronics trades',
				'75 Food processing, woodworking, garment, and other craft trades'
			]
		],
		[
			'8',
			'Plant and Machine Operators, and Assemblers',
			[
				'81 Stationary plant and machine operators',
				'82 Assemblers',
				'83 Drivers and mobile plant operators'
			]
		],
		[
			'9',
			'Elementary Occupations',
			[
				'91 Cleaners and domestic helpers',
				'92 Agricultural, forestry, and fishery laborers',
				'93 Mining, construction, manufacturing, and transport laborers',
				'94 Food preparation assistants',
				'95 Street and related sales/service workers',
				'96 Refuse workers and other elementary laborers'
			]
		],
		[
			'0',
			'Armed Forces Occupations',
			[
				'01 Commissioned military officers',
				'02 Non-commissioned military officers',
				'03 Other armed forces ranks'
			]
		]
	];
	const psocJobMajors = [
		'managers',
		'professionals',
		'technicians and associate professionals',
		'clerical support workers',
		'service and sales workers',
		'skilled agricultural, forestry and fishery workers',
		'craft and related trades workers',
		'plant and machine operations, and assemblers',
		'elementary occupations',
		'armed forces occupations'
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

	function makeCommittee(
		code: string,
		name: string,
		tier: Committee['tier'],
		role: string
	): Committee {
		return { code, name, tier, role, desc: '', seats: [], past: [] };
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
	const seatMatches = $derived(
		!seatDraft.id && seatDraft.name.trim().length >= 2
			? activeMembers.filter((member) =>
					`${fullName(member)} ${member.id}`
						.toLowerCase()
						.includes(seatDraft.name.trim().toLowerCase())
				)
			: []
	);
	const currentMembers = $derived(members.filter((member) => member.status !== 'Withdrawn'));
	const organizationUpper = $derived(
		['AUD', 'BOD', 'ELEC']
			.map((code) => committees.find((committee) => committee.code === code))
			.concat(
				committees.filter(
					(committee) =>
						committee.tier !== 'operational' && !['AUD', 'BOD', 'ELEC'].includes(committee.code)
				)
			)
			.filter((committee): committee is Committee => !!committee)
	);
	const organizationLower = $derived(
		committees.filter((committee) => committee.tier === 'operational')
	);
	const organizationOfficers = $derived(
		['Secretary', 'Treasurer'].map((title) => {
			const ids = new Set(
				activeMembers.filter((member) => member.role === title).map((member) => member.id)
			);
			if (title === 'Secretary') {
				committees
					.find((committee) => committee.code === 'BOD')
					?.seats.filter((seat) => seat.role === 'Secretary')
					.forEach((seat) => ids.add(seat.id));
			}
			const roster = activeMembers.filter((member) => ids.has(member.id));
			return {
				title,
				roster,
				names: roster.length ? roster.map(fullName).join(', ') : '— Not assigned —'
			};
		})
	);
	const departmentSummary = $derived(
		`${sites.length} locations · ${departments.length} departments · ${departments.reduce((count, department) => count + departmentMemberList(department.name).length, 0)} members`
	);
	const unassignedMembers = $derived(currentMembers.filter((member) => !member.office));
	const reportPool = $derived(
		members.filter((member) => reportGroup === 'All' || member.group === reportGroup)
	);
	const committeeChartRows = $derived(
		committees.map((committee) => ({
			label: committee.name,
			count: committeePeople(committee).length
		}))
	);
	const reportSegments = $derived.by(() => {
		const palette = [
			'var(--blue)',
			'var(--accent)',
			'var(--ok)',
			'#8b7cf6',
			'var(--bad)',
			'var(--warn)',
			'var(--muted)'
		];
		const dimensions: [string, keyof Member][] = [
			['Gender', 'gender'],
			['Employment group', 'group'],
			['Civil status', 'civil'],
			['Employment status', 'employment'],
			['Membership class', 'role']
		];
		return dimensions.map(([title, key]) => {
			const counts = new Map<string, number>();
			currentMembers.forEach((member) => {
				const value = String(member[key] || '').trim();
				const label = value && value !== '—' ? value : 'Not recorded';
				counts.set(label, (counts.get(label) ?? 0) + 1);
			});
			const entries = [...counts.entries()];
			let offset = 0;
			const parts = entries.map(([label, count], index) => {
				const start = offset;
				offset += currentMembers.length ? (count / currentMembers.length) * 100 : 0;
				return {
					label,
					count,
					color: palette[index % palette.length],
					start,
					end: offset,
					percent: currentMembers.length ? Math.round((count / currentMembers.length) * 100) : 0
				};
			});
			const picked = parts.find((part) => part.label === pickedReportSegments[title]);
			const gradient = parts.length
				? `conic-gradient(${parts.map((part) => `${part.color} ${part.start}% ${part.end}%`).join(',')})`
				: 'var(--line)';
			return {
				title,
				gradient,
				center: picked ? `${picked.percent}%` : String(currentMembers.length),
				caption: picked?.label ?? 'Total',
				parts
			};
		});
	});

	const departmentsByBuilding = $derived.by(() => {
		const queryText = departmentQuery.trim().toLowerCase();
		const locations = [...sites, { name: '', site: true, floors: 0 }];
		return locations.flatMap((location) => {
			const all = departments.filter((department) => department.building === location.name);
			const buildingMatches = !queryText || location.name.toLowerCase().includes(queryText);
			const matching = all.filter(
				(department) => buildingMatches || department.name.toLowerCase().includes(queryText)
			);
			if (!matching.length && (!buildingMatches || !location.name)) return [];
			let floors: { label: string; departments: Department[] }[];
			if (location.site) {
				floors = [{ label: location.name ? 'Ground' : '—', departments: matching }];
			} else {
				const levels = new Set(matching.map((department) => department.level));
				if (!queryText) {
					for (let level = 0; level <= Math.min(location.floors, 40); level++) levels.add(level);
				}
				floors = [...levels]
					.sort((left, right) => right - left)
					.map((level) => {
						const floorDepartments = matching.filter((department) => department.level === level);
						const picked = floorDepartments[0];
						return {
							label: picked
								? departmentLevelName(picked)
								: departmentLevelName({ level, label: '' }),
							departments: floorDepartments
						};
					});
			}
			return [
				{
					name: location.name || 'No building',
					kind: !location.name
						? 'Not placed yet'
						: location.site
							? 'Open site'
							: `${location.floors} ${location.floors === 1 ? 'floor' : 'floors'} above ground`,
					floors
				}
			];
		});
	});
	const reportData = $derived.by(() => {
		const classify = (member: Member) => {
			if (member.role === 'Organization') return 'org';
			if (!member.occupation) return 'none';
			const match = /PSOC (\d{2})/.exec(member.occupation);
			if (match) return match[1];
			const index = psocJobMajors.indexOf(member.occupation.toLowerCase());
			return index < 0 ? 'legacy' : String((index + 1) % 10);
		};
		const tally = (test: (code: string) => boolean) => {
			const all = reportPool.filter((member) => test(classify(member)));
			const included = all.filter((member) => member.status !== 'Withdrawn');
			const men = included.filter((member) => member.gender === 'Male').length;
			const women = included.filter((member) => member.gender === 'Female').length;
			return [
				men,
				women,
				included.length - men - women,
				included.length,
				included.filter((member) => member.status === 'Inactive').length,
				all.length - included.length
			];
		};
		const keep = (cells: number[]) => !hideEmptyReports || !!cells[3] || !!cells[5];
		const rows: {
			key: string;
			name: string;
			code?: string;
			kind: 'major' | 'sub' | 'other';
			cells: number[];
			open: boolean;
		}[] = [];
		const shown: string[] = [];
		psocMajors.forEach(([code, name, subs]) => {
			const cells = tally((value) => value.length <= 2 && value.charAt(0) === code);
			if (!keep(cells)) return;
			shown.push(code);
			rows.push({
				key: code,
				name: `${code} — ${name}`,
				kind: 'major',
				cells,
				open: !!reportOpen[code]
			});
			if (reportOpen[code]) {
				subs.forEach((line) => {
					const subCode = line.slice(0, 2);
					const subCells = tally((value) => value === subCode);
					if (keep(subCells))
						rows.push({
							key: subCode,
							code: subCode,
							name: line.slice(3),
							kind: 'sub',
							cells: subCells,
							open: false
						});
				});
			}
		});
		const otherCategories = [
			['legacy', 'Legacy entries typed prior to PSOC list adoption (unclassified)'],
			['none', 'Members without a recorded occupation yet'],
			['org', 'Institutional/organizational members (no individual occupation)']
		];
		otherCategories.forEach(([key, name]) => {
			const cells = tally((value) => value === key);
			if (keep(cells)) rows.push({ key, name, kind: 'other', cells, open: false });
		});
		const totals = tally(() => true);
		const allOpen = shown.length > 0 && shown.every((key) => reportOpen[key]);
		const totalByMajor = psocMajors
			.map(([code, name]) => ({
				name,
				count: tally((value) => value.length <= 2 && value.charAt(0) === code)[3]
			}))
			.sort((left, right) => right.count - left.count);
		const age = (member: Member) => {
			if (!member.birthday) return null;
			const birth = new Date(`${member.birthday}T00:00:00`);
			if (Number.isNaN(birth.getTime())) return null;
			let value = new Date().getFullYear() - birth.getFullYear();
			if (
				new Date().getMonth() < birth.getMonth() ||
				(new Date().getMonth() === birth.getMonth() && new Date().getDate() < birth.getDate())
			)
				value--;
			return value;
		};
		const ageBrackets = [
			{ label: '18–25', min: 18, max: 25 },
			{ label: '26–35', min: 26, max: 35 },
			{ label: '36–45', min: 36, max: 45 },
			{ label: '46–55', min: 46, max: 55 },
			{ label: '56–64', min: 56, max: 64 },
			{ label: '65+', min: 65, max: 200 }
		].map(({ label, min, max }) => {
			const count = currentMembers.filter((member) => {
				const value = age(member);
				return value !== null && value >= min && value <= max;
			}).length;
			return {
				label,
				count,
				percent: currentMembers.length ? Math.round((count / currentMembers.length) * 100) : 0
			};
		});
		const maxChart = (counts: number[], min: number) => {
			const max = Math.max(min, ...counts);
			const step = Math.max(1, Math.ceil(max / 8));
			const end = Math.ceil(max / step) * step;
			return { end, ticks: Array.from({ length: end / step + 1 }, (_, index) => index * step) };
		};
		const ageScale = maxChart(
			ageBrackets.map((entry) => entry.count),
			4
		);
		const ageRows = ageBrackets.map((entry) => ({
			...entry,
			width: (entry.count / ageScale.end) * 100,
			text: `${entry.count} ${entry.count === 1 ? 'member' : 'members'} · ${entry.percent}%`
		}));
		const assignedIds = new Set(
			committeeChartRows.flatMap((entry) => {
				const committee = committees.find((item) => item.name === entry.label);
				return committee ? committeePeople(committee).map((member) => member.id) : [];
			})
		);
		const committeeCounts = [
			...committeeChartRows,
			{
				label: 'Unassigned',
				count: activeMembers.filter((member) => !assignedIds.has(member.id)).length
			}
		];
		const committeeScale = maxChart(
			committeeCounts.map((entry) => entry.count),
			8
		);
		const men = currentMembers.filter((member) => member.gender === 'Male').length;
		const women = currentMembers.filter((member) => member.gender === 'Female').length;
		return {
			rows,
			totals,
			allOpen,
			shown,
			major: totalByMajor[0],
			men,
			women,
			menPercent: currentMembers.length ? Math.round((men / currentMembers.length) * 100) : 0,
			womenPercent: currentMembers.length ? Math.round((women / currentMembers.length) * 100) : 0,
			ageRows,
			ageTicks: ageScale.ticks,
			ageSummary: ageBrackets.filter((entry) => entry.count),
			committeeRows: committeeCounts.map((entry) => ({
				...entry,
				width: (entry.count / committeeScale.end) * 100,
				text: `${entry.count} ${entry.count === 1 ? 'member' : 'members'} · ${currentMembers.length ? Math.round((entry.count / currentMembers.length) * 100) : 0}%`
			})),
			committeeTicks: committeeScale.ticks
		};
	});

	function loanBalance(loan: Loan) {
		return Math.max(
			0,
			loan.principal - loan.payments.reduce((sum, payment) => sum + payment.amount, 0)
		);
	}

	function committeeAuto(committee: Committee) {
		return activeMembers.filter(
			(member) =>
				member.role === committee.role && !committee.seats.some((seat) => seat.id === member.id)
		);
	}

	function committeePeople(committee: Committee) {
		const seated = committee.seats
			.map((seat) => members.find((member) => member.id === seat.id))
			.filter((member): member is Member => !!member && member.status === 'Active');
		return [...seated, ...committeeAuto(committee)];
	}

	function departmentLevelName(department: Pick<Department, 'level' | 'label'>) {
		return (
			department.label ||
			(department.level > 0
				? `${department.level}F`
				: department.level === 0
					? 'G'
					: `B${-department.level}`)
		);
	}

	function departmentMemberList(name: string) {
		return currentMembers.filter((member) => member.office.split(' - ')[0] === name);
	}

	function openRoster(title: string, roster: Member[]) {
		rosterTitle = title;
		rosterMembers = roster;
		modal = 'roster';
	}

	function askConfirmation(message: string, action: () => void) {
		confirmText = message;
		confirmAction = action;
		modal = 'confirm';
	}

	function openCommittee(committee?: Committee, step = 1) {
		committeeDraft = {
			...(committee
				? { ...committee, seats: [...committee.seats], past: [...committee.past] }
				: makeCommittee('', '', 'operational', '')),
			original: committee?.code ?? null
		};
		committeeStep = step;
		committeeError = '';
		seatDraft = { id: '', name: '', role: 'Member', took: today() };
		modal = 'committee';
	}

	function validateCommittee() {
		const name = committeeDraft.name.trim();
		const code = committeeDraft.code.trim();
		if (!name || !code) {
			committeeError = 'Enter a name and a code.';
			committeeStep = 1;
			return false;
		}
		const duplicate = committees.some(
			(committee) =>
				committee.code !== committeeDraft.original &&
				(committee.code.toLowerCase() === code.toLowerCase() ||
					committee.name.toLowerCase() === name.toLowerCase())
		);
		if (duplicate) {
			committeeError = 'That name or code is already used.';
			committeeStep = 1;
			return false;
		}
		return true;
	}

	function saveCommittee() {
		if (!validateCommittee()) return;
		const { original, ...record } = committeeDraft;
		record.name = record.name.trim();
		record.code = record.code.trim();
		record.role = record.role || record.name;
		committees = original
			? committees.map((committee) => (committee.code === original ? record : committee))
			: [...committees, record];
		modal = '';
		say('Committee saved (preview)');
	}

	function addCommitteeSeat() {
		if (!seatDraft.id) {
			committeeError = 'Search and pick a member.';
			return;
		}
		if (!seatDraft.took) {
			committeeError = 'Enter the date they took office.';
			return;
		}
		if (seatDraft.ends && seatDraft.ends < seatDraft.took) {
			committeeError = 'Term end cannot be before the start.';
			return;
		}
		if (committeeDraft.seats.some((seat) => seat.id === seatDraft.id)) {
			committeeError = 'That member is already on this committee.';
			return;
		}
		if (
			seatDraft.role === 'Chairperson' &&
			committeeDraft.seats.some((seat) => seat.role === 'Chairperson')
		) {
			committeeError = 'There is already a chairperson.';
			return;
		}
		const { name: _name, ...seat } = seatDraft;
		committeeDraft.seats = [...committeeDraft.seats, seat];
		seatDraft = { id: '', name: '', role: 'Member', took: seatDraft.took };
		committeeError = '';
	}

	function openDepartment(department?: Department) {
		const site = sites.find((item) => item.name === department?.building);
		departmentDraft = department
			? {
					...department,
					original: department.name,
					floors: site?.floors ?? 1,
					site: site?.site ?? false
				}
			: { name: '', building: '', level: 0, label: '', original: null, floors: 1, site: false };
		departmentError = '';
		modal = 'department';
	}

	function saveDepartment() {
		const name = departmentDraft.name.trim();
		const floors = Number(departmentDraft.floors);
		const level = Number(departmentDraft.level);
		if (!name) {
			departmentError = 'Enter a department name.';
			return;
		}
		if (name.includes(' - ')) {
			departmentError = 'Use a name without " - ".';
			return;
		}
		if (
			departments.some(
				(department) =>
					department.name !== departmentDraft.original &&
					department.name.toLowerCase() === name.toLowerCase()
			)
		) {
			departmentError = 'That department already exists.';
			return;
		}
		if (
			departmentDraft.building &&
			!departmentDraft.site &&
			(!Number.isInteger(floors) ||
				floors < 1 ||
				floors > 40 ||
				!Number.isInteger(level) ||
				level > floors ||
				level < -5)
		) {
			departmentError = 'Floors must be 1–40, and the level from -5 up to the number of floors.';
			return;
		}
		const saved: Department = {
			name,
			building: departmentDraft.building,
			level: departmentDraft.site || !departmentDraft.building ? 0 : level,
			label: departmentDraft.site ? '' : departmentDraft.label.trim()
		};
		departments = departmentDraft.original
			? departments.map((department) =>
					department.name === departmentDraft.original ? saved : department
				)
			: [...departments, saved];
		sites = sites.map((site) =>
			site.name === departmentDraft.building
				? {
						...site,
						site: departmentDraft.site,
						floors: departmentDraft.site ? site.floors : floors
					}
				: site
		);
		if (departmentDraft.original) {
			const oldPrefix = `${departmentDraft.original} - `;
			const newOffice = saved.building ? `${saved.name} - ${saved.building}` : saved.name;
			members = members.map((member) =>
				member.office === departmentDraft.original || member.office.startsWith(oldPrefix)
					? { ...member, office: newOffice }
					: member
			);
		}
		modal = '';
		say(departmentDraft.original ? 'Changes saved (preview)' : 'Department added (preview)');
	}

	function deleteDepartment() {
		const oldName = departmentDraft.original;
		if (!oldName) return;
		askConfirmation(
			`Are you sure you want to delete the "${oldName}" department? Its members become unassigned.`,
			() => {
				departments = departments.filter((department) => department.name !== oldName);
				members = members.map((member) =>
					member.office === oldName || member.office.startsWith(`${oldName} - `)
						? { ...member, office: '' }
						: member
				);
				modal = '';
				say('Department deleted (preview)');
			}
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
			declare: 'Declare Dividend Run',
			logout: 'Log out',
			roster: rosterTitle,
			confirm: 'Please confirm',
			committee: committeeDraft.original ? `Edit ${committeeDraft.name}` : 'Add Committee',
			department: departmentDraft.original ? 'Edit department' : 'Add department'
		}[modal as Exclude<Modal, ''>];
	}

	function closeModal() {
		modal = '';
	}

	function changePassword(event: SubmitEvent) {
		event.preventDefault();
		if (!currentPassword) {
			passwordError = 'Enter your current password.';
			return;
		}
		if (newPassword.length < 12) {
			passwordError = 'The new password needs at least 12 characters.';
			return;
		}
		if (newPassword === currentPassword) {
			passwordError = 'Choose a password different from the current one.';
			return;
		}
		if (newPassword !== confirmPassword) {
			passwordError = 'The new passwords do not match.';
			return;
		}
		currentPassword = '';
		newPassword = '';
		confirmPassword = '';
		passwordVisible = false;
		passwordError = '';
		say('Password changed (preview)');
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
						<button
							class="opt"
							type="button"
							onclick={() => {
								menu = false;
								modal = 'logout';
							}}
						>
							Logout
						</button>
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
	{:else if view === 'Organization'}
		<main class="wrap">
			<div class="row">
				<h1 class="h1">Organization</h1>
				<button type="button" class="btn" onclick={() => openCommittee()}>+ Add Committee</button>
			</div>
			<section class="card org-card">
				<div class="org-chart">
					<button
						type="button"
						class="node assembly"
						style="--committee-color:#8b7cf6"
						onclick={() => openRoster('General Assembly', activeMembers)}
					>
						<b>General Assembly</b>
						<hr />
						{activeMembers.length}
						{activeMembers.length === 1 ? 'member' : 'members'}
					</button>
					<div class="stem"></div>
					<div class="branch upper-branch">
						{#each organizationUpper as committee (committee.code)}
							{@const roster = committeePeople(committee)}
							<div>
								<button
									type="button"
									class="node"
									style={`--committee-color:${committee.tier === 'board' ? 'var(--blue)' : 'var(--warn)'}`}
									onclick={() => openCommittee(committee, 2)}
								>
									<b>{committee.name}</b>
									<hr />
									{roster.length
										? `${roster.length} ${roster.length === 1 ? 'member' : 'members'}`
										: 'No members yet'}{#each roster.slice(0, 3) as person}<span
											class="node-roster-name"
										>
											{fullName(person)}
										</span>{/each}
								</button>
							</div>
						{/each}
					</div>
					{#each organizationOfficers as officer (officer.title)}
						<div>
							<div class="stem"></div>
							<div class="officer-node">
								<button
									type="button"
									class="node"
									style="--committee-color:#8b7cf6"
									onclick={() =>
										officer.roster.length
											? openRoster(officer.title, officer.roster)
											: say(
													`${officer.title} is set through the Cooperative Role on the member form.`
												)}
								>
									<b>{officer.title}</b>
									<hr />
									{officer.names}
								</button>
							</div>
						</div>
					{/each}
					<div class="stem"></div>
					<div class="branch lower-branch">
						{#each organizationLower as committee (committee.code)}
							{@const roster = committeePeople(committee)}
							<div>
								<button
									type="button"
									class="node"
									style="--committee-color:var(--ok)"
									onclick={() => openCommittee(committee, 2)}
								>
									<b>{committee.name}</b>
									<hr />
									{roster.length
										? `${roster.length} ${roster.length === 1 ? 'member' : 'members'}`
										: 'No members yet'}{#each roster.slice(0, 3) as person}<span
											class="node-roster-name"
										>
											{fullName(person)}
										</span>{/each}
								</button>
							</div>
						{/each}
					</div>
				</div>
			</section>
			<p class="muted">
				Based on RA 9520 (Philippine Cooperative Code)<br />· Click any committee to manage members<br
				/>
				· Secretary and Treasurer are derived from BOD seats and each active member's Cooperative Role<br
				/>
				· Names come from committee seats and member roles
			</p>
			<section class="card">
				<div class="row start"><h2>All Committees</h2></div>
				{#each committees as committee (committee.code)}
					{@const roster = committeePeople(committee)}
					{@const chairSeat = committee.seats.find(
						(seat) => seat.role === 'Chairperson' && roster.some((person) => person.id === seat.id)
					)}
					{@const chair = chairSeat
						? members.find((person) => person.id === chairSeat.id)
						: undefined}
					{@const fromRole = committeeAuto(committee)}
					<div class="committee-row">
						<span
							class="committee-icon"
							style={`--committee-color:${committee.tier === 'board' ? 'var(--blue)' : committee.tier === 'oversight' ? 'var(--warn)' : 'var(--ok)'}`}
						>
							{committee.code}
						</span>
						<div class="person-main">
							<b>{committee.name}</b><span class="code">{committee.code}</span>
							<p class="muted">
								{chair ? `Chairperson: ${fullName(chair)}` : 'No chairperson assigned'} · {roster.length}
								{roster.length === 1 ? 'member' : 'members'}
							</p>
							<p class="muted">
								{fromRole.length
									? `From the member form: ${fromRole.map(fullName).join(', ')}`
									: ''}
							</p>
						</div>
						<button
							type="button"
							class="opt icon-button"
							aria-label={`Edit ${committee.name}`}
							onclick={() => openCommittee(committee, 1)}
						>
							Edit
						</button>
						<button
							type="button"
							class="opt danger"
							aria-label={`Delete ${committee.name}`}
							onclick={() =>
								askConfirmation(
									`Are you sure you want to delete the "${committee.name}" committee?`,
									() => {
										committees = committees.filter((item) => item.code !== committee.code);
										modal = '';
										say('Committee deleted (preview)');
									}
								)}
						>
							Delete
						</button>
					</div>
				{/each}
			</section>
		</main>
	{:else if view === 'Departments'}
		<main class="wrap">
			<div class="row">
				<h1 class="h1">Departments</h1>
				<button type="button" class="btn" onclick={() => openDepartment()}>+ Add Department</button>
			</div>
			<div class="row start search-row">
				<input
					class="in search-input"
					type="search"
					placeholder="Search departments or buildings"
					bind:value={departmentQuery}
				/>
				<b class="muted">{departmentSummary}</b>
			</div>
			<div class="wide department-grid">
				{#each departmentsByBuilding as building (building.name)}
					<section class="card">
						<h2>{building.name}</h2>
						<p class="muted building-kind">{building.kind}</p>
						{#each building.floors as floor (floor.label)}
							<div class="floor-row">
								<div class="slab">{floor.label}</div>
								<div class="wire"></div>
								<div class="floor-departments">
									{#each floor.departments as department (department.name)}
										{@const deptMembers = departmentMemberList(department.name)}
										<span class="department-pill">
											<button
												type="button"
												onclick={() => openRoster(department.name, deptMembers)}
											>
												{department.name}<svg
													width="15"
													height="15"
													viewBox="0 0 24 24"
													fill="none"
													stroke="currentColor"
													stroke-width="2"
													aria-hidden="true"
												>
													<circle cx="9" cy="8" r="3.5"></circle><path
														d="M3 20c0-8 12-8 12 0M16 5c4 0 4 6 0 6M18 14c3 1 3 4 3 6"
													></path>
												</svg>{deptMembers.length}
											</button><button
												type="button"
												aria-label={`Edit ${department.name}`}
												onclick={() => openDepartment(department)}
											>
												Edit
											</button>
										</span>
									{/each}
								</div>
							</div>
						{/each}
					</section>
				{/each}
			</div>
			{#if !departmentsByBuilding.length}<p class="muted centered">
					No departments or buildings match.
				</p>{/if}
			<button
				type="button"
				class="node unassigned"
				style="--committee-color:var(--muted)"
				onclick={() => openRoster('Unassigned', unassignedMembers)}
			>
				<b>Unassigned</b>
				<p class="muted">Members with no office</p>
				<span class="tag">
					{unassignedMembers.length}
					{unassignedMembers.length === 1 ? 'member' : 'members'}
				</span>
			</button>
		</main>
	{:else if view === 'Reports'}
		<main class="wrap">
			<div>
				<h1 class="h1">Reports</h1>
				<p class="muted">Member reports and PSOC demographics</p>
			</div>
			<div class="grid">
				{#each [['Total members', members.length, 'var(--blue)'], ['Active', activeMembers.length, 'var(--ok)'], ['Inactive', members.filter((member) => member.status === 'Inactive').length, 'var(--warn)'], ['Withdrawn', members.filter((member) => member.status === 'Withdrawn').length, 'var(--bad)']] as [label, value, color]}
					<div class="card report-kpi" style={`--report-color:${color}`}>
						<div class="label">{label}</div>
						<div class="big">{value}</div>
					</div>
				{/each}
			</div>
			<section class="card">
				<h2>Members by occupation (PSOC)</h2>
				<div
					class="gender-summary"
					role="img"
					aria-label={`${reportData.men} men and ${reportData.women} women`}
				>
					<span style={`width:${reportData.menPercent}%;background:var(--blue)`}></span>
					<span style={`width:${reportData.womenPercent}%;background:var(--accent)`}></span>
				</div>
				<div class="row">
					<span class="muted">
						<span class="blue-dot">●</span> Men {reportData.menPercent}% · {reportData.men} &nbsp;
						<span class="gold-dot">●</span>
						Women {reportData.womenPercent}% · {reportData.women}
					</span><span class="muted">
						{reportData.major?.count
							? `Top sector (${reportGroup}): ${reportData.major.name} (${reportData.major.count})`
							: 'No classified occupations'}
					</span>
				</div>
				<div class="row report-controls">
					<label class="row start filter-label">
						By employment group
						<select class="in report-select" bind:value={reportGroup}>
							<option>All</option><option>Faculty</option><option>Admin</option>
						</select>
					</label>
					<div class="row start">
						<button
							type="button"
							class="opt"
							onclick={() => say('Preview only — no report file was exported.')}
						>
							Export Report
						</button>
					</div>
					<div class="row start">
						<button
							type="button"
							class="opt"
							aria-pressed={hideEmptyReports}
							onclick={() => (hideEmptyReports = !hideEmptyReports)}
						>
							Hide empty categories: {hideEmptyReports ? 'On' : 'Off'}
						</button>
						<button
							type="button"
							class="opt"
							onclick={() => {
								reportOpen = reportData.allOpen
									? {}
									: Object.fromEntries(reportData.shown.map((key) => [key, true]));
							}}
						>
							{reportData.allOpen ? 'Collapse all' : 'Expand all'}
						</button>
					</div>
				</div>
				<div class="report-table">
					<table>
						<thead>
							<tr>
								<th>Occupation group</th><th class="num">Men</th><th class="num">Women</th><th
									class="num"
								>
									Not recorded
								</th><th class="num">Members</th><th class="num">Of whom inactive</th><th
									class="num"
								>
									Left the co-op (not counted)
								</th>
							</tr>
						</thead>
						<tbody>
							{#each reportData.rows as row (row.key)}
								<tr class:major-row={row.kind === 'major'}>
									<td>
										{#if row.kind === 'major'}
											<button
												type="button"
												class="tree"
												aria-expanded={row.open}
												onclick={() => (reportOpen[row.key] = !reportOpen[row.key])}
											>
												<span class:expanded={row.open} class="arrow">▸</span><span>
													{row.name}
												</span>
											</button>
										{:else if row.kind === 'sub'}
											<div class="tree sub">
												<span class="code">{row.code}</span><span>{row.name}</span>
											</div>
										{:else}
											<div class="tree sub"><span class="dot">•</span><span>{row.name}</span></div>
										{/if}
									</td>
									{#each row.cells as cell}<td
											class="num"
											style={`color:${cell ? 'var(--accent)' : 'var(--line)'};font-weight:${cell ? 800 : 400}`}
										>
											{cell}
										</td>{/each}
								</tr>
							{/each}
						</tbody>
						<tfoot>
							<tr>
								<td>Total</td>{#each reportData.totals as total}<td class="num">{total}</td>{/each}
							</tr>
						</tfoot>
					</table>
				</div>
			</section>
			<section class="card">
				<h2>Age distribution</h2>
				{#each reportData.ageRows as row}
					<div class="hrow" title={`${row.label}: ${row.count} members`}>
						<span class="name">{row.label}</span>
						<div class="track"><span class="hbar" style={`width:${row.width}%`}></span></div>
						<span class="val">{row.text}</span>
					</div>
				{/each}
				<div class="hrow">
					<span class="name"></span>
					<div class="chart-ticks">
						{#each reportData.ageTicks as tick}<span>{tick}</span>{/each}
					</div>
					<span class="val"></span>
				</div>
			</section>
			<div class="wide">
				{#each reportSegments.slice(0, 4) as segment (segment.title)}
					<section class="card centered">
						<h2>{segment.title}</h2>
						<div
							class="report-donut"
							role="img"
							aria-label={`${segment.title}: ${segment.caption}, ${segment.center}`}
							style={`background:${segment.gradient}`}
						>
							<div><b>{segment.center}</b><span class="muted">{segment.caption}</span></div>
						</div>
						<div class="row start report-legend">
							{#each segment.parts as part (part.label)}
								<button
									type="button"
									class="opt"
									aria-pressed={pickedReportSegments[segment.title] === part.label}
									onclick={() =>
										(pickedReportSegments[segment.title] =
											pickedReportSegments[segment.title] === part.label ? '' : part.label)}
									style="white-space:normal"
								>
									<span style={`color:${part.color}`}>●</span>{part.label}: {part.count} ({part.percent}%)
								</button>
							{/each}
						</div>
					</section>
				{/each}
			</div>
			<section class="card">
				<h2>Members by committee</h2>
				{#each reportData.committeeRows as row}
					<div class="hrow" title={`${row.label}: ${row.count} members`}>
						<span class="name">{row.label}</span>
						<div class="track chart-track">
							<div class="chart-grids">
								{#each reportData.committeeTicks as _}<span></span>{/each}
							</div>
							<span class="hbar" style={`width:${row.width}%`}></span>
						</div>
						<span class="val">{row.text}</span>
					</div>
				{/each}
				<div class="hrow">
					<span class="name"></span>
					<div class="chart-ticks">
						{#each reportData.committeeTicks as tick}<span>{tick}</span>{/each}
					</div>
					<span class="val"></span>
				</div>
			</section>
			<div class="wide">
				{#each reportSegments.slice(4) as segment (segment.title)}
					<section class="card centered">
						<h2>{segment.title}</h2>
						<div
							class="report-donut"
							role="img"
							aria-label={`${segment.title}: ${segment.caption}, ${segment.center}`}
							style={`background:${segment.gradient}`}
						>
							<div><b>{segment.center}</b><span class="muted">{segment.caption}</span></div>
						</div>
						<div class="row start report-legend">
							{#each segment.parts as part (part.label)}
								<button
									type="button"
									class="opt"
									aria-pressed={pickedReportSegments[segment.title] === part.label}
									onclick={() =>
										(pickedReportSegments[segment.title] =
											pickedReportSegments[segment.title] === part.label ? '' : part.label)}
									style="white-space:normal"
								>
									<span style={`color:${part.color}`}>●</span>{part.label}: {part.count} ({part.percent}%)
								</button>
							{/each}
						</div>
					</section>
				{/each}
				<section class="card">
					<h2>Age bracket summary</h2>
					{#each reportData.ageSummary as row}
						<div class="age-summary-row">
							<div class="row">
								<b>{row.label}</b><span class="muted">
									{row.count}
									{row.count === 1 ? 'member' : 'members'}
								</span>
							</div>
							<div class="age-summary-track">
								<span class="hbar" style={`width:${row.percent}%`}></span>
							</div>
						</div>
					{/each}
				</section>
			</div>
			<section class="card">
				<div class="row">
					<div class="row start"><h2>Decision activity</h2></div>
					<button
						type="button"
						class="opt"
						aria-pressed={reportDecisionPreview}
						onclick={() => (reportDecisionPreview = !reportDecisionPreview)}
					>
						Preview filled state
					</button>
				</div>
				{#if reportDecisionPreview}
					<div class="committee-row">
						<span class="tag status">✓ Approved</span>
						<div class="person-main">
							<b>Update member address</b>
							<p class="muted">Approved · 11/29/2026</p>
						</div>
					</div>
					<div class="committee-row">
						<span class="tag danger">✕ Rejected</span>
						<div class="person-main">
							<b>Change capital amount</b>
							<p class="muted">Rejected · 11/28/2026</p>
						</div>
					</div>
				{:else}
					<div class="decision-empty">
						<b>No decisions yet</b>
						<p class="muted">Approved and rejected requests will appear here.</p>
					</div>
				{/if}
			</section>
		</main>
	{:else if view === 'My account'}
		<main class="wrap account-wrap">
			<div>
				<h1 class="h1">My account</h1>
				<p class="muted">Signed in as {displayUser} (Staff)</p>
			</div>
			<form class="card account-form" onsubmit={changePassword}>
				<div>
					<h2>Change your password</h2>
					<p class="muted">
						Changes the password you sign in with. Any other place you are signed in is signed out;
						this one stays signed in.
					</p>
				</div>
				<label class="lab">
					Current password<input
						class="in"
						type={passwordVisible ? 'text' : 'password'}
						autocomplete="current-password"
						bind:value={currentPassword}
					/>
				</label>
				<label class="lab">
					New password<input
						class="in"
						type={passwordVisible ? 'text' : 'password'}
						autocomplete="new-password"
						bind:value={newPassword}
					/>
				</label>
				<p class="muted">At least 12 characters.</p>
				<label class="lab">
					Confirm new password<input
						class="in"
						type={passwordVisible ? 'text' : 'password'}
						autocomplete="new-password"
						bind:value={confirmPassword}
					/>
				</label>
				<button type="button" class="link" onclick={() => (passwordVisible = !passwordVisible)}>
					{passwordVisible ? 'Hide passwords' : 'Show passwords'}
				</button>
				<div class="error-text" role="alert">{passwordError}</div>
				<button type="submit" class="btn">Change password</button>
			</form>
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
				{#if modal === 'roster'}
					<p class="muted">
						{rosterMembers.length
							? `${rosterMembers.length} ${rosterMembers.length === 1 ? 'member' : 'members'}`
							: 'No members yet.'}
					</p>
					{#each rosterMembers as person (person.id)}
						<button
							type="button"
							class="person"
							onclick={() => {
								memberId = person.id;
								show('profile');
							}}
						>
							<span class="avatar">{initials(person)}</span><span class="person-main">
								<b>{fullName(person)}</b><span class="muted block">{person.id}</span>
							</span><b>›</b>
						</button>
					{/each}
				{:else if modal === 'confirm'}
					<p class="muted">{confirmText}</p>
					<div class="row end">
						<button class="opt" type="button" onclick={closeModal}>No</button>
						<button
							class="btn"
							type="button"
							onclick={() => {
								const action = confirmAction;
								confirmAction = null;
								action?.();
							}}
						>
							Yes
						</button>
					</div>
				{:else if modal === 'committee'}
					<div class="row start committee-steps">
						<button
							type="button"
							class="opt"
							aria-pressed={committeeStep === 1}
							onclick={() => {
								committeeStep = 1;
								committeeError = '';
							}}
						>
							1 · Committee Info
						</button>
						<span class="muted">→</span>
						<button
							type="button"
							class="opt"
							aria-pressed={committeeStep === 2}
							onclick={() => {
								if (validateCommittee()) {
									committeeStep = 2;
									committeeError = '';
								}
							}}
						>
							2 · Members
						</button>
					</div>
					{#if committeeStep === 1}
						<label class="lab">
							Committee name *<input class="in" bind:value={committeeDraft.name} />
						</label>
						<div class="form-grid">
							<label class="lab">
								Abbreviation code *<input
									class="in"
									value={committeeDraft.code}
									oninput={(event) =>
										(committeeDraft.code = event.currentTarget.value.toUpperCase().slice(0, 8))}
								/>
							</label>
							<label class="lab">
								Level<select class="in" bind:value={committeeDraft.tier}>
									<option value="operational">Operational committee</option><option
										value="oversight"
									>
										Oversight committee
									</option><option value="board">Board</option>
								</select>
							</label>
						</div>
						<label class="lab">
							Description (optional)<textarea class="in" rows="2" bind:value={committeeDraft.desc}
							></textarea>
						</label>
						<div class="error-text" role="alert">{committeeError}</div>
						<div class="row end">
							<button type="button" class="opt" onclick={closeModal}>Cancel</button><button
								type="button"
								class="btn"
								onclick={() => {
									if (validateCommittee()) {
										committeeStep = 2;
										committeeError = '';
									}
								}}
							>
								Next: Members →
							</button>
						</div>
					{:else}
						<div class="dash">
							<b>Add Member to Committee</b>
							<label class="lab">
								Member<input
									class="in"
									placeholder="Search by name or membership ID"
									bind:value={seatDraft.name}
									oninput={() => (seatDraft.id = '')}
								/>
							</label>
							<div class="row start">
								{#each seatMatches as person (person.id)}
									<button
										type="button"
										class="opt"
										onclick={() =>
											(seatDraft = { ...seatDraft, id: person.id, name: fullName(person) })}
									>
										{fullName(person)} · {person.id}
									</button>
								{/each}
							</div>
							<label class="lab">
								Role<select class="in" bind:value={seatDraft.role}>
									<option>Member</option><option>Chairperson</option><option>
										Vice chairperson
									</option><option>Secretary</option>
								</select>
							</label>
							<div class="form-grid">
								<label class="lab">
									Took office<input class="in" type="date" bind:value={seatDraft.took} />
								</label>
								<label class="lab">
									Term ends (optional)<input class="in" type="date" bind:value={seatDraft.ends} />
								</label>
							</div>
							<div class="error-text" role="alert">{committeeError}</div>
							<button type="button" class="btn" onclick={addCommitteeSeat}>
								+ Add to Committee
							</button>
						</div>
						<b>Committee Members ({committeeDraft.seats.length})</b>
						{#if !committeeDraft.seats.length}<div class="dash">
								<p class="muted centered">
									No one has been added to this committee yet. Add members above.
								</p>
							</div>{/if}
						{#each committeeDraft.seats as seat, index (seat.id)}
							{@const person = members.find((member) => member.id === seat.id)}
							<div class="committee-row">
								<div class="person-main">
									<b>{person ? fullName(person) : seat.id}</b>
									<p class="muted">
										{seat.role} · took office {seat.took}{seat.ends ? ` · ends ${seat.ends}` : ''}
									</p>
								</div>
								<button
									type="button"
									class="opt danger"
									onclick={() => {
										const name = person ? fullName(person) : seat.id;
										committeeDraft.seats = committeeDraft.seats.filter(
											(_, seatIndex) => seatIndex !== index
										);
										committeeDraft.past = [...committeeDraft.past, `${name} · ${seat.role}`];
									}}
								>
									Remove
								</button>
							</div>
						{/each}
						<div>
							<div class="label">
								By their Cooperative Role ({committeeAuto(committeeDraft).length})
							</div>
							{#each committeeAuto(committeeDraft) as person}<p class="muted">
									{fullName(person)}
								</p>{/each}
						</div>
						<div>
							<div class="label">Past members</div>
							{#each committeeDraft.past as past}<p class="muted">
									{past}
								</p>{/each}{#if !committeeDraft.past.length}<p class="muted">None.</p>{/if}
						</div>
						<div class="row">
							<button
								type="button"
								class="opt"
								onclick={() => {
									committeeStep = 1;
									committeeError = '';
								}}
							>
								← Edit Info
							</button><button type="button" class="btn" onclick={saveCommittee}>Done</button>
						</div>
					{/if}
				{:else if modal === 'department'}
					<label class="lab">
						Department name *<input
							class="in"
							placeholder="e.g. Human Resources"
							bind:value={departmentDraft.name}
						/>
					</label>
					<label class="lab">
						Building<select
							class="in"
							value={departmentDraft.building}
							onchange={(event) => {
								const building = event.currentTarget.value;
								const site = sites.find((item) => item.name === building);
								departmentDraft.building = building;
								departmentDraft.floors = site?.floors || 1;
								departmentDraft.site = site?.site ?? false;
							}}
						>
							<option value="">No building</option>{#each sites as site (site.name)}<option
									value={site.name}
								>
									{site.name}
								</option>{/each}
						</select>
					</label>
					{#if !departmentDraft.building}<p class="muted">
							Optional — leave blank for an office with no building yet.
						</p>{:else}
						<div class="row start">
							<button
								type="button"
								class="opt"
								aria-pressed={!departmentDraft.site}
								onclick={() => (departmentDraft.site = false)}
							>
								Building
							</button><button
								type="button"
								class="opt"
								aria-pressed={departmentDraft.site}
								onclick={() => (departmentDraft.site = true)}
							>
								Open site
							</button>
						</div>
						{#if !departmentDraft.site}
							<div class="form-grid">
								<label class="lab">
									Building floors<input
										class="in"
										type="number"
										min="1"
										max="40"
										bind:value={departmentDraft.floors}
									/>
								</label>
								<label class="lab">
									This office's level<input
										class="in"
										type="number"
										min="-5"
										bind:value={departmentDraft.level}
									/>
								</label>
							</div>
							<label class="lab">
								Level label (optional)<input
									class="in"
									placeholder="-F"
									maxlength="6"
									bind:value={departmentDraft.label}
								/>
							</label>
							<p class="muted">
								Level 0 is the ground floor, 1 and up are upper floors, and negative numbers are
								basement levels. A label such as UG or LG replaces the number.
							</p>
						{:else}<div class="dash">
								<p class="muted">Ground-level camp or farm — no floors to set.</p>
							</div>{/if}
					{/if}
					<div class="error-text" role="alert">{departmentError}</div>
					<div class="row">
						<div>
							{#if departmentDraft.original}<button
									type="button"
									class="opt danger"
									onclick={deleteDepartment}
								>
									Delete
								</button>{/if}
						</div>
						<div class="row start">
							<button type="button" class="opt" onclick={closeModal}>Cancel</button><button
								type="button"
								class="btn"
								onclick={saveDepartment}
							>
								{departmentDraft.original ? 'Save changes' : 'Add department'}
							</button>
						</div>
					</div>
				{:else if modal === 'logout'}
					<p class="muted">Are you sure you want to log out?</p>
					<div class="row end">
						<button class="opt" type="button" onclick={closeModal}>Cancel</button>
						<form method="POST" action="?/logout">
							<button class="btn" type="submit">Log out</button>
						</form>
					</div>
				{:else if modal === 'unsaved'}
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
		border-color: rgba(255, 255, 255, 0.14);
		background: #0f172a;
		color: #fff;
		animation: up 0.25s ease both;
	}
	.modal h2 {
		color: #fff;
		font-weight: 800;
	}
	.modal .lab {
		color: #e2e8f0;
		font-weight: 500;
	}
	.modal .muted {
		color: #cbd5e1;
	}
	.modal .in {
		border-color: rgba(255, 255, 255, 0.2);
		background: #111c33;
		color: #fff;
	}
	.modal .opt:not([aria-pressed='true']) {
		color: #e2e8f0;
	}
	.modal .error-text,
	.modal .danger {
		color: #fca5a5;
	}
	.modal .warning {
		border-color: #fca5a5;
		background: rgba(127, 29, 29, 0.3);
		color: #fca5a5;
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
	.org-card {
		overflow-x: auto;
	}
	.org-chart {
		min-width: 900px;
		text-align: center;
	}
	.assembly {
		max-width: 240px;
		margin: auto;
	}
	.node {
		width: 100%;
		padding: 12px;
		border: 1.5px solid var(--committee-color, #8b7cf6);
		border-top-width: 5px;
		border-radius: 14px;
		background: var(--bg2);
		color: var(--text);
		font:
			500 13px 'Plus Jakarta Sans',
			system-ui,
			sans-serif;
		cursor: pointer;
		transition:
			transform 0.2s,
			box-shadow 0.2s;
		animation: fade 0.5s ease both;
	}
	.node:hover {
		transform: translateY(-3px);
		box-shadow: 0 12px 26px rgba(0, 0, 0, 0.25);
	}
	.node hr {
		border: 0;
		border-top: 1px solid var(--line);
	}
	.node-roster-name {
		display: block;
		margin-top: 4px;
		color: var(--muted);
		font-size: 12px;
	}
	.officer-node {
		max-width: 240px;
		margin: auto;
	}
	.stem {
		width: 2px;
		height: 22px;
		margin: auto;
		background: var(--muted);
		opacity: 0.5;
	}
	.branch {
		display: grid;
		grid-auto-flow: column;
		grid-auto-columns: 1fr;
		align-items: start;
	}
	.branch > div {
		position: relative;
		padding: 22px 6px 0;
	}
	.branch > div::before {
		content: '';
		position: absolute;
		top: 0;
		left: 0;
		right: 0;
		border-top: 2px solid var(--muted);
		opacity: 0.5;
	}
	.branch > div:first-child::before {
		left: 50%;
	}
	.branch > div:last-child::before {
		right: 50%;
	}
	.branch > div::after {
		content: '';
		position: absolute;
		top: 0;
		left: calc(50% - 1px);
		height: 22px;
		border-left: 2px solid var(--muted);
		opacity: 0.5;
	}
	.lower-branch {
		grid-template-columns: repeat(5, minmax(140px, 1fr));
	}
	.committee-row {
		display: flex;
		align-items: center;
		gap: 12px;
		padding: 12px;
		margin-top: 10px;
		border: 1px solid var(--line);
		border-radius: 14px;
	}
	.committee-icon {
		width: 44px;
		height: 44px;
		display: inline-flex;
		align-items: center;
		justify-content: center;
		border: 1px solid var(--committee-color, var(--accent));
		border-radius: 12px;
		color: var(--committee-color, var(--accent));
		font-size: 11px;
		font-weight: 800;
	}
	.icon-button {
		padding: 0 12px;
	}
	.department-grid {
		align-items: start;
	}
	.floor-row {
		display: flex;
		align-items: center;
		min-height: 56px;
	}
	.building-kind {
		margin-bottom: 12px;
	}
	.slab {
		width: 86px;
		align-self: stretch;
		display: flex;
		align-items: center;
		justify-content: center;
		border: 1px solid var(--accent);
		border-bottom-width: 5px;
		background: var(--bg2);
		font-size: 12px;
		font-weight: 800;
	}
	.wire {
		width: 26px;
		border-top: 2px dashed var(--muted);
		opacity: 0.6;
	}
	.department-pill {
		display: inline-flex;
		align-items: center;
		border: 1.5px solid var(--line);
		border-radius: 999px;
		background: var(--bg2);
		overflow: hidden;
		transition: border-color 0.2s;
	}
	.department-pill:hover {
		border-color: var(--accent);
	}
	.department-pill button {
		min-height: 44px;
		padding: 0 12px;
		border: 0;
		background: transparent;
		color: var(--text);
		font-size: 12px;
		font-weight: 800;
		cursor: pointer;
		display: inline-flex;
		align-items: center;
		gap: 7px;
	}
	.department-pill button + button {
		border-left: 1px solid var(--line);
	}
	.department-pill svg {
		color: var(--accent);
	}
	.floor-departments {
		flex: 1;
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 8px;
		padding: 5px 0;
	}
	.floor-departments:empty {
		min-height: 12px;
	}
	.unassigned {
		max-width: 300px;
		align-self: flex-end;
		text-align: left;
	}
	.report-kpi {
		border-top: 4px solid var(--report-color);
	}
	.report-controls,
	.report-legend {
		justify-content: flex-start;
		margin: 14px 0;
	}
	.report-select {
		width: auto;
	}
	.report-table {
		max-height: 520px;
		overflow: auto;
		border: 1px solid var(--line);
		border-radius: 14px;
	}
	.report-table th,
	.report-table td {
		white-space: normal;
	}
	.report-table table {
		min-width: 860px;
	}
	.report-table thead th {
		position: sticky;
		top: 0;
		z-index: 2;
		background: var(--bg2);
	}
	.report-table tfoot td {
		position: sticky;
		bottom: 0;
		z-index: 2;
		background: var(--bg2);
		border-top: 2px solid var(--accent);
		border-bottom: 0;
		font-weight: 800;
	}
	.report-table th:first-child,
	.report-table td:first-child {
		width: 52%;
		min-width: 420px;
		text-align: left;
	}
	.report-table td {
		padding: 6px 10px;
	}
	.report-table .sub {
		font-weight: 800;
	}
	.gender-summary {
		display: flex;
		height: 14px;
		margin: 12px 0 6px;
		border-radius: 14px;
		overflow: hidden;
		background: var(--line);
	}
	.gender-summary span {
		transition: width 0.4s ease;
	}
	.tree {
		display: flex;
		align-items: flex-start;
		gap: 10px;
		width: 100%;
		line-height: 1.45;
		text-align: left;
	}
	button.tree {
		align-items: center;
		min-height: 36px;
		padding: 0;
		border: 0;
		background: transparent;
		color: var(--text);
		font-size: 14px;
		font-weight: 800;
		cursor: pointer;
	}
	.tree > span:last-child {
		flex: 1;
		min-width: 0;
	}
	.arrow {
		width: 12px;
		flex: 0 0 12px;
		color: #fbbf24;
		transition: transform 0.22s ease;
	}
	.arrow.expanded {
		transform: rotate(90deg);
	}
	.tree.sub {
		box-sizing: border-box;
		padding-left: 22px;
	}
	.code {
		display: inline-block;
		min-width: 30px;
		padding: 1px 6px;
		border: 1px solid var(--line);
		border-radius: 5px;
		color: var(--muted);
		font:
			700 11px/1.45 'JetBrains Mono',
			monospace;
		text-align: center;
	}
	.dot {
		width: 30px;
		flex: 0 0 30px;
		color: var(--muted);
		text-align: center;
	}
	.hrow {
		display: flex;
		align-items: center;
		gap: 10px;
		padding: 5px 0;
		font-size: 12px;
	}
	.hrow .name {
		width: 130px;
		flex: 0 0 130px;
		font-weight: 700;
	}
	.hrow .val {
		width: 130px;
		flex: 0 0 130px;
		color: var(--muted);
	}
	.track {
		position: relative;
		flex: 1;
		height: 24px;
		border-radius: 0 12px 12px 0;
		background-image: repeating-linear-gradient(to bottom, var(--line) 0 4px, transparent 4px 8px);
		background-size: 1px 100%;
		background-repeat: no-repeat;
	}
	.chart-track {
		background-image: none;
	}
	.chart-grids {
		position: absolute;
		inset: -5px 0;
		display: flex;
		justify-content: space-between;
		z-index: 1;
		pointer-events: none;
	}
	.chart-grids span {
		border-left: 1px dashed var(--line);
	}
	.chart-ticks {
		flex: 1;
		display: flex;
		justify-content: space-between;
		color: var(--muted);
		font-variant-numeric: tabular-nums;
	}
	.age-summary-row {
		padding: 9px 0;
	}
	.age-summary-track {
		height: 10px;
		margin-top: 5px;
		border-radius: 10px;
		overflow: hidden;
		background: var(--line);
	}
	.hbar {
		display: block;
		height: 100%;
		border-radius: 0 12px 12px 0;
		background: linear-gradient(90deg, #38bdf8, #3b6fe0, #7c6cf2);
		transform-origin: left;
		animation: growx 1s cubic-bezier(0.3, 1.4, 0.5, 1) both;
	}
	.hrow:hover .hbar {
		filter: brightness(1.2);
	}
	.report-donut {
		width: 160px;
		height: 160px;
		margin: 14px auto;
		border-radius: 50%;
		display: flex;
		align-items: center;
		justify-content: center;
		background: conic-gradient(var(--blue) 0 60%, var(--accent) 60% 100%);
		animation: spin-in 0.9s ease both;
	}
	.report-donut > div {
		width: 116px;
		height: 116px;
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		border-radius: 50%;
		background: var(--card);
	}
	.report-donut b {
		font-size: 28px;
	}
	.employment-donut {
		background: conic-gradient(var(--blue) 0 60%, var(--ok) 60% 100%);
	}
	.dash {
		display: flex;
		flex-direction: column;
		gap: 10px;
		padding: 14px;
		border: 1.5px dashed var(--line);
		border-radius: 16px;
	}
	.gold-dot {
		color: var(--accent);
	}
	.decision-empty {
		margin-top: 14px;
		padding: 34px;
		border: 1.5px dashed var(--line);
		border-radius: 16px;
		text-align: center;
	}
	.account-wrap {
		max-width: 620px;
	}
	.account-form {
		display: flex;
		flex-direction: column;
		gap: 14px;
	}
	@keyframes growx {
		from {
			transform: scaleX(0);
		}
		to {
			transform: scaleX(1);
		}
	}
	@keyframes spin-in {
		from {
			transform: rotate(-35deg) scale(0.88);
			opacity: 0;
		}
		to {
			transform: rotate(0) scale(1);
			opacity: 1;
		}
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
