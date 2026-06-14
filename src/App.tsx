import { useState } from 'react';
import { RestaurantList } from './pages/RestaurantList';
import { RestaurantForm } from './pages/RestaurantForm';
import { LogsPage } from './pages/LogsPage';
import type { Restaurant } from './types/restaurant';
import './App.css';

type View = 'list' | 'form' | 'logs';

export default function App() {
  const [view, setView] = useState<View>('list');
  const [editing, setEditing] = useState<Restaurant | undefined>();
  const [refresh, setRefresh] = useState(0);

  function handleSuccess() {
    setView('list');
    setEditing(undefined);
    setRefresh(r => r + 1);
  }

  function handleEdit(r: Restaurant) {
    setEditing(r);
    setView('form');
  }

  function handleNew() {
    setEditing(undefined);
    setView('form');
  }

  return (
    <div className="app">
      <header className="topbar">
        <div className="logo">🍔 UE BackOffice</div>
        <nav style={{ display: 'flex', gap: '8px' }}>
          <button className={view === 'list' ? 'nav-active' : 'nav-btn'} onClick={() => setView('list')}>
            Restaurantes
          </button>
          <button className={view === 'logs' ? 'nav-active' : 'nav-btn'} onClick={() => setView('logs')}>
            Logs
          </button>
        </nav>
      </header>

      <main className="main">
        {view === 'list' && (
          <RestaurantList onEdit={handleEdit} onNew={handleNew} refresh={refresh} />
        )}
        {view === 'form' && (
          <RestaurantForm
            initial={editing}
            onSuccess={handleSuccess}
            onCancel={() => setView('list')}
          />
        )}
        {view === 'logs' && <LogsPage />}
      </main>
    </div>
  );
}
