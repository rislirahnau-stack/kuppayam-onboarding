import type { ReactNode, SVGProps } from 'react'

export type P = SVGProps<SVGSVGElement> & { size?: number }
export function I({ size = 18, children, ...rest }: P & { children: ReactNode }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.7}
      strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...rest}>{children}</svg>
  )
}
export const Grid = (p: P) => <I {...p}><rect x="4" y="4" width="6.5" height="6.5" rx="1.5" /><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.5" /><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.5" /><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.5" /></I>
export const Cube = (p: P) => <I {...p}><path d="M12 3l8 4.5v9L12 21l-8-4.5v-9z" /><path d="M4 7.5l8 4.5 8-4.5M12 12v9" /></I>
export const Bubble = (p: P) => <I {...p}><path d="M20 12a8 8 0 0 1-11.6 7.1L4 20l1-4.2A8 8 0 1 1 20 12z" /><path d="M9 11h6M9 14h4" /></I>
export const Cart = (p: P) => <I {...p}><path d="M3 4h2.5l2.2 10.5h10.6L20.5 7H7" /><circle cx="9.5" cy="19" r="1.3" /><circle cx="17" cy="19" r="1.3" /></I>
export const Wallet = (p: P) => <I {...p}><rect x="3.5" y="6" width="17" height="13" rx="2.5" /><path d="M3.5 9.5h17M16 14h1.5" /><path d="M6 6l9-2.5 1 2.5" /></I>
export const Hanger = (p: P) => <I {...p}><path d="M12 8.5a2 2 0 1 1 2-2" /><path d="M12 8.5v1L3.5 16a1.2 1.2 0 0 0 .7 2.2h15.6a1.2 1.2 0 0 0 .7-2.2L12 9.5" /></I>
export const Store = (p: P) => <I {...p}><path d="M3 20h18M5 20V10h14v10M3.5 10l2-5h13l2 5" /><path d="M9 20v-5h6v5M8 13h.01M16 13h.01" /></I>
export const Chart = (p: P) => <I {...p}><path d="M4 4v16h16" /><path d="M7 15l4-4 3 3 5-6" /></I>
export const Spark = (p: P) => <I {...p}><path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z" /><path d="M18.5 15.5l.7 1.8 1.8.7-1.8.7-.7 1.8-.7-1.8-1.8-.7 1.8-.7z" /></I>
export const Gear = (p: P) => <I {...p}><circle cx="12" cy="12" r="3" /><path d="M19.4 15a1.6 1.6 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.6 1.6 0 0 0-1.8-.3 1.6 1.6 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.6 1.6 0 0 0-1-1.5 1.6 1.6 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.6 1.6 0 0 0 .3-1.8 1.6 1.6 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.6 1.6 0 0 0 1.5-1 1.6 1.6 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.6 1.6 0 0 0 1.8.3H9a1.6 1.6 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.6 1.6 0 0 0 1 1.5 1.6 1.6 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.6 1.6 0 0 0-.3 1.8V9a1.6 1.6 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.6 1.6 0 0 0-1.5 1z" /></I>
export const Help = (p: P) => <I {...p}><circle cx="12" cy="12" r="9" /><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6v.3M12 17h.01" /></I>
export const Search = (p: P) => <I {...p}><circle cx="11" cy="11" r="6.5" /><path d="M20 20l-4.2-4.2" /></I>
export const Bell = (p: P) => <I {...p}><path d="M6 16V11a6 6 0 1 1 12 0v5l1.5 2h-15z" /><path d="M10 20.5a2 2 0 0 0 4 0" /></I>
export const Plus = (p: P) => <I {...p}><path d="M12 5v14M5 12h14" /></I>
export const Down = (p: P) => <I {...p}><path d="M6 9l6 6 6-6" /></I>
export const Right = (p: P) => <I {...p}><path d="M5 12h14M13 6l6 6-6 6" /></I>
export const Trend = (p: P) => <I {...p}><path d="M3 17l6-6 4 4 8-8" /><path d="M15 7h6v6" /></I>
export const Shirt = (p: P) => <I {...p}><path d="M8 3.5L3.5 6.5l2 4 2-1V20h9V9.5l2 1 2-4L16 3.5c-.5 1.5-2 2.5-4 2.5s-3.5-1-4-2.5z" /></I>
export const Send = (p: P) => <I {...p}><path d="M21 3L10 14M21 3l-6.5 18-4.5-7-7-4.5z" /></I>
export const Chat = (p: P) => <I {...p}><path d="M20 12a8 8 0 0 1-11.6 7.1L4 20l1-4.2A8 8 0 1 1 20 12z" /></I>
export const Link = (p: P) => <I {...p}><path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1" /><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1" /></I>
export const Bars = (p: P) => <I {...p}><path d="M7 17v-4M12 17V8M17 17v-7" /></I>
export const Tick = (p: P) => <I {...p}><path d="M5 12.5l4.5 4.5L19 7.5" /></I>
export const Dots = (p: P) => <I {...p}><circle cx="6" cy="12" r="1" fill="currentColor" /><circle cx="12" cy="12" r="1" fill="currentColor" /><circle cx="18" cy="12" r="1" fill="currentColor" /></I>
export const Collapse = (p: P) => <I {...p}><path d="M13 7l-5 5 5 5M18 7l-5 5 5 5" /></I>
export const Expand = (p: P) => <I {...p}><path d="M6 7l5 5-5 5M11 7l5 5-5 5" /></I>
export const External = (p: P) => <I {...p}><path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5" /></I>
export const Phone = (p: P) => <I {...p}><path d="M5 4h3.5l1.5 4.5-2.2 1.4a11 11 0 0 0 6.3 6.3l1.4-2.2L20 15.5V19a1.5 1.5 0 0 1-1.6 1.5A16 16 0 0 1 3.5 5.6 1.5 1.5 0 0 1 5 4z" /></I>
export const Close = (p: P) => <I {...p}><path d="M6 6l12 12M18 6L6 18" /></I>
export const Copy = (p: P) => <I {...p}><rect x="8.5" y="8.5" width="11" height="11" rx="2" /><path d="M15.5 8.5V6a1.5 1.5 0 0 0-1.5-1.5H6A1.5 1.5 0 0 0 4.5 6v8A1.5 1.5 0 0 0 6 15.5h2.5" /></I>
export const Trash = (p: P) => <I {...p}><path d="M5 7h14M10 7V5h4v2M7 7l1 12.5h8L17 7" /></I>
export const Minus = (p: P) => <I {...p}><path d="M5 12h14" /></I>
export const Cal = (p: P) => <I {...p}><rect x="4" y="5.5" width="16" height="14" rx="2" /><path d="M4 10h16M8.5 3.5v4M15.5 3.5v4" /></I>
export const Alert = (p: P) => <I {...p}><circle cx="12" cy="12" r="9" /><path d="M12 7.5v5M12 16h.01" /></I>
export const Download = (p: P) => <I {...p}><path d="M12 4v11M7.5 10.5L12 15l4.5-4.5M5 19.5h14" /></I>
export const Clip = (p: P) => <I {...p}><path d="M20 11.5l-7.8 7.8a5 5 0 0 1-7-7L13 4.5a3.3 3.3 0 0 1 4.7 4.7l-7.8 7.8a1.7 1.7 0 0 1-2.4-2.4l7.2-7.2" /></I>
export const Truck = (p: P) => <I {...p}><path d="M3 6h11v10H3zM14 9.5h4l3 3.5v3h-7" /><circle cx="7" cy="17.5" r="1.8" /><circle cx="17.5" cy="17.5" r="1.8" /></I>
export const Heart = (p: P) => <I {...p}><path d="M12 20s-7.5-4.6-7.5-10A4.2 4.2 0 0 1 12 7.6 4.2 4.2 0 0 1 19.5 10c0 5.4-7.5 10-7.5 10z" /></I>
export const Brush = (p: P) => <I {...p}><path d="M14.5 4.5l5 5-7.5 7.5-5-5z" /><path d="M7 12l-2.5 2.5c-1 1-.5 3-2 4.5 2 .5 4.5 0 5.5-1L10.5 15.5" /></I>
export const Rupee = (p: P) => <I {...p}><path d="M7 5h10M7 9h10M7 5h3.5a4 4 0 0 1 0 8H7l7 6" /></I>
export const Doc = (p: P) => <I {...p}><path d="M7 3.5h7l4 4V20a.5.5 0 0 1-.5.5h-10.5A.5.5 0 0 1 6.5 20V4a.5.5 0 0 1 .5-.5z" /><path d="M14 3.5V8h4M9.5 12.5h5M9.5 16h5" /></I>
export const Clock = (p: P) => <I {...p}><circle cx="12" cy="12" r="8.5" /><path d="M12 7.5V12l3 2" /></I>
export const Play = (p: P) => <I {...p}><path d="M8 5.5v13l10.5-6.5z" fill="currentColor" /></I>
export const Pause = (p: P) => <I {...p}><path d="M8 5.5v13M16 5.5v13" strokeWidth={3} /></I>
export const Back = (p: P) => <I {...p}><path d="M19 12H5M11 6l-6 6 6 6" /></I>
export const Camera = (p: P) => <I {...p}><path d="M4 8.5A1.5 1.5 0 0 1 5.5 7h2l1.5-2h6l1.5 2h2A1.5 1.5 0 0 1 20 8.5v9a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 17.5z" /><circle cx="12" cy="12.5" r="3.5" /></I>
export const Pin = (p: P) => <I {...p}><path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11z" /><circle cx="12" cy="10" r="2.4" /></I>
export const Img = (p: P) => <I {...p}><rect x="3.5" y="4.5" width="17" height="15" rx="2" /><circle cx="9" cy="10" r="1.6" /><path d="M20.5 16l-5-5-9 8.5" /></I>
export const Tag = (p: P) => <I {...p}><path d="M3.5 12.5V4.5h8l9 9-8 8z" /><circle cx="8" cy="9" r="1.4" /></I>
export const Scissors = (p: P) => <I {...p}><circle cx="6" cy="6" r="2.5" /><circle cx="6" cy="18" r="2.5" /><path d="M8 7.5L20 18M8 16.5L20 6" /></I>
export const LogOut = (p: P) => <I {...p}><path d="M14 4h4a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-4M10 16l-4-4 4-4M6 12h9" /></I>
