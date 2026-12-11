import { dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { createRequire } from 'node:module'

const nodeRequire = createRequire(import.meta.url)
const interfaceFor = nodeRequire('./lib/app-root-path.js')
const root = interfaceFor(dirname(fileURLToPath(import.meta.url)))

export default root
export const resolve = root.resolve
export const require = root.require
export const setPath = root.setPath
export const path = root.path
