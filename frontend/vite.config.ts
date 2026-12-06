import { globSync } from 'node:fs'
import { readFile } from 'node:fs/promises'
import { extname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import react from '@vitejs/plugin-react'
import { defineConfig, normalizePath, type Plugin } from 'vite'

const diagramsDirectory = fileURLToPath(new URL('../Documentation/diagrams/', import.meta.url))
const diagramContentTypes: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
}

function documentationDiagrams(): Plugin {
  const files = globSync('*/*.{html,css,js}', { cwd: diagramsDirectory })
  const assets = new Map(files.map(file => [`diagrams/${normalizePath(file)}`, file]))

  async function readDiagram(file: string) {
    const content = await readFile(join(diagramsDirectory, file), 'utf8')
    if (extname(file) !== '.html') return content

    // Keep source references usable when the diagrams are served by the frontend.
    return content.replaceAll(
      /href="\.\.\/\.\.\/\.\.\/(?=(?:backend|frontend)\/src\/)/g,
      'href="https://github.com/NaXeMate/Trainer-Forge/blob/develop/',
    )
  }

  return {
    name: 'trainerforge-documentation-diagrams',
    configureServer({ config, middlewares }) {
      middlewares.use(`${config.base}diagrams/`, async (request, response, next) => {
        if (request.method !== 'GET' && request.method !== 'HEAD') return next()

        const path = request.url?.split('?')[0]
        const file = assets.get(`diagrams${path}`)
        if (!file) return next()

        try {
          const content = await readDiagram(file)
          response.setHeader('Content-Type', diagramContentTypes[extname(file)])
          response.end(request.method === 'HEAD' ? undefined : content)
        } catch (error) {
          next(error)
        }
      })
    },
    async generateBundle() {
      await Promise.all([...assets].map(async ([fileName, file]) => {
        this.emitFile({ type: 'asset', fileName, source: await readDiagram(file) })
      }))
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), documentationDiagrams()],
})
