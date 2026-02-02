
import React, { useState } from 'react';
import { useTournament } from '../context/TournamentContext';
import { uz } from '../translations';
import { Calendar, Clock, Edit2, CheckCircle2, Trash2, Plus, AlertTriangle, Hash, Layers, Trophy, ChevronRight } from 'lucide-react';
import { MatchStatus, Match } from '../types';

export const Matches: React.FC = () => {
  const { state, addMatch, updateMatch, deleteMatch } = useTournament();
  const currentTournament = state.tournaments.find(t => t.id === state.currentTournamentId);
  
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingMatchId, setEditingMatchId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  
  const [scores, setScores] = useState({ home: 0, away: 0 });
  const [newMatch, setNewMatch] = useState({
    groupId: '',
    homeTeamId: '',
    awayTeamId: '',
    round: 1,
    date: new Date().toISOString().split('T')[0],
    time: '18:00'
  });

  if (!currentTournament) return <div className="p-8 text-center text-gray-500">{uz.not_found}</div>;

  const formatDate = (dateStr: string) => {
    if (!dateStr) return '';
    const [year, month, day] = dateStr.split('-');
    return `${day}.${month}.${year}`;
  };

  const handleCreateMatch = () => {
    if (!newMatch.groupId || !newMatch.homeTeamId || !newMatch.awayTeamId) {
      alert("Iltimos barcha maydonlarni to'ldiring!");
      return;
    }
    const group = currentTournament.groups.find(g => g.id === newMatch.groupId);
    const match: Match = {
      id: crypto.randomUUID(),
      homeTeamId: newMatch.homeTeamId,
      awayTeamId: newMatch.awayTeamId,
      round: newMatch.round,
      date: newMatch.date,
      time: newMatch.time,
      groupName: group?.name || '',
      status: MatchStatus.PENDING,
      isPlayoff: false
    };
    addMatch(currentTournament.id, match);
    setShowAddModal(false);
    setNewMatch({
      groupId: '',
      homeTeamId: '',
      awayTeamId: '',
      round: 1,
      date: new Date().toISOString().split('T')[0],
      time: '18:00'
    });
  };

  const handleSaveScore = (matchId: string) => {
    const match = currentTournament.matches.find(m => m.id === matchId);
    if (!match) return;
    updateMatch(currentTournament.id, {
      ...match,
      homeScore: scores.home,
      awayScore: scores.away,
      status: MatchStatus.PLAYED
    });
    setEditingMatchId(null);
  };

  const handleDeleteMatch = () => {
    if (confirmDeleteId && currentTournament) {
      deleteMatch(currentTournament.id, confirmDeleteId);
      setConfirmDeleteId(null);
    }
  };

  const selectedGroup = currentTournament.groups.find(g => g.id === newMatch.groupId);
  const groupTeams = selectedGroup ? currentTournament.teams.filter(t => selectedGroup.teams.includes(t.id)) : [];

  const groupNames = Array.from(new Set(currentTournament.matches.filter(m => !m.isPlayoff).map(m => m.groupName))).sort();
  const playoffMatches = currentTournament.matches.filter(m => m.isPlayoff);

  return (
    <div className="space-y-12 animate-in fade-in duration-500 pb-24">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white dark:bg-gray-950 p-6 rounded-[2.5rem] border border-gray-100 dark:border-gray-800 shadow-sm">
        <div>
          <h1 className="text-3xl font-black dark:text-white uppercase tracking-tighter italic-font leading-none">{uz.matches}</h1>
          <p className="text-gray-400 text-[10px] font-black uppercase tracking-widest mt-2">Barcha uchrashuvlar taqvimi</p>
        </div>
        <button 
          onClick={() => setShowAddModal(true)}
          className="bg-emerald-600 hover:bg-emerald-700 text-white px-8 py-4 rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] shadow-xl shadow-emerald-200 dark:shadow-none transition-all flex items-center space-x-3"
        >
          <Plus className="w-4 h-4" />
          <span>{uz.add_match}</span>
        </button>
      </div>

      <div className="space-y-16">
        {/* Playoff Matches */}
        {playoffMatches.length > 0 && (
          <section className="space-y-8">
            <div className="flex items-center space-x-3 border-l-4 border-amber-500 pl-4">
              <Trophy className="w-6 h-6 text-amber-500" />
              <h2 className="text-2xl font-black dark:text-white uppercase tracking-tight italic-font">Pley-off Bosqichi</h2>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {playoffMatches.map(match => {
                const homeTeam = currentTournament.teams.find(t => t.id === match.homeTeamId);
                const awayTeam = currentTournament.teams.find(t => t.id === match.awayTeamId);
                const isEditing = editingMatchId === match.id;

                return (
                  <div key={match.id} className="bg-white dark:bg-gray-950 rounded-[2rem] border border-gray-100 dark:border-gray-800 shadow-lg overflow-hidden flex flex-col group border-t-4 border-t-amber-500">
                    <div className="bg-gray-50 dark:bg-gray-900/50 px-5 py-3 flex justify-between items-center border-b border-gray-100 dark:border-gray-800">
                      <span className="text-[9px] font-black text-amber-600 uppercase tracking-widest">{match.playoffRoundName}</span>
                      <div className="flex items-center space-x-2">
                        <span className="text-[9px] font-bold text-gray-400">{formatDate(match.date)}</span>
                        <button onClick={() => setConfirmDeleteId(match.id)} className="text-gray-300 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-all">
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    <div className="p-6 space-y-4">
                      <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-3">
                        <div className="text-right">
                          <p className="text-xs font-black dark:text-white uppercase leading-tight line-clamp-2">{homeTeam?.name}</p>
                        </div>
                        <div className={`px-4 py-2 rounded-xl font-black text-xl shadow-inner min-w-[60px] text-center ${match.status === MatchStatus.PLAYED ? 'bg-gray-900 text-white' : 'bg-gray-100 text-gray-400'}`}>
                          {match.status === MatchStatus.PLAYED ? `${match.homeScore}:${match.awayScore}` : 'VS'}
                        </div>
                        <div className="text-left">
                          <p className="text-xs font-black dark:text-white uppercase leading-tight line-clamp-2">{awayTeam?.name}</p>
                        </div>
                      </div>
                    </div>

                    <div className="p-3 bg-gray-50 dark:bg-gray-900/30 flex justify-center">
                       <button onClick={() => {setEditingMatchId(match.id); setScores({home: match.homeScore || 0, away: match.awayScore || 0})}} className="text-gray-400 hover:text-amber-600 font-black text-[9px] uppercase tracking-widest flex items-center">
                          <Edit2 className="w-3 h-3 mr-2" /> Natija
                       </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* Group Matches */}
        {groupNames.map(groupName => {
          const groupMatches = currentTournament.matches.filter(m => m.groupName === groupName && !m.isPlayoff);
          const roundsInGroup = Array.from(new Set(groupMatches.map(m => m.round))).sort((a: number, b: number) => a - b);

          return (
            <section key={groupName} className="space-y-10">
              <div className="flex items-center justify-between border-b border-gray-100 dark:border-gray-800 pb-4">
                <div className="flex items-center space-x-3">
                  <Layers className="w-6 h-6 text-emerald-600" />
                  <h2 className="text-3xl font-black dark:text-white uppercase tracking-tighter italic-font leading-none">{groupName}</h2>
                </div>
              </div>

              <div className="space-y-12">
                {roundsInGroup.map(round => (
                  <div key={`${groupName}-${round}`} className="space-y-6">
                    <div className="flex items-center space-x-4 px-2">
                      <div className="bg-emerald-600 text-white px-5 py-1.5 rounded-full font-black text-[10px] tracking-[0.2em] uppercase shadow-lg shadow-emerald-100 dark:shadow-none">
                        {round}-{uz.round.toUpperCase()}
                      </div>
                      <div className="flex-1 h-0.5 bg-gray-100 dark:bg-gray-800"></div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                      {groupMatches.filter(m => m.round === round).map(match => {
                        const homeTeam = currentTournament.teams.find(t => t.id === match.homeTeamId);
                        const awayTeam = currentTournament.teams.find(t => t.id === match.awayTeamId);
                        const isEditing = editingMatchId === match.id;
                        const isPlayed = match.status === MatchStatus.PLAYED;

                        return (
                          <div key={match.id} className="bg-white dark:bg-gray-950 rounded-[2.5rem] border border-gray-100 dark:border-gray-800 shadow-lg hover:shadow-emerald-500/5 transition-all group relative overflow-hidden">
                            {/* Match Card Top Bar */}
                            <div className="bg-gray-50 dark:bg-gray-900/50 px-6 py-3 flex justify-between items-center">
                              <div className="flex items-center space-x-3">
                                <div className="flex items-center text-emerald-600">
                                  <Calendar className="w-3 h-3 mr-1.5" />
                                  <span className="text-[9px] font-black">{formatDate(match.date)}</span>
                                </div>
                                <div className="flex items-center text-blue-500">
                                  <Clock className="w-3 h-3 mr-1.5" />
                                  <span className="text-[9px] font-black">{match.time}</span>
                                </div>
                              </div>
                              <button onClick={() => setConfirmDeleteId(match.id)} className="text-gray-200 hover:text-red-500 transition-all opacity-0 group-hover:opacity-100">
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>

                            <div className="p-8 space-y-6">
                              <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-4">
                                <div className="text-right">
                                  <p className="text-sm font-black dark:text-white uppercase leading-tight line-clamp-2" title={homeTeam?.name}>
                                    {homeTeam?.name}
                                  </p>
                                </div>

                                <div className="flex flex-col items-center">
                                  {isEditing ? (
                                    <div className="flex items-center space-x-1.5">
                                      <input type="number" value={scores.home} onChange={e => setScores({...scores, home: parseInt(e.target.value) || 0})} className="w-10 h-10 text-center bg-gray-50 dark:bg-gray-900 border-2 border-emerald-500 rounded-xl outline-none font-black text-sm" />
                                      <span className="font-black text-gray-300">:</span>
                                      <input type="number" value={scores.away} onChange={e => setScores({...scores, away: parseInt(e.target.value) || 0})} className="w-10 h-10 text-center bg-gray-50 dark:bg-gray-900 border-2 border-emerald-500 rounded-xl outline-none font-black text-sm" />
                                    </div>
                                  ) : (
                                    <div className={`px-4 py-2.5 rounded-2xl font-black text-2xl shadow-xl min-w-[70px] text-center transition-all ${isPlayed ? 'bg-gray-900 dark:bg-emerald-600 text-white' : 'bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 border border-emerald-100 dark:border-emerald-800'}`}>
                                      {isPlayed ? `${match.homeScore}:${match.awayScore}` : 'VS'}
                                    </div>
                                  )}
                                </div>

                                <div className="text-left">
                                  <p className="text-sm font-black dark:text-white uppercase leading-tight line-clamp-2" title={awayTeam?.name}>
                                    {awayTeam?.name}
                                  </p>
                                </div>
                              </div>
                            </div>

                            {/* Footer actions */}
                            <div className="px-8 pb-6 flex justify-center">
                              {isEditing ? (
                                <button onClick={() => handleSaveScore(match.id)} className="bg-emerald-600 text-white w-full py-3 rounded-2xl font-black flex items-center justify-center space-x-2 text-[10px] uppercase tracking-widest shadow-lg transition-transform active:scale-95">
                                  <CheckCircle2 className="w-4 h-4" /> <span>Saqlash</span>
                                </button>
                              ) : (
                                <button onClick={() => {setEditingMatchId(match.id); setScores({home: match.homeScore || 0, away: match.awayScore || 0})}} className="text-gray-400 hover:text-emerald-600 font-black text-[9px] uppercase tracking-widest flex items-center py-2 transition-colors">
                                  <Edit2 className="w-3.5 h-3.5 mr-2" /> Natijani tahrirlash
                                </button>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          );
        })}
      </div>

      {showAddModal && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-xl flex items-center justify-center z-[100] p-4">
          <div className="bg-white dark:bg-gray-950 w-full max-w-lg p-10 rounded-[3rem] shadow-2xl animate-in zoom-in duration-300 overflow-y-auto max-h-[90vh]">
            <h3 className="text-3xl font-black dark:text-white uppercase mb-8 italic-font">Uchrashuv rejalashtirish</h3>
            <div className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Guruhni tanlang</label>
                  <select value={newMatch.groupId} onChange={e => setNewMatch({...newMatch, groupId: e.target.value})} className="w-full px-5 py-4 rounded-2xl border-2 border-gray-50 dark:bg-gray-900 dark:border-gray-800 dark:text-white font-bold text-sm outline-none focus:border-emerald-500 transition-all">
                    <option value="">Guruh...</option>
                    {currentTournament.groups.map(g => <option key={g.id} value={g.id}>{g.name}</option>)}
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">{uz.round}</label>
                  <input 
                    type="number" 
                    min="1"
                    value={newMatch.round} 
                    onChange={e => setNewMatch({...newMatch, round: parseInt(e.target.value) || 1})} 
                    className="w-full px-5 py-4 rounded-2xl border-2 border-gray-50 dark:bg-gray-900 dark:border-gray-800 dark:text-white font-bold text-sm outline-none focus:border-emerald-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-5">
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Uy jamoasi</label>
                  <select value={newMatch.homeTeamId} onChange={e => setNewMatch({...newMatch, homeTeamId: e.target.value})} className="w-full px-5 py-4 rounded-2xl border-2 border-gray-50 dark:bg-gray-900 dark:border-gray-800 dark:text-white font-bold text-xs outline-none focus:border-emerald-500">
                    <option value="">Tanlang...</option>
                    {groupTeams.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Mehmon jamoasi</label>
                  <select value={newMatch.awayTeamId} onChange={e => setNewMatch({...newMatch, awayTeamId: e.target.value})} className="w-full px-5 py-4 rounded-2xl border-2 border-gray-50 dark:bg-gray-900 dark:border-gray-800 dark:text-white font-bold text-xs outline-none focus:border-emerald-500">
                    <option value="">Tanlang...</option>
                    {groupTeams.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-5">
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Sana</label>
                  <input 
                    type="date" 
                    value={newMatch.date} 
                    onChange={e => setNewMatch({...newMatch, date: e.target.value})} 
                    className="w-full px-5 py-4 rounded-2xl border-2 border-gray-50 dark:bg-gray-900 dark:border-gray-800 dark:text-white font-bold text-sm outline-none focus:border-emerald-500"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Vaqt</label>
                  <input 
                    type="time" 
                    value={newMatch.time} 
                    onChange={e => setNewMatch({...newMatch, time: e.target.value})} 
                    className="w-full px-5 py-4 rounded-2xl border-2 border-gray-50 dark:bg-gray-900 dark:border-gray-800 dark:text-white font-bold text-sm outline-none focus:border-emerald-500"
                  />
                </div>
              </div>

              <div className="flex space-x-4 pt-6">
                <button onClick={() => setShowAddModal(false)} className="flex-1 py-4 bg-gray-100 dark:bg-gray-900 text-gray-500 rounded-2xl font-black uppercase text-[10px] tracking-widest">Bekor qilish</button>
                <button onClick={handleCreateMatch} className="flex-1 py-4 bg-emerald-600 text-white rounded-2xl font-black uppercase text-[10px] tracking-widest shadow-xl transition-all hover:bg-emerald-700 active:scale-95">Saqlash</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {confirmDeleteId && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-md flex items-center justify-center z-[110] p-4">
          <div className="bg-white dark:bg-gray-950 w-full max-w-sm p-10 rounded-[3rem] shadow-2xl text-center animate-in zoom-in duration-200">
            <AlertTriangle className="w-16 h-16 text-red-600 mx-auto mb-6" />
            <h3 className="text-xl font-black dark:text-white mb-6 uppercase tracking-tight">O'chirishni tasdiqlang</h3>
            <div className="grid grid-cols-2 gap-4">
              <button onClick={() => setConfirmDeleteId(null)} className="py-4 rounded-2xl font-bold text-gray-500 bg-gray-100">Yo'q</button>
              <button onClick={handleDeleteMatch} className="py-4 rounded-2xl font-bold text-white bg-red-600">Ha, o'chirilsin</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
