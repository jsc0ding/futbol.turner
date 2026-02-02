
import React from 'react';
import { useTournament } from '../context/TournamentContext';
import { uz } from '../translations';
import { Trophy, Users, Calendar, ChevronRight, Plus } from 'lucide-react';

const StatCard: React.FC<{ icon: React.ReactNode; label: string; value: string | number; color: string }> = ({
  icon, label, value, color
}) => (
  <div className="bg-white dark:bg-gray-950 p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-800 flex items-center space-x-4">
    <div className={`p-4 rounded-xl ${color}`}>
      {icon}
    </div>
    <div>
      <p className="text-sm text-gray-500 dark:text-gray-400 font-medium">{label}</p>
      <p className="text-2xl font-bold dark:text-white">{value}</p>
    </div>
  </div>
);

export const Dashboard: React.FC<{ setView: (v: string) => void }> = ({ setView }) => {
  const { state } = useTournament();
  const tournamentsCount = state.tournaments.length;
  const teamsCount = state.tournaments.reduce((acc, t) => acc + t.teams.length, 0);
  const matchesCount = state.tournaments.reduce((acc, t) => acc + t.matches.length, 0);

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold dark:text-white">{uz.welcome}!</h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1">Bugun qanday turnir rejalashtirilgan?</p>
        </div>
        <button 
          onClick={() => setView('tournaments')}
          className="flex items-center space-x-2 bg-emerald-600 hover:bg-emerald-700 text-white px-6 py-3 rounded-xl font-bold shadow-lg transition-all"
        >
          <Plus className="w-5 h-5" />
          <span>{uz.create_tournament}</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <StatCard 
          icon={<Trophy className="w-6 h-6 text-amber-600" />} 
          label={uz.tournaments} 
          value={tournamentsCount} 
          color="bg-amber-50 dark:bg-amber-950/30" 
        />
        <StatCard 
          icon={<Users className="w-6 h-6 text-emerald-600" />} 
          label={uz.teams} 
          value={teamsCount} 
          color="bg-emerald-50 dark:bg-emerald-950/30" 
        />
        <StatCard 
          icon={<Calendar className="w-6 h-6 text-blue-600" />} 
          label={uz.matches} 
          value={matchesCount} 
          color="bg-blue-50 dark:bg-blue-950/30" 
        />
      </div>

      <div className="bg-white dark:bg-gray-950 p-8 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-800">
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-xl font-bold dark:text-white">Oxirgi turnirlar</h3>
          <button onClick={() => setView('tournaments')} className="text-emerald-600 font-semibold flex items-center">
            Hammasini ko'rish <ChevronRight className="w-4 h-4 ml-1" />
          </button>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {state.tournaments.slice(0, 4).map(t => (
            <div 
              key={t.id} 
              onClick={() => setView('tournaments')}
              className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-900 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors cursor-pointer border border-transparent hover:border-emerald-200"
            >
              <div className="flex items-center space-x-4">
                <div className="w-12 h-12 bg-white dark:bg-gray-800 rounded-lg flex items-center justify-center shadow-sm">
                  <Trophy className="w-6 h-6 text-emerald-500" />
                </div>
                <div>
                  <h4 className="font-bold dark:text-white">{t.name}</h4>
                  <p className="text-sm text-gray-500">{t.teams.length} jamoa • {t.groups.length} guruh</p>
                </div>
              </div>
              <ChevronRight className="w-5 h-5 text-gray-300" />
            </div>
          ))}
          {state.tournaments.length === 0 && (
            <p className="col-span-2 text-center text-gray-400 py-10">Hozircha turnirlar yo'q. Yangi turnir yarating!</p>
          )}
        </div>
      </div>
    </div>
  );
};
