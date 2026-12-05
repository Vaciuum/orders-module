import { email as emailRule } from "@orders/shared/schemas/email.ts"
import { type FormEvent, useState } from "react"
import { api } from "../api.ts"
import { reason } from "../app/reason.ts"

/** The customer types their email once; the server checks we know them and deliver to them. */
export function EmailScreen({ onEnter }: { onEnter: (email: string) => void }) {
	const [email, setEmail] = useState("")
	const [error, setError] = useState<string>()
	const enter = async (event: FormEvent) => {
		event.preventDefault()
		await api.listProducts({ email }).then(
			() => onEnter(emailRule.parse(email)),
			(failure) => setError(reason(failure)),
		)
	}
	return (
		<form className="card narrow" onSubmit={enter}>
			<h1>Welcome</h1>
			<label>
				Your email
				<input
					type="email"
					required
					value={email}
					onChange={(event) => setEmail(event.target.value)}
				/>
			</label>
			<button type="submit">Continue</button>
			{error && <p className="error">{error}</p>}
		</form>
	)
}
