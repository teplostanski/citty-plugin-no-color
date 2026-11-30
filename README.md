# citty-plugin-no-color

A [citty](https://github.com/unjs/citty) plugin for disabling CLI colors with `--no-color`.

## Install

```bash
npm install citty-plugin-no-color citty
```

Requires Node.js 22.18+, 24.11+, or 26+ and citty 0.2.2 or a compatible 0.2.x version.

## Usage

```ts
import { defineCommand, runMain } from 'citty'
import { noColorArg, noColorPlugin } from 'citty-plugin-no-color'

const main = defineCommand({
  meta: { name: 'example' },
  args: {
    'no-color': noColorArg(),
  },
  plugins: [noColorPlugin],
  run({ args }) {
    console.log(`Colors disabled by flag: ${args['no-color']}`)
  },
})

runMain(main)
```

Pass an optional description to customize the help text:

```ts
noColorArg('Disable colored output')
```

```bash
node cli.mjs --no-color
```

For a subcommand, add the argument and plugin to that subcommand. citty runs plugins on the executed command.

## Behavior

- Without the flag, both `args['no-color']` and `args.noColor` are `false`. Existing environment variables are preserved.
- With the flag, both values are `true`, `NO_COLOR` is set to `1`, and `FORCE_COLOR` is set to `0` before the command handler runs.
- `--no-color` after the `--` separator is treated as a positional value.
- Help shows `--no-color` with a default of `false`. No `--color` argument is registered.

citty 0.2.2 interprets `--no-color` as `color: false` during parsing. This plugin normalizes the explicitly registered `no-color` argument to a positive boolean.

The plugin sets process-wide environment variables and leaves them in place. Color libraries must honor these variables at the time they render output. Libraries that cache color support during import, including citty's own help renderer, require color preferences to be set before import. Built-in help runs before plugin setup, so the plugin does not disable colors in `--help` output. It also does not remove terminal cursor controls or hyperlinks.

## Development

```bash
pnpm install
pnpm typecheck
pnpm test
pnpm pack
```

## License

[MIT](./LICENSE) License © 2026-present [Teplostanski Igor](https://github.com/teplostanski)
