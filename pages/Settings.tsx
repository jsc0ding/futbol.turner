
import React, { useRef } from 'react';
import { useTournament } from '../context/TournamentContext';
import { uz } from '../translations';
import { ShieldCheck, Moon, Sun, Check, Database, Download, Upload } from 'lucide-react';

export const Settings: React.FC = () => {
  const { state, setTheme, exportData, importData } = useTournament();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      if (importData(content)) {
        alert("Ma'lumotlar muvaffaqiyatli tiklandi!");
      } else {
        alert("Xatolik: Noto'g'ri fayl formati.");
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-12 animate-in fade-in duration-500 pb-20">
      <div className="text-center">
        <h1 className="text-4xl font-black dark:text-white mb-2 uppercase tracking-tight italic-font">{uz.settings}</h1>
        <p className="text-gray-500">Tizim va ma'lumotlar bazasini boshqarish</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Appearance Settings */}
        <div className="bg-white dark:bg-gray-950 p-8 rounded-[2rem] border border-gray-100 dark:border-gray-800 shadow-sm">
          <h3 className="text-xl font-black dark:text-white mb-6 flex items-center uppercase tracking-tight">
            <Sun className="w-5 h-5 mr-3 text-emerald-600" />
            Mavzu (Theme)
          </h3>
          <div className="space-y-4">
            <button 
              onClick={() => setTheme('light')}
              className={`w-full flex items-center justify-between p-5 rounded-2xl border-2 transition-all ${state.theme === 'light' ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/20' : 'border-gray-50 dark:border-gray-900'}`}
            >
              <div className="flex items-center space-x-3">
                 <Sun className={`w-5 h-5 ${state.theme === 'light' ? 'text-emerald-600' : 'text-gray-400'}`} />
                 <span className="font-bold dark:text-white">Kunduzgi rejim</span>
              </div>
              {state.theme === 'light' && <div className="w-6 h-6 bg-emerald-600 rounded-full flex items-center justify-center"><Check className="text-white w-4 h-4" /></div>}
            </button>
            <button 
              onClick={() => setTheme('dark')}
              className={`w-full flex items-center justify-between p-5 rounded-2xl border-2 transition-all ${state.theme === 'dark' ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/20' : 'border-gray-50 dark:border-gray-900'}`}
            >
              <div className="flex items-center space-x-3">
                 <Moon className={`w-5 h-5 ${state.theme === 'dark' ? 'text-emerald-600' : 'text-gray-400'}`} />
                 <span className="font-bold dark:text-white">Tungi rejim</span>
              </div>
              {state.theme === 'dark' && <div className="w-6 h-6 bg-emerald-600 rounded-full flex items-center justify-center"><Check className="text-white w-4 h-4" /></div>}
            </button>
          </div>
        </div>

        {/* Database Management (THE BACKEND) */}
        <div className="bg-white dark:bg-gray-950 p-8 rounded-[2rem] border border-gray-100 dark:border-gray-800 shadow-sm">
          <h3 className="text-xl font-black dark:text-white mb-6 flex items-center uppercase tracking-tight">
            <Database className="w-5 h-5 mr-3 text-emerald-600" />
            Zaxiralash (Backend)
          </h3>
          <div className="space-y-4">
            <p className="text-sm text-gray-500 dark:text-gray-400 mb-4 italic">Barcha ma'lumotlarni faylga saqlab qo'yishingiz yoki boshqa qurilmadan yuklashingiz mumkin.</p>
            
            <button 
              onClick={exportData}
              className="w-full flex items-center justify-center space-x-3 p-4 bg-gray-900 dark:bg-white text-white dark:text-gray-950 rounded-2xl font-black uppercase tracking-widest text-xs transition-all hover:opacity-90"
            >
              <Download className="w-4 h-4" />
              <span>Bazani eksport qilish</span>
            </button>

            <button 
              onClick={() => fileInputRef.current?.click()}
              className="w-full flex items-center justify-center space-x-3 p-4 bg-emerald-600 text-white rounded-2xl font-black uppercase tracking-widest text-xs transition-all hover:bg-emerald-700 shadow-lg"
            >
              <Upload className="w-4 h-4" />
              <span>Bazani import qilish</span>
            </button>
            <input 
              type="file" 
              ref={fileInputRef} 
              onChange={handleImport} 
              className="hidden" 
              accept=".json"
            />
          </div>
        </div>

        {/* System Info */}
        <div className="md:col-span-2 bg-gray-900 text-white p-8 rounded-[2rem] shadow-2xl relative overflow-hidden">
           <div className="absolute top-0 right-0 p-8 opacity-10">
              <ShieldCheck className="w-32 h-32" />
           </div>
           <h3 className="text-2xl font-black uppercase italic mb-6">Tizim Ma'lumotlari</h3>
           <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
              <div>
                <p className="text-gray-400 text-[10px] uppercase font-black tracking-widest mb-1">Versiya</p>
                <p className="text-xl font-bold">PRO v2.5.0</p>
              </div>
              <div>
                <p className="text-gray-400 text-[10px] uppercase font-black tracking-widest mb-1">Bazadagi turnirlar</p>
                <p className="text-xl font-bold">{state.tournaments.length} ta</p>
              </div>
              <div>
                <p className="text-gray-400 text-[10px] uppercase font-black tracking-widest mb-1">Litsenziya</p>
                <p className="text-xl font-bold text-emerald-400 uppercase">Premium</p>
              </div>
              <div>
                <p className="text-gray-400 text-[10px] uppercase font-black tracking-widest mb-1">Sertifikat</p>
                <p className="text-xl font-bold">LM-88493</p>
              </div>
           </div>
           <div className="mt-10 pt-6 border-t border-white/10 text-xs text-gray-500">
             LigaMaster - Professional mahalliy futbol ligalari uchun maxsus ishlab chiqilgan. Ma'lumotlar xavfsizligi kafolatlanadi.
           </div>
        </div>
      </div>
    </div>
  );
};
