import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { defineConfig, type Connect } from 'vite'
import react from '@vitejs/plugin-react'

// The standalone Vite server doesn't run Vercel Functions. Keep its test
// tears separate from the production total, including across local restarts.
const counter: Connect.NextHandleFunction = (request, response) => {
  const file = '.card-tears.local'
  const state = existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : { count: 0 }
  if (request.method === 'POST') {
    const id = request.headers['x-card-tear']
    if (typeof id !== 'string' || !/^[a-f0-9-]{36}$/i.test(id)) return response.writeHead(400).end()
    if (id !== state.id) {
      state.id = id
      state.count++
      writeFileSync(file, JSON.stringify(state))
    }
  }
  response.setHeader('Cache-Control', 'no-store')
  response.setHeader('Content-Type', 'application/json')
  response.end(JSON.stringify({ count: state.count, local: true }))
}

export default defineConfig({
  plugins: [react(), {
    name: 'local-card-counter',
    configureServer(server) { server.middlewares.use('/api/card-tears', counter) },
    configurePreviewServer(server) { server.middlewares.use('/api/card-tears', counter) },
  }],
})
