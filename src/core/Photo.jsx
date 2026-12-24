import photos from '../data/photos.json';
import { photoSrc } from './catalog.js';

/** Фото начинки у розрізі. alt порожній, якщо назва стоїть поруч текстом. */
export function Photo({ id, alt = '', sizes = '(max-width: 760px) 90vw, 480px', eager = false, ...rest }) {
  const { w, h } = photos[id];
  return (
    <img src={photoSrc(id, 480)} srcSet={`${photoSrc(id, 480)} 480w, ${photoSrc(id, 940)} 940w`} sizes={sizes}
      width={w} height={h} alt={alt} loading={eager ? 'eager' : 'lazy'} decoding="async" draggable="false" {...rest} />
  );
}
