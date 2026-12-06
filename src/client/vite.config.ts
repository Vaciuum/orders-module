import react from "@vitejs/plugin-react"
import { defineConfig, loadEnv } from "vite"

const root = "../.."

/** The browser calls /rpc on this dev server, which forwards it to the API. Caches live in the root node_modules. */
export default defineConfig(({ mode }) => {
	const { API_PORT } = loadEnv(mode, root, "")
	return {
		plugins: [react()],
		cacheDir: `${root}/node_modules/.vite`,
		server: { proxy: { "/rpc": `http://localhost:${API_PORT}` } },
	}
})
