import { GRAY, INK, put, r, RED, times, within } from './pixels'

/**
 * DeepSeek-chan, the whale girl DeepSeek's fans made up: she comes for every job that Claude hands to DeepSeek, where an
 * agent of its own gets a mini. There are six of her, so that each job has one that looks like nobody else there.
 *
 * She is drawn after the maid by ZipZipPipe, which goes back to Mingyue, a character by Shangshan Wuxing (CC BY-NC-SA 4.0).
 */

// ---- When she comes ----

/**
 * Whether a command hands work to DeepSeek: it runs one of these, and says `deepseek` on the same line, as the model it is to
 * use or in a comment. What is written for DeepSeek itself, from the line after a `<<` on, isn't looked at.
 */
const HANDS_OVER = /(?:^|[;&|(\n])\s*(?:\w+=\S*\s+)*(?:\S*\/)?(?:t3\s+thread\s+(?:start|send)|pi|opencode\s+run)\s(?=[^\n]*deepseek)/i
export const callsDeepSeek = (command: unknown): boolean => {
  if (typeof command !== 'string') return false
  const from = command.indexOf('<<')
  const end = from === -1 ? -1 : command.indexOf('\n', from)

  return HANDS_OVER.test((end === -1 ? command : command.slice(0, end)).replace(/\\\n/g, ' '))
}
/** The one the next job gets: the next in turn that isn't there already, or simply the next once they all are. */
export const nextGirl = (last: number, there: readonly number[]): number => {
  const inTurn = GIRLS.map((_, i) => (last + 1 + i) % GIRLS.length)

  return inTurn.find(who => !there.includes(who)) ?? inTurn[0] ?? 0
}

// ---- What she looks like ----

/** What they all have in common: skin, cheeks, a mouth, and the blues and whites of what they wear. */
const INKS: Readonly<Record<string, string>> = { s: '#fbe3d6', p: '#f4a9a8', k: '#1c2340', b: '#3f6bff', c: '#9cc4ff', w: '#ffffff', g: '#aebcdc', n: '#27315f', v: '#3d56b8', u: '#4d6bfe', m: '#d9737a', r: '#e2574c', x: '#15171f', z: '#eef3ff' }
const SKIN = '#fbe3d6'
/** The blue of DeepSeek. */
const SEA = '#4d6bfe'
/**
 * One of them, a letter for each of his small pixels. `h`, `l` and `d` are her hair, lit and in the shade, and `t` and `T` her
 * tail, which moves by itself. Her eyes are left out, as they do as well. `sleeve` is the letter of an arm that is up, and `bar` the
 * color of her bar on his screen, if her hair is too dark for that.
 */
type Girl = { id: string; hair: string; bar?: string; inks: Readonly<Record<string, string>>; sleeve: string; rows: readonly string[] }
export const GIRLS: readonly Girl[] = [
  // Long blue hair and a maid's dress, as nearly everyone draws her.
  {
    id: 'maid',
    hair: '#4a6fe0',
    inks: { h: '#4a6fe0', l: '#86a8ff', d: '#2c4299', t: '#3a4fae', T: '#8fb0ff' },
    sleeve: 'n',
    rows: [
      '',
      '',
      '...............hh',
      '.............h..h',
      '..............hh',
      '..........g.gg.g',
      '.........gwgwwgwg',
      '........ghglgghghg',
      '.......hhhlhhhhhhhh',
      '.......hhhhhhhhhhhh',
      '.....d.hhhshhhhshhh.d',
      '.....ddhhssshhssshhdd',
      'tt...tddhsssssssshdd',
      'ttt.tttdhsssssssshd',
      '.tttthhhhpssssssphhhh',
      '..tTthh.hsssmmsssh.hh',
      '...tThhh.ssssssss.hhh',
      '...tThhh.nnwwwwnn.hhh',
      '...ttdhhsnnwwwwnnshhd',
      '....ttdhsnwwwwwwnshd',
      '......dd.vwwwwwwv.dd',
      '........vvvwwwwvvv',
      '........ggwgwwgwgg',
      '..........kk..kk',
    ],
  },
  // Silver hair, a whale in it, and a lab coat.
  {
    id: 'lab',
    hair: '#d5def2',
    inks: { h: '#d5def2', l: '#ffffff', d: '#a9b6d6', t: '#1c2340', T: '#8c95b8' },
    sleeve: 'g',
    rows: [
      '',
      '',
      '',
      '...............h',
      '..............h',
      '',
      '..........hhhhhh',
      '........huhlllhhhh',
      '.......hhulhhhhuhuh',
      '.......hhuhhhhhhuuh',
      '.......hhhshhhhuuhh',
      '.......hhssshhssshh',
      'tt...tthhsssssssshh',
      'ttt.ttthhsssssssshh',
      '.ttttthhhpssssssphhh',
      '..tTt.h.hsssmmsssh.h',
      '...tT.dh.ssssssss.hd',
      '...tT..d.gwzuuzwg.d',
      '...ttt..gwwzuuzwwg',
      '....ttt.swwzzzzwws',
      '.........gwzzzzwg',
      '.........gwkkkkwg',
      '.........gg.ss.gg',
      '..........kk..kk',
    ],
  },
  // In a hoodie that is a whale itself.
  {
    id: 'hoodie',
    hair: '#7fb2ff',
    inks: { h: '#7fb2ff', l: '#b9d6ff', d: '#4d7fd6', t: '#4d6bfe', T: '#c4d2ff' },
    sleeve: 'u',
    rows: [
      '',
      '..........uu..uu',
      '...........uuuu',
      '............uu',
      '..........uuuuuu',
      '........uuuuuuuuuu',
      '.......uukuuuuuukuu',
      '.......uuuuuuuuuuuu',
      '......uuuzzzzzzzzuuu',
      '......uuzhhhhhhhhzuu',
      '......uuhhshhhhshhuu',
      '......uuhssshhssshuu',
      'tt...tuuhsssssssshuu',
      'ttt.ttuuhsssssssshuu',
      '.tttttuuhpssssssphuu',
      '..tTt..uusssmmsssuu',
      '...tT....ssssssss',
      '...tT....uuuuuuuu',
      '...ttt..uuuwuuwuuu',
      '....ttt.suuwuuwuus',
      '.........uuuuuuuu',
      '.........uzzzzzzu',
      '.........uu.ss.uu',
      '..........gg..gg',
    ],
  },
  // Short hair and a sailor's cap.
  {
    id: 'sailor',
    hair: '#2f4fb5',
    inks: { h: '#2f4fb5', l: '#6f92f2', d: '#1f3480', t: '#3a4fae', T: '#8fb0ff' },
    sleeve: 'v',
    rows: [
      '',
      '',
      '',
      '..........ggggggg',
      '.........gwwwwwwwg',
      '........gwwwuuwwwg',
      '.........nnnnnnnn',
      '........hhhlllhhhh',
      '.......hhhlhhhhhhhh',
      '.......hhhhhhhhhhhh',
      '.....d.hhhshhhhshhh.d',
      '.....ddhhssshhssshhdd',
      'tt...tddhsssssssshdd',
      'ttt.tthdhsssssssshdh',
      '.ttttthhhpssssssphhh',
      '..tTt...hsssmmsssh',
      '...tT....ssssssss',
      '...tT....gvvwwvvg',
      '...ttt..gwvvrrvvwg',
      '....ttt.swwwrrwwws',
      '.........gwwwwwwg',
      '........nnnnnnnnnn',
      '........nwnwnnwnwn',
      '..........kk..kk',
    ],
  },
  // Two buns, and a rice ball on top: she is said to live on rice.
  {
    id: 'rice',
    hair: '#9a8ff0',
    inks: { h: '#9a8ff0', l: '#c9c2ff', d: '#6a5cc9', t: '#6a5cc9', T: '#c9c2ff' },
    sleeve: 'c',
    rows: [
      '',
      '',
      '',
      '............gg',
      '......hhh..gwwg..hhh',
      '.....hhlhh.gwwg.hhlhh',
      '.....hhhhhhwkkwhhhhhh',
      '......rrhhhlllhhhhrr',
      '.......hhhlhhhhhhhh',
      '.......hhhhhhhhhhhh',
      '.......hhhshhhhshhh',
      '.......hhssshhssshh',
      'tt...tthhsssssssshh',
      'ttt.tthhhsssssssshhh',
      '.ttttthhhpssssssphhh',
      '..tTt...hsssmmsssh',
      '...tT....ssssssss',
      '...tT....ccwwwwcc',
      '...ttt..sccwwwwccs',
      '....ttt..s.gwwg.s',
      '.........suuuuuus',
      '........ccvuuuuvcc',
      '........cwcwuuwcwc',
      '..........bb..bb',
    ],
  },
  // Black and white, with headphones.
  {
    id: 'orca',
    hair: '#2a2f45',
    bar: '#8c95b8',
    inks: { h: '#2a2f45', l: '#5a6487', d: '#15171f', t: '#15171f', T: '#ffffff' },
    sleeve: 'x',
    rows: [
      '',
      '',
      '',
      '',
      '',
      '.........uuuuuuuu',
      '........u.hhhhhh.u',
      '........hhhlllhhhh',
      '.......hwwlhhhhhwwh',
      '......uuhhhhhhhhhhuu',
      '.....duuhhshhhhshhuud',
      '.....duuhssshhssshuud',
      'tt...tddhsssssssshdd',
      'ttt.tttdhsssssssshd',
      '.tttthhhhpssssssphhhh',
      '..tTthh.hsssmmsssh.hh',
      '...tThhh.ssssssss.hhh',
      '...tThhh.xxxwwxxx.hhh',
      '...ttdhhxxxwwwwxxxhhd',
      '....ttdhsxxwwwwxxshd',
      '......dd.xxwuuwxx.dd',
      '.........xxxwwxxx',
      '.........xx.ss.xx',
      '..........xx..xx',
    ],
  },
]
/** The color of her bar. */
export const barOf = (who: number): string => girlAt(who).bar ?? girlAt(who).hair
/** The most of her there may be beside him. */
export const MOST_GIRLS = GIRLS.length
export const girlAt = (who: number): Girl => GIRLS[who % GIRLS.length] ?? (GIRLS[0] as Girl)

/** How wide and how high she is, and from which row on she stays put as she types: her skirt and her shoes. */
const WIDE = 21
export const TALL = 24
const HEM = 21
type Piece = readonly [x: number, y: number, w: number, h: number, color: string]
/**
 * About the fewest boxes that make up some of a picture, as there is a limit to how many may be drawn at once. The letter
 * there is most of comes first, and its boxes run on under those of the letters that come after it.
 */
const boxes = ({ rows, inks }: Girl, isIt: (letter: string, y: number) => boolean): Piece[] => {
  const left = new Map<number, string>()
  times(TALL, y =>
    times(WIDE, x => {
      const letter = rows[y]?.[x] ?? '.'
      if (letter !== '.' && isIt(letter, y)) left.set(y * WIDE + x, letter)
    }),
  )
  const many = new Map<string, number>()
  left.forEach(letter => many.set(letter, (many.get(letter) ?? 0) + 1))
  const pieces: Piece[] = []
  for (const [letter] of [...many].sort(([, one], [, other]) => other - one)) {
    const todo = new Set([...left].filter(([, one]) => one === letter).map(([at]) => at))
    while (todo.size > 0) {
      let best: { x: number; y: number; w: number; h: number; has: number } | undefined
      for (const at of todo) {
        const [x, y] = [at % WIDE, Math.floor(at / WIDE)]
        let widest = WIDE - x
        let has = 0
        for (let h = 1; y + h <= TALL && widest > 0; h++) {
          let w = 0
          while (w < widest && left.has((y + h - 1) * WIDE + x + w)) w += 1
          widest = w
          has = 0
          times(h, j => times(w, i => void (has += todo.has((y + j) * WIDE + x + i) ? 1 : 0)))
          if (has > (best?.has ?? 0)) best = { x, y, w, h, has }
        }
      }
      if (best === undefined) break
      const { x, y, w, h } = best
      times(h, j => times(w, i => void todo.delete((y + j) * WIDE + x + i)))
      pieces.push([x, y, w, h, inks[letter] ?? INKS[letter] ?? INK])
    }
    left.forEach((one, at) => one === letter && left.delete(at))
  }
  return pieces
}
const isTail = (letter: string): boolean => letter === 't' || letter === 'T'
const CUT = GIRLS.map(girl => ({
  tail: boxes(girl, isTail),
  low: boxes(girl, (letter, y) => !isTail(letter) && y >= HEM),
  high: boxes(girl, (letter, y) => !isTail(letter) && y < HEM),
}))

export type Eyes = 'open' | 'shut' | 'happy'
/** Where her eyes are, and what she looks like with them open, shut and smiling. */
const EYES = [10, 14] as const
const eyesAt = (x: number, y: number, look: Eyes): void =>
  EYES.forEach(q => {
    if (look === 'shut') return put(x + q, y + 1, 2, 1, INKS.k ?? INK)
    if (look === 'happy') return [[-1, 1], [0, 0], [1, 0], [2, 1]].forEach(([dx = 0, dy = 0]) => put(x + q + dx, y + dy, 1, 1, INKS.k ?? INK))
    put(x + q, y, 2, 1, INKS.k ?? INK)
    put(x + q, y + 1, 1, 2, INKS.b ?? INK)
    put(x + q + 1, y + 1, 1, 1, INKS.w ?? INK)
    put(x + q + 1, y + 2, 1, 1, INKS.c ?? INK)
  })
/** How she holds herself: how far her head has gone down, how far her tail is up, and how high each of her hands is. */
export type Pose = { dip?: number; wag?: number; eyes?: Eyes; arms?: readonly [left: number, right: number] }
const HAND_AT = 18
/** Draws her with her left side at `x` and the top of her at `y`. */
export const drawGirl = (who: number, x: number, y: number, { dip = 0, wag = 0, eyes = 'open', arms = [0, 0] }: Pose = {}): void => {
  const { tail, low, high } = CUT[who % CUT.length] ?? { tail: [], low: [], high: [] }
  const lay = (pieces: readonly Piece[], down: number): void => pieces.forEach(([left, top, w, h, color]) => put(x + left, y + top + down, w, h, color))
  lay(tail, dip - wag)
  lay(low, 0)
  lay(high, dip)
  eyesAt(x, y + 12 + dip, eyes)
  const { sleeve, inks } = girlAt(who)
  arms.forEach((up, i) => {
    if (up <= 0) return
    const [left, top] = [x + (i === 0 ? 7 : 17), y + HAND_AT + dip - up]
    put(left, top + 2, 2, Math.max(0, up - 1), inks[sleeve] ?? INKS[sleeve] ?? INK)
    put(left, top, 2, 2, SKIN)
  })
}
/** The same where nothing finer than two of his pixels can be made out: as big as a mini, a face with her hair around it. */
export const coarseGirl = (who: number, top: number, eyes: readonly number[], isShut: boolean): void => {
  const { hair } = girlAt(who)
  r(1, top, 12, 46 - top, SKIN)
  r(1, top - 5, 12, 6, hair)
  r(1, 43, 12, 5, SEA)
  eyes.forEach(q => (isShut ? r(q - 1, top + 3, 2, 1, INK) : r(q, top + 2, 1, 2, INK)))
}

// ---- Her computer ----

/** Lines of writing that never end, `rows` of them on a screen, each a color of its own. */
const writing = (x: number, y: number, room: number, rows: number, t: number, colors: readonly string[]): void => {
  const last = Math.floor(t / 14)
  times(rows, j => {
    const i = last + j
    const indent = [0, 1, 1, 2, 1][i % 5] ?? 0
    const long = Math.min(room - indent, [9, 5, 8, 3, 7, 9, 4][i % 7] ?? 5)
    r(x + indent, y + j * 2.5, j === rows - 1 ? Math.min(long, (t % 14) * 0.9) : long, 1, colors[i % colors.length] ?? SEA)
  })
}
/**
 * What each of them works at, from 20 to 37 across. `glass` is its screen, which goes dark when the work comes to nothing.
 * `box` draws all there is around that, `t` tenths of a second in, and `work` what is on it.
 */
type Machine = { rim: string; back: string; glass: readonly [x: number, y: number, w: number, h: number]; box: (t: number, isOn: boolean) => void; work: (t: number) => void }
const MACHINES: readonly Machine[] = [
  // The maid: a white laptop with a frill along the top, a red bow on it, and a page of neat handwriting.
  {
    rim: '#cfdcf7',
    back: '#fff7fa',
    glass: [23, 36, 11, 8],
    box: () => {
      times(5, i => r(21 + i * 3, 32, 2, 1, '#aebcdc'))
      r(21, 33, 15, 13, '#cfdcf7')
      r(26, 32, 2, 3, RED)
      r(29, 32, 2, 3, RED)
      r(28, 33, 1, 1, '#8f1f2b')
      r(20, 46, 17, 1, '#ffffff')
      r(20, 47, 17, 1, '#aebcdc')
    },
    work: t => writing(24, 37, 9, 3, t, ['#e58aa5', '#86a8ff']),
  },
  // The lab: a tall white monitor on a foot, with a curve that is being measured.
  {
    rim: '#dfe6f3',
    back: '#07323a',
    glass: [22, 28, 13, 11],
    box: (_, isOn) => {
      r(21, 27, 15, 15, '#aebcdc')
      r(21, 27, 15, 14, '#d3dcee')
      r(22, 27, 13, 14, '#f7f9fd')
      r(33, 40, 1, 1, isOn ? '#2fb67c' : RED)
      r(27, 42, 3, 4, '#aebcdc')
      r(23, 46, 11, 2, '#dfe6f3')
      r(23, 47, 11, 1, '#aebcdc')
    },
    work: t => times(6, i => r(23 + i * 2, 33 + Math.round(3 * Math.sin((i * 2 + Math.floor(t / 2)) * 0.9)), 2, 1, i === 5 ? '#ffffff' : '#4fe0b0')),
  },
  // The hoodie: a whale, with its tail up, a spout, and the screen in its belly.
  {
    rim: '#4d6bfe',
    back: '#0c1230',
    glass: [22, 38, 11, 7],
    box: (t, isOn) => {
      const spout = Math.floor(t / 4) % 4
      if (isOn && spout > 0) {
        r(25, 33 - spout, 1, spout, '#9cc4ff')
        if (spout === 3) [23, 27].forEach(x => r(x, 30, 1, 1, '#9cc4ff'))
      }
      r(33, 30, 2, 2, SEA)
      r(36, 30, 2, 2, SEA)
      r(34, 32, 3, 3, SEA)
      r(22, 34, 13, 1, SEA)
      r(21, 35, 16, 12, SEA)
      r(22, 36, 2, 1, '#ffffff')
      r(23, 36, 1, 1, '#0c1230')
      r(22, 47, 13, 1, '#c4d2ff')
      r(22, 45, 12, 2, '#eef3ff')
    },
    work: t => writing(23, 39, 9, 2, t, ['#8fb0ff', '#eef3ff', '#7fd1e8']),
  },
  // The sailor: a brass porthole on a wooden stand, with a sonar in it.
  {
    rim: '#d9a441',
    back: '#0b3a2c',
    glass: [23, 32, 11, 11],
    box: () => {
      r(22, 31, 13, 13, '#d9a441')
      r(24, 30, 9, 15, '#d9a441')
      r(21, 33, 15, 9, '#d9a441')
      ;[[24, 31], [32, 31]].forEach(([x = 0, y = 0]) => r(x, y, 1, 1, '#fbe3a4'))
      r(24, 45, 9, 1, '#6b4226')
      r(21, 46, 15, 2, '#8a5a3c')
    },
    work: t => {
      const turn = (t / 24) * Math.PI * 2
      r(28, 37, 1, 1, '#c8ffe0')
      ;[1.5, 3, 4.5].forEach(far => r(28 + far * Math.cos(turn), 37 + far * Math.sin(turn), 1, 1, '#4fe08a'))
      // Something shows up just after the beam has gone by.
      if (t % 24 > 3 && t % 24 < 14) r(31, 40, 1, 1, '#c8ffe0')
      if (t % 24 > 15) r(25, 35, 1, 1, '#c8ffe0')
    },
  },
  // The rice lover: a rice cooker that steams, with a little screen in front.
  {
    rim: '#f3e6d2',
    back: '#3a2233',
    glass: [23, 39, 11, 5],
    box: (t, isOn) => {
      if (isOn) [25, 30].forEach((x, i) => {
        const up = (t / 3 + i * 3) % 6
        r(x + (Math.floor(up) % 2), 32 - up, 1, 2, '#c9d3e6')
      })
      r(27, 33, 3, 1, '#c8323c')
      r(23, 34, 11, 2, '#c8323c')
      r(21, 36, 15, 1, '#8e2029')
      r(21, 37, 15, 9, '#f3e6d2')
      r(20, 39, 17, 2, '#d8c3a5')
      r(22, 46, 13, 2, '#d8c3a5')
    },
    work: t => {
      r(24, 41, 9, 1, '#6d4a63')
      r(24, 41, ((t % 60) / 60) * 9 + 1, 1, '#ffb454')
      r(24, 43, 1, 1, '#ffffff')
      r(26, 43, 1, 1, '#ffffff')
    },
  },
  // The orca: a wide black screen with green code, and keys that glow in every color.
  {
    rim: '#15171f',
    back: '#05070b',
    glass: [21, 31, 16, 11],
    box: (t, isOn) => {
      r(20, 30, 18, 13, '#15171f')
      r(20, 30, 3, 1, '#ffffff')
      r(35, 30, 3, 1, '#ffffff')
      r(28, 43, 2, 2, '#15171f')
      r(20, 45, 18, 3, '#15171f')
      const glow = ['#ff5d6c', '#ffb454', '#5fe38a', '#4db8ff', '#b07cff'] as const
      times(5, i => r(21 + i * 3 + (i > 2 ? 1 : 0), 46, 3, 1, isOn ? (glow[(i + Math.floor(t / 4)) % 5] ?? SEA) : '#3a3f52'))
    },
    work: t => writing(22, 32, 13, 4, t, ['#5fe38a', '#2f9d5a', '#c8ffe0']),
  },
]
/** The color of what she works at, for where there is no room for more than that. */
export const rimOf = (who: number): string => MACHINES[who % MACHINES.length]?.rim ?? SEA
/** Her computer, right beside her. `t` is how far her work has got, and `gone` how long ago that came to nothing. */
export const herComputer = (who: number, t: number, gone?: { u: number; hasFailed: boolean }): void => {
  const machine = MACHINES[who % MACHINES.length]
  if (machine === undefined) return
  const { glass, back, box, work } = machine
  const [x, y, w, h] = glass
  box(t, gone === undefined)
  r(x, y, w, h, gone === undefined ? back : '#0c0c0c')
  if (gone === undefined) return within(x, y, x + w, y + h, () => work(t))
  if (!gone.hasFailed) return
  const [left, top] = [x + Math.floor(w / 2) - 2, y + Math.floor(h / 2) - 2]
  times(5, i => [i, 4 - i].forEach(j => r(left + i, top + j, 1, 1, RED)))
  // A wisp of smoke off the top.
  const v = (gone.u - 1) / 9
  if (v > 0 && v < 1) r(33 + Math.sin(v * 5) * 1.5, 29 - v * 9, v > 0.6 ? 1 : 2, v > 0.6 ? 1 : 2, GRAY)
}
