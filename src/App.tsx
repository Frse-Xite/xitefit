import React, { useState } from 'react';
import { HealthProvider } from './store/healthStore';
import { TabId } from './types/health';
import { Header } from './components/Header';
import { BottomDock } from './components/BottomDock';
import { ToastHost } from './components/ToastHost';
import { HealthModals, ModalType } from './components/HealthModals';
import { BerandaView } from './views/BerandaView';
import { StatistikView } from './views/StatistikView';
import { TargetView } from './views/TargetView';
import { ProfilView } from './views/ProfilView';

const XiteFitShell: React.FC = () => {
  const [activeTab, setActiveTab] = useState<TabId>('beranda');
  const [modal, setModal] = useState<ModalType>(null);

  const handleTabChange = (tab: TabId) => {
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  };

  return (
    <>
      <div className="cosmic-backdrop" aria-hidden="true">
        <div className="aurora-orb aurora-orb-1" />
        <div className="aurora-orb aurora-orb-2" />
        <div className="aurora-orb aurora-orb-3" />
        <div className="aurora-ribbon" />
      </div>

      <ToastHost />

      <div className="app-shell">
        <main className="app-frame">
          <Header />

          {activeTab === 'beranda' && (
            <BerandaView
              onOpenModal={setModal}
              onGoStatistik={() => handleTabChange('statistik')}
            />
          )}
          {activeTab === 'statistik' && <StatistikView onOpenModal={setModal} />}
          {activeTab === 'target' && <TargetView />}
          {activeTab === 'profil' && <ProfilView onOpenModal={setModal} />}
        </main>
      </div>

      <BottomDock activeTab={activeTab} onChange={handleTabChange} />
      <HealthModals modal={modal} onClose={() => setModal(null)} />
    </>
  );
};

export const App: React.FC = () => (
  <HealthProvider>
    <XiteFitShell />
  </HealthProvider>
);

export default App;
