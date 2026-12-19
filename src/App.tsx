import React, { useEffect, useState } from 'react';
import { Watch } from 'lucide-react';
import { HealthProvider, useHealth } from './store/healthStore';
import { TabId } from './types/health';
import { Header } from './components/Header';
import { BottomDock } from './components/BottomDock';
import { ToastHost } from './components/ToastHost';
import { HealthModals, ModalType } from './components/HealthModals';
import { GoogleOnboardingScreen } from './components/GoogleOnboardingScreen';
import { BerandaView } from './views/BerandaView';
import { StatistikView } from './views/StatistikView';
import { TargetView } from './views/TargetView';
import { ProfilView } from './views/ProfilView';

const XiteFitShell: React.FC = () => {
  const { state, connectSimulatedWearable, dismissDetectedWearable } = useHealth();
  const [activeTab, setActiveTab] = useState<TabId>('beranda');
  const [modal, setModal] = useState<ModalType>(null);

  useEffect(() => {
    if (!state.account.isSignedIn) {
      setActiveTab('beranda');
      setModal(null);
    }
  }, [state.account.isSignedIn]);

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

      {/* First-install Google Sign-In Gate */}
      {!state.account.isSignedIn ? (
        <GoogleOnboardingScreen />
      ) : (
        <>
          <div className="app-shell">
            <main className="app-frame">
              <Header showDatePicker={activeTab === 'statistik'} />

              {activeTab === 'beranda' && (
                <BerandaView
                  onOpenModal={setModal}
                  onGoStatistik={() => handleTabChange('statistik')}
                />
              )}
              {activeTab === 'statistik' && <StatistikView />}
              {activeTab === 'target' && <TargetView />}
              {activeTab === 'profil' && <ProfilView onOpenModal={setModal} />}
            </main>
          </div>

          <BottomDock activeTab={activeTab} onChange={handleTabChange} />
          <HealthModals modal={modal} onClose={() => setModal(null)} />

          {/* Auto-popup when a paired Bluetooth wearable is detected */}
          {state.wearable.detectedPromptDevice && !state.wearable.connected && (
            <div className="glass-modal-backdrop">
              <div className="glass-modal" role="dialog" aria-modal="true" style={{ textAlign: 'center', display: 'flex', flexDirection: 'column', gap: 14 }}>
                <div
                  style={{
                    width: 48,
                    height: 48,
                    borderRadius: 16,
                    margin: '0 auto',
                    background: 'rgba(96, 165, 250, 0.16)',
                    border: '1px solid rgba(147, 197, 253, 0.3)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Watch size={24} color="#7dd3fc" />
                </div>
                <div>
                  <h3 style={{ margin: 0, fontSize: '1.05rem', fontWeight: 700 }}>Wearable Terdeteksi</h3>
                  <p className="subtle-label" style={{ margin: '6px 0 0', lineHeight: 1.5 }}>
                    Perangkat Bluetooth <strong>{state.wearable.detectedPromptDevice}</strong> terdeteksi. Hubungkan untuk mengaktifkan sensor detak jantung & Heart Pts?
                  </p>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                  <button
                    type="button"
                    className="glass-btn"
                    onClick={() => connectSimulatedWearable(state.wearable.detectedPromptDevice!, 'Smartwatch')}
                  >
                    Hubungkan
                  </button>
                  <button
                    type="button"
                    className="glass-btn glass-btn-secondary"
                    onClick={dismissDetectedWearable}
                  >
                    Nanti
                  </button>
                </div>
              </div>
            </div>
          )}
        </>
      )}
    </>
  );
};

export const App: React.FC = () => (
  <HealthProvider>
    <XiteFitShell />
  </HealthProvider>
);

export default App;
