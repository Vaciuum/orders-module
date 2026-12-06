import react from "@vitejs/plugin-react"
import { defineConfig, loadEnv } from "vite"

const repo = import.meta.dirname

/** The client lives in src/client; .env, caches and the build stay at the repo root. */
export default defineConfig(({ mode }) => {
	const { API_PORT } = loadEnv(mode, repo, "")
	return {
		root: `${repo}/src/client`,
		envDir: repo,
		cacheDir: `${repo}/node_modules/.vite`,
		plugins: [react()],
		build: { outDir: `${repo}/dist/client`, emptyOutDir: true },
		server: { proxy: { "/rpc": `http://localhost:${API_PORT}` } },
	}
})
