// Line icons (24px grid, 1.6 stroke) used on service cards and in the menus.
const PATHS = {
  registration: 'M14 3H6a1 1 0 0 0-1 1v16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V8l-5-5Zm0 0v5h5M9 13h6M9 17h4',
  labour: 'M4 15a8 8 0 0 1 16 0M2 18h20v-3H2v3ZM10 7V4h4v3M8 15V9M16 15V9',
  payroll: 'M3 7h18v12H3zM3 11h18M7 15h3M16 4H8',
  legal: 'M12 3v18M7 21h10M5 7h14M5 7l-3 7a3 3 0 0 0 6 0L5 7Zm14 0-3 7a3 3 0 0 0 6 0l-3-7Z',
  posh: 'M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6l-8-3Zm0 6a2 2 0 1 0 0 4 2 2 0 0 0 0-4Zm-3.5 8a3.5 3.5 0 0 1 7 0',
  industrial: 'M3 21V10l6 4v-4l6 4V5h4v16H3Zm4-4h2m4 0h2',
  wages: 'M7 5h10M7 9h10M12 9a4 4 0 0 1-4 4h-1l7 6',
  tax: 'M6 3h12v18l-3-2-3 2-3-2-3 2V3Zm3 5h6M9 12h6M9 16h3',
  welfare: 'M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10Z',
  clock: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18Zm0 4v5l3 2',
  calendar: 'M4 5h16v15H4zM4 9h16M8 3v4M16 3v4M8 13h2M14 13h2M8 17h2',
  checklist: 'M4 5h16v15H4zM4 9h16M8 3v4M16 3v4M9 15l2 2 4-4',
  article: 'M4 5c3-1 6-1 8 1 2-2 5-2 8-1v14c-3-1-6-1-8 1-2-2-5-2-8-1V5Zm8 1v14',
  bell: 'M6 16V11a6 6 0 0 1 12 0v5l2 2H4l2-2Zm4 4a2 2 0 0 0 4 0',
  download: 'M12 4v11m0 0-4-4m4 4 4-4M4 19h16',
  help: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18Zm-2.5 7a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6V15m0 2.5v.5',
  network: 'M12 5a2 2 0 1 0 0-.01M5 18a2 2 0 1 0 0-.01M19 18a2 2 0 1 0 0-.01M12 7v4m0 0-6 5m6-5 6 5',
} as const

export type IconName = keyof typeof PATHS

export function Icon({ name, size = 24 }: { name: IconName; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d={PATHS[name]} />
    </svg>
  )
}
