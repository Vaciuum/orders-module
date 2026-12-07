import { Header } from "./screens/common/Header.tsx"
import { EmailScreen } from "./screens/EmailScreen/EmailScreen.tsx"
import { OrderScreen } from "./screens/OrderScreen/OrderScreen.tsx"
import { OrdersScreen } from "./screens/OrdersScreen/OrdersScreen.tsx"
import { ShopScreen } from "./screens/ShopScreen/ShopScreen.tsx"
import { useRoute } from "./state/useRoute.ts"
import { useStored } from "./state/useStored.ts"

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
