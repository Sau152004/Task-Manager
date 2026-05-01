// import { Outlet, NavLink, useNavigate } from 'react-router-dom';
// import { useAuth } from '../context/AuthContext';
// import { useState } from 'react';

// // import Sidebar from './Sidebar';
// // import Navbar from './Navbar';

// const NavItem = ({ to, icon, label }) => (
//   <NavLink
//     to={to}
//     className={({ isActive }) =>
//       `flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-medium transition-all duration-150 group ${
//         isActive
//           ? 'bg-acid text-ink-950 font-bold'
//           : 'text-ink-400 hover:text-ink-100 hover:bg-ink-800'
//       }`
//     }
//   >
//     <span className="text-lg">{icon}</span>
//     <span>{label}</span>
//   </NavLink>
// );

// export default function Layout() {
//   const { user, logout } = useAuth();
//   const navigate = useNavigate();
//   const [sidebarOpen, setSidebarOpen] = useState(false);

//   const handleLogout = () => {
//     logout();
//     navigate('/login');
//   };

//   const initials = user?.name?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) || '??';

//   return (
//     <div className="flex h-screen overflow-hidden">
//       {/* Mobile overlay */}
//       {sidebarOpen && (
//         <div
//           className="fixed inset-0 bg-black/60 z-20 lg:hidden"
//           onClick={() => setSidebarOpen(false)}
//         />
//       )}

//       {/* Sidebar */}
//       <aside className={`
//         fixed lg:static inset-y-0 left-0 z-30 w-64 flex flex-col
//         bg-ink-950 border-r border-ink-800 transition-transform duration-300
//         ${sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
//       `}>
//         {/* Logo */}
//         <div className="px-5 py-6 border-b border-ink-800">
//           <div className="flex items-center gap-3">
//             <div className="w-8 h-8 bg-acid rounded-lg flex items-center justify-center">
//               <span className="text-ink-950 font-black text-sm">T</span>
//             </div>
//             <div>
//               <p className="font-black text-ink-100 text-lg leading-none tracking-tight">TaskFlow</p>
//               <p className="text-ink-500 text-xs font-mono mt-0.5">Team Manager</p>
//             </div>
//           </div>
//         </div>

//         {/* Nav */}
//         <nav className="flex-1 px-3 py-5 space-y-1 overflow-y-auto">
//           <NavItem to="/dashboard" icon="⬡" label="Dashboard" />
//           <NavItem to="/projects" icon="◈" label="Projects" />
//         </nav>

//         {/* User */}
//         <div className="px-3 py-4 border-t border-ink-800">
//           <div className="flex items-center gap-3 px-3 py-2.5 rounded-lg bg-ink-900 mb-2">
//             <div className="w-8 h-8 bg-ink-700 rounded-lg flex items-center justify-center flex-shrink-0">
//               <span className="text-ink-200 font-bold text-xs font-mono">{initials}</span>
//             </div>
//             <div className="flex-1 min-w-0">
//               <p className="text-ink-100 text-sm font-semibold truncate">{user?.name}</p>
//               <p className="text-ink-500 text-xs font-mono truncate">
//                 <span className={`inline-block w-1.5 h-1.5 rounded-full mr-1 ${user?.role === 'admin' ? 'bg-acid' : 'bg-sky'}`} />
//                 {user?.role}
//               </p>
//             </div>
//           </div>
//           <button
//             onClick={handleLogout}
//             className="w-full text-left px-3 py-2 text-ink-500 hover:text-ember text-sm rounded-lg hover:bg-ember/5 transition-colors"
//           >
//             ↪ Sign out
//           </button>
//         </div>
//       </aside>

//       {/* Main */}
//       <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
//         {/* Mobile header */}
//         <header className="lg:hidden flex items-center gap-4 px-4 py-3 border-b border-ink-800 bg-ink-950">
//           <button
//             onClick={() => setSidebarOpen(true)}
//             className="text-ink-400 hover:text-ink-100 p-1"
//           >
//             ☰
//           </button>
//           <span className="font-black text-ink-100">TaskFlow</span>
//         </header>

//         <main className="flex-1 overflow-y-auto p-6 lg:p-8">
//           <Outlet />
//         </main>
//       </div>
//     </div>
//   );
// }






import { Outlet } from 'react-router-dom';
import { useState } from 'react';

import Sidebar from './Sidebar';
import Navbar from './Navbar';

export default function Layout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="flex h-screen overflow-hidden bg-slate-50">

      {/* Sidebar */}
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      {/* Main */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        
        {/* Navbar */}
        <Navbar onMenuClick={() => setSidebarOpen(true)} />

        {/* Content */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
