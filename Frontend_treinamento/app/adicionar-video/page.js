"use client"

import { videoService } from "@/app/services/videoService"
import { authController } from "@/controllers/auth"
import { BANK_LABELS } from "@/utils/utils"
import { useRouter } from "next/navigation"
import { useEffect, useRef, useState } from "react"
import toast from "react-hot-toast"

const VALID_VIDEO_TYPES = [
	"video/mp4",
	"video/webm",
	"video/ogg",
	"video/quicktime",
	"video/x-msvideo",
	"video/x-ms-wmv",
	"video/x-matroska",
]

const VALID_IMAGE_TYPES = ["image/jpeg", "image/jpg", "image/png", "image/webp", "image/gif"]

export default function AddVideoForm() {
	const router = useRouter()
	const [formData, setFormData] = useState({
		title: "",
		video_file: null,
		thumbnail: null,
		role: "seller",
		bank: "",
	})
	const [fileError, setFileError] = useState(null)
	const [loading, setLoading] = useState(false)
	const videoInputRef = useRef(null)
	const thumbnailInputRef = useRef(null)
	const [thumbnailError, setThumbnailError] = useState(null)

	const handleChange = (e) => {
		const { name, value, files } = e.target

		if (name === "video_file" && files && files[0]) {
			if (validateFile(files[0])) {
				setFormData((prev) => ({
					...prev,
					[name]: files[0],
				}))
			} else {
				// Limpa o input de arquivo se a validação falhar
				e.target.value = ""
				setFormData((prev) => ({
					...prev,
					[name]: null,
				}))
			}
		} else if (name === "thumbnail" && files && files[0]) {
			if (validateThumbnail(files[0])) {
				setFormData((prev) => ({
					...prev,
					[name]: files[0],
				}))
			} else {
				// Limpa o input de arquivo se a validação falhar
				e.target.value = ""
				setFormData((prev) => ({
					...prev,
					[name]: null,
				}))
			}
		} else {
			setFormData((prev) => ({
				...prev,
				[name]: files ? files[0] : value,
			}))
		}
	}

	const validateFile = (file) => {
		if (!file) return false

		// Remove pontos extras e mantém apenas o último ponto antes da extensão
		const fileName = file.name
		const lastDotIndex = fileName.lastIndexOf(".")
		if (lastDotIndex === -1) {
			setFileError("O arquivo deve ter uma extensão")
			return false
		}

		const nameWithoutExt = fileName.substring(0, lastDotIndex)
		const extension = fileName.substring(lastDotIndex)
		const cleanName = nameWithoutExt.replace(/\./g, "") + extension

		// Atualiza o nome do arquivo
		const newFile = new File([file], cleanName, { type: file.type })
		setFormData((prev) => ({
			...prev,
			video_file: newFile,
		}))

		// Verifica o tipo do arquivo
		if (!VALID_VIDEO_TYPES.includes(file.type)) {
			setFileError("Formato de vídeo não suportado. Use MP4, WebM, OGG, MOV, AVI, WMV ou MKV.")
			return false
		}

		// Verifica o tamanho do arquivo (máximo 500MB)
		const maxSize = 500 * 1024 * 1024 // 500MB em bytes
		if (file.size > maxSize) {
			setFileError("O arquivo é muito grande. Tamanho máximo permitido: 500MB")
			return false
		}

		setFileError(null)
		return true
	}

	const validateThumbnail = (file) => {
		if (!file) return false

		// Remove pontos extras e mantém apenas o último ponto antes da extensão
		const fileName = file.name
		const lastDotIndex = fileName.lastIndexOf(".")
		if (lastDotIndex === -1) {
			setThumbnailError("O arquivo deve ter uma extensão")
			return false
		}

		const nameWithoutExt = fileName.substring(0, lastDotIndex)
		const extension = fileName.substring(lastDotIndex)
		const cleanName = nameWithoutExt.replace(/\./g, "") + extension

		// Atualiza o nome do arquivo
		const newFile = new File([file], cleanName, { type: file.type })
		setFormData((prev) => ({
			...prev,
			thumbnail: newFile,
		}))

		// Verifica o tipo do arquivo
		if (!VALID_IMAGE_TYPES.includes(file.type)) {
			setThumbnailError("Formato de imagem não suportado. Use JPG, PNG, WebP ou GIF.")
			return false
		}

		// Verifica o tamanho do arquivo (máximo 10MB)
		const maxSize = 10 * 1024 * 1024 // 10MB em bytes
		if (file.size > maxSize) {
			setThumbnailError("O arquivo é muito grande. Tamanho máximo permitido: 10MB")
			return false
		}

		setThumbnailError(null)
		return true
	}

	const handleSubmit = async (e) => {
		e.preventDefault()
		setLoading(true)

		if (!validateFile(formData.video_file)) {
			setLoading(false)
			return
		}

		if (!formData.bank) {
			toast.error("Por favor, selecione um banco.")
			return // Stop the submission
		}

		try {
			const formDataToSend = new FormData()
			formDataToSend.append("title", formData.title)
			formDataToSend.append("bank", formData.bank)
			formDataToSend.append("video_file", formData.video_file)
			formDataToSend.append("role", formData.role)

			// Adiciona o thumbnail se existir
			if (formData.thumbnail) {
				formDataToSend.append("thumbnail", formData.thumbnail)
			}

			await videoService.uploadVideo(formDataToSend)

			toast.success("Vídeo adicionado com sucesso!")
			setFormData({
				title: "",
				bank: "",
				video_file: null,
				thumbnail: null,
				role: "seller",
			})
			if (videoInputRef.current) videoInputRef.current.value = ""
			if (thumbnailInputRef.current) thumbnailInputRef.current.value = ""
		} catch (err) {
			toast.error("Erro ao adicionar o vídeo.")
			console.error("Erro ao adicionar vídeo:", err)
		} finally {
			setLoading(false)
		}
	}
	useEffect(() => {
		const { token, user } = authController.getAuthData()
		if (!token || user?.role !== "admin") {
			router.replace("/admin")
		}
	}, [router])

	const disabled =
		loading ||
		fileError ||
		thumbnailError ||
		!formData.bank ||
		!formData.title ||
		!formData.video_file

	const inputClass =
		"w-full px-3 py-2 rounded-md shadow-sm text-sm bg-slate-900 text-white border border-gray-600 placeholder-gray-400 focus:outline-none focus:ring-blue-500 focus:border-blue-500"

	return (
		<div className="min-h-screen bg-slate-900 to-black text-white">
			<div className="max-w-2xl mx-auto p-6">
				<h1 className="text-2xl font-bold mb-6">Adicionar Vídeo</h1>
				<form onSubmit={handleSubmit} className="space-y-4">
					<div>
						<label htmlFor="title" className="block mb-1 font-medium">
							Título
						</label>
						<input
							type="text"
							id="title"
							name="title"
							className={inputClass}
							value={formData.title}
							onChange={handleChange}
							required
						/>
					</div>

					<div>
						<label htmlFor="bank" className="block mb-1 font-medium">
							Banco
						</label>
						<select
							id="bank"
							name="bank"
							value={formData.bank}
							onChange={handleChange}
							required
							className="w-full px-3 py-2 text-white bg-slate-900 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 text-sm"
						>
							<option value="" disabled>
								Selecione o banco
							</option>
							{Object.entries(BANK_LABELS).map(([value, label]) => (
								<option key={value} value={value}>
									{label}
								</option>
							))}
						</select>
					</div>

					<div>
						<label htmlFor="video" className="block mb-1 font-medium">
							Vídeo
						</label>
						<input
							type="file"
							id="video_file"
							name="video_file"
							onChange={handleChange}
							ref={videoInputRef}
							required
							placeholder="Selecione o vídeo"
							accept=".mp4,.webm,.ogg,.mov,.avi,.wmv,.mkv,video/mp4,video/webm,video/ogg,video/quicktime,video/x-msvideo,video/x-ms-wmv,video/x-matroska"
							className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500  text-sm"
						/>
						{fileError && <p className="mt-1 text-xs text-red-600">{fileError}</p>}
						<p className="mt-1 text-xs text-gray-500">
							Formatos aceitos: MP4, WebM, OGG, MOV, AVI, WMV, MKV. Tamanho máximo: 500MB
						</p>
					</div>

					<div>
						<label htmlFor="thumbnail" className="block mb-1 font-medium">
							Thumbnail
						</label>
						<input
							type="file"
							id="thumbnail"
							name="thumbnail"
							ref={thumbnailInputRef}
							onChange={handleChange}
							placeholder="Selecione a thumbnail"
							accept=".jpg,.jpeg,.png,.webp,.gif,image/jpeg,image/jpg,image/png,image/webp,image/gif"
							className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500  text-sm"
						/>
						{thumbnailError && <p className="mt-1 text-xs text-red-600">{thumbnailError}</p>}
						<p className="mt-1 text-xs text-gray-500">
							Formatos aceitos: JPG, PNG, WebP, GIF. Tamanho máximo: 10MB
						</p>
					</div>

					<div>
						<label htmlFor="role" className="block mb-1 font-medium">
							Visualização
						</label>
						<select
							id="role"
							name="role"
							className={inputClass}
							value={formData.role}
							onChange={handleChange}
							required
						>
							<option value="seller">Geral</option>
							<option value="partner">Parceiros</option>
							<option value="admin">Administadores</option>
						</select>
					</div>

					<div className="flex justify-end">
						<button
							type="submit"
							disabled={disabled}
							className={`w-full flex justify-center items-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white ${
								disabled
									? "bg-gray-400 cursor-not-allowed"
									: "bg-blue-500 hover:bg-blue-600 cursor-pointer"
							} focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500`}
						>
							{loading ? (
								<>
									<svg
										className="animate-spin -ml-1 mr-3 h-5 w-5 text-white"
										xmlns="http://www.w3.org/2000/svg"
										fill="none"
										viewBox="0 0 24 24"
									>
										<title>Loading...</title>
										<circle
											className="opacity-25"
											cx="12"
											cy="12"
											r="10"
											stroke="currentColor"
											strokeWidth="4"
										></circle>
										<path
											className="opacity-75"
											fill="currentColor"
											d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
										></path>
									</svg>
									Enviando...
								</>
							) : (
								"Adicionar Vídeo"
							)}
						</button>
					</div>
				</form>
			</div>
		</div>
	)
}
