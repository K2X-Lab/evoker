# Publishing Evoker

The 1.0.0 release candidate includes the six motion components. Do not announce stable availability until both registry records, archive integrity and fresh consumer checks pass. The existing 0.1.0-beta.1 releases remain available under `beta`.

## Prepare

Use Node.js 24. Keep all workspace versions and the lockfile synchronized. React's dependency on core must match the intended compatible release. Choose an unused version; published versions cannot be overwritten.

```sh
npm ci
npm test
npm run typecheck
npm run test:browser
npm run test:package
```

The package suite builds archives and verifies independent React 18 and React 19 consumers, copyable examples, root/subpath imports, SSR, CSS and license delivery. Only package metadata, README and built outputs belong in archives. Review each exact archive with `npm publish --dry-run`.

## Authenticate and publish

The publisher must have access to the `@k2x` npm organization. Keep tokens and one-time passwords out of Git and chat. Run from the repository root:

```sh
npm login --auth-type=web --registry=https://registry.npmjs.org/
npm whoami --registry=https://registry.npmjs.org/

npm publish artifacts/npm/k2x-evoker-core-1.0.0.tgz --dry-run --access public --tag latest
npm publish artifacts/npm/k2x-evoker-1.0.0.tgz --dry-run --access public --tag latest

npm publish artifacts/npm/k2x-evoker-core-1.0.0.tgz --access public --tag latest
npm publish artifacts/npm/k2x-evoker-1.0.0.tgz --access public --tag latest
```

Publish core first and wait until its version is visible before publishing React. Complete any required browser authentication. An accepted upload may take several minutes to propagate; do not republish it or bump versions merely because an immediate query returns 404. Leave the existing `beta` tags intact.

## Verify and announce

```sh
npm view @k2x/evoker-core@1.0.0 version dist.integrity --json
npm view @k2x/evoker@1.0.0 version dist.integrity dependencies --json
npm view @k2x/evoker-core dist-tags --json
npm view @k2x/evoker dist-tags --json
npm run test:registry
```

Compare registry SHA-512 integrity with the tested archives. The registry consumer checks the configured tag against the intended manifest version, installs that exact React release with its resolved core dependency and verifies React 18 and React 19 consumers. Only then update availability notices and announce the release.

For subsequent releases, update versions and archive paths before repeating this process. This procedure does not configure automatic npm publication. Pushing the documentation to main triggers the existing Pages deployment.
