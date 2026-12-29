// Loads QML JavaScript libraries (.pragma, .import) outside QML, for the tests and the prototype.
// Each file runs in a bare context without any Node.js globals.
import { readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import vm from 'node:vm'

export function parse(path) {
  const imports = []
  const code = readFileSync(path, 'utf8')
    .replace(/^\.pragma library$/gm, '')
    .replace(/^\.import "([^"]+)" as (\w+)$/gm, (_, file, name) => {
      imports.push({ name, path: resolve(dirname(path), file) })
      return ''
    })
  const names = [...code.matchAll(/^(?:var|function) ([A-Za-z_$][\w$]*)/gm)].map(m => m[1])
  return { code, imports, names: [...new Set(names)] }
}

export function wrap({ code, imports, names }) {
  return `(function (${imports.map(i => i.name).join(', ')}) {${code}
return { ${names.join(', ')} }
})`
}

export function createLoader() {
  const context = vm.createContext({})
  const cache = new Map()
  return function load(path) {
    const file = resolve(path)
    if (!cache.has(file)) {
      const parsed = parse(file)
      const factory = vm.runInContext(wrap(parsed), context, { filename: file })
      cache.set(file, factory(...parsed.imports.map(i => load(i.path))))
    }
    return cache.get(file)
  }
}
