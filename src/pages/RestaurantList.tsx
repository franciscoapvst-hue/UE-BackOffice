import { useEffect, useState } from 'react';
import { collection, getDocs, deleteDoc, doc } from 'firebase/firestore';
import { db } from '../config/firebase';
import type { Restaurant } from '../types/restaurant';
import styles from './RestaurantList.module.css';

interface Props {
  onEdit: (r: Restaurant) => void;
  onNew: () => void;
  refresh: number;
}

export function RestaurantList({ onEdit, onNew, refresh }: Props) {
  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      setLoading(true);
      const snap = await getDocs(collection(db, 'restaurants'));
      setRestaurants(snap.docs.map(d => ({ id: d.id, ...d.data() } as Restaurant)));
      setLoading(false);
    }
    load();
  }, [refresh]);

  async function handleDelete(id: string, name: string) {
    if (!confirm(`¿Eliminar "${name}"?`)) return;
    await deleteDoc(doc(db, 'restaurants', id));
    setRestaurants(prev => prev.filter(r => r.id !== id));
  }

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <h2>Restaurantes <span className={styles.count}>{restaurants.length}</span></h2>
        <button onClick={onNew} className={styles.newBtn}>+ Nuevo restaurante</button>
      </div>

      {loading && <p className={styles.loading}>Cargando...</p>}

      {!loading && restaurants.length === 0 && (
        <div className={styles.empty}>
          <p>No hay restaurantes aún.</p>
          <button onClick={onNew} className={styles.newBtn}>Crear el primero</button>
        </div>
      )}

      <div className={styles.grid}>
        {restaurants.map(r => (
          <div key={r.id} className={styles.card}>
            <img src={r.imageUrl} alt={r.name} className={styles.img} onError={e => (e.currentTarget.src = 'https://via.placeholder.com/300x160?text=Sin+imagen')} />
            <div className={styles.cardBody}>
              <div className={styles.cardTop}>
                <span className={styles.name}>{r.name}</span>
                <span className={r.isOpen ? styles.open : styles.closed}>{r.isOpen ? 'Abierto' : 'Cerrado'}</span>
              </div>
              <p className={styles.meta}>{r.category} · ⭐ {r.rating} · {r.deliveryTime}</p>
              <p className={styles.address}>{r.location?.address}</p>
              <div className={styles.cardActions}>
                <button onClick={() => onEdit(r)} className={styles.editBtn}>Editar</button>
                <button onClick={() => handleDelete(r.id!, r.name)} className={styles.deleteBtn}>Eliminar</button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
