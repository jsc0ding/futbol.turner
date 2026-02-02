
import React, { useState } from 'react';
import { useTournament } from '../context/TournamentContext';
import { uz } from '../translations';
import { Trophy, Plus, Trash2, Calendar, Users, MapPin, AlertTriangle } from 'lucide-react';

export const Tournaments: React.FC = () => {
  const { state, createTournament, selectTournament, deleteTournament } = useTournament();
  const [showModal, setShowModal] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    location: '',
    startDate: '',
    endDate: ''
  });

  const formatDate = (dateStr: string) => {
    if (!dateStr) return 'Nomaʼlum';
    const [year, month, day] = dateStr.split('-');
    return `${day}.${month}.${year}`;
  };

  const handleCreate = () => {
    if (!formData.name.trim()) return;
    createTournament(formData);
    setFormData({ name: '', location: '', startDate: '', endDate: '' });
    setShowModal(false);
  };

  const handleDelete = () => {
    if (confirmDeleteId) {
      deleteTournament(confirmDeleteId);
      setConfirmDeleteId(null);
    }
  };

  const tournamentToDelete = state.tournaments.find(t => t.id === confirmDeleteId);

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold dark:text-white">{uz.tournaments}</h1>
        <button 
          onClick={() => setShowModal(true)}
          className="bg-emerald-600 hover:bg-emerald-700 text-white px-6 py-3 rounded-xl font-bold shadow-lg flex items-center space-x-2 transition-transform active:scale-95"
        >
          <Plus className="w-5 h-5" />
          <span>{uz.create_tournament}</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {state.tournaments.map(t => (
          <div key={t.id} className="bg-white dark:bg-gray-950 p-6 rounded-2xl border border-gray-100 dark:border-gray-800 shadow-sm hover:shadow-md transition-all group relative">
            <div className="flex justify-between items-start mb-4">
              <div className={`p-4 rounded-xl ${state.currentTournamentId === t.id ? 'bg-emerald-600 text-white shadow-emerald-200 shadow-lg' : 'bg-gray-50 dark:bg-gray-900 text-gray-400'}`}>
                <Trophy className="w-8 h-8" />
              </div>
              <button 
                onClick={() => setConfirmDeleteId(t.id)}
                className="p-2 text-gray-300 hover:text-red-500 transition-colors opacity-0 group-hover:opacity-100"
              >
                <Trash2 className="w-5 h-5" />
              </button>
            </div>
            
            <h3 className="text-xl font-bold dark:text-white mb-2">{t.name}</h3>
            
            <div className="space-y-2 mb-6 text-sm text-gray-500 dark:text-gray-400">
               <div className="flex items-center">
                 <MapPin className="w-4 h-4 mr-2 text-gray-400" />
                 {t.location || 'Nomaʼlum manzil'}
               </div>
               <div className="flex items-center">
                 <Calendar className="w-4 h-4 mr-2 text-gray-400" />
                 {formatDate(t.startDate || '')} - {formatDate(t.endDate || '')}
               </div>
               <div className="flex items-center">
                 <Users className="w-4 h-4 mr-2 text-gray-400" />
                 {t.teams.length} jamoa • {t.groups.length} guruh
               </div>
            </div>

            <button 
              onClick={() => selectTournament(t.id)}
              className={`w-full py-3 rounded-xl font-bold transition-all ${
                state.currentTournamentId === t.id 
                  ? 'bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600 cursor-default' 
                  : 'bg-gray-50 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-emerald-600 hover:text-white'
              }`}
            >
              {state.currentTournamentId === t.id ? 'Hozirgi faol' : 'Tanlash'}
            </button>
          </div>
        ))}
      </div>

      {/* Create Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-gray-950 w-full max-w-lg p-8 rounded-3xl shadow-2xl animate-in zoom-in duration-200">
            <h3 className="text-2xl font-bold dark:text-white mb-6">Yangi turnir tafsilotlari</h3>
            <div className="space-y-4 mb-8">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">{uz.tournament_name}</label>
                <input type="text" value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} placeholder="Masalan: Maktab Ligasi 2024" className="w-full px-4 py-2 rounded-xl border-2 border-gray-100 dark:border-gray-800 dark:bg-gray-900 dark:text-white outline-none focus:border-emerald-500" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">{uz.location}</label>
                <input type="text" value={formData.location} onChange={(e) => setFormData({ ...formData, location: e.target.value })} placeholder="Masalan: Bunyodkor stadioni" className="w-full px-4 py-2 rounded-xl border-2 border-gray-100 dark:border-gray-800 dark:bg-gray-900 dark:text-white outline-none focus:border-emerald-500" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">{uz.start_date}</label>
                  <input type="date" value={formData.startDate} onChange={(e) => setFormData({ ...formData, startDate: e.target.value })} className="w-full px-4 py-2 rounded-xl border-2 border-gray-100 dark:border-gray-800 dark:bg-gray-900 dark:text-white outline-none focus:border-emerald-500" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">{uz.end_date}</label>
                  <input type="date" value={formData.endDate} onChange={(e) => setFormData({ ...formData, endDate: e.target.value })} className="w-full px-4 py-2 rounded-xl border-2 border-gray-100 dark:border-gray-800 dark:bg-gray-900 dark:text-white outline-none focus:border-emerald-500" />
                </div>
              </div>
            </div>
            <div className="flex space-x-3">
              <button onClick={() => setShowModal(false)} className="flex-1 py-3 rounded-xl font-bold text-gray-500 bg-gray-50 hover:bg-gray-100 transition-all">{uz.cancel}</button>
              <button onClick={handleCreate} className="flex-1 py-3 rounded-xl font-bold text-white bg-emerald-600 hover:bg-emerald-700 transition-all">{uz.save}</button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {confirmDeleteId && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-[100] p-4">
          <div className="bg-white dark:bg-gray-950 w-full max-w-sm p-6 rounded-3xl shadow-2xl animate-in zoom-in duration-200 text-center">
            <div className="w-16 h-16 bg-red-100 dark:bg-red-950/40 text-red-600 rounded-full flex items-center justify-center mx-auto mb-4">
              <AlertTriangle className="w-8 h-8" />
            </div>
            <h3 className="text-xl font-bold dark:text-white mb-2">{uz.delete_confirm}</h3>
            <p className="text-gray-500 dark:text-gray-400 mb-6">
              <span className="font-bold text-gray-900 dark:text-gray-100">"{tournamentToDelete?.name}"</span> ni o'chirishni xohlaysizmi? {uz.delete_warning}
            </p>
            <div className="grid grid-cols-2 gap-3">
              <button onClick={() => setConfirmDeleteId(null)} className="py-3 rounded-xl font-bold text-gray-500 bg-gray-100 hover:bg-gray-200 transition-all">{uz.no_keep}</button>
              <button onClick={handleDelete} className="py-3 rounded-xl font-bold text-white bg-red-600 hover:bg-red-700 transition-all shadow-lg">{uz.yes_delete}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
