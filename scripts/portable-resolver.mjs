import path from 'node:path'
import { createRequire } from 'node:module'
import { existsSync, readFileSync, statSync } from 'node:fs'

// A Windows checkout may sit below directories the user can traverse but cannot list.
// Resolve known project files through Node instead of walking every parent directory.
export function windowsProjectFiles(project) {
  return {
    name: 'windows-project-files',
    setup(api) {
      api.onResolve({ filter: /.*/ }, (args) => {
        const spec = args.path
        const resolve = createRequire(
          args.importer || path.join(project, 'package.json'),
        ).resolve
        let file
        if (args.kind === 'entry-point') {
          file = path.resolve(project, spec)
        } else if (spec.endsWith('/lib/hosting')) {
          file = path.join(project, 'portable/hosting.ts')
        } else if (spec.startsWith('.')) {
          const requested = path.resolve(path.dirname(args.importer), spec)
          file = ['', '.ts', '.tsx', '.js', '.mjs', '.json']
            .map((ext) => requested + ext)
            .find(
              (candidate) =>
                existsSync(candidate) && statSync(candidate).isFile(),
            )
        } else if (api.initialOptions.platform === 'node') {
          return { path: spec, external: true }
        } else if (spec === 'lucide-react') {
          const manifest = resolve('lucide-react/package.json')
          file = path.resolve(
            path.dirname(manifest),
            JSON.parse(readFileSync(manifest, 'utf8')).module,
          )
        } else {
          file = resolve(spec)
        }
        if (!file)
          throw new Error('Missing import ' + spec + ' from ' + args.importer)
        return {
          path: file,
          namespace: 'project-file',
          sideEffects: !file.includes('lucide-react'),
        }
      })
      api.onLoad({ filter: /.*/, namespace: 'project-file' }, (args) => {
        const ext = path.extname(args.path).slice(1)
        return {
          contents: readFileSync(args.path),
          loader: ['tsx', 'ts', 'json'].includes(ext) ? ext : 'js',
        }
      })
    },
  }
}
