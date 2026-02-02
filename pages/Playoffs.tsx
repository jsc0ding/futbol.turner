
import React, { useState } from 'react';
import { useTournament } from '../context/TournamentContext';
import { uz } from '../translations';
import { Trophy, GitMerge, Plus, Calendar, Clock, Trash2, CheckCircle2, ChevronRight } from 'lucide-react';
import { MatchStatus, Match } from '../types';

export const Playoffs: React.FC = () => {
  const { state, addMatch, updateMatch, deleteMatch } = useTournament();
  const currentTournament = state.tournaments.find(t => t.id === state.currentTournamentId);
  
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingMatchId, setEditingMatchId] = useState<string | null>(null);
  const [scores, setScores] = useState({ home: 0, away: 0 });
  const [newMatch, setNewMatch] = useState({
    homeTeamId: '',
    awayTeamId: '',
    roundName: uz.playoff_round_16,
    date: new Date().toISOString().split('T')[0],
    time: '20:00'
  });

  if (!currentTournament) return <div className="p-8 text-center text-gray-500">{uz.not_found}</div>;

  const formatDate = (dateStr: string) => {
    if (!dateStr) return '';
    const [year, month, day] = dateStr.split('-');
    return `${day}.${month}.${year}`;
  };

  const playoffMatches = currentTournament.matches.filter(m => m.isPlayoff);
  const rounds = [uz.playoff_round_16, uz.playoff_quarter, uz.playoff_semi, uz.playoff_final];

  const handleCreatePlayoffMatch = () => {
    if (!newMatch.homeTeamId || !newMatch.awayTeamId) return;

    const match: Match = {
      id: crypto.randomUUID(),
      homeTeamId: newMatch.homeTeamId,
      awayTeamId: newMatch.awayTeamId,
      round: 99,
      date: newMatch.date,
      time: newMatch.time,
      status: MatchStatus.PENDING,
      isPlayoff: true,
      playoffRoundName: newMatch.roundName
    };
    addMatch(currentTournament.id, match);
    setShowAddModal(false);
  };

  const handleSaveScore = (matchId: string) => {
    const match = playoffMatches.find(m => m.id === matchId);
    if (!match) return;
    
    updateMatch(currentTournament.id, {
      ...match,
      homeScore: scores.home,
      awayScore: scores.away,
      status: MatchStatus.PLAYED
    });
    setEditingMatchId(null);
  };

  const MatchCard: React.FC<{ match: Match }> = ({ match }) => {
    const ht = currentTournament.teams.find(t => t.id === match.homeTeamId);
    const at = currentTournament.teams.find(t => t.id === match.awayTeamId);
    const isPlayed = match.status === MatchStatus.PLAYED;
    const isEditing = editingMatchId === match.id;

    return (
      <div className="bg-white dark:bg-gray-950 p-6 rounded-[2.5rem] border border-gray-100 dark:border-gray-800 shadow-xl hover:shadow-emerald-500/10 transition-all w-full max-w-[280px] group border-l-8 border-l-emerald-600">
        <div className="flex justify-between items-center mb-4 text-[9px] font-black text-gray-400 uppercase tracking-widest">
           <div className="flex items-center space-x-2">
             <Calendar className="w-3 h-3 text-emerald-500" />
             <span>{formatDate(match.date)}</span>
             <span>•</span>
             <Clock className="w-3 h-3 text-blue-500" />
             <span>{match.time}</span>
           </div>
           <button onClick={() => deleteMatch(currentTournament.id, match.id)} className="text-gray-200 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-all">
             <Trash2 className="w-4 h-4" />
           </button>
        </div>

        <div className="space-y-2 mb-4">
           <div className={`flex items-center justify-between px-4 py-3 rounded-2xl ${isPlayed && (match.homeScore || 0) > (match.awayScore || 0) ? 'bg-emerald-600 text-white shadow-lg' : 'bg-gray-50 dark:bg-gray-900/50'}`}>
              <span className={`font-black text-[11px] uppercase truncate pr-2 ${isPlayed && (match.homeScore || 0) > (match.awayScore || 0) ? 'text-white' : 'dark:text-white'}`}>{ht?.name || '???'}</span>
              {isEditing ? (
                <input type="number" value={scores.home} onChange={e => setScores({...scores, home: parseInt(e.target.value) || 0})} className="w-10 h-8 text-center bg-white dark:bg-gray-800 rounded-xl border border-emerald-500 font-black text-xs text-gray-900 dark:text-white" />
              ) : (
                <span className={`font-black text-sm ${isPlayed ? '' : 'text-gray-300'}`}>{isPlayed ? match.homeScore : '-'}</span>
              )}
           </div>

           <div className={`flex items-center justify-between px-4 py-3 rounded-2xl ${isPlayed && (match.awayScore || 0) > (match.homeScore || 0) ? 'bg-emerald-600 text-white shadow-lg' : 'bg-gray-50 dark:bg-gray-900/50'}`}>
              <span className={`font-black text-[11px] uppercase truncate pr-2 ${isPlayed && (match.awayScore || 0) > (match.homeScore || 0) ? 'text-white' : 'dark:text-white'}`}>{at?.name || '???'}</span>
              {isEditing ? (
                <input type="number" value={scores.away} onChange={e => setScores({...scores, away: parseInt(e.target.value) || 0})} className="w-10 h-8 text-center bg-white dark:bg-gray-800 rounded-xl border border-emerald-500 font-black text-xs text-gray-900 dark:text-white" />
              ) : (
                <span className={`font-black text-sm ${isPlayed ? '' : 'text-gray-300'}`}>{isPlayed ? match.awayScore : '-'}</span>
              )}
           </div>
        </div>

        <div className="flex justify-center pt-3 border-t border-gray-50 dark:border-gray-900">
          {isEditing ? (
            <button onClick={() => handleSaveScore(match.id)} className="text-emerald-600 font-black text-[10px] uppercase tracking-widest flex items-center hover:scale-105 transition-transform">
              <CheckCircle2 className="w-4 h-4 mr-1.5" /> Saqlash
            </button>
          ) : (
            <button onClick={() => {setEditingMatchId(match.id); setScores({home: match.homeScore || 0, away: match.awayScore || 0})}} className="text-gray-400 hover:text-emerald-600 text-[10px] font-black uppercase tracking-widest transition-colors flex items-center">
              Natijani Kiritish
            </button>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-12 animate-in fade-in duration-500 pb-24">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white dark:bg-gray-950 p-8 rounded-[3rem] border border-gray-100 dark:border-gray-800 shadow-sm">
        <div>
          <h1 className="text-4xl font-black dark:text-white uppercase tracking-tighter italic-font leading-none">{uz.playoffs}</h1>
          <p className="text-gray-400 text-[11px] font-black uppercase tracking-widest mt-2">Turnirning Hal qiluvchi Bosqichi</p>
        </div>
        <button 
          onClick={() => setShowAddModal(true)}
          className="bg-emerald-600 hover:bg-emerald-700 text-white px-8 py-4 rounded-[1.5rem] text-[11px] font-black uppercase tracking-[0.2em] shadow-xl shadow-emerald-200 dark:shadow-none transition-all flex items-center space-x-3 active:scale-95"
        >
          <Plus className="w-5 h-5" />
          <span>O'yin Qo'shish</span>
        </button>
      </div>

      <div className="overflow-x-auto pb-10 custom-scrollbar">
        <div className="min-w-[1200px] flex justify-between gap-10 p-4">
          {rounds.map((roundName) => (
            <div key={roundName} className="flex-1 space-y-10">
              <div className="text-center sticky top-0 bg-[#F8FAFC] dark:bg-gray-900 py-4 z-10">
                <div className="inline-flex items-center px-6 py-2.5 bg-gray-900 dark:bg-emerald-600 text-white text-[11px] font-black uppercase tracking-[0.3em] rounded-full shadow-2xl">
                  {roundName}
                </div>
              </div>

              <div className="flex flex-col justify-around min-h-[500px] space-y-10 py-6 relative">
                {playoffMatches.filter(m => m.playoffRoundName === roundName).map(match => (
                  <div key={match.id} className="flex items-center justify-center">
                     <MatchCard match={match} />
                  </div>
                ))}
                {playoffMatches.filter(m => m.playoffRoundName === roundName).length === 0 && (
                  <div className="text-center py-20 border-2 border-dashed border-gray-100 dark:border-gray-800 rounded-[3rem] opacity-30 flex flex-col items-center">
                    <Trophy className="w-10 h-10 mb-2 opacity-10" />
                    <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Kutilmoqda</p>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {showAddModal && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-xl flex items-center justify-center z-[100] p-4">
          <div className="bg-white dark:bg-gray-950 w-full max-w-lg p-10 rounded-[4rem] shadow-2xl animate-in zoom-in duration-300">
            <h3 className="text-3xl font-black dark:text-white uppercase mb-10 italic-font">Pley-off Uchrashuvi</h3>
            <div className="space-y-8">
              <div className="grid grid-cols-2 gap-4">
                 {rounds.map(r => (
                   <button 
                     key={r} 
                     onClick={() => setNewMatch({...newMatch, roundName: r})}
                     className={`py-4 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all border-2 ${newMatch.roundName === r ? 'bg-emerald-600 border-emerald-600 text-white shadow-xl' : 'bg-gray-50 dark:bg-gray-900 border-gray-100 dark:border-gray-800 text-gray-400 hover:border-emerald-500/50'}`}
                   >
                     {r}
                   </button>
                 ))}
              </div>
              <div className="grid grid-cols-2 gap-5">
                <select value={newMatch.homeTeamId} onChange={e => setNewMatch({...newMatch, homeTeamId: e.target.value})} className="px-6 py-4 rounded-2xl border-2 border-gray-50 dark:bg-gray-900 dark:border-gray-800 dark:text-white font-bold text-sm outline-none focus:border-emerald-500">
                  <option value="">1-Jamoa</option>
                  {currentTournament.teams.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
                </select>
                <select value={newMatch.awayTeamId} onChange={e => setNewMatch({...newMatch, awayTeamId: e.target.value})} className="px-6 py-4 rounded-2xl border-2 border-gray-50 dark:bg-gray-900 dark:border-gray-800 dark:text-white font-bold text-sm outline-none focus:border-emerald-500">
                  <option value="">2-Jamoa</option>
                  {currentTournament.teams.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-5">
                <input type="date" value={newMatch.date} onChange={e => setNewMatch({...newMatch, date: e.target.value})} className="px-6 py-4 rounded-2xl border-2 border-gray-50 dark:bg-gray-900 dark:border-gray-800 dark:text-white font-bold text-sm outline-none focus:border-emerald-500" />
                <input type="time" value={newMatch.time} onChange={e => setNewMatch({...newMatch, time: e.target.value})} className="px-6 py-4 rounded-2xl border-2 border-gray-50 dark:bg-gray-900 dark:border-gray-800 dark:text-white font-bold text-sm outline-none focus:border-emerald-500" />
              </div>
              <div className="flex space-x-4 pt-4">
                <button onClick={() => setShowAddModal(false)} className="flex-1 py-4 bg-gray-50 dark:bg-gray-900 text-gray-500 rounded-2xl font-black uppercase text-[11px] tracking-widest">Bekor qilish</button>
                <button onClick={handleCreatePlayoffMatch} className="flex-1 py-4 bg-emerald-600 text-white rounded-2xl font-black uppercase text-[11px] tracking-widest shadow-xl hover:bg-emerald-700 active:scale-95 transition-all">Saqlash</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
