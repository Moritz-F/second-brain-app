import type { SVGProps } from 'react'

const S = (p: Omit<SVGProps<SVGSVGElement>, 'd'> & { d: string | string[]; size?: number }) => {
  const { d, size = 18, ...rest } = p
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round" aria-hidden {...rest}>
      {(Array.isArray(d) ? d : [d]).map((x, i) => (
        <path key={i} d={x} />
      ))}
    </svg>
  )
}
type P = SVGProps<SVGSVGElement> & { size?: number }

export const ISearch = (p: P) => <S {...p} d={['M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14z', 'm20 20-4-4']} />
export const IPlus = (p: P) => <S {...p} d={['M12 5v14', 'M5 12h14']} />
export const IHome = (p: P) => <S {...p} d={['M4 10.5 12 4l8 6.5V20a1 1 0 0 1-1 1h-4v-6h-6v6H5a1 1 0 0 1-1-1z']} />
export const IInbox = (p: P) => <S {...p} d={['M4 13h4l1.5 3h5L16 13h4', 'M5.5 5h13L21 13v6a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1v-6z']} />
export const IStar = (p: P & { filled?: boolean }) => {
  const { filled, ...rest } = p
  return <S {...rest} fill={filled ? 'currentColor' : 'none'} d="m12 3.5 2.6 5.3 5.9.9-4.3 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8-4.3-4.1 5.9-.9z" />
}
export const ITrash = (p: P) => <S {...p} d={['M4 7h16', 'M10 11v6M14 11v6', 'M6 7l1 13h10l1-13', 'M9 7V4h6v3']} />
export const ISettings = (p: P) => (
  <S {...p} d={['M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z', 'M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z']} />
)
export const IHelp = (p: P) => <S {...p} d={['M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z', 'M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .8-1 1.5v.2', 'M12 17h.01']} />
export const ILink = (p: P) => <S {...p} d={['M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1', 'M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1']} />
export const IMic = (p: P) => <S {...p} d={['M12 15a3 3 0 0 0 3-3V6a3 3 0 0 0-6 0v6a3 3 0 0 0 3 3z', 'M19 11a7 7 0 0 1-14 0', 'M12 18v3']} />
export const IFile = (p: P) => <S {...p} d={['M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z', 'M14 3v5h5']} />
export const IText = (p: P) => <S {...p} d={['M5 6h14', 'M5 11h14', 'M5 16h9']} />
export const IChevron = (p: P) => <S {...p} d="m9 6 6 6-6 6" />
export const ICheck = (p: P) => <S {...p} d="m5 12.5 4.5 4.5L19 7.5" />
export const IX = (p: P) => <S {...p} d={['M6 6l12 12', 'M18 6 6 18']} />
export const IMore = (p: P) => <S {...p} d={['M5 12h.01', 'M12 12h.01', 'M19 12h.01']} strokeWidth={3} />
export const IDrag = (p: P) => <S {...p} d={['M9 6h.01M15 6h.01M9 12h.01M15 12h.01M9 18h.01M15 18h.01']} strokeWidth={2.6} />
export const IUpload = (p: P) => <S {...p} d={['M12 15V4', 'm7 9 5-5 5 5', 'M5 15v4a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-4']} />
export const IUndo = (p: P) => <S {...p} d={['M9 14 4 9l5-5', 'M4 9h10a6 6 0 0 1 0 12h-3']} />
export const IArrowLeft = (p: P) => <S {...p} d={['M19 12H5', 'm11 18-6-6 6-6']} />
export const ISpark = (p: P) => <S {...p} d={['M12 3v4M12 17v4M3 12h4M17 12h4M5.6 5.6l2.8 2.8M15.6 15.6l2.8 2.8M5.6 18.4l2.8-2.8M15.6 8.4l2.8-2.8']} />
export const IDoc = (p: P) => <S {...p} d={['M7 3h10a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z', 'M9 8h6M9 12h6M9 16h4']} />

export const sourceIcon = (k: string, size = 15) =>
  k === 'web' ? <ILink size={size} /> : k === 'voice' ? <IMic size={size} /> : k === 'pdf' || k === 'file' ? <IFile size={size} /> : <IText size={size} />

/** PARA-Füllstand: ● Projects, ◕ Areas, ◑ Resources, ○ Archives */
export function ParaDot({ para, size = 14 }: { para: string; size?: number }) {
  const r = 6
  const fill = { projects: 1, areas: 0.75, resources: 0.5, archives: 0 }[para as 'projects'] ?? 0
  const h = 2 * r * fill
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" aria-hidden className="para-dot">
      <defs>
        <clipPath id={`pd-${para}`}>
          <rect x="0" y={8 + r - h} width="16" height={h} />
        </clipPath>
      </defs>
      <circle cx="8" cy="8" r={r} fill="none" stroke="currentColor" strokeWidth="1.6" />
      <circle cx="8" cy="8" r={r} fill="currentColor" clipPath={`url(#pd-${para})`} />
    </svg>
  )
}
export const IBook = (p: P) => <S {...p} d={['M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5z', 'M4 20.5A2.5 2.5 0 0 0 6.5 23H20v-5', 'M8 7h8']} />
export const IRestore = (p: P) => <S {...p} d={['M3 12a9 9 0 1 0 3-6.7', 'M3 4v5h5']} />
export const IPencil = (p: P) => <S {...p} d={['M4 20h4L19 9l-4-4L4 16z', 'm13.5 6.5 4 4']} />
