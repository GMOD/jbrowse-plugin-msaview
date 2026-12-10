// ESLint's no-restricted-syntax as an oxlint JS plugin rule: each option is an
// esquery selector with the message to report where it matches.
export default {
  meta: { name: 'local' },
  rules: {
    'no-restricted-syntax': {
      meta: { schema: false },
      create(context) {
        return Object.fromEntries(
          context.options.map(({ selector, message }) => [
            selector,
            node => {
              context.report({ node, message })
            },
          ]),
        )
      },
    },
  },
}
