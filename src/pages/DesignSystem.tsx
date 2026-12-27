import { useEffect, useState } from 'react';
import { Building2, FileText, Home, Search, Users, Eye, EyeOff } from 'lucide-react';
import { api } from '../utils/api';
import {
  Badge,
  Card,
  CardHeader,
  Checkbox,
  DataTable,
  EmptyState,
  Field,
  Input,
  PageHeader,
  Pagination,
  Select,
  StatCard,
  Tabs,
  Textarea,
  Toolbar,
  type Column,
} from '../components/ui';
import PremiumButton from '../components/PremiumButton';

type TenantRow = {
  id: number;
  name: string;
  email: string;
  unit: string;
  rent: number;
  status: string;
};

const COLUMNS: Column<TenantRow>[] = [
  { key: 'name', header: 'Tenant', render: (row) => <span className="font-semibold">{row.name}</span>, sortValue: (row) => row.name },
  { key: 'email', header: 'Email', render: (row) => row.email || '—', sortValue: (row) => row.email },
  { key: 'rent', header: 'Monthly rent', render: (row) => `R ${row.rent.toLocaleString('en-ZA')}`, sortValue: (row) => row.rent },
  { key: 'status', header: 'Status', render: (row) => <Badge tone={row.status === 'active' ? 'success' : 'neutral'}>{row.status || 'unknown'}</Badge> },
];

type Counts = {
  properties: number | null;
  units: number | null;
  tenants: number | null;
  leases: number | null;
};

const countFrom = (result: PromiseSettledResult<unknown>, key: string): number | null => {
  if (result.status !== 'fulfilled') return null;
  const value = result.value as Record<string, unknown> | unknown[] | null;
  if (Array.isArray(value)) return value.length;
  if (value && typeof value === 'object' && Array.isArray((value as Record<string, unknown>)[key])) {
    return ((value as Record<string, unknown>)[key] as unknown[]).length;
  }
  return null;
};

export default function DesignSystem() {
  const [tab, setTab] = useState('overview');
  const [page, setPage] = useState(1);
  const [checked, setChecked] = useState(true);
  const [sample, setSample] = useState('');
  const [tenants, setTenants] = useState<TenantRow[]>([]);
  const [counts, setCounts] = useState<Counts>({ properties: null, units: null, tenants: null, leases: null });

  useEffect(() => {
    let active = true;
    const load = async () => {
      const [propertiesResult, unitsResult, tenantsResult, contractsResult] = await Promise.allSettled([
        api.getProperties(),
        api.getUnits(),
        api.getTenants(),
        api.getContracts(),
      ]);
      if (!active) return;
      setCounts({
        properties: countFrom(propertiesResult, 'properties'),
        units: countFrom(unitsResult, 'units'),
        tenants: countFrom(tenantsResult, 'tenants'),
        leases: countFrom(contractsResult, 'contracts'),
      });
      if (tenantsResult.status === 'fulfilled' && Array.isArray(tenantsResult.value)) {
        setTenants(
          (tenantsResult.value as Record<string, unknown>[]).map((row, index) => ({
            id: Number(row.id ?? row.legacy_id ?? index + 1),
            name: String(row.name ?? row.full_name ?? 'Tenant'),
            email: String(row.email ?? ''),
            unit: String(row.unit_number ?? row.unit ?? 'Unassigned'),
            rent: Number(row.monthly_rent ?? 0) || 0,
            status: String(row.status ?? 'unknown'),
          })),
        );
      }
    };
    void load();
    return () => { active = false; };
  }, []);

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Administration / Design System"
        title="Visual Language"
        description="Living reference for the shared components, tokens and interaction patterns used across Jump PropTech."
        actions={<Badge tone="gold" dot>Internal reference</Badge>}
      />

      <section className="space-y-4">
        <h3 className="font-display text-xl text-charcoal">Colour tokens (60-30-10 balance)</h3>
        <p className="text-sm text-gray-500 mb-4">
          • ~60% Neutral: ivory surface (#FAF7F2), off-white backgrounds
          • ~30% Secondary: card containers, muted panels
          • ~10% Accent: champagne gold (#C5A46D) for primary actions, active states, focus rings
        </p>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {[
            ['Ivory (surface-primary)', '#FAF7F2', '60%'],
            ['Charcoal (ink-primary)', '#171717', '—'],
            ['Gold (accent)', '#C5A46D', '10%'],
            ['Gold soft (accents)', '#EADD C8', '—'],
            ['Success', '#2F6B3A', '—'],
            ['Warning/Amber', '#B26A00', '—'],
            ['Danger/Error', '#B3261E', '—'],
          ].map(([label, colour, pct]) => (
            <Card key={label} className="overflow-hidden">
              <div className="h-16" style={{ background: colour }} />
              <div className="px-3 py-2">
                <p className="text-xs font-semibold text-charcoal">{label}</p>
                <p className="font-mono text-[10px] text-gray-500">{colour} <span className="text-green-500">{pct}</span></p>
              </div>
            </Card>
          ))}
        </div>
      </section>

      <section className="space-y-4">
        <h3 className="font-display text-xl text-charcoal">Typography & spacing grid</h3>
        <Card className="space-y-3 p-5">
          <p className="font-display text-3xl text-charcoal">Fraunces — Display / Headings</p>
          <p className="text-2xl text-charcoal">Inter — Section headings (16px+ body)</p>
          <p className="text-base text-gray-700">Body copy at 16px with 1.65 line height — comfortable reading</p>
          <p className="text-xs text-gray-500">Small metadata, captions and helper text</p>
          <div className="mt-4">
            <span className="me-2">--space-1: 0.25rem</span>
            <span className="me-2">--space-2: 0.5rem</span>
            <span className="me-2">--space-3: 0.75rem</span>
            <span className="me-2">--space-4: 1rem</span>
            <span className="me-2">--space-5: 1.25rem</span>
            <span className="me-2">--space-6: 1.5rem</span>
          </div>
        </Card>
      </section>

      <section className="space-y-4">
        <h3 className="font-display text-xl text-charcoal">Stat cards</h3>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard label="Properties" value={counts.properties ?? '—'} hint="Registered sites" icon={<Building2 size={18} />} />
          <StatCard label="Units" value={counts.units ?? '—'} hint="Registered units" tone="success" icon={<Home size={18} />} />
          <StatCard label="Tenants" value={counts.tenants ?? '—'} hint="Tenant accounts" tone="warning" icon={<Users size={18} />} />
          <StatCard label="Lease agreements" value={counts.leases ?? '—'} hint="Generated leases" tone="danger" icon={<FileText size={18} />} />
        </div>
      </section>

      <section className="space-y-4">
        <h3 className="font-display text-xl text-charcoal">Buttons & badges</h3>
        <Card className="flex flex-wrap items-center gap-3 p-5">
          <PremiumButton size="sm">Primary action</PremiumButton>
          <PremiumButton size="sm" variant="secondary">Secondary</PremiumButton>
          <PremiumButton size="sm" variant="ghost">Ghost</PremiumButton>
          <PremiumButton size="sm" variant="danger">Danger</PremiumButton>
          <div className="ml-auto flex flex-wrap gap-2">
            <Badge>Neutral</Badge><Badge tone="gold">Gold</Badge><Badge tone="success" dot>Active</Badge>
            <Badge tone="warning">Warning</Badge><Badge tone="danger">Overdue</Badge>
          </div>
        </Card>
      </section>

      <section className="space-y-4">
        <h3 className="font-display text-xl text-charcoal">Form controls</h3>
        <Card className="grid gap-4 p-5 sm:grid-cols-2">
          <Field label="Property" required><Input placeholder="Enter a property name" /></Field>
          <Field label="Lease type"><Select options={[{ value: 'fixed', label: 'Fixed-term' }, { value: 'monthly', label: 'Month-to-month' }]} /></Field>
          <Field label="Notes" hint="Operational notes only"><Textarea rows={2} value={sample} onChange={(event) => setSample(event.target.value)} placeholder="Add a note…" /></Field>
          <div className="sm:col-span-2">
            <Checkbox checked={checked} onChange={(event) => setChecked(event.target.checked)} label="Include deposit in this agreement" description="Adds deposit handling terms from the approved template." />
          </div>
        </Card>
      </section>

      <section className="space-y-4">
        <h3 className="font-display text-xl text-charcoal">Tabs, toolbar & pagination</h3>
        <Card>
          <Tabs
            value={tab}
            onChange={setTab}
            items={[
              { value: 'overview', label: 'Overview', icon: <Home size={15} /> },
              { value: 'tenants', label: 'Tenants', icon: <Users size={15} /> },
              { value: 'properties', label: 'Properties', icon: <Building2 size={15} /> },
            ]}
          />
          <div className="p-5">
            <Toolbar className="mb-4">
              <Input placeholder="Search records…" className="max-w-xs" />
              <PremiumButton size="sm" variant="secondary">Filter</PremiumButton>
            </Toolbar>
            <p className="text-sm text-gray-600">Active tab: <span className="font-semibold capitalize">{tab}</span></p>
            <Pagination page={page} pageSize={1} total={tenants.length} onPage={setPage} />
          </div>
        </Card>
      </section>

      <section className="space-y-4">
        <h3 className="font-display text-xl text-charcoal">Data table</h3>
        <Card>
          <CardHeader title="Tenant register" description="Live tenant accounts with sortable columns and consistent row density." />
          <div className="p-5">
            <DataTable
              columns={COLUMNS}
              rows={tenants}
              rowKey={(row) => row.id}
              emptyTitle="No tenants found"
              emptyDescription="Tenant accounts will appear here once they are added."
            />
          </div>
        </Card>
      </section>

      <section className="space-y-4">
        <h3 className="font-display text-xl text-charcoal">Empty state</h3>
        <Card>
          <EmptyState
            icon={<Eye size={22} />}
            title="Nothing to show yet"
            description="Empty states always tell the user what to do next, rather than showing a blank panel."
            action={<PremiumButton size="sm">Create first record</PremiumButton>}
          />
        </Card>
      </section>

      <section className="space-y-4">
        <h3 className="font-display text-xl text-charcoal">Interactive states (full lifecycle)</h3>
        <Card className="p-5">
          <h4 className="font-display text-lg text-charcoal mb-3">Button states</h4>
          <div className="grid grid-cols-2 gap-3">
            <div className="p-3 border rounded-md">
              <span className="font-medium text-sm text-gray-600">Default</span>
              <PremiumButton>Action</PremiumButton>
            </div>
            <div className="p-3 border rounded-md">
              <span className="font-medium text-sm text-gray-600">Hover</span>
              <PremiumButton variant="primary" className="hover:brightness-105">Action</PremiumButton>
            </div>
            <div className="p-3 border rounded-md">
              <span className="font-medium text-sm text-gray-600">Focus (gold ring)</span>
              <PremiumButton variant="primary" className="focus-visible:ring-2 focus-visible:ring-gold/40">Action</PremiumButton>
            </div>
            <div className="p-3 border rounded-md">
              <span className="font-medium text-sm text-gray-600">Active (scaled 0.98)</span>
              <PremiumButton className="active:scale-[0.98]">Action</PremiumButton>
            </div>
          </div>
          <h4 className="font-display text-lg text-charcoal mt-6">Input states</h4>
          <div className="grid grid-cols-2 gap-3 mt-3">
            <div className="p-3 border rounded-md">
              <span className="font-medium text-sm text-gray-600">Default</span>
              <Input placeholder="Default input" />
            </div>
            <div className="p-3 border rounded-md">
              <span className="font-medium text-sm text-gray-600">Focus</span>
              <Input placeholder="Focus input" />
            </div>
            <div className="p-3 border rounded-md">
              <span className="font-medium text-sm text-gray-600">Error</span>
              <Input placeholder="Error input" error="" />
            </div>
            <div className="p-3 border rounded-md">
              <span className="font-medium text-sm text-gray-600">Disabled</span>
              <Input placeholder="Disabled input" disabled />
            </div>
          </div>
        </Card>
      </section>
    </div>
  );
}