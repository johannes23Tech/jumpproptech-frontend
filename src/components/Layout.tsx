import { type ReactNode, useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { 
  LayoutDashboard, Building2, Key, Users, Wallet, LogOut, 
  FileText, MessageSquare, Wrench, CreditCard, UserCircle, 
  Download, ShieldAlert, ShieldCheck, MoreHorizontal, ClipboardList, DollarSign, FileSignature, Palette, BarChart3, ClipboardCheck, QrCode, Bell, Bot
} from 'lucide-react';
import InstallPWA from './InstallPWA';
import CommandPalette from './CommandPalette'; 
import { usePWAInstall } from '../utils/usePWAInstall';
import { effectiveStaffRole, hasPermission, isAdministratorUser, isSuperAdminUser, isTenantUser, roleLabel } from '../config/roles';

export default function Layout({ children }: { children: ReactNode }) {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isMoreOpen, setIsMoreOpen] = useState(false);
  const { promptInstall } = usePWAInstall();

  useEffect(() => {
    setIsMenuOpen(false);
    setIsMoreOpen(false);
  }, [location.pathname]);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const isTenant = isTenantUser(user);
  const isSuperAdmin = isSuperAdminUser(user);
  const isAdministrator = isAdministratorUser(user);

  // Super Admin: tech/sensitive Control Center only (no day-to-day ops).
  const superAdminNav = [
    { name: 'Control Center', path: '/control-center', icon: ShieldAlert },
    ...(hasPermission(user, 'staff.manage') ? [{ name: 'Staff', path: '/staff', icon: Users }] : []),
    { name: 'Security', path: '/security', icon: ShieldCheck },
  ];

  // Administrator: separate admin dashboard + operational/admin duties.
  const adminNav = [
    { name: 'Admin Dashboard', path: '/administrator', icon: LayoutDashboard },
    ...(hasPermission(user, 'properties.view') ? [{ name: 'Properties', path: '/properties', icon: Building2 }] : []),
    ...(hasPermission(user, 'units.view') ? [{ name: 'Units', path: '/units', icon: Key }] : []),
    ...(hasPermission(user, 'qr.manage') ? [{ name: 'Marketing QR', path: '/marketing-qr', icon: QrCode }] : []),
    ...(hasPermission(user, 'contracts.manage') ? [{ name: 'Contract Forms', path: '/contract-forms', icon: FileText }] : []),
    ...(hasPermission(user, 'payments.record_cash') ? [{ name: 'Card Machine Payment', path: '/card-machine-payment', icon: Wallet }] : []),
    ...(hasPermission(user, 'contracts.manage') ? [{ name: 'Contract Generator', path: '/contract-generator', icon: FileText }] : []),
    ...(hasPermission(user, 'notifications.view') ? [{ name: 'Notifications', path: '/notifications', icon: Bell }] : []),
    ...(hasPermission(user, 'applications.review') ? [{ name: 'ChatBot', path: '/chatbot', icon: Bot }] : []),
    ...(hasPermission(user, 'tenants.view') ? [{ name: 'Tenants', path: '/tenants', icon: Users }] : []),
    ...(hasPermission(user, 'applications.view') ? [{ name: 'Applications', path: '/applications', icon: ClipboardList }] : []),
    ...((hasPermission(user, 'leases.view') || hasPermission(user, 'deposits.view')) ? [{ name: 'Tenancy', path: '/tenancy', icon: FileText }] : []),
    ...(hasPermission(user, 'contracts.view') ? [{ name: 'Lease Agreements', path: '/contracts', icon: FileSignature }] : []),
    ...((hasPermission(user, 'payments.view') || hasPermission(user, 'arrears.view')) ? [{ name: 'Rent', path: '/rent', icon: Wallet }] : []),
    ...(hasPermission(user, 'maintenance.view') ? [{ name: 'Maintenance', path: '/maintenance', icon: Wrench }] : []),
    ...(hasPermission(user, 'budgets.view') ? [{ name: 'Budgets', path: '/budgets', icon: DollarSign }] : []),
    ...(hasPermission(user, 'reports.view') ? [{ name: 'Analytics', path: '/analytics', icon: BarChart3 }] : []),
    ...((hasPermission(user, 'messages.view') || hasPermission(user, 'flux.use')) ? [{ name: 'AI Assistant', path: '/messages', icon: MessageSquare }] : []),
    ...(hasPermission(user, 'staff.manage') ? [{ name: 'Staff', path: '/staff', icon: Users }] : []),
    { name: 'Governance', path: '/governance', icon: ClipboardCheck },
    { name: 'Design System', path: '/design-system', icon: Palette },
    { name: 'Security', path: '/security', icon: ShieldCheck },
  ];

  // Operational staff navigation: permission/role-filtered per staff role.
  const staffNav = [
    { name: 'Dashboard', path: '/manage', icon: LayoutDashboard },
    ...(hasPermission(user, 'properties.view') ? [{ name: 'Properties', path: '/properties', icon: Building2 }] : []),
    ...(hasPermission(user, 'units.view') ? [{ name: 'Units', path: '/units', icon: Key }] : []),
    ...(hasPermission(user, 'qr.manage') ? [{ name: 'Marketing QR', path: '/marketing-qr', icon: QrCode }] : []),
    ...(hasPermission(user, 'contracts.manage') ? [{ name: 'Contract Forms', path: '/contract-forms', icon: FileText }] : []),
    ...(hasPermission(user, 'payments.record_cash') ? [{ name: 'Card Machine Payment', path: '/card-machine-payment', icon: Wallet }] : []),
    ...(hasPermission(user, 'contracts.manage') ? [{ name: 'Contract Generator', path: '/contract-generator', icon: FileText }] : []),
    ...(hasPermission(user, 'notifications.view') ? [{ name: 'Notifications', path: '/notifications', icon: Bell }] : []),
    ...(hasPermission(user, 'applications.review') ? [{ name: 'ChatBot', path: '/chatbot', icon: Bot }] : []),
    ...(hasPermission(user, 'tenants.view') ? [{ name: 'Tenants', path: '/tenants', icon: Users }] : []),
    ...(hasPermission(user, 'applications.view') ? [{ name: 'Applications', path: '/applications', icon: ClipboardList }] : []),
    ...((hasPermission(user, 'leases.view') || hasPermission(user, 'deposits.view')) ? [{ name: 'Tenancy', path: '/tenancy', icon: FileText }] : []),
    ...(hasPermission(user, 'contracts.view') ? [{ name: 'Lease Agreements', path: '/contracts', icon: FileSignature }] : []),
    ...((hasPermission(user, 'payments.view') || hasPermission(user, 'arrears.view')) ? [{ name: 'Rent', path: '/rent', icon: Wallet }] : []),
    ...(hasPermission(user, 'maintenance.view') ? [{ name: 'Maintenance', path: '/maintenance', icon: Wrench }] : []),
    ...(hasPermission(user, 'budgets.view') ? [{ name: 'Budgets', path: '/budgets', icon: DollarSign }] : []),
    ...(hasPermission(user, 'reports.view') ? [{ name: 'Analytics', path: '/analytics', icon: BarChart3 }] : []),
    ...((hasPermission(user, 'messages.view') || hasPermission(user, 'flux.use')) ? [{ name: 'AI Assistant', path: '/messages', icon: MessageSquare }] : []),
    ...(hasPermission(user, 'staff.manage') ? [{ name: 'Staff', path: '/staff', icon: Users }] : []),
    { name: 'Security', path: '/security', icon: ShieldCheck },
  ];

  // Tenant Navigation
  const tenantNav = [
    { name: 'Home', path: '/tenant-dashboard', icon: LayoutDashboard },
    { name: 'Payments', path: '/payments', icon: CreditCard },
    { name: 'Maintenance', path: '/maintenance', icon: Wrench },
    { name: 'AI Assistant', path: '/messages', icon: MessageSquare },
    { name: 'Profile', path: '/profile', icon: UserCircle },
  ];

  const desktopTenantNav = [
    ...tenantNav.slice(0, 4),
    { name: 'Lease & Docs', path: '/documents', icon: FileText },
    ...tenantNav.slice(4),
    { name: 'Security', path: '/security', icon: ShieldCheck },
  ];

  const navItems = isTenant
    ? desktopTenantNav
    : isSuperAdmin
      ? superAdminNav
      : isAdministrator
        ? adminNav
        : staffNav;

  const role = effectiveStaffRole(user);
  const primaryMobilePaths = isTenant
    ? ['/tenant-dashboard', '/payments', '/maintenance', '/messages']
    : isSuperAdmin
      ? ['/control-center', '/staff', '/security']
      : isAdministrator
        ? ['/administrator', '/properties', '/tenants', '/maintenance']
        : role === 'finance_accountant'
          ? ['/manage', '/rent', '/budgets', '/messages']
          : role === 'maintenance_manager'
            ? ['/manage', '/maintenance', '/budgets', '/messages']
            : role === 'maintenance_technician'
              ? ['/manage', '/maintenance', '/messages', '/security']
              : role === 'reception_support'
                ? ['/manage', '/applications', '/tenants', '/messages']
                : role === 'auditor'
                  ? ['/manage', '/rent', '/maintenance', '/messages']
                  : ['/manage', '/properties', '/tenants', '/maintenance'];

  let mobileNavItems = navItems.filter(item => primaryMobilePaths.includes(item.path));
  if (mobileNavItems.length < 2) {
    mobileNavItems = navItems.slice(0, 4);
  }
  const mobilePathsSet = new Set(mobileNavItems.map(i => i.path));
  const moreNavItems = navItems.filter(item => !mobilePathsSet.has(item.path));
  if (!isTenant && !isSuperAdmin) {
    moreNavItems.push({ name: 'My Account', path: '/landlord-profile', icon: UserCircle });
  }

  const portalLabel = isTenant
    ? 'Tenant Portal'
    : isSuperAdmin
      ? 'Control Center'
      : isAdministrator
        ? 'Administration'
        : roleLabel(role || user?.staff_role || user?.role);

  return (
    <div className="flex min-h-screen bg-ivory">
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex flex-col w-64 bg-black text-ivory fixed inset-y-0 left-0 z-40 border-r border-gray-800">
        <div className="p-6 flex items-center gap-3 border-b border-gray-800">
          <div className="w-10 h-10 rounded-lg bg-gold flex items-center justify-center font-display font-bold text-black">JL</div>
          <div>
            <h1 className="font-display text-lg">Jump PropTech</h1>
            <p className="text-[9px] tracking-widest text-gold uppercase">
              {portalLabel}
            </p>
          </div>
        </div>
        <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = item.path === '/manage' || item.path === '/tenant-dashboard' || item.path === '/administrator' || item.path === '/control-center'
              ? location.pathname === item.path
              : location.pathname.startsWith(item.path);

            return (
              <Link key={item.name} to={item.path} className={`flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors ${isActive ? 'bg-gold/10 text-gold border-l-2 border-gold' : 'text-gray-400 hover:bg-gray-800 hover:text-ivory'}`}>
                <Icon size={18} /> {item.name}
              </Link>
            );
          })}
        </nav>
        <div className="p-4 border-t border-gray-800 space-y-1">
          <button
            type="button"
            onClick={promptInstall}
            className="flex items-center gap-3 text-sm text-gray-400 hover:text-gold w-full px-4 py-2 mt-2 transition-colors"
          >
            <Download size={18} /> Download App
          </button>
          <button onClick={handleLogout} className="flex items-center gap-3 text-sm text-gray-400 hover:text-danger w-full px-4 py-2 mt-1">
            <LogOut size={18} /> Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 min-w-0 md:ml-64 pb-20 md:pb-8 flex flex-col">
        <header className="sticky top-0 z-30 bg-ivory/90 backdrop-blur-md border-b border-gray-200 px-4 py-3 md:px-8 md:py-4 flex justify-between items-center">
          <h1 className="font-display text-xl md:text-2xl capitalize text-black">
            {location.pathname === '/manage' || location.pathname === '/tenant-dashboard' || location.pathname === '/administrator' || location.pathname === '/control-center'
              ? 'Dashboard'
              : location.pathname.replace('/', '').replace('-', ' ').split('/')[0]}
          </h1>
          <div className="flex items-center gap-3">
            <CommandPalette items={navItems} />

            {/* Avatar Dropdown Menu */}
            <div className="relative">
            <button
              type="button"
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              aria-label="Open account menu"
              aria-expanded={isMenuOpen}
              className="w-10 h-10 rounded-full bg-gold text-black flex items-center justify-center font-bold text-sm hover:opacity-90 transition-opacity"
            >
              {user?.full_name?.split(' ').map(n => n[0]).join('')}
            </button>

            {isMenuOpen && (
              <>
                {/* Click-away overlay */}
                <div className="fixed inset-0 z-40" onClick={() => setIsMenuOpen(false)} />
                
                {/* Dropdown Menu */}
                <div className="absolute right-0 top-12 mt-2 w-56 bg-white rounded-xl shadow-2xl border border-gray-200 z-50 overflow-hidden fade-in">
                  <div className="p-4 border-b border-gray-100 bg-gray-50">
                    <p className="font-bold text-black truncate">{user?.full_name}</p>
                    <p className="text-xs text-gray-500 capitalize">{roleLabel(user?.staff_role || user?.role)}</p>
                  </div>
                  <div className="p-2 space-y-1">
                    {isTenant ? (
                      <Link 
                        to="/profile" 
                        onClick={() => setIsMenuOpen(false)}
                        className="flex items-center gap-3 w-full p-2 text-sm font-medium text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
                      >
                        <UserCircle size={16} /> My Profile
                      </Link>
                    ) : !isSuperAdmin ? (
                      <Link 
                        to="/landlord-profile" 
                        onClick={() => setIsMenuOpen(false)}
                        className="flex items-center gap-3 w-full p-2 text-sm font-medium text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
                      >
                        <UserCircle size={16} /> My Account
                      </Link>
                    ) : null}
                    <Link
                      to="/security"
                      onClick={() => setIsMenuOpen(false)}
                      className="flex items-center gap-3 w-full p-2 text-sm font-medium text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
                    >
                      <ShieldCheck size={16} /> Security & 2FA
                    </Link>
                    <button 
                      onClick={() => { promptInstall(); setIsMenuOpen(false); }}
                      className="flex items-center gap-3 w-full p-2 text-sm font-medium text-gray-700 hover:bg-gray-100 rounded-lg transition-colors text-left"
                    >
                      <Download size={16} /> Install App
                    </button>
                    <button 
                      onClick={() => { handleLogout(); setIsMenuOpen(false); }}
                      className="flex items-center gap-3 w-full p-2 text-sm font-medium text-danger hover:bg-danger/10 rounded-lg transition-colors text-left"
                    >
                      <LogOut size={16} /> Sign Out
                    </button>
                  </div>
                </div>
              </>
            )}
            </div>
          </div>
        </header>
        
        <div className="p-4 md:p-8 max-w-6xl mx-auto w-full flex-1">
          {/* Mobile Install Banner */}
          <InstallPWA />
          {children}
        </div>
      </main>

      {/* Mobile Bottom Nav */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 bg-black border-t border-gray-800 z-40 pb-safe">
        <div className="flex justify-around items-center h-16">
          {mobileNavItems.map((item) => {
            const Icon = item.icon;
            const isActive = item.path === '/' 
              ? location.pathname === '/' 
              : location.pathname.startsWith(item.path);

            return (
              <Link key={item.name} to={item.path} className={`flex flex-col items-center justify-center w-full h-full space-y-1 ${isActive ? 'text-gold' : 'text-gray-500'}`}>
                <Icon size={20} />
                <span className="text-[10px] font-semibold">{item.name}</span>
              </Link>
            );
          })}
          <button
            type="button"
            onClick={() => setIsMoreOpen(open => !open)}
            aria-expanded={isMoreOpen}
            aria-label={isMoreOpen ? 'Close more navigation' : 'Open more navigation'}
            className={`flex flex-col items-center justify-center w-full h-full space-y-1 ${isMoreOpen ? 'text-gold' : 'text-gray-500'}`}
          >
            <MoreHorizontal size={20} />
            <span className="text-[10px] font-semibold">More</span>
          </button>
        </div>
      </nav>
      {isMoreOpen && (
        <>
          <button
            type="button"
            aria-label="Close more navigation"
            onClick={() => setIsMoreOpen(false)}
            className="md:hidden fixed inset-0 z-30 bg-black/30"
          />
          <nav aria-label="More navigation" className="md:hidden fixed bottom-20 right-3 z-40 w-64 rounded-2xl border border-gray-200 bg-white p-2 shadow-2xl">
            {moreNavItems.map(item => {
              const Icon = item.icon;
              const isActive = location.pathname.startsWith(item.path);
              return (
                <Link
                  key={item.name}
                  to={item.path}
                  onClick={() => setIsMoreOpen(false)}
                  className={`flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold ${isActive ? 'bg-gold/10 text-black' : 'text-gray-700 hover:bg-gray-100'}`}
                >
                  <Icon size={18} /> {item.name}
                </Link>
              );
            })}
          </nav>
        </>
      )}
    </div>
  );
}
