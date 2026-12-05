import react from "@vitejs/plugin-react"
import { defineConfig, loadEnv } from "vite"

/** The browser calls /rpc on this dev server, which forwards it to the API. */
export default defineConfig(({ mode }) => {
	const { API_PORT } = loadEnv(mode, "../..", "")
	return {
		plugins: [react()],
		server: { proxy: { "/rpc": `http://localhost:${API_PORT}` } },
	}
})
