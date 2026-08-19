import { NavLink, useNavigate } from 'react-router-dom';
import { Timer, LayoutDashboard, UserRound, LogOut, Leaf } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const links = [
  { to: '/', label: 'Timer', icon: Timer },
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/profile', label: 'Profile', icon: UserRound },
];

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  return (
    <header className="sticky top-0 z-40 w-full px-4 pt-4">
      <nav className="glass mx-auto flex max-w-5xl items-center justify-between rounded-2xl px-5 py-3">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-primary to-mint-dim">
            <Leaf size={16} className="text-ink" />
          </div>
          <span className="font-display text-lg tracking-tight text-mint">Grove</span>
        </div>

        <div className="flex items-center gap-1 rounded-full bg-white/5 p-1">
          {links.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              className={({ isActive }) =>
                `flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-sm font-medium transition-colors ${
                  isActive ? 'bg-primary/80 text-white' : 'text-mist hover:text-mint'
                }`
              }
            >
              <Icon size={15} />
              <span className="hidden sm:inline">{label}</span>
            </NavLink>
          ))}
        </div>

        <div className="flex items-center gap-3">
          <div
            className="flex h-8 w-8 items-center justify-center rounded-full text-xs font-semibold text-ink"
            style={{ backgroundColor: user?.avatarColor || '#2f674f' }}
            title={user?.name}
          >
            {user?.name?.[0]?.toUpperCase()}
          </div>
          <button
            onClick={() => {
              logout();
              navigate('/login');
            }}
            className="text-mist transition-colors hover:text-mint"
            title="Log out"
          >
            <LogOut size={17} />
          </button>
        </div>
      </nav>
    </header>
  );
}
