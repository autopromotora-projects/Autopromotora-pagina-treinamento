import { API_URL, authController } from "@/controllers/auth"

export const relatorioService = {
	async createRelatorio(formData) {
		try {
			const { token } = authController.getAuthData()
			const response = await fetch(`${API_URL}/relatorios/`, {
				method: "POST",
				body: formData,
				headers: {
					Authorization: `Token ${token}`,
				},
			})

			if (!response.ok) {
				let errorMessage = "Erro ao criar relatório"
				try {
					const errorData = await response.json()
					errorMessage = errorData.message || errorData.detail || errorMessage
				} catch (_) {}
				throw new Error(errorMessage)
			}

			return await response.json()
		} catch (error) {
			throw new Error(error.message)
		}
	},

	async getRelatorios({ bank } = {}) {
		try {
			let url = `${API_URL}/relatorios/`
			if (bank) {
				const searchParams = new URLSearchParams()
				searchParams.append("bank", bank)
				url += `?${searchParams.toString()}`
			}

			const { token } = authController.getAuthData()
			const headers = {}
			if (token) {
				headers.Authorization = `Token ${token}`
			}

			const response = await fetch(url, { headers })
			if (!response.ok) {
				throw new Error("Erro ao carregar relatórios")
			}

			return await response.json()
		} catch (error) {
			throw new Error(`Erro na requisição: ${error.message}`)
		}
	},

	async updateRelatorio(relatorioId, data) {
		try {
			const { token } = authController.getAuthData()
			const response = await fetch(`${API_URL}/relatorios/${relatorioId}/`, {
				method: "PATCH",
				headers: {
					"Content-Type": "application/json",
					Authorization: `Token ${token}`,
				},
				body: JSON.stringify(data),
			})
			if (!response.ok) {
				let errorMessage = "Erro ao atualizar relatório"
				try {
					const errorData = await response.json()
					errorMessage = errorData.detail || errorData.message || errorMessage
				} catch (_) {}
				throw new Error(errorMessage)
			}
		} catch (error) {
			throw new Error(error.message)
		}
	},

	async deleteRelatorio(relatorioId) {
		try {
			const { token } = authController.getAuthData()
			const response = await fetch(`${API_URL}/relatorios/${relatorioId}/`, {
				method: "DELETE",
				headers: {
					Authorization: `Token ${token}`,
				},
			})
			if (!response.ok) {
				let errorMessage = "Erro ao excluir relatório"
				try {
					const errorData = await response.json()
					errorMessage = errorData.detail || errorData.message || errorMessage
				} catch (_) {}
				throw new Error(errorMessage)
			}
		} catch (error) {
			throw new Error(error.message)
		}
	},
}
