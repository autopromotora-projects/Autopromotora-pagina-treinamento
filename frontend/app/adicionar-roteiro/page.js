"use client"

import { useRouter } from "next/navigation"
import { useEffect, useRef, useState } from "react"
import toast from "react-hot-toast"

import { relatorioService } from "@/app/services/relatorioService"
import { authController } from "@/controllers/auth"
import { BANK_LABELS } from "@/utils/utils"

const VALID_PDF_TYPES = [
	"application/pdf",
	"application/msword",
	"application/vnd.openxmlformats-officedocument.wordprocessingml.document",
]

export default function AddRoteiroPage() {
	const router = useRouter()
	const [formData, setFormData] = useState({
		title: "",
		bank: "",
		pdf: null,
	})
	const [fileError, setFileError] = useState(null)
	const [loading, setLoading] = useState(false)
	const pdfInputRef = useRef(null)

	useEffect(() => {
		const { token, user } = authController.getAuthData()
		if (!token || user?.role !== "admin") {
			router.replace("/admin")
		}
	}, [router])

	const validateFile = (file) => {
		if (!file) return false

		if (!VALID_PDF_TYPES.includes(file.type)) {
			setFileError("Formato não suportado. Envie um PDF ou DOC/DOCX.")
			return false
		}

		// Limite razoável de 100MB
		const maxSize = 100 * 1024 * 1024
		if (file.size > maxSize) {
			setFileError("Arquivo muito grande. Tamanho máximo: 100MB")
			return false
		}

		setFileError(null)
		return true
	}

	const handleChange = (e) => {
		const { name, value, files } = e.target
		if (name === "pdf" && files && files[0]) {
			if (validateFile(files[0])) {
				setFormData((prev) => ({ ...prev, pdf: files[0] }))
			} else {
				if (pdfInputRef.current) pdfInputRef.current.value = ""
				setFormData((prev) => ({ ...prev, pdf: null }))
			}
			return
		}
		setFormData((prev) => ({ ...prev, [name]: value }))
	}

	const handleSubmit = async (e) => {
		e.preventDefault()
		setLoading(true)

		if (!validateFile(formData.pdf)) {
			setLoading(false)
			return
		}

		try {
			const form = new FormData()
			form.append("title", formData.title)
			form.append("bank", formData.bank)
			form.append("file", formData.pdf)

			await relatorioService.createRelatorio(form)
			toast.success("Roteiro adicionado com sucesso!")

			setFormData({ title: "", bank: "", pdf: null })
			if (pdfInputRef.current) pdfInputRef.current.value = ""
		} catch (err) {
			toast.error(err.message || "Erro ao adicionar o roteiro.")
		} finally {
			setLoading(false)
		}
	}

	const disabled = loading || fileError || !formData.bank || !formData.title || !formData.pdf
	const inputClass =
		"w-full px-3 py-2 rounded-md shadow-sm text-sm bg-slate-900 text-white border border-gray-600 placeholder-gray-400 focus:outline-none focus:ring-blue-500 focus:border-blue-500"

	return (
		<div className="min-h-screen bg-slate-900 to-black text-white">
			<div className="max-w-2xl mx-auto p-6">
				<h1 className="text-2xl font-bold mb-6">Adicionar Roteiro</h1>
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
						<label htmlFor="pdf" className="block mb-1 font-medium">
							Arquivo (PDF ou DOC/DOCX)
						</label>
						<input
							type="file"
							id="pdf"
							name="pdf"
							onChange={handleChange}
							ref={pdfInputRef}
							required
							accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
							className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500  text-sm"
						/>
						{fileError && <p className="mt-1 text-xs text-red-600">{fileError}</p>}
						<p className="mt-1 text-xs text-gray-500">Tamanho máximo: 100MB</p>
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
								"Adicionar Roteiro"
							)}
						</button>
					</div>
				</form>
			</div>
		</div>
	)
}
