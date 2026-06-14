import { useEffect, useState, useMemo } from 'react';
import { supabase } from '../config/supabase';
import styles from './LogsPage.module.css';

interface LogEntry {
  id: string;
  service: string;
  level: string;
  event: string;
  metadata: Record<string, unknown> | null;
  ip: string | null;
  duration_ms: number | null;
  timestamp: string;
}

export function LogsPage() {
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [level, setLevel] = useState('all');
  const [search, setSearch] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');

  async function load() {
    setLoading(true);
    let query = supabase
      .from('logs')
      .select('*')
      .order('timestamp', { ascending: false })
      .limit(500);

    if (level !== 'all') query = query.eq('level', level);
    if (dateFrom) query = query.gte('timestamp', new Date(dateFrom).toISOString());
    if (dateTo) {
      const to = new Date(dateTo);
      to.setHours(23, 59, 59, 999);
      query = query.lte('timestamp', to.toISOString());
    }

    const { data } = await query;
    setLogs(data ?? []);
    setLoading(false);
  }

  useEffect(() => {
    load();
    const interval = setInterval(load, 5000);
    return () => clearInterval(interval);
  }, [level, dateFrom, dateTo]);

  const filtered = useMemo(() => {
    if (!search.trim()) return logs;
    const q = search.toLowerCase();
    return logs.filter(l =>
      l.event?.toLowerCase().includes(q) ||
      l.service?.toLowerCase().includes(q) ||
      l.level?.toLowerCase().includes(q) ||
      l.ip?.toLowerCase().includes(q) ||
      JSON.stringify(l.metadata ?? '').toLowerCase().includes(q)
    );
  }, [logs, search]);

  function clearFilters() {
    setLevel('all');
    setSearch('');
    setDateFrom('');
    setDateTo('');
  }

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <h2>Logs <span className={styles.count}>{filtered.length}</span></h2>
        <button className={styles.refreshBtn} onClick={load}>↻ Actualizar</button>
      </div>

      <div className={styles.toolbar}>
        <div className={styles.searchWrapper}>
          <span className={styles.toolbarLabel}>Buscar</span>
          <input
            className={styles.searchInput}
            placeholder="Evento, servicio, mensaje, IP..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>

        <div className={styles.dateWrapper}>
          <span className={styles.toolbarLabel}>Nivel</span>
          <select className={styles.select} value={level} onChange={e => setLevel(e.target.value)}>
            <option value="all">Todos</option>
            <option value="info">Info</option>
            <option value="warn">Warn</option>
            <option value="error">Error</option>
          </select>
        </div>

        <div className={styles.dateWrapper}>
          <span className={styles.dateLabel}>Desde</span>
          <input
            type="date"
            className={styles.dateInput}
            value={dateFrom}
            onChange={e => setDateFrom(e.target.value)}
          />
        </div>

        <div className={styles.dateWrapper}>
          <span className={styles.dateLabel}>Hasta</span>
          <input
            type="date"
            className={styles.dateInput}
            value={dateTo}
            onChange={e => setDateTo(e.target.value)}
          />
        </div>

        {(level !== 'all' || search || dateFrom || dateTo) && (
          <button className={styles.clearBtn} onClick={clearFilters}>✕ Limpiar</button>
        )}
      </div>

      {loading && <p className={styles.loading}>Cargando...</p>}
      {!loading && filtered.length === 0 && <p className={styles.empty}>No hay logs que coincidan.</p>}

      <div className={styles.list}>
        {filtered.map(log => (
          <div key={log.id} className={`${styles.row} ${styles[log.level]}`}>
            <span className={styles.badge}>{log.level}</span>
            <span className={styles.service}>{log.service}</span>
            <span className={styles.event}>{log.event}</span>
            {log.metadata?.message && (
              <span className={styles.message}>{String(log.metadata.message)}</span>
            )}
            <span className={styles.time}>
              {new Date(log.timestamp).toLocaleString('es-PE')}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
