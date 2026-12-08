import { API_URL, authController } from "@/controllers/auth"

export const videoService = {
	async getVideos({ bank } = {}) {
		try {
			let url = `${API_URL}/videos/`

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
				throw new Error("Erro ao carregar vídeos")
			}

			return await response.json()
		} catch (error) {
			throw new Error(`Erro na requisição: ${error.message}`)
		}
	},

	async uploadVideo(formData) {
		try {
			const { token } = authController.getAuthData()
			const response = await fetch(`${API_URL}/videos/`, {
				method: "POST",
				body: formData,
				headers: {
					Authorization: `Token ${token}`,
				},
			})

			if (!response.ok) {
				const errorData = await response.json()
				throw new Error(errorData.message || "Erro ao enviar vídeo")
			}

			return await response.json()
		} catch (error) {
			throw new Error(error.message)
		}
	},

	async updateVideo(videoId, data) {
		try {
			const { token } = authController.getAuthData()
			const response = await fetch(`${API_URL}/videos/${videoId}/`, {
				method: "PATCH",
				headers: {
					"Content-Type": "application/json",
					Authorization: `Token ${token}`,
				},
				body: JSON.stringify(data),
			})
			if (!response.ok) {
				const errorData = await response.json()
				throw new Error(errorData.detail || "Erro ao atualizar vídeo")
			}
		} catch (error) {
			throw new Error(error.message)
		}
	},

	async deleteVideo(videoId) {
		try {
			const { token } = authController.getAuthData()
			const response = await fetch(`${API_URL}/videos/${videoId}/`, {
				method: "DELETE",
				headers: {
					Authorization: `Token ${token}`,
				},
			})
			if (!response.ok) {
				const errorData = await response.json()
				throw new Error(errorData.detail || "Erro ao excluir vídeo")
			}
		} catch (error) {
			throw new Error(error.message)
		}
	},
}
