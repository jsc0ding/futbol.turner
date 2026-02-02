
import React from 'react';
import { useTournament } from '../context/TournamentContext';
import { uz } from '../translations';
import { calculateStandings } from '../utils/scheduler';
import { FileSpreadsheet, Download, Trophy, ChevronRight, Star, Calendar, Clock } from 'lucide-react';
import { MatchStatus, Match } from '../types';

export const Standings: React.FC = () => {
  const { state } = useTournament();
  const currentTournament = state.tournaments.find(t => t.id === state.currentTournamentId);

  if (!currentTournament) return (
    <div className="flex flex-col items-center justify-center py-20 text-center">
      <Trophy className="w-16 h-16 text-gray-200 mb-4" />
      <h2 className="text-xl font-bold dark:text-white text-gray-400">{uz.not_found}</h2>
    </div>
  );

  const formatDate = (dateStr: string) => {
    if (!dateStr) return '';
    const [year, month, day] = dateStr.split('-');
    return `${day}.${month}.${year}`;
  };

  const handleExportExcel = () => {
    if (!currentTournament) return;
    
    let excelContent = `
      <html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel" xmlns="http://www.w3.org/TR/REC-html40">
      <head><meta charset="UTF-8"></head>
      <body>
        <h1 style="text-align: center; font-family: Arial;">${currentTournament.name} - Turnir Jadvali</h1>
    `;

    currentTournament.groups.forEach(group => {
      const groupMatches = currentTournament.matches.filter(m => m.groupName === group.name);
      const standings = calculateStandings(groupMatches, group.teams);
      
      excelContent += `
        <h2 style="font-family: Arial;">${group.name}</h2>
        <table border="1" style="font-family: Arial; border-collapse: collapse;">
          <tr style="background-color: #10b981; color: white;">
            <th>№</th><th>Jamoa</th><th>O'</th><th>G'</th><th>D</th><th>M</th><th>UG</th><th>O'G</th><th>TN</th><th>Ochko</th>
          </tr>
      `;
      standings.forEach((entry, index) => {
        const team = currentTournament.teams.find(t => t.id === entry.teamId);
        excelContent += `
          <tr>
            <td align="center">${index + 1}</td>
            <td style="font-weight: bold;">${team?.name}</td>
            <td align="center">${entry.played}</td>
            <td align="center">${entry.wins}</td>
            <td align="center">${entry.draws}</td>
            <td align="center">${entry.losses}</td>
            <td align="center">${entry.gf}</td>
            <td align="center">${entry.ga}</td>
            <td align="center">${entry.gd}</td>
            <td align="center" style="font-weight: bold; background-color: #ecfdf5;">${entry.pts}</td>
          </tr>
        `;
      });
      excelContent += `</table><br/>`;
    });

    excelContent += `</body></html>`;
    const blob = new Blob([excelContent], { type: 'application/vnd.ms-excel' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `${currentTournament.name}_official_table.xls`);
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="max-w-7xl mx-auto space-y-12 pb-24 animate-in fade-in duration-500 print:p-0">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white dark:bg-gray-950 p-8 rounded-[3rem] border border-gray-100 dark:border-gray-800 shadow-sm print:hidden">
        <div className="flex items-center space-x-6">
          <div className="bg-emerald-600 p-4 rounded-3xl shadow-xl shadow-emerald-200 dark:shadow-none">
            <Trophy className="w-8 h-8 text-white" />
          </div>
          <div>
            <h1 className="text-4xl font-black dark:text-white uppercase tracking-tighter italic-font leading-none">{uz.standings}</h1>
            <p className="text-[12px] font-black text-gray-400 uppercase tracking-widest mt-2 flex items-center">
              <span className="w-2 h-2 bg-emerald-500 rounded-full mr-2"></span>
              Rasmiy turnir ma'lumotlari
            </p>
          </div>
        </div>
        <div className="flex space-x-3">
          <button 
            onClick={handleExportExcel}
            className="flex items-center space-x-2 bg-white dark:bg-gray-900 text-gray-900 dark:text-white px-6 py-4 rounded-2xl font-black text-[10px] uppercase tracking-[0.2em] border border-gray-200 dark:border-gray-800 hover:bg-gray-50 transition-all active:scale-95"
          >
            <FileSpreadsheet className="w-4 h-4 text-emerald-600" />
            <span>EXCEL</span>
          </button>
          <button 
            onClick={() => window.print()} 
            className="flex items-center space-x-2 bg-emerald-600 text-white px-6 py-4 rounded-2xl font-black text-[10px] uppercase tracking-[0.2em] shadow-xl hover:bg-emerald-700 transition-all active:scale-95"
          >
            <Download className="w-4 h-4" />
            <span>PDF</span>
          </button>
        </div>
      </div>

      <div className="space-y-24">
        {currentTournament.groups.map((group) => {
          const groupMatches = currentTournament.matches.filter(m => m.groupName === group.name);
          const groupStandings = calculateStandings(groupMatches, group.teams);
          const roundsInGroup = Array.from(new Set(groupMatches.map(m => m.round))).sort((a: number, b: number) => a - b);
          
          return (
            <div key={group.id} className="space-y-10 print:break-inside-avoid">
              {/* Group Title */}
              <div className="flex items-center space-x-4">
                <div className="flex items-center space-x-3 px-6 py-2.5 bg-gray-900 dark:bg-white text-white dark:text-gray-950 rounded-2xl shadow-lg">
                  <Star className="w-5 h-5 fill-current" />
                  <h2 className="text-2xl font-black uppercase tracking-tighter italic-font leading-none">{group.name}</h2>
                </div>
                <div className="flex-1 h-px bg-gray-200 dark:bg-gray-800"></div>
              </div>

              {/* Standings Table */}
              <div className="bg-white dark:bg-gray-950 rounded-[3rem] shadow-2xl border border-gray-100 dark:border-gray-800 overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left">
                    <thead className="bg-gray-900 text-white dark:bg-emerald-950/40">
                      <tr>
                        <th className="px-6 py-5 text-[10px] font-black uppercase tracking-widest text-center w-16">№</th>
                        <th className="px-6 py-5 text-[10px] font-black uppercase tracking-widest">JAMOA</th>
                        <th className="px-4 py-5 text-[10px] font-black uppercase tracking-widest text-center">O'</th>
                        <th className="px-4 py-5 text-[10px] font-black uppercase tracking-widest text-center">G'</th>
                        <th className="px-4 py-5 text-[10px] font-black uppercase tracking-widest text-center">D</th>
                        <th className="px-4 py-5 text-[10px] font-black uppercase tracking-widest text-center">M</th>
                        <th className="px-4 py-5 text-[10px] font-black uppercase tracking-widest text-center">UG</th>
                        <th className="px-4 py-5 text-[10px] font-black uppercase tracking-widest text-center">O'G</th>
                        <th className="px-4 py-5 text-[10px] font-black uppercase tracking-widest text-center">TN</th>
                        <th className="px-10 py-5 text-[12px] font-black uppercase tracking-widest text-center bg-emerald-600 text-white w-28">OCHKO</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-50 dark:divide-gray-900">
                      {groupStandings.map((entry, index) => {
                        const team = currentTournament.teams.find(t => t.id === entry.teamId);
                        const isTop2 = index < 2;
                        return (
                          <tr key={entry.teamId} className="hover:bg-emerald-50/20 dark:hover:bg-emerald-900/10 transition-colors">
                            <td className="px-6 py-4 text-center">
                              <span className={`inline-flex w-8 h-8 items-center justify-center rounded-xl font-black text-sm ${isTop2 ? 'bg-emerald-600 text-white shadow-lg' : 'bg-gray-100 dark:bg-gray-800 text-gray-400'}`}>
                                {index + 1}
                              </span>
                            </td>
                            <td className="px-6 py-4">
                              <span className="font-black text-base dark:text-white uppercase tracking-tighter leading-none">{team?.name}</span>
                              {isTop2 && <div className="text-[9px] font-black text-emerald-500 uppercase mt-1 tracking-widest">Next Stage</div>}
                            </td>
                            <td className="px-4 py-4 text-center text-sm font-bold text-gray-400">{entry.played}</td>
                            <td className="px-4 py-4 text-center text-sm font-bold text-emerald-500">{entry.wins}</td>
                            <td className="px-4 py-4 text-center text-sm font-bold text-amber-500">{entry.draws}</td>
                            <td className="px-4 py-4 text-center text-sm font-bold text-red-500">{entry.losses}</td>
                            <td className="px-4 py-4 text-center text-sm font-bold text-gray-500">{entry.gf}</td>
                            <td className="px-4 py-4 text-center text-sm font-bold text-gray-500">{entry.ga}</td>
                            <td className="px-4 py-4 text-center text-sm font-black dark:text-emerald-400">{entry.gd > 0 ? `+${entry.gd}` : entry.gd}</td>
                            <td className="px-10 py-4 text-center bg-emerald-50/40 dark:bg-emerald-950/10">
                              <span className="font-black text-gray-900 dark:text-white text-3xl italic-font">{entry.pts}</span>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Match Calendar/Results - Professional Layout */}
              <div className="space-y-8 pt-8">
                 <div className="flex items-center space-x-3 text-[11px] font-black text-gray-400 uppercase tracking-[0.3em] ml-2">
                   <div className="p-1.5 bg-emerald-600 rounded-lg">
                    <ChevronRight className="w-3 h-3 text-white" />
                   </div>
                   <span>Taqvim va Natijalar</span>
                 </div>
                 
                 <div className="space-y-12">
                    {roundsInGroup.map(round => (
                      <div key={round} className="space-y-6">
                        {/* Round Title Block */}
                        <div className="flex items-center space-x-4">
                          <div className="px-8 py-2.5 bg-emerald-600 text-white rounded-full font-black text-[11px] tracking-[0.2em] uppercase shadow-lg">
                            {round}-TUR
                          </div>
                          <div className="flex-1 h-px bg-gray-100 dark:bg-gray-800"></div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                           {groupMatches.filter(m => m.round === round).map(m => {
                             const ht = currentTournament.teams.find(t => t.id === m.homeTeamId);
                             const at = currentTournament.teams.find(t => t.id === m.awayTeamId);
                             const isPlayed = m.status === MatchStatus.PLAYED;
                             return (
                               <div key={m.id} className="bg-white dark:bg-gray-950 rounded-[2.5rem] border border-gray-100 dark:border-gray-800 p-6 shadow-lg hover:shadow-emerald-500/10 transition-all group flex flex-col">
                                 {/* Date/Time Badge Bar */}
                                 <div className="flex justify-center items-center space-x-3 mb-6">
                                    <div className="flex items-center space-x-2 px-3 py-1 bg-emerald-50 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 rounded-xl border border-emerald-100/50 dark:border-emerald-800/50">
                                      <Calendar className="w-3.5 h-3.5" />
                                      <span className="text-[10px] font-black tracking-tight">{formatDate(m.date)}</span>
                                    </div>
                                    <div className="flex items-center space-x-2 px-3 py-1 bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 rounded-xl border border-blue-100/50 dark:border-blue-800/50">
                                      <Clock className="w-3.5 h-3.5" />
                                      <span className="text-[10px] font-black tracking-tight">{m.time}</span>
                                    </div>
                                 </div>

                                 {/* Match Row */}
                                 <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-3">
                                   <div className="text-right">
                                     <span className="text-sm font-black dark:text-gray-200 uppercase tracking-tighter leading-tight break-words line-clamp-2" title={ht?.name}>
                                       {ht?.name}
                                     </span>
                                   </div>
                                   
                                   <div className={`mx-2 px-4 py-2 rounded-2xl min-w-[65px] text-center shadow-xl transition-all ${isPlayed ? 'bg-gray-900 dark:bg-emerald-600 text-white ring-4 ring-emerald-500/10' : 'bg-gray-100 dark:bg-gray-800 text-gray-300 dark:text-gray-600 border border-gray-200 dark:border-gray-700'}`}>
                                     <span className="text-lg font-black italic-font tracking-tighter">{isPlayed ? `${m.homeScore}:${m.awayScore}` : 'VS'}</span>
                                   </div>
                                   
                                   <div className="text-left">
                                     <span className="text-sm font-black dark:text-gray-200 uppercase tracking-tighter leading-tight break-words line-clamp-2" title={at?.name}>
                                       {at?.name}
                                     </span>
                                   </div>
                                 </div>

                                 {/* Status Footer */}
                                 <div className="mt-6 pt-4 border-t border-gray-50 dark:border-gray-900 flex justify-center">
                                    <span className={`text-[8px] font-black uppercase tracking-[0.2em] ${isPlayed ? 'text-emerald-500' : 'text-gray-400'}`}>
                                      {isPlayed ? 'Uchrashuv yakunlangan' : 'Kutilmoqda'}
                                    </span>
                                 </div>
                               </div>
                             );
                           })}
                        </div>
                      </div>
                    ))}
                 </div>
                 {roundsInGroup.length === 0 && (
                   <div className="py-20 text-center text-gray-400 border-2 border-dashed border-gray-100 dark:border-gray-800 rounded-[3rem]">
                     <Trophy className="w-12 h-12 mx-auto mb-4 opacity-10" />
                     <p className="text-[11px] font-black uppercase tracking-widest">Hozircha o'yinlar rejalashtirilmagan</p>
                   </div>
                 )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
