import { styleText } from 'node:util'
import { defineCommand, renderUsage, runCommand } from 'citty'
import { afterEach, expect, test, vi } from 'vitest'
import { noColorArg, noColorPlugin } from '../dist/index.mjs'

afterEach(() => {
  vi.unstubAllEnvs()
})

const setColorEnv = values => {
  for (const [key, value] of Object.entries(values)) {
    vi.stubEnv(key, value)
  }
}

const runWithArgs = async rawArgs => {
  let result
  await runCommand(
    defineCommand({
      args: { 'no-color': noColorArg() },
      plugins: [noColorPlugin],
      run: ({ args }) => {
        result = { kebab: args['no-color'], camel: args.noColor }
      },
    }),
    { rawArgs },
  )
  return result
}

test('normalizes the flag before run and respects the argument separator', async () => {
  setColorEnv({ NO_COLOR: '', FORCE_COLOR: '1' })

  for (const rawArgs of [[], ['--', '--no-color'], ['--no-color=false']]) {
    expect(await runWithArgs(rawArgs)).toEqual({ kebab: false, camel: false })
    expect(process.env.NO_COLOR).toBe('')
    expect(process.env.FORCE_COLOR).toBe('1')
  }

  expect(await runWithArgs(['--no-color'])).toEqual({ kebab: true, camel: true })
  expect(process.env.NO_COLOR).toBe('1')
  expect(process.env.FORCE_COLOR).toBe('0')
  expect(styleText('red', 'plain text')).toBe('plain text')
})

test('preserves an existing color preference when the flag is absent', async () => {
  setColorEnv({ NO_COLOR: '1', FORCE_COLOR: '0' })
  expect(await runWithArgs([])).toEqual({ kebab: false, camel: false })
  expect(process.env.NO_COLOR).toBe('1')
  expect(process.env.FORCE_COLOR).toBe('0')
})

test('documents --no-color with a false default and no positive flag', async () => {
  const help = await renderUsage(
    defineCommand({
      meta: { name: 'example' },
      args: { 'no-color': noColorArg() },
    }),
  )
  expect(help).toMatch(/--no-color/)
  expect(help).toMatch(/Disable CLI output colors/)
  expect(help).toMatch(/Default: false/)
  expect(help).not.toMatch(/(?:^|\s)--color\b/)
})

test('uses a custom description in help output', async () => {
  const help = await renderUsage(
    defineCommand({
      meta: { name: 'example' },
      args: { 'no-color': noColorArg('Disable colored output') },
    }),
  )
  expect(help).toMatch(/Disable colored output/)
  expect(help).not.toMatch(/Disable CLI output colors/)
})
