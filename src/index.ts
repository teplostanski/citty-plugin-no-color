import { defineCittyPlugin } from 'citty'

export const noColorArg = (description = 'Disable CLI output colors') => {
  return {
    type: 'boolean',
    description,
    default: false,
  } as const
}

export const noColorPlugin = defineCittyPlugin({
  name: 'no-color',
  setup({ args, rawArgs }) {
    const separatorIndex = rawArgs.indexOf('--')
    const flags = separatorIndex === -1 ? rawArgs : rawArgs.slice(0, separatorIndex)
    const noColor = flags.includes('--no-color')

    args['no-color'] = noColor
    args.noColor = noColor

    if (noColor) {
      process.env.NO_COLOR = '1'
      process.env.FORCE_COLOR = '0'
    }
  },
})
