const paths = {
  refresh: 'M20 11a8 8 0 0 0-14-4L4 9m0-5v5h5M4 13a8 8 0 0 0 14 4l2-2m0 5v-5h-5',
  menu: 'M4 6h16M4 12h16M4 18h16',
  search: 'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14Zm9 16-4-4',
  plus: 'M12 5v14M5 12h14',
  minus: 'M5 12h14',
  power: 'M12 3v9M7 6a8 8 0 1 0 10 0',
  eye: 'M2 12s3.5-6 10-6 10 6 10 6-3.500 6-10 6S2 12 2 12Zm10-3a3 3 0 1 0 0 6 3 3 0 0 0 0-6Z',
  edit: 'M4 20h4L19 9l-4-4L4 16v4ZM14 6l4 4',
  trash: 'M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5',
  grid: 'M4 4h6v6H4V4Zm10 0h6v6h-6V4ZM4 14h6v6H4v-6Zm10 0h6v6h-6v-6Z',
  list: 'M9 6h11M9 12h11M9 18h11M4 6h1M4 12h1M4 18h1',
  mail: 'M3 6h18v12H3V6Zm0 1 9 7 9-7',
  shield: 'M12 3 5 6v5c0 5 3 8 7 10 4-2 7-5 7-10V6l-7-3Z',
  user: 'M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8ZM4 21c1-4 4-6 8-6s7 2 8 6',
  globe: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18ZM3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18',
  chevron: 'M6 9l6 6 6-6',
  check: 'M5 12l5 5 9-10',
  chart: 'M11 4a8 8 0 1 0 9 9h-9V4ZM15 3v6h6a6 6 0 0 0-6-6Z',
  users: 'M9 5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7ZM3 20c.5-4 3-5.500 6-5.500s5.500 1.500 6 5.500M17 8v6M14 11h6',
  bell: 'M6 16v-5a6 6 0 0 1 12 0v5l2 2H4l2-2ZM10 21h4',
  calendar: 'M5 6h14v14H5V6Zm0 4h14M9 3v4M15 3v4',
  logout: 'M10 4H5v16h5M14 8l4 4-4 4M18 12H9',
  camera: 'M4 8h4l2-3h4l2 3h4v11H4V8Zm8 2a3.500 3.500 0 1 0 0 7 3.500 3.500 0 0 0 0-7Z',
  pin: 'M12 21s7-6 7-11a7 7 0 1 0-14 0c0 5 7 11 7 11Zm0-13a3 3 0 1 0 0 6 3 3 0 0 0 0-6Z',
  key: 'M8 11a4 4 0 1 0 0 8 4 4 0 0 0 0-8Zm3 1 9-9M16 7l3 3',
  share: 'M6 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6Zm11-6a3 3 0 1 0 0 6 3 3 0 0 0 0-6Zm0 12a3 3 0 1 0 0 6 3 3 0 0 0 0-6ZM9 11l5-4M9 13l5 4',
  phone: 'M5 4h4l2 5-3 2c1 3 3 5 6 6l2-3 5 2v4c-9 1-17-7-16-16Z',
  card: 'M3 5h18v14H3V5Zm4 5h4M7 14h10',
  music: 'M9 18V5l10-2v12M9 18a3 3 0 1 1-6 0 3 3 0 0 1 6 0Zm10-3a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z',
  play: 'M3 6h18v12H3V6Zm7 3 5 3-5 3V9Z',
  close: 'M6 6l12 12M18 6 6 18',
  bag: 'M4 4h16v16H4V4Zm0 4h16M8 11a4 4 0 0 0 8 0',
  tag: 'M3 3h8l10 10-8 8L3 11V3Zm4 4h1',
  trend: 'M3 17l6-6 4 4 8-8M15 7h6v6',
  file: 'M6 3h9l4 4v14H6V3Zm3 8h7M9 15h7',
  dollar: 'M12 3v18M16 7c-1-1.500-2.500-2-4-2-2.500 0-4 1.300-4 3.300 0 4.400 8 2.700 8 7.200 0 2-1.500 3.500-4 3.500-1.800 0-3.300-.700-4-2',
  qr: 'M4 4h6v6H4V4Zm10 0h6v6h-6V4ZM4 14h6v6H4v-6Zm10 0h2v2h-2v-2Zm4 4h2v2h-2v-2Zm0-4h2M14 20h1',
  crown: 'M4 17 3 7l5 4 4-6 4 6 5-4-1 10H4Zm0 3h16',
  eyeOff: 'M3 3l18 18M10 6.200c7-.800 12 5.800 12 5.800a17 17 0 0 1-3 3.500M6 7.500A17 17 0 0 0 2 12s3.500 6 10 6c1.500 0 2.800-.300 4-.800',
  moon: 'M20 14A8 8 0 0 1 10 4a8 8 0 1 0 10 10Z',
  more: 'M5 12h.010M12 12h.010M19 12h.010',
  download: 'M12 4v11M7 11l5 5 5-5M5 20h14',
  printer: 'M7 9V4h10v5M7 18H4V9h16v9h-3M7 14h10v6H7v-6Z',
  folder: 'M3 6h6l2 2h10v11H3V6Z',
  cart: 'M3 4h2l2.500 11h11L21 7H6M9 19h.010M17 19h.010',
  box: 'M12 3l9 4.500v9L12 21l-9-4.500v-9L12 3ZM3 7.500l9 4.500 9-4.500M12 12v9',
  building: 'M4 21V4h10v17M14 9h6v12M2 21h20M7 8h4M7 12h4M7 16h4',
  first: 'M17 6l-6 6 6 6M7 6v12',
  prev: 'M15 6l-6 6 6 6',
  next: 'M9 6l6 6-6 6',
  last: 'M7 6l6 6-6 6M17 6v12',
}

export type IconName = keyof typeof paths

export function Icon({ name, className = 'size-4' }: { name: IconName; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden className={className}>
      <path d={paths[name]} />
    </svg>
  )
}
