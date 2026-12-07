import { type FormEvent, useState } from "react"
import { email as emailRule } from "#shared/schemas/email.ts"
import { api } from "../../api/api.ts"
import { useAction } from "../../api/useAction.ts"

/** The customer types their email once; the server checks we know them and deliver to them. */
export function EmailScreen({ onEnter }: { onEnter: (email: string) => void }) {
	const [email, setEmail] = useState("")
	const enter = useAction(
		() => api.listProducts({ email }),
		() => onEnter(emailRule.parse(email)),
	)
	const submit = (event: FormEvent) => {
		event.preventDefault()
		enter.run()
	}
	return (
		<form className="card narrow" onSubmit={submit}>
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
			<button type="submit" disabled={enter.pending}>
				Continue
			</button>
			{enter.error && <p className="error">{enter.error}</p>}
		</form>
	)
}
