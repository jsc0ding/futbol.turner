
import React, { useState } from 'react';
import { useTournament } from '../context/TournamentContext';
import { uz } from '../translations';
import { Trash2, Plus, Layers, AlertTriangle, Shield } from 'lucide-react';
import { generateRoundRobin } from '../utils/scheduler';

export const Teams: React.FC = () => {
  const { state, addTeamsToGroup, deleteTeam, addGroup, deleteGroup, updateMatch } = useTournament();
  const currentTournament = state.tournaments.find(t => t.id === state.currentTournamentId);
  
  const [newTeamName, setNewTeamName] = useState('');
  const [selectedGroupId, setSelectedGroupId] = useState('');
  const [newGroupName, setNewGroupName] = useState('');
  const [showGroupModal, setShowGroupModal] = useState(false);
  
  const [confirmModal, setConfirmModal] = useState<{
    show: boolean;
    type: 'team' | 'group';
    id: string;
    name: string;
  }>({ show: false, type: 'team', id: '', name: '' });

  if (!currentTournament) return <div>{uz.not_found}</div>;

  if (!selectedGroupId && currentTournament.groups.length > 0) {
    setSelectedGroupId(currentTournament.groups[0].id);
  }

  const handleAddTeam = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTeamName.trim() || !selectedGroupId) return;

    const team = { 
      id: crypto.randomUUID(), 
      name: newTeamName, 
      groupId: selectedGroupId 
    };
    addTeamsToGroup(currentTournament.id, selectedGroupId, [team]);
    setNewTeamName('');
  };

  const handleAddGroup = () => {
    if (!newGroupName.trim()) return;
    addGroup(currentTournament.id, newGroupName);
    setNewGroupName('');
    setShowGroupModal(false);
  };

  const openConfirm = (type: 'team' | 'group', id: string, name: string) => {
    setConfirmModal({ show: true, type, id, name });
  };

  const executeDelete = () => {
    if (confirmModal.type === 'team') {
      deleteTeam(currentTournament.id, confirmModal.id);
    } else {
      deleteGroup(currentTournament.id, confirmModal.id);
      if (selectedGroupId === confirmModal.id) {
        setSelectedGroupId(currentTournament.groups.find(g => g.id !== confirmModal.id)?.id || '');
      }
    }
    setConfirmModal({ ...confirmModal, show: false });
  };

  const generateScheduleForGroup = (groupId: string) => {
    const group = currentTournament.groups.find(g => g.id === groupId);
    if (!group || group.teams.length < 2) {
      alert("Guruhda kamida 2 ta jamoa bo'lishi kerak!");
      return;
    }

    const groupMatches = generateRoundRobin(
      group.teams,
      group.name,
      currentTournament.isPremium || state.isPremiumUser
    );
    
    groupMatches.forEach(m => updateMatch(currentTournament.id, m));
    alert(`${group.name} uchun o'yinlar jadvali muvaffaqiyatli tuzildi!`);
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500 pb-20">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-black dark:text-white uppercase tracking-tight italic-font">Jamoalar & Guruhlar</h1>
          <p className="text-gray-500 text-sm">Guruh tarkibi va jamoalarni boshqarish</p>
        </div>
        <button 
          onClick={() => setShowGroupModal(true)}
          className="bg-gray-900 dark:bg-white text-white dark:text-gray-950 px-5 py-2.5 rounded-xl font-black text-xs uppercase tracking-widest flex items-center space-x-2 shadow-xl hover:opacity-90 transition-all"
        >
          <Layers className="w-4 h-4" />
          <span>{uz.add_group}</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        <div className="lg:col-span-1">
          <div className="bg-white dark:bg-gray-950 p-8 rounded-[2rem] border border-gray-100 dark:border-gray-800 shadow-sm sticky top-6">
            <h3 className="text-lg font-black dark:text-white uppercase tracking-tight mb-6 flex items-center">
              <Plus className="w-5 h-5 mr-2 text-emerald-600" />
              Yangi jamoa
            </h3>
            <form onSubmit={handleAddTeam} className="space-y-5">
              <div>
                <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">{uz.select_group}</label>
                <select 
                  value={selectedGroupId}
                  onChange={(e) => setSelectedGroupId(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border-2 border-gray-50 dark:border-gray-900 dark:bg-gray-900 dark:text-white outline-none focus:border-emerald-500 font-bold"
                >
                  {currentTournament.groups.map(g => (
                    <option key={g.id} value={g.id}>{g.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">{uz.team_name}</label>
                <input 
                  type="text" 
                  value={newTeamName}
                  onChange={(e) => setNewTeamName(e.target.value)}
                  placeholder="Masalan: Paxtakor"
                  className="w-full px-4 py-3 rounded-xl border-2 border-gray-50 dark:border-gray-900 dark:bg-gray-900 dark:text-white focus:border-emerald-500 outline-none font-bold"
                />
              </div>
              <button 
                type="submit"
                disabled={!selectedGroupId || !newTeamName.trim()}
                className="w-full flex items-center justify-center space-x-2 bg-emerald-600 hover:bg-emerald-700 text-white py-3 rounded-xl font-black uppercase tracking-widest transition-all disabled:opacity-30 shadow-lg"
              >
                <span>Qo'shish</span>
              </button>
            </form>
          </div>
        </div>

        <div className="lg:col-span-3 space-y-8">
          {currentTournament.groups.map(group => (
            <div key={group.id} className="bg-white dark:bg-gray-950 p-8 rounded-[2rem] border border-gray-100 dark:border-gray-800 shadow-sm">
              <div className="flex items-center justify-between mb-8 pb-4 border-b border-gray-50 dark:border-gray-900">
                <div className="flex items-center space-x-4">
                  <div className="w-2 h-8 bg-emerald-600 rounded-full"></div>
                  <h3 className="text-2xl font-black dark:text-white uppercase tracking-tight">{group.name}</h3>
                  <button 
                    onClick={() => openConfirm('group', group.id, group.name)}
                    className="p-1.5 text-red-400 hover:text-red-600 transition-colors"
                  >
                    <Trash2 className="w-5 h-5" />
                  </button>
                </div>
                <button 
                  onClick={() => generateScheduleForGroup(group.id)}
                  disabled={group.teams.length < 2}
                  className="bg-emerald-50 dark:bg-emerald-950/30 text-emerald-600 px-5 py-2 rounded-xl text-xs font-black uppercase tracking-widest hover:bg-emerald-100 transition-all disabled:opacity-30"
                >
                  {uz.generate_matches}
                </button>
              </div>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {group.teams.map(tid => {
                  const team = currentTournament.teams.find(tm => tm.id === tid);
                  if (!team) return null;
                  return (
                    <div key={team.id} className="flex items-center justify-between p-5 bg-gray-50 dark:bg-gray-900 rounded-2xl group border border-transparent hover:border-emerald-200 dark:hover:border-emerald-900 hover:bg-white dark:hover:bg-gray-800 transition-all">
                      <div className="flex items-center space-x-4">
                        <Shield className="w-5 h-5 text-emerald-600" />
                        <span className="font-black dark:text-white text-lg uppercase tracking-tighter">{team.name}</span>
                      </div>
                      <button 
                        onClick={() => openConfirm('team', team.id, team.name)}
                        className="p-2 text-gray-300 hover:text-red-600 opacity-0 group-hover:opacity-100 transition-all"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  );
                })}
                {group.teams.length === 0 && (
                  <div className="col-span-full py-12 text-center text-gray-400 border-2 border-dashed border-gray-100 dark:border-gray-800 rounded-2xl">
                     <p className="font-bold uppercase text-[10px] tracking-widest">Hozircha jamoalar qo'shilmagan</p>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Confirmation Modals (Stay the same) */}
      {confirmModal.show && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-[100] p-4">
          <div className="bg-white dark:bg-gray-950 w-full max-w-sm p-8 rounded-3xl shadow-2xl text-center">
            <div className="w-16 h-16 bg-red-100 dark:bg-red-950/40 text-red-600 rounded-full flex items-center justify-center mx-auto mb-4"><AlertTriangle className="w-8 h-8" /></div>
            <h3 className="text-xl font-bold dark:text-white mb-2">O'chirishni tasdiqlaysizmi?</h3>
            <p className="text-gray-500 dark:text-gray-400 mb-8 text-sm italic font-medium">"{confirmModal.name}" o'chiriladi. {uz.delete_warning}</p>
            <div className="grid grid-cols-2 gap-3">
              <button onClick={() => setConfirmModal({ ...confirmModal, show: false })} className="py-3 rounded-xl font-bold text-gray-500 bg-gray-50 hover:bg-gray-100 transition-all">Bekor qilish</button>
              <button onClick={executeDelete} className="py-3 rounded-xl font-bold text-white bg-red-600 hover:bg-red-700 transition-all shadow-lg">O'chirish</button>
            </div>
          </div>
        </div>
      )}

      {showGroupModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-gray-950 w-full max-w-md p-8 rounded-3xl shadow-2xl animate-in zoom-in duration-200">
            <h3 className="text-2xl font-black dark:text-white mb-6 uppercase tracking-tight">Guruh qo'shish</h3>
            <input 
              type="text" 
              autoFocus
              value={newGroupName}
              onChange={(e) => setNewGroupName(e.target.value)}
              placeholder="Masalan: A guruhi"
              className="w-full px-5 py-3 rounded-xl border-2 border-gray-100 dark:border-gray-800 dark:bg-gray-900 dark:text-white outline-none focus:border-emerald-500 mb-8 font-bold"
              onKeyDown={(e) => e.key === 'Enter' && handleAddGroup()}
            />
            <div className="flex space-x-3">
              <button onClick={() => setShowGroupModal(false)} className="flex-1 py-3 rounded-xl font-bold text-gray-500 bg-gray-50 hover:bg-gray-100 transition-all">Bekor qilish</button>
              <button onClick={handleAddGroup} className="flex-1 py-3 rounded-xl font-bold text-white bg-emerald-600 hover:bg-emerald-700 transition-all">Saqlash</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
