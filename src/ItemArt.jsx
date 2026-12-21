import { ItemThumb } from './ItemCard.jsx';
import { FileThumb, NotesCover } from './FileManager.jsx';
import VideoPeek from './VideoPeek.jsx';

/** A tool's artwork: its logo, or a letter on its colour. */
export const toolArt = (t) => (/^(\/|https?:)/.test(t.mark || '') ? { type: 'logo', src: t.mark } : { type: 'mark', text: t.mark || (t.name || '?')[0], color: t.color });

/** Any artwork in a card's picture box, dashboard and admin alike.
    notes: a class's picture (or its title on white) · text: words on white · slide: fills the box · cover: a book standing in it ·
    logo, icon, mark: in the middle · person: their initial in a circle */
export default function ItemArt({ art }) {
  const type = art?.type;
  if (art?.file) return <FileThumb file={art.file} />;
  if (type === 'notes') return <ItemThumb fit="cover"><NotesCover title={art.text} />{art.video && <VideoPeek id={art.video} />}</ItemThumb>;
  if (type === 'text') return <ItemThumb fit="cover"><span className="notes-cover"><b>{art.text}</b></span></ItemThumb>;
  if (type === 'person') return <ItemThumb fit="mark" className="is-person"><b aria-hidden="true">{(art.text || '?').trim()[0]?.toUpperCase()}</b></ItemThumb>;
  const img = art?.src && <img src={art.src} alt="" loading="lazy" decoding="async" draggable={false} />;
  return (
    <ItemThumb fit={type === 'slide' ? 'cover' : type === 'cover' ? 'whole' : 'mark'}>
      {type === 'mark' ? <b style={{ background: art.color }}>{art.text}</b> : img}
    </ItemThumb>
  );
}
