import type { On } from 'claude-code'
import { expect, mock, test } from 'claude-code/testing'
import type { Engine } from 'claude-code/testing'

import type { Doing } from '../types'
import { callsDeepSeek, drawGirl, GIRLS, herComputer, MOST_GIRLS, nextGirl, rimOf, TALL } from './deepseek'
import { begin, move, newMini, tick } from './motion'
import { drawnBy, MOST_PARTS, paint } from './pixels'
import { frame, HEIGHT, HELPER_WIDTH, MOST_HELPERS, WIDTH } from './scenes'
import type { Helper, Part } from './scenes'

// DeepSeek-chan: when she comes and which of her, how she leaves again, and that there is room for all six.

const START = `t3 thread start "/home/me/my app" - --title "07-fix" --provider pi --model opencode-go/deepseek-v4.1-flash --wait --json <<'PROMPT'\nTASK: fix it\nPROMPT`

test('she comes for what is handed to DeepSeek, and for nothing that only mentions it', () => {
  for (const command of [
    START,
    `t3 thread send "abc" - --wait --json <<'PROMPT' # deepseek\nTASK: go on\nPROMPT`,
    'cd /repo && t3 thread start . - --model deepseek-chat --wait < prompt.txt',
    'cd /repo\nt3 thread start . "do it" \\\n  --model DeepSeek-v4 --wait',
    'KEY=1 /usr/bin/pi -p --model deepseek/deepseek-chat "do it"',
    'opencode run -m deepseek/deepseek-chat "do it"',
  ])
    expect([command, callsDeepSeek(command)]).toEqual([command, true])
  for (const command of [
    'ls',
    'grep -rn deepseek .',
    't3 thread list # deepseek',
    'pip install deepseek',
    'echo pi deepseek',
    't3 thread start . - --model gpt-5 --wait',
    // What is written for whoever gets the job is nobody's business.
    `t3 thread start . - --model gpt-5 <<'PROMPT'\nt3 thread start deepseek\nPROMPT`,
    '',
    undefined,
    7,
  ])
    expect([command, callsDeepSeek(command)]).toEqual([command, false])
})

test('no two of her are the same while there is another', () => {
  const there: number[] = []
  let last = -1
  for (let i = 0; i < MOST_GIRLS; i++) there.push((last = nextGirl(last, there)))
  expect(new Set(there).size).toBe(6)
  // They take turns, and pass over whoever is still there. With all of them there it is simply the next.
  expect([nextGirl(0, []), nextGirl(5, []), nextGirl(0, [1, 2]), nextGirl(2, there)]).toEqual([1, 0, 3, 3])
  expect(new Set(GIRLS.map(({ rows }) => rows.join())).size).toBe(6)
})

const her = (girl: number, now: Partial<Helper> = {}): Helper => ({ id: girl, girl, age: 60, place: 0, ...now })
const alone = (helper: Helper): Part[] => {
  const all = frame('idle', 0, 0, undefined, { helpers: [helper], room: 1 })
  const without = frame('idle', 0, 0, undefined, { helpers: [], room: 1 })
  return all.slice(0, all.length - without.length)
}

test('whatever she does she stays in her own space, on the message box, and is out of sight before she comes', () => {
  GIRLS.forEach((_, girl) => {
    for (let t = 0; t < 40; t += 0.5) {
      for (const now of [{ age: 60 + t }, { leaving: t }, { leaving: t, cut: 'failed' }, { leaving: t, cut: 'stopped' }, { isBlinking: true }] as const) {
        const parts = alone(her(girl, now))
        expect(parts.length > 0).toBe(true)
        expect(parts.every(([x, y, w, h]) => x >= 0 && x + w <= HELPER_WIDTH && y >= 0 && y + h <= HEIGHT)).toBe(true)
      }
    }
    expect(alone(her(girl, { drop: 28 }))).toEqual([])
  })
  expect(TALL <= 28).toBe(true)
})

/** What there is to see of some boxes, by his small pixels. */
const seen = (parts: readonly Part[]): Map<string, string> => {
  const dots = new Map<string, string>()
  for (const [x, y, w, h, color] of parts) for (let i = 0; i < w; i++) for (let j = 0; j < h; j++) dots.set(`${x + i} ${y + j}`, color)
  return dots
}
test('drawn in as few boxes as that takes, she still is what is spelled out, dot by dot', () => {
  GIRLS.forEach(({ rows, inks }, girl) => {
    const dots = seen(drawnBy(() => drawGirl(girl, 0, 0)))
    const spelled = rows.flatMap((row, y) => [...row].flatMap((letter, x) => (letter === '.' ? [] : [[`${x} ${y}`, inks[letter]] as const])))
    expect(dots.size).toBe(spelled.length)
    for (const [at, color] of spelled) if (color !== undefined) expect([at, dots.get(at)]).toEqual([at, color])
  })
})

test('each has a computer of her own, that goes dark when her work fails', () => {
  const at = (girl: number, gone?: { u: number; hasFailed: boolean }): string => JSON.stringify(drawnBy(() => herComputer(girl, 30, gone)))
  const all = GIRLS.map((_, girl) => girl)
  expect(new Set(all.map(girl => at(girl))).size).toBe(6)
  expect(new Set(all.map(rimOf)).size).toBe(6)
  for (const girl of all) expect(new Set([at(girl), at(girl, { u: 6, hasFailed: true }), at(girl, { u: 6, hasFailed: false })]).size).toBe(3)
})

test('six of her are not too much to draw, and she can be drawn in a terminal', () => {
  const helpers = GIRLS.map((_, girl) => her(girl, { place: girl }))
  for (const now of [{}, { leaving: 4 }, { leaving: 12, cut: 'failed' }] as const)
    expect(frame('team', 30, 2, { act: 'team', t: 30 }, { helpers: helpers.map(one => ({ ...one, ...now })), room: 6, most: 6 }).length <= MOST_PARTS).toBe(true)
  for (const isCoarsest of [false, true]) {
    Object.assign(paint, { isCoarse: true, isCoarsest })
    const parts = alone(her(0))
    Object.assign(paint, { isCoarse: false, isCoarsest: false })
    expect(parts.length > 0 && parts.every(([x, , w]) => x >= 0 && x + w <= HELPER_WIDTH)).toBe(true)
  }
})

test('she keeps her own clothes, takes no look from the minis, and comes up with the sixth place', () => {
  const doing: Doing = { act: 'team', task: 'code', computer: 2, helpers: [0, 1], born: 2, girls: [{ id: 0, who: 3 }] }
  const suit = { clothes: 'suit' }
  const live = begin(doing, { him: {}, minis: [suit, suit, suit, suit, suit] })
  expect(live.helpers.map(({ girl, look, wears }) => [girl, look, wears])).toEqual([[3, 0, {}], [undefined, 0, suit]])
  for (let i = 0; i < 60; i++) {
    if (i % 3 === 0) tick(live)
    move(live, 6, false)
  }
  expect(live.helpers[0]?.wears).toEqual({})
  expect(newMini({ ...live, helpers: [] }, 0).girl).toBe(3)
})

// ---- In a session ----

const settle = async (): Promise<void> => {
  for (let i = 0; i < 400; i++) await Promise.resolve()
}
const report = (id: string, status: string): string => `<task-notification>\n<task-id>${id}</task-id>\n<status>${status}</status>\n<summary>Background command ended</summary>\n</task-notification>`
const session = ($: Engine, on: On) => {
  const seen: Doing[] = []
  let answer: () => Promise<object> = async () => ({ result: {} })
  const clock = mock.clock(on, { now: 1_000_000 })
  on('state.get', { key: 'crew' }, () => ({ value: { value: seen.at(-1), version: seen.length } }))
  on('state.set', { key: 'crew' }, (_, e) => {
    seen.push(e.value as Doing)
    return { value: { isSet: true, version: seen.length } }
  })
  on('agent.list', () => ({ value: [] }))
  on('prompt.submit', (_, e) => ({ text: e.text }))
  on('turn.start', (_, e) => ({ turnId: e.turnId }))
  on('turn.complete', (_, e) => ({ text: e.answer }))
  on('tool.call', () => answer() as never)
  on('classic.Stop', () => ({}))

  return {
    clock,
    last: () => seen.at(-1),
    who: () => (seen.at(-1)?.helpers ?? []).map(id => seen.at(-1)?.girls?.find(one => one.id === id)?.who),
    starts: async (turnId: string, agentId?: string) => {
      await $.turn.start({ text: '', turnId, ...(agentId !== undefined && { agentId }) })
      await settle()
    },
    runs: async (id: string, command: string, by: () => Promise<object>) => {
      answer = by
      await $.tool.call({ tool: 'Bash', tool_use_id: id, command } as never)
      await settle()
    },
    notes: async (id: string, status: string) => {
      await $.prompt.submit({ text: report(id, status), origin: { kind: 'task-notification' } } as never)
      await settle()
    },
    stops: async (...ids: string[]) => {
      await $.classic.Stop({ stop_hook_active: false, background_tasks: ids.map(id => ({ id, type: 'shell', status: 'running', description: '' })) } as Parameters<typeof $.classic.Stop>[0])
      await settle()
    },
  }
}
const inBackground = (id: string) => async (): Promise<object> => ({ result: { backgroundTaskId: id } })

test('each job in the background has one of her until it is over, and no little terminal', async ($, on) => {
  const { starts, runs, notes, last, who } = session($, on)
  await starts('t1')
  for (let i = 0; i < 6; i++) await runs(`c${i}`, START, inBackground(`b${i}`))
  expect(who()).toEqual([0, 1, 2, 3, 4, 5])
  expect(last()?.shell).toBe(undefined)
  await notes('b1', 'completed')
  await notes('b3', 'failed')
  await notes('b4', 'killed')
  expect(who()).toEqual([0, 2, 5])
  expect(last()?.cut?.map(({ how }) => how)).toEqual(['failed', 'stopped'])
  // The same note again, or that of another command, changes nothing.
  await notes('b1', 'completed')
  await notes('other', 'completed')
  expect(who()).toEqual([0, 2, 5])
})

test('one that is waited for has her until it answers, and says how that went', async ($, on) => {
  const { starts, runs, last, who } = session($, on)
  await starts('t1')
  const during: unknown[] = []
  await runs('c1', START, async () => {
    await settle()
    during.push(who())
    return { result: {} }
  })
  await runs('c2', START, async () => ({ result: {}, text: 'no', isError: true }))
  await runs('c3', START, async () => ({ deny: 'no' }))
  expect([during, who(), last()?.cut?.map(({ how }) => how)]).toEqual([[[0]], [], ['failed', 'stopped']])
})

test('she is there among the minis, and other commands have none of her', async ($, on) => {
  const { starts, runs, last, who } = session($, on)
  await starts('t1')
  await starts('a', 'a')
  await runs('c1', START, inBackground('b1'))
  await starts('b', 'b')
  await runs('c2', 'npm test', inBackground('b2'))
  expect([who(), last()?.shell]).toEqual([[undefined, 0, undefined], 'running'])
  // The two minis look as if she wasn't there.
  expect(last()?.looks?.map(({ look }) => look)).toEqual([0, 1])
})

test('a job that ends without a word is missed at the end of a response', async ($, on) => {
  const { clock, starts, runs, stops, last, who } = session($, on)
  await starts('t1')
  await runs('c1', START, inBackground('b1'))
  await runs('c2', START, inBackground('b2'))
  await stops('b1', 'b2')
  expect([who(), last()?.shell]).toEqual([[0, 1], undefined])
  await stops('b2')
  await clock.advance(11_000)
  await settle()
  expect(who()).toEqual([1])
})

const beside = { plugin: 'busy-clawd', component: 'BesidePrompt', requestId: 'site:beside-prompt', props: { maxColumns: 12, floatRows: 14, floatColumns: 150, isWorking: false, view: {} }, surface: 'desktop' } as const

test('there is a sixth place for her, and only for her', async ($, on) => {
  const clock = mock.clock(on, { now: 1_000_000 })
  on('agent.list', () => ({ value: [] }))
  on('store.get', () => ({ value: undefined }))
  on('store.set', () => ({ value: undefined }))
  on('session.start', (_, e) => ({ cwd: e.cwd }))
  on('turn.start', (_, e) => ({ turnId: e.turnId }))
  on('prompt.submit', (_, e) => ({ text: e.text }))
  let i = 0
  on('tool.call', () => ({ result: { backgroundTaskId: `b${i++}` } }) as never)
  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })
  await $.turn.start({ text: 'hi', turnId: 't1' })
  const him = await $.ui.mount(beside)
  const wide = async (): Promise<number> => Math.round(Number((await him.find({ key: 'clawd-0' }))?.props.width) * (16 / 3))
  expect(await wide()).toBe(WIDTH + MOST_HELPERS * HELPER_WIDTH)
  for (let n = 0; n < 6; n++) await $.tool.call({ tool: 'Bash', tool_use_id: `c${n}`, command: START } as never)
  await him.advance(3000)
  expect(await wide()).toBe(WIDTH + MOST_GIRLS * HELPER_WIDTH)
  // It is gone again with her.
  for (let n = 0; n < 6; n++) await $.prompt.submit({ text: report(`b${n}`, 'completed'), origin: { kind: 'task-notification' } } as never)
  await him.advance(4000)
  await clock.advance(4000)
  await $.turn.start({ text: 'thanks', turnId: 't2' })
  await him.advance(100)
  expect(await wide()).toBe(WIDTH + MOST_HELPERS * HELPER_WIDTH)
  await him.unmount()
})
