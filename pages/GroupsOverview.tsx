
import React from 'react';
import { useTournament } from '../context/TournamentContext';
import { uz } from '../translations';
import { calculateStandings } from '../utils/scheduler';
import { Shield, Activity, Zap, Star } from 'lucide-react';
import { MatchStatus } from '../types';

export const GroupsOverview: React.FC = () => {
  const { state } = useTournament();
  const currentTournament = state.tournaments.find(t => t.id === state.currentTournamentId);

  if (!currentTournament) return <div className="p-8 text-center text-gray-500">{uz.not_found}</div>;

  return (
    <div className="space-y-8 animate-in fade-in duration-500 pb-20">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-gray-100 dark:border-gray-800 pb-6">
        <div>
          <h1 className="text-4xl font-black dark:text-white uppercase tracking-tighter italic-font">
            Guruhlar <span className="text-emerald-600 underline decoration-emerald-600/30">Monitoringi</span>
          </h1>
          <p className="text-gray-400 text-[10px] font-black uppercase tracking-[0.2em] mt-2 flex items-center">
            <Activity className="w-3 h-3 mr-2 text-emerald-500" /> Real-vaqt ko'rsatkichlari
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {currentTournament.groups.map((group) => {
          const groupMatches = currentTournament.matches.filter(m => m.groupName === group.name);
          const groupStandings = calculateStandings(groupMatches, group.teams);
          const playedCount = groupMatches.filter(m => m.status === MatchStatus.PLAYED).length;
          const progress = groupMatches.length > 0 ? (playedCount / groupMatches.length) * 100 : 0;

          return (
            <div key={group.id} className="bg-white dark:bg-gray-950 rounded-[2.5rem] border border-gray-100 dark:border-gray-800 shadow-xl overflow-hidden flex flex-col group/card hover:border-emerald-500/30 transition-all">
              <div className="p-6">
                <div className="flex justify-between items-center mb-6">
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 bg-emerald-600 rounded-2xl flex items-center justify-center shadow-lg shadow-emerald-200 dark:shadow-none">
                      <Shield className="w-5 h-5 text-white" />
                    </div>
                    <div>
                      <h2 className="text-2xl font-black dark:text-white uppercase tracking-tighter italic-font leading-none">{group.name}</h2>
                      <p className="text-[8px] font-black text-gray-400 uppercase tracking-widest mt-1">Guruh bosqichi</p>
                    </div>
                  </div>
                  <div className="bg-emerald-50 dark:bg-emerald-950/30 px-3 py-1.5 rounded-xl border border-emerald-100 dark:border-emerald-800/50">
                     <p className="text-[10px] font-black text-emerald-600">{Math.round(progress)}% TAYYOR</p>
                  </div>
                </div>

                <div className="space-y-1.5 mb-8">
                  <div className="flex items-center text-[8px] font-black text-gray-400 uppercase tracking-widest px-3 mb-2">
                    <span className="w-6 text-center">№</span>
                    <span className="flex-1 ml-3">JAMOA</span>
                    <span className="w-8 text-center">O'</span>
                    <span className="w-12 text-center text-emerald-600">OCHKO</span>
                  </div>
                  {groupStandings.map((entry, idx) => {
                    const team = currentTournament.teams.find(t => t.id === entry.teamId);
                    return (
                      <div key={entry.teamId} className="flex items-center bg-gray-50 dark:bg-gray-900/50 p-2.5 rounded-xl border border-transparent hover:border-emerald-500/20 transition-all">
                        <span className={`w-6 h-6 flex items-center justify-center rounded-lg text-[10px] font-black ${idx < 2 ? 'bg-emerald-600 text-white' : 'bg-gray-200 dark:bg-gray-800 text-gray-400'}`}>
                          {idx + 1}
                        </span>
                        <span className="flex-1 ml-3 font-black text-[11px] dark:text-gray-200 uppercase truncate tracking-tight">{team?.name}</span>
                        <span className="w-8 text-center text-[10px] font-bold text-gray-400 italic">{entry.played}</span>
                        <span className="w-12 text-center text-sm font-black dark:text-white italic-font">{entry.pts}</span>
                      </div>
                    );
                  })}
                </div>

                <div className="space-y-3">
                  <div className="flex items-center justify-between text-[9px] font-black text-gray-400 uppercase tracking-widest border-b border-gray-100 dark:border-gray-800 pb-2">
                    <div className="flex items-center">
                      <Zap className="w-3 h-3 text-amber-500 fill-amber-500 mr-2" />
                      <span>So'nggi natijalar</span>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 gap-2">
                    {groupMatches.filter(m => m.status === MatchStatus.PLAYED).slice(-2).map(m => {
                      const ht = currentTournament.teams.find(t => t.id === m.homeTeamId);
                      const at = currentTournament.teams.find(t => t.id === m.awayTeamId);
                      return (
                        <div key={m.id} className="flex items-center justify-between bg-white dark:bg-gray-950 border border-gray-50 dark:border-gray-900 p-2.5 rounded-xl shadow-sm">
                          <span className="flex-1 text-right truncate pr-2 text-[10px] font-black dark:text-gray-400 uppercase tracking-tight">{ht?.name}</span>
                          <span className="bg-gray-900 text-white dark:bg-emerald-600 px-3 py-1 rounded-lg min-w-[45px] text-center font-black text-xs">{m.homeScore}:{m.awayScore}</span>
                          <span className="flex-1 text-left truncate pl-2 text-[10px] font-black dark:text-gray-400 uppercase tracking-tight">{at?.name}</span>
                        </div>
                      );
                    })}
                    {groupMatches.filter(m => m.status === MatchStatus.PLAYED).length === 0 && (
                       <p className="text-center text-[9px] font-black text-gray-300 uppercase py-4">O'yinlar hali o'tkazilmagan</p>
                    )}
                  </div>
                </div>
              </div>
              
              <div className="mt-auto bg-gray-50 dark:bg-gray-900/50 p-5 border-t border-gray-100 dark:border-gray-800">
                <div className="w-full h-1.5 bg-gray-200 dark:bg-gray-800 rounded-full overflow-hidden">
                  <div className="h-full bg-emerald-600 shadow-[0_0_10px_rgba(16,185,129,0.5)] transition-all duration-1000" style={{ width: `${progress}%` }}></div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
