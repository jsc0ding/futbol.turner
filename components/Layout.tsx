
import React from 'react';
import { useTournament } from '../context/TournamentContext';
import { uz } from '../translations';
import { 
  LayoutDashboard, 
  Trophy, 
  Users, 
  Table2, 
  CalendarDays, 
  BarChart3, 
  Settings, 
  Menu,
  Moon,
  Sun,
  Layers,
  GitMerge
} from 'lucide-react';

const SidebarItem: React.FC<{ 
  icon: React.ReactNode; 
  label: string; 
  active?: boolean; 
  onClick: () => void;
  disabled?: boolean;
}> = ({ icon, label, active, onClick, disabled }) => (
  <button
    onClick={onClick}
    disabled={disabled}
    className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-all ${
      active 
        ? 'bg-emerald-600 text-white shadow-lg' 
        : 'text-gray-600 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-800'
    } ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
  >
    {icon}
    <span className="font-medium">{label}</span>
  </button>
);

export const Layout: React.FC<{ children: React.ReactNode; currentView: string; setView: (v: string) => void }> = ({ 
  children, 
  currentView, 
  setView 
}) => {
  const { state, setTheme } = useTournament();
  const currentTournament = state.tournaments.find(t => t.id === state.currentTournamentId);

  return (
    <div className={`min-h-screen flex ${state.theme === 'dark' ? 'dark bg-gray-900' : 'bg-gray-50'}`}>
      {/* Sidebar */}
      <aside className="w-72 bg-white dark:bg-gray-950 border-r border-gray-200 dark:border-gray-800 flex flex-col p-6 space-y-8 hidden md:flex">
        <div className="flex items-center space-x-2">
          <div className="p-2 bg-emerald-600 rounded-lg">
            <Trophy className="w-6 h-6 text-white" />
          </div>
          <h1 className="text-xl font-bold tracking-tight dark:text-white">LigaMaster</h1>
        </div>

        <nav className="flex-1 space-y-2">
          <SidebarItem 
            icon={<LayoutDashboard className="w-5 h-5" />} 
            label={uz.dashboard} 
            active={currentView === 'dashboard'} 
            onClick={() => setView('dashboard')} 
          />
          <SidebarItem 
            icon={<Trophy className="w-5 h-5" />} 
            label={uz.tournaments} 
            active={currentView === 'tournaments'} 
            onClick={() => setView('tournaments')} 
          />
          
          <div className="pt-4 pb-2">
            <p className="text-xs font-semibold text-gray-400 uppercase px-4">{uz.active_tournaments}</p>
          </div>

          <SidebarItem 
            icon={<Users className="w-5 h-5" />} 
            label={uz.teams} 
            active={currentView === 'teams'} 
            onClick={() => setView('teams')}
            disabled={!currentTournament}
          />
          <SidebarItem 
            icon={<Layers className="w-5 h-5" />} 
            label={uz.groups} 
            active={currentView === 'groups'} 
            onClick={() => setView('groups')}
            disabled={!currentTournament}
          />
          <SidebarItem 
            icon={<Table2 className="w-5 h-5" />} 
            label={uz.standings} 
            active={currentView === 'standings'} 
            onClick={() => setView('standings')}
            disabled={!currentTournament}
          />
          <SidebarItem 
            icon={<GitMerge className="w-5 h-5" />} 
            label={uz.playoffs} 
            active={currentView === 'playoffs'} 
            onClick={() => setView('playoffs')}
            disabled={!currentTournament}
          />
          <SidebarItem 
            icon={<CalendarDays className="w-5 h-5" />} 
            label={uz.matches} 
            active={currentView === 'matches'} 
            onClick={() => setView('matches')}
            disabled={!currentTournament}
          />
          <SidebarItem 
            icon={<BarChart3 className="w-5 h-5" />} 
            label={uz.stats} 
            active={currentView === 'stats'} 
            onClick={() => setView('stats')}
            disabled={!currentTournament}
          />
        </nav>

        <div className="pt-6 border-t border-gray-100 dark:border-gray-800 space-y-2">
          <button 
            onClick={() => setTheme(state.theme === 'light' ? 'dark' : 'light')}
            className="w-full flex items-center space-x-3 px-4 py-2 text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg"
          >
            {state.theme === 'light' ? <Moon className="w-5 h-5" /> : <Sun className="w-5 h-5" />}
            <span>{state.theme === 'light' ? 'Tungi rejim' : 'Kunduzgi rejim'}</span>
          </button>
          <SidebarItem 
            icon={<Settings className="w-5 h-5" />} 
            label={uz.settings} 
            active={currentView === 'settings'} 
            onClick={() => setView('settings')} 
          />
        </div>
      </aside>

      <main className="flex-1 flex flex-col min-h-0 overflow-hidden">
        <header className="h-16 bg-white dark:bg-gray-950 border-b border-gray-200 dark:border-gray-800 flex items-center justify-between px-8">
          <div className="flex items-center space-x-4">
            <Menu className="w-6 h-6 md:hidden dark:text-white" />
            <h2 className="text-lg font-semibold dark:text-white">
              {currentTournament ? currentTournament.name : uz.welcome}
            </h2>
          </div>
          <div className="flex items-center space-x-4">
             <div className="w-10 h-10 rounded-full bg-emerald-100 flex items-center justify-center border-2 border-emerald-500">
                <span className="text-emerald-700 font-bold">LM</span>
             </div>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto p-8 custom-scrollbar dark:bg-gray-900">
          {children}
        </div>
      </main>
    </div>
  );
};
