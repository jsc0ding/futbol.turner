
import React, { useState } from 'react';
import { TournamentProvider, useTournament } from './context/TournamentContext';
import { Layout } from './components/Layout';
import { Dashboard } from './pages/Dashboard';
import { Tournaments } from './pages/Tournaments';
import { Teams } from './pages/Teams';
import { Matches } from './pages/Matches';
import { Standings } from './pages/Standings';
import { Settings } from './pages/Settings';
import { GroupsOverview } from './pages/GroupsOverview';
import { Playoffs } from './pages/Playoffs';

const AppContent: React.FC = () => {
  const [currentView, setView] = useState('dashboard');

  const renderView = () => {
    switch (currentView) {
      case 'dashboard': return <Dashboard setView={setView} />;
      case 'tournaments': return <Tournaments />;
      case 'teams': return <Teams />;
      case 'groups': return <GroupsOverview />;
      case 'playoffs': return <Playoffs />;
      case 'matches': return <Matches />;
      case 'standings': return <Standings />;
      case 'settings': return <Settings />;
      default: return <Dashboard setView={setView} />;
    }
  };

  return (
    <Layout currentView={currentView} setView={setView}>
      {renderView()}
    </Layout>
  );
};

const App: React.FC = () => {
  return (
    <TournamentProvider>
      <AppContent />
    </TournamentProvider>
  );
};

export default App;
