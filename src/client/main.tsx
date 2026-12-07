import { StrictMode } from "react"
import { createRoot } from "react-dom/client"
import { App } from "./App.tsx"
import "./styles/base.css"
import "./styles/controls.css"
import "./styles/layout.css"
import "./styles/shop.css"
import "./styles/order.css"
import "./styles/totals.css"

createRoot(document.getElementById("root") as HTMLElement).render(
	<StrictMode>
		<App />
	</StrictMode>,
)
