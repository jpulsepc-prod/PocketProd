export type IconName =
  | 'play'
  | 'pause'
  | 'stop'
  | 'save'
  | 'folder'
  | 'folderPlus'
  | 'download'
  | 'upload'
  | 'plus'
  | 'copy'
  | 'trash'
  | 'pencil'
  | 'eraser'
  | 'mic'
  | 'chevronUp'
  | 'chevronDown'
  | 'x'
  | 'wave'
  | 'home'
  | 'loop'
  | 'grid'
  | 'piano'
  | 'sliders'
  | 'music'
  | 'disc'
  | 'settings'
  | 'image'
  | 'check'
  | 'layers'
  | 'search'
  | 'arrowLeft'
  | 'chevronRight'
  | 'power'
  | 'fader'
  | 'metro';

const ICONS: Record<IconName, string> = {
  play: '<path d="M8 5.2v13.6L19 12z" fill="currentColor" stroke="none"/>',
  pause: '<rect x="6.5" y="5" width="4" height="14" rx="1.2" fill="currentColor" stroke="none"/><rect x="13.5" y="5" width="4" height="14" rx="1.2" fill="currentColor" stroke="none"/>',
  stop: '<rect x="6" y="6" width="12" height="12" rx="2" fill="currentColor" stroke="none"/>',
  save: '<path d="M5 4h11l3 3v13H5z"/><path d="M8 4v5h7V4"/><rect x="8" y="13" width="8" height="5" rx="0.8"/>',
  folder: '<path d="M3 7.5A2.5 2.5 0 0 1 5.5 5h3.8l2 2.2h7.2A2.5 2.5 0 0 1 21 9.7v7.8a2.5 2.5 0 0 1-2.5 2.5h-13A2.5 2.5 0 0 1 3 17.5z"/>',
  folderPlus: '<path d="M3 7.5A2.5 2.5 0 0 1 5.5 5h3.8l2 2.2h7.2A2.5 2.5 0 0 1 21 9.7v7.8a2.5 2.5 0 0 1-2.5 2.5h-13A2.5 2.5 0 0 1 3 17.5z"/><path d="M12 11v6M9 14h6"/>',
  download: '<path d="M12 3.5v11"/><path d="m7.5 10.5 4.5 4.5 4.5-4.5"/><path d="M4.5 20h15"/>',
  upload: '<path d="M12 20.5v-11"/><path d="m7.5 13.5 4.5-4.5 4.5 4.5"/><path d="M4.5 4h15"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  copy: '<rect x="8" y="8" width="12" height="12" rx="2.2"/><path d="M16 8V6.2A2.2 2.2 0 0 0 13.8 4H6.2A2.2 2.2 0 0 0 4 6.2v7.6A2.2 2.2 0 0 0 6.2 16H8"/>',
  trash: '<path d="M4 7h16"/><path d="M9.5 7V4.8h5V7"/><path d="m6.5 7 1 12.5h9L17.5 7"/><path d="M10 11v5.5M14 11v5.5"/>',
  pencil: '<path d="m4 20 4.4-1L20 7.4 16.6 4 5 15.6z"/><path d="m14.4 6.2 3.4 3.4"/>',
  eraser: '<path d="m8.5 20-4.7-4.7 8.9-8.9 6.9 6.9-6.7 6.7z"/><path d="m9.3 9.8 6.6 6.6M8.5 20H20"/>',
  mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0"/><path d="M12 18v3M8 21h8"/>',
  chevronUp: '<path d="m6 14.5 6-6 6 6"/>',
  chevronDown: '<path d="m6 9.5 6 6 6-6"/>',
  x: '<path d="M6 6l12 12M18 6 6 18"/>',
  wave: '<path d="M3 12h2l2-5 3 10 3-13 3 15 2-7h3"/>',
  home: '<path d="m3.5 10.5 8.5-7 8.5 7"/><path d="M6 9.5V20h12V9.5"/><path d="M10 20v-5.5h4V20"/>',
  loop: '<path d="M17 3.5 20.5 7 17 10.5"/><path d="M4 11V9a2 2 0 0 1 2-2h14"/><path d="M7 20.5 3.5 17 7 13.5"/><path d="M20 13v2a2 2 0 0 1-2 2H4"/>',
  grid: '<rect x="3" y="4" width="18" height="4.2" rx="1.2"/><rect x="3" y="10" width="12" height="4.2" rx="1.2"/><rect x="3" y="16" width="15.5" height="4.2" rx="1.2"/>',
  piano: '<rect x="3" y="5" width="18" height="14" rx="2.2"/><path d="M8.5 5v8.5M12 5v8.5M15.5 5v8.5"/>',
  sliders: '<path d="M5 4v6M5 14v6M12 4v2M12 10v10M19 4v10M19 18v2"/><circle cx="5" cy="12" r="2"/><circle cx="12" cy="8" r="2"/><circle cx="19" cy="16" r="2"/>',
  music: '<path d="M9 18V5l10-2v13"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="16.5" cy="16" r="2.5"/>',
  disc: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="2.2"/><path d="M12 3.5a8.5 8.5 0 0 1 8.5 8.5"/>',
  settings: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .34 1.87l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.7 1.7 0 0 0-1.87-.34 1.7 1.7 0 0 0-1 1.55V21a2 2 0 1 1-4 0v-.09a1.7 1.7 0 0 0-1.11-1.55 1.7 1.7 0 0 0-1.87.34l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.7 1.7 0 0 0 .34-1.87 1.7 1.7 0 0 0-1.55-1H3a2 2 0 1 1 0-4h.09A1.7 1.7 0 0 0 4.64 8.6a1.7 1.7 0 0 0-.34-1.87l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.7 1.7 0 0 0 1.87.34H9a1.7 1.7 0 0 0 1-1.55V3a2 2 0 1 1 4 0v.09a1.7 1.7 0 0 0 1 1.55 1.7 1.7 0 0 0 1.87-.34l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.7 1.7 0 0 0-.34 1.87V9a1.7 1.7 0 0 0 1.55 1H21a2 2 0 1 1 0 4h-.09a1.7 1.7 0 0 0-1.51 1z"/>',
  image: '<rect x="3" y="4" width="18" height="16" rx="2.5"/><circle cx="8.5" cy="9.5" r="1.6"/><path d="m4 17.5 5-5 4 4 2.5-2.5 4.5 4.5"/>',
  check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
  layers: '<path d="m12 3 9 5-9 5-9-5z"/><path d="m3 13 9 5 9-5"/>',
  search: '<circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/>',
  arrowLeft: '<path d="M20 12H4"/><path d="m10 6-6 6 6 6"/>',
  chevronRight: '<path d="m9.5 6 6 6-6 6"/>',
  power: '<path d="M12 3v9"/><path d="M6.6 6.6a7.5 7.5 0 1 0 10.8 0"/>',
  fader: '<path d="M6 4v16M12 4v16M18 4v16"/><rect x="3.4" y="13.4" width="5.2" height="3.2" rx="1" fill="currentColor" stroke="none"/><rect x="9.4" y="7" width="5.2" height="3.2" rx="1" fill="currentColor" stroke="none"/><rect x="15.4" y="10.6" width="5.2" height="3.2" rx="1" fill="currentColor" stroke="none"/>',
  metro: '<path d="M4.5 20.5h15"/><path d="m7.5 20.5 3-15h3l3 15"/><path d="m12 13.5 3.6-6.5"/><circle cx="12" cy="14.2" r="1.1" fill="currentColor" stroke="none"/>',
};

export function icon(name: IconName, size = 16): string {
  return `<svg class="ico" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${ICONS[name]}</svg>`;
}
