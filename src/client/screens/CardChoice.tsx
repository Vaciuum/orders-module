import { testCards } from "../app/testCards.ts"

type Props = { card: string; onChoose: (card: string) => void }

/** The test card to pay with, and one-tap picks for the approved and the declined one. */
export function CardChoice({ card, onChoose }: Props) {
	return (
		<>
			<label>
				Test card
				<input
					inputMode="numeric"
					value={card}
					onChange={(event) => onChoose(event.target.value)}
				/>
			</label>
			<p className="hint">
				{Object.entries(testCards).map(([name, number]) => (
					<button
						key={name}
						type="button"
						className="link pick"
						onClick={() => onChoose(number)}
					>
						Use the {name} card
					</button>
				))}
			</p>
		</>
	)
}
