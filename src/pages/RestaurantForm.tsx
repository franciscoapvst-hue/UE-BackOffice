import { useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { collection, addDoc, doc, updateDoc } from 'firebase/firestore';
import { db } from '../config/firebase';
import { supabase } from '../config/supabase';
import { logError, logInfo } from '../services/logger.service';
import type { Restaurant } from '../types/restaurant';
import { CATEGORIES } from '../types/restaurant';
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

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string>(initial?.imageUrl ?? '');
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
  }

  function optimizeImage(file: File): Promise<File> {
    const MAX_SIZE = 800;
    const QUALITY = 0.75;

    return new Promise((resolve) => {
      const img = new Image();
      const url = URL.createObjectURL(file);
      img.onload = () => {
        let { width, height } = img;
        if (width > MAX_SIZE || height > MAX_SIZE) {
          if (width > height) {
            height = Math.round((height * MAX_SIZE) / width);
            width = MAX_SIZE;
          } else {
            width = Math.round((width * MAX_SIZE) / height);
            height = MAX_SIZE;
          }
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        canvas.getContext('2d')!.drawImage(img, 0, 0, width, height);
        URL.revokeObjectURL(url);
        canvas.toBlob(blob => {
          resolve(new File([blob!], file.name.replace(/\.[^.]+$/, '.jpg'), { type: 'image/jpeg' }));
        }, 'image/jpeg', QUALITY);
      };
      img.src = url;
    });
  }

  async function uploadImage(file: File): Promise<string> {
    file = await optimizeImage(file);
    const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
    const fileName = `${Date.now()}_${safeName}`;
    logInfo('uploadImage', `Subiendo imagen: ${fileName}`);
    const { error } = await supabase.storage
      .from('restaurant-images')
      .upload(fileName, file, { upsert: false });

    if (error) {
      logError('uploadImage', error.message);
      throw new Error(error.message);
    }

    setUploadProgress(100);

    const { data } = supabase.storage
      .from('restaurant-images')
      .getPublicUrl(fileName);

    return data.publicUrl;
  }

  async function onSubmit(data: Restaurant) {
    setSubmitError(null);
    try {
      let imageUrl = initial?.imageUrl ?? '';
      if (imageFile) {
        imageUrl = await uploadImage(imageFile);
      }
      logInfo('onSubmit', `Guardando restaurante: ${data.name}`);
      const payload = {
        ...data,
        imageUrl,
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
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : String(e);
      logError('onSubmit', msg);
      setSubmitError(msg);
    }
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
          Tags (separados por coma)
          <input placeholder="Hamburguesas, Papas, Bebidas" {...register('tags')} />
        </label>

        <label className={styles.checkLabel}>
          <input type="checkbox" {...register('isOpen')} />
          Abierto ahora
        </label>
      </div>

      <div className={styles.imageSection}>
        <label>Imagen del restaurante</label>
        <div className={styles.imageUpload} onClick={() => fileInputRef.current?.click()}>
          {imagePreview
            ? <img src={imagePreview} alt="preview" className={styles.imagePreview} />
            : <div className={styles.imagePlaceholder}>📷 Haz clic para subir imagen</div>
          }
        </div>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          style={{ display: 'none' }}
          onChange={handleFileChange}
        />
        {uploadProgress !== null && uploadProgress < 100 && (
          <div className={styles.progressBar}>
            <div className={styles.progressFill} style={{ width: `${uploadProgress}%` }} />
            <span>{uploadProgress}%</span>
          </div>
        )}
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

      {submitError && (
        <div className={styles.submitError}>Error: {submitError}</div>
      )}

      <div className={styles.actions}>
        <button type="button" onClick={onCancel} className={styles.cancelBtn}>Cancelar</button>
        <button type="submit" disabled={isSubmitting} className={styles.submitBtn}>
          {isSubmitting ? 'Guardando...' : initial ? 'Actualizar' : 'Crear restaurante'}
        </button>
      </div>
    </form>
  );
}
