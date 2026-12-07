type Props = { email: string; onLeave: () => void }

export function Header({ email, onLeave }: Props) {
	return (
		<header className="header">
			<nav>
				<a href="#/">Products</a>
				<a href="#/orders">My orders</a>
			</nav>
			<p className="who">
				{email}{" "}
				<button type="button" className="link" onClick={onLeave}>
					Change
				</button>
			</p>
		</header>
	)
}
