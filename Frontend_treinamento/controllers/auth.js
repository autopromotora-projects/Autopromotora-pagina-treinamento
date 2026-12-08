export const API_URL = process.env.NEXT_PUBLIC_API_URL

export const authController = {
	async login(cpf, password) {
		try {
			const response = await fetch(`${API_URL}/usuarios/login/`, {
				method: "POST",
				headers: {
					"Content-Type": "application/json",
				},
				body: JSON.stringify({ cpf, password }),
			})

			const data = await response.json()

			if (!response.ok) {
				throw new Error(data.error || "Erro ao fazer login")
			}

			return {
				token: data.token,
				user: data.partner,
			}
		} catch (error) {
			throw error
		}
	},

	async getCurrentUser() {
		try {
			const { token, user } = this.getAuthData()
			if (user) {
				return user
			}

			if (!token) {
				throw new Error("Usuário não autenticado")
			}

			const response = await fetch(`${API_URL}/usuarios/current-user/`, {
				headers: {
					Authorization: `Token ${token}`,
					"Content-Type": "application/json",
				},
			})

			const data = await response.json()

			if (!response.ok) {
				throw new Error(data.error || "Erro ao buscar dados do usuário")
			}

			return data
		} catch (error) {
			throw error
		}
	},

	setAuthData(token, user, expiresInMinutes = 30) {
		const expiration = Date.now() + expiresInMinutes * 60 * 1000
		localStorage.setItem("token", token)
		localStorage.setItem("user", JSON.stringify(user))
		localStorage.setItem("authExpiration", expiration.toString())
	},

	getAuthData() {
		const token = localStorage.getItem("token")
		const user = JSON.parse(localStorage.getItem("user") || "null")
		const expiration = parseInt(localStorage.getItem("authExpiration") || "0")

		if (Date.now() > expiration) {
			this.clearAuthData()
			return { token: null, user: null }
		}

		return { token, user }
	},
	clearAuthData() {
		localStorage.removeItem("token")
		localStorage.removeItem("user")
		localStorage.removeItem("authExpiration")
	},
}
