# Contributing

Thank you for your interest in contributing to Image Upload Assistant.

## Getting Started

1. Fork the repository
2. Clone your fork: `git clone https://github.com/tanujlabs/image-upload-assistant.git`
3. Install dependencies: `npm install`
4. Create a branch: `git checkout -b my-feature`

## Development

```bash
npm run dev    # Start the Vite dev server
npm run lint   # Run Oxlint
npm run build  # Type-check and build for production
```

## Guidelines

- Follow the existing code style and formatting conventions
- Keep changes focused and minimal
- Test your changes by loading the built extension in Chrome
- Ensure `npm run build` and `npm run lint` pass before submitting

## Coding Standards

- Follow the existing code style. The project uses Oxlint for linting.
- Use TypeScript strict mode. Avoid `any` types.
- Keep components small and focused. One component per file.
- Use functional components with hooks. No class components.
- CSS: use the existing class naming convention (`iua-` prefix). Theme overrides go in `theme.css`, structural styles in `styles.css`.
- Do not introduce new dependencies without justification.
- Run `npm run lint` and `npm run build` before submitting. Both must pass.

## Commit Conventions

Use [Conventional Commits](https://www.conventionalcommits.org/):

```
<type>(scope): <description>
```

Types:

- `feat` - new feature
- `fix` - bug fix
- `docs` - documentation only
- `style` - formatting, no code change
- `refactor` - code change that neither fixes a bug nor adds a feature
- `perf` - performance improvement
- `test` - adding or correcting tests
- `chore` - build, tooling, or dependency changes

Examples:

```
feat(pdf): add page reordering support
fix(image): correct brightness slider not applying changes
docs(readme): add permissions table
```

## Pull Requests

1. Rebase your branch on the latest `main`
2. Write a clear commit message following the conventions above
3. Open a pull request with a description of the changes
4. Link any related issues
5. Ensure CI checks pass

## Reporting Issues

Use the [GitHub issue tracker](https://github.com/tanujlabs/image-upload-assistant/issues) to report bugs or request features. Include:

- Browser and version
- Steps to reproduce
- Expected vs actual behavior
- Screenshots if applicable

## License

By contributing, you agree that your contributions will be licensed under the MIT License.
