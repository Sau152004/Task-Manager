import { Menu } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Navbar({ onMenuClick }) {
  const { user } = useAuth();

  return (
    <header className="sticky top-0 z-20 flex items-center justify-between gap-3 border-b border-slate-200 bg-white px-4 py-3">
      <div className="flex items-center gap-3">
        <button
          onClick={onMenuClick}
          className="rounded-md border border-slate-200 p-2 text-slate-700 lg:hidden"
          aria-label="Open menu"
        >
          <Menu size={18} />
        </button>
        <div>
          <p className="text-sm font-semibold text-slate-900">Team Task Manager</p>
          <p className="text-xs text-slate-500">Projects, tasks, and progress</p>
        </div>
      </div>

      <div className="text-right">
        <p className="text-sm font-medium text-slate-900">{user?.name}</p>
        <p className="text-xs capitalize text-slate-500">{user?.role}</p>
      </div>
    </header>
  );
}
