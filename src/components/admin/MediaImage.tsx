/* The ONE place the dashboard renders an uploaded/synced picture (rule: no hand-written <img> for library images).
   Always has alt, width and height, and loads lazily. Thumbnails only for now; srcset sizes arrive with the media library (P5). */
export default function MediaImage({ src, alt = "", width = 56, height = 40, className = "thumb", style }: { src: string; alt?: string; width?: number; height?: number; className?: string; style?: React.CSSProperties }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img className={className} src={src} alt={alt} width={width} height={height} loading="lazy" decoding="async" style={style} />;
}
