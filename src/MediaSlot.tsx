import { Icon } from './ui';

interface Photo {
  src: string;
  alt: string;
}

export function MediaSlot({ label, tone = 'blue', photo }: {
  label: string;
  tone?: 'blue' | 'sand' | 'mint' | 'rose' | 'dark';
  photo?: Photo;
}) {
  return <figure className="media-slot" data-tone={tone}>
    {photo ? <img className="slot-image" src={photo.src} alt={photo.alt} loading="lazy" /> : <>
      <Icon name="image" size={30} />
      <figcaption>{label}</figcaption>
    </>}
  </figure>;
}
