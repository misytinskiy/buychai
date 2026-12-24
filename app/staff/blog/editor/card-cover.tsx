import { useRef, useState } from 'react';
import type { StoryDocument } from '../../../blog/document';
import { articlePhotos, type Cover } from '../../../blog/cover';
import s from './form.module.css';

type Props = {
 document: StoryDocument;
 disabled: boolean;
 onChange: (cover?: Cover) => void;
 onUpload: (file?: File) => void;
};

export default function CardCover({ document, disabled, onChange, onUpload }: Props) {
 const input = useRef<HTMLInputElement>(null);
 const toggle = useRef<HTMLButtonElement>(null);
 const [open, setOpen] = useState(false);
 const { cover } = document;
 const photos = open ? articlePhotos(document) : [];
 function choose(photo: Cover) {
  onChange(photo);
  setOpen(false);
  toggle.current?.focus();
 }
 return <section className={s.cardCover} aria-label="Обложка карточки"
  onDragOver={e => { if (e.dataTransfer.types.includes('Files')) e.preventDefault(); }}
  onDrop={e => { e.preventDefault(); if (!disabled && e.dataTransfer.files.length) { setOpen(false); onUpload(e.dataTransfer.files[0]); } }}>
  <div className={s.cardRow}>
   {cover && <img className={s.cardThumb} src={cover.src} alt={cover.alt} />}
   <div>
    <strong>Обложка карточки</strong>
    <p className={s.requiredHint}>Для блога и главной страницы. {cover ? 'Внутри статьи обложка не появится.' : 'Пока используется фон статьи.'}</p>
    <input ref={input} type="file" hidden accept="image/jpeg,image/png,image/webp" onChange={e => {
     const file = e.target.files?.[0]; e.target.value = '';
     if (file) { setOpen(false); onUpload(file); }
    }} />
    <div className={s.coverActions}>
     <button type="button" disabled={disabled} onClick={() => input.current?.click()}>{cover ? 'Заменить обложку' : 'Загрузить обложку'}</button>
     <button ref={toggle} type="button" disabled={disabled} aria-expanded={open} onClick={() => setOpen(!open)}>Выбрать из статьи</button>
     {cover && <button type="button" disabled={disabled} onClick={() => onChange()}>Сбросить</button>}
    </div>
   </div>
  </div>
  {open && (photos.length ? <div className={s.photoPicker} role="group" aria-label="Фото из статьи">
   {photos.map((photo, i) => <button key={photo.src} type="button" disabled={disabled} aria-pressed={photo.src === cover?.src}
    onClick={() => choose(photo)}><img src={photo.src} alt={photo.alt || `Фото ${i + 1}`} /></button>)}
  </div> : <p className={s.requiredHint}>Добавьте фото в галерею или рецепт, и оно появится здесь.</p>)}
  {cover && <label className={s.coverAlt}>Описание обложки *
   <input id="story-cover-alt" value={cover.alt} maxLength={500} required placeholder="Коротко опишите, что изображено"
    onChange={e => onChange({ ...cover, alt: e.target.value })} />
  </label>}
 </section>;
}
