export interface GameEntry {
  slug: string
  name: string
  url: string
  thumb: string
  pixel: boolean
  objectPosition?: string
}

export const MAIN_GAMES: GameEntry[] = [
  {
    slug: 'puff',
    name: 'Puff',
    url: 'https://games.songjian.li/puff/',
    thumb: '/media/games/puff.png?v=2',
    pixel: false,
  },
  {
    slug: 'nightwatch',
    name: 'Night Watch',
    url: 'https://trynightwatch.com',
    thumb: '/media/games/nightwatch-en.jpg?v=2',
    pixel: false,
  },
  {
    slug: 'qix',
    name: 'GRIDFALL',
    url: 'https://games.songjian.li/qix/',
    thumb: '/media/games/qix.png?v=2',
    pixel: false,
  },
  {
    slug: 'spell',
    name: 'SPELL TRACE',
    url: 'https://games.songjian.li/spell/',
    thumb: '/media/games/spell.png?v=2',
    pixel: false,
    objectPosition: '12% 50%',
  },
]

export const PIXEL_SKETCHES: GameEntry[] = [
  {
    slug: 'dock',
    name: 'Dockhand',
    url: 'https://games.songjian.li/dock/',
    thumb: '/media/games/dock.png',
    pixel: true,
  },
  {
    slug: 'dice',
    name: 'Dicewright',
    url: 'https://games.songjian.li/dice/',
    thumb: '/media/games/dice.png',
    pixel: true,
  },
  {
    slug: 'shade',
    name: 'Shade',
    url: 'https://games.songjian.li/shade/',
    thumb: '/media/games/shade.png',
    pixel: true,
  },
]

export const GAMES: GameEntry[] = [...MAIN_GAMES, ...PIXEL_SKETCHES]
