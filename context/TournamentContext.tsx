
import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { Tournament, AppState, Match, Team, Group } from '../types';

interface TournamentContextType {
  state: AppState;
  createTournament: (params: { name: string; location: string; startDate: string; endDate: string }) => void;
  selectTournament: (id: string) => void;
  deleteTournament: (id: string) => void;
  addMatch: (tournamentId: string, match: Match) => void;
  updateMatch: (tournamentId: string, match: Match) => void;
  deleteMatch: (tournamentId: string, matchId: string) => void;
  addTeamsToGroup: (tournamentId: string, groupId: string, teams: Team[]) => void;
  deleteTeam: (tournamentId: string, teamId: string) => void;
  addGroup: (tournamentId: string, groupName: string) => void;
  deleteGroup: (tournamentId: string, groupId: string) => void;
  clearMatches: (tournamentId: string) => void;
  setTheme: (theme: 'light' | 'dark') => void;
  exportData: () => void;
  importData: (jsonData: string) => boolean;
}

const STORAGE_KEY = 'ligamaster_state';

const TournamentContext = createContext<TournamentContextType | undefined>(undefined);

export const TournamentProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [state, setState] = useState<AppState>(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : {
      currentTournamentId: null,
      tournaments: [],
      isPremiumUser: true,
      theme: 'light'
    };
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }, [state]);

  const createTournament = ({ name, location, startDate, endDate }: { name: string; location: string; startDate: string; endDate: string }) => {
    const newTournament: Tournament = {
      id: crypto.randomUUID(),
      name,
      location,
      startDate,
      endDate,
      isPremium: true,
      groups: [{ id: crypto.randomUUID(), name: 'A guruhi', teams: [] }],
      matches: [],
      teams: [],
      createdAt: new Date().toISOString()
    };
    setState(prev => ({
      ...prev,
      tournaments: [...prev.tournaments, newTournament],
      currentTournamentId: newTournament.id
    }));
  };

  const selectTournament = (id: string) => {
    setState(prev => ({ ...prev, currentTournamentId: id }));
  };

  const deleteTournament = (id: string) => {
    setState(prev => ({
      ...prev,
      tournaments: prev.tournaments.filter(t => t.id !== id),
      currentTournamentId: prev.currentTournamentId === id ? null : prev.currentTournamentId
    }));
  };

  const addMatch = (tournamentId: string, match: Match) => {
    setState(prev => ({
      ...prev,
      tournaments: prev.tournaments.map(t => 
        t.id === tournamentId ? { ...t, matches: [...t.matches, match] } : t
      )
    }));
  };

  const updateMatch = (tournamentId: string, updatedMatch: Match) => {
    setState(prev => ({
      ...prev,
      tournaments: prev.tournaments.map(t => {
        if (t.id !== tournamentId) return t;
        return {
          ...t,
          matches: t.matches.map(m => m.id === updatedMatch.id ? updatedMatch : m)
        };
      })
    }));
  };

  const deleteMatch = (tournamentId: string, matchId: string) => {
    setState(prev => ({
      ...prev,
      tournaments: prev.tournaments.map(t => 
        t.id === tournamentId ? { ...t, matches: t.matches.filter(m => m.id !== matchId) } : t
      )
    }));
  };

  const addTeamsToGroup = (tournamentId: string, groupId: string, teams: Team[]) => {
    setState(prev => ({
      ...prev,
      tournaments: prev.tournaments.map(t => {
        if (t.id !== tournamentId) return t;
        const newTeams = [...t.teams, ...teams];
        const newGroups = t.groups.map(g => 
          g.id === groupId ? { ...g, teams: [...g.teams, ...teams.map(tm => tm.id)] } : g
        );
        return { ...t, teams: newTeams, groups: newGroups };
      })
    }));
  };

  const deleteTeam = (tournamentId: string, teamId: string) => {
    setState(prev => ({
      ...prev,
      tournaments: prev.tournaments.map(t => {
        if (t.id !== tournamentId) return t;
        return {
          ...t,
          teams: t.teams.filter(team => team.id !== teamId),
          groups: t.groups.map(g => ({
            ...g,
            teams: g.teams.filter(tid => tid !== teamId)
          })),
          matches: t.matches.filter(m => m.homeTeamId !== teamId && m.awayTeamId !== teamId)
        };
      })
    }));
  };

  const addGroup = (tournamentId: string, groupName: string) => {
    setState(prev => ({
      ...prev,
      tournaments: prev.tournaments.map(t => {
        if (t.id !== tournamentId) return t;
        const newGroup: Group = { id: crypto.randomUUID(), name: groupName, teams: [] };
        return { ...t, groups: [...t.groups, newGroup] };
      })
    }));
  };

  const deleteGroup = (tournamentId: string, groupId: string) => {
    setState(prev => ({
      ...prev,
      tournaments: prev.tournaments.map(t => {
        if (t.id !== tournamentId) return t;
        const groupToDelete = t.groups.find(g => g.id === groupId);
        if (!groupToDelete) return t;
        const teamIdsToDelete = groupToDelete.teams;
        return {
          ...t,
          groups: t.groups.filter(g => g.id !== groupId),
          teams: t.teams.filter(team => !teamIdsToDelete.includes(team.id)),
          matches: t.matches.filter(m => !teamIdsToDelete.includes(m.homeTeamId) && !teamIdsToDelete.includes(m.awayTeamId))
        };
      })
    }));
  };

  const clearMatches = (tournamentId: string) => {
    setState(prev => ({
      ...prev,
      tournaments: prev.tournaments.map(t => 
        t.id === tournamentId ? { ...t, matches: [] } : t
      )
    }));
  };

  const setTheme = (theme: 'light' | 'dark') => {
    setState(prev => ({ ...prev, theme }));
  };

  const exportData = () => {
    const dataStr = JSON.stringify(state, null, 2);
    const blob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `ligamaster_backup_${new Date().toISOString().split('T')[0]}.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const importData = (jsonData: string): boolean => {
    try {
      const parsed = JSON.parse(jsonData);
      if (parsed.tournaments) {
        setState(parsed);
        return true;
      }
      return false;
    } catch (e) {
      console.error(e);
      return false;
    }
  };

  return (
    <TournamentContext.Provider value={{ 
      state, 
      createTournament, 
      selectTournament, 
      deleteTournament, 
      addMatch,
      updateMatch, 
      deleteMatch,
      addTeamsToGroup,
      deleteTeam,
      addGroup,
      deleteGroup,
      clearMatches,
      setTheme,
      exportData,
      importData
    }}>
      {children}
    </TournamentContext.Provider>
  );
};

export const useTournament = () => {
  const context = useContext(TournamentContext);
  if (!context) throw new Error('useTournament must be used within TournamentProvider');
  return context;
};
