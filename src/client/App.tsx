import { useRoute } from "./app/useRoute.ts"
import { useStored } from "./app/useStored.ts"
import { EmailScreen } from "./screens/EmailScreen.tsx"
import { Header } from "./screens/Header.tsx"
import { OrderScreen } from "./screens/OrderScreen.tsx"
import { OrdersScreen } from "./screens/OrdersScreen.tsx"
import { ShopScreen } from "./screens/ShopScreen.tsx"

const screens = { shop: ShopScreen, orders: OrdersScreen, order: OrderScreen }

/** Email first; then the shop, the order list or one order, as the address says. */
export function App() {
	const [email, setEmail] = useStored("email", "")
	const route = useRoute()
	if (!email) return <EmailScreen onEnter={setEmail} />
	const Screen = screens[route.screen]
	return (
		<>
			<Header email={email} onLeave={() => setEmail("")} />
			<main>
				<Screen email={email} orderId={route.orderId ?? ""} />
			</main>
		</>
	)
}
