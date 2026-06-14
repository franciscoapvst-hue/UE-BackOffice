import { useForm } from 'react-hook-form';
import { collection, addDoc, doc, updateDoc } from 'firebase/firestore';
import { db } from '../config/firebase';
import { Restaurant, CATEGORIES } from '../types/restaurant';
import styles from './RestaurantForm.module.css';

interface Props {
  initial?: Restaurant;
  onSuccess: () => void;
  onCancel: () => void;
}

export function RestaurantForm({ initial, onSuccess, onCancel }: Props) {
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<Restaurant>({
    defaultValues: initial ?? {
      name: '', category: 'Hamburguesas', rating: 4.5,
      deliveryTime: '20-30 min', deliveryFee: 0,
      imageUrl: '', tags: [], isOpen: true,
      location: { lat: 0, lng: 0, address: '' },
    },
  });

  async function onSubmit(data: Restaurant) {
    const payload = {
      ...data,
      rating: Number(data.rating),
      deliveryFee: Number(data.deliveryFee),
      tags: typeof data.tags === 'string'
        ? (data.tags as unknown as string).split(',').map(t => t.trim()).filter(Boolean)
        : data.tags,
      location: {
        ...data.location,
        lat: Number(data.location.lat),
        lng: Number(data.location.lng),
      },
    };

    if (initial?.id) {
      await updateDoc(doc(db, 'restaurants', initial.id), payload);
    } else {
      await addDoc(collection(db, 'restaurants'), payload);
    }
    onSuccess();
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className={styles.form}>
      <h2>{initial ? 'Editar restaurante' : 'Nuevo restaurante'}</h2>

      <div className={styles.grid}>
        <label>
          Nombre *
          <input {...register('name', { required: 'Requerido' })} />
          {errors.name && <span className={styles.error}>{errors.name.message}</span>}
        </label>

        <label>
          Categoría *
          <select {...register('category')}>
            {CATEGORIES.map(c => <option key={c}>{c}</option>)}
          </select>
        </label>

        <label>
          Rating (0-5) *
          <input type="number" step="0.1" min="0" max="5" {...register('rating')} />
        </label>

        <label>
          Tiempo de entrega *
          <input placeholder="20-30 min" {...register('deliveryTime', { required: 'Requerido' })} />
        </label>

        <label>
          Costo de envío (S/)
          <input type="number" step="0.5" min="0" {...register('deliveryFee')} />
        </label>

        <label>
          URL de imagen *
          <input placeholder="https://..." {...register('imageUrl', { required: 'Requerido' })} />
        </label>

        <label>
          Tags (separados por coma)
          <input placeholder="Hamburguesas, Papas, Bebidas" {...register('tags')} />
        </label>

        <label className={styles.checkLabel}>
          <input type="checkbox" {...register('isOpen')} />
          Abierto ahora
        </label>
      </div>

      <h3>Ubicación</h3>
      <div className={styles.grid}>
        <label>
          Dirección *
          <input {...register('location.address', { required: 'Requerido' })} />
        </label>
        <label>
          Latitud *
          <input type="number" step="any" {...register('location.lat', { required: 'Requerido' })} />
        </label>
        <label>
          Longitud *
          <input type="number" step="any" {...register('location.lng', { required: 'Requerido' })} />
        </label>
      </div>

      <div className={styles.actions}>
        <button type="button" onClick={onCancel} className={styles.cancelBtn}>Cancelar</button>
        <button type="submit" disabled={isSubmitting} className={styles.submitBtn}>
          {isSubmitting ? 'Guardando...' : initial ? 'Actualizar' : 'Crear restaurante'}
        </button>
      </div>
    </form>
  );
}
