"use client"

import { authController } from "@/controllers/auth"
import { BANK_LABELS } from "@/utils/utils"
import { useRouter } from "next/navigation"
import { useCallback, useEffect, useState } from "react"
import { relatorioService } from "../services/relatorioService"

export default function GerenciarRoteiros() {
	const router = useRouter()
	const [relatorios, setRelatorios] = useState([])
	const [loading, setLoading] = useState(true)
	const [actionLoading, setActionLoading] = useState(false)
	const [error, setError] = useState(null)
	const [editingRelatorio, setEditingRelatorio] = useState(null)
	const [editTitle, setEditTitle] = useState("")

	const loadRelatorios = useCallback(async () => {
		try {
			setLoading(true)
			const data = await relatorioService.getRelatorios()
			setRelatorios(data)
		} catch (err) {
			setError(err?.response?.data?.detail || err.message)
		} finally {
			setLoading(false)
		}
	}, [])

	useEffect(() => {
		loadRelatorios()
	}, [loadRelatorios])

	const handleEdit = (relatorio) => {
		setEditingRelatorio(relatorio)
		setEditTitle(relatorio.title)
	}

	const handleSaveEdit = async () => {
		try {
			setActionLoading(true)
			await relatorioService.updateRelatorio(editingRelatorio.id, { title: editTitle })
			await loadRelatorios()
			setEditingRelatorio(null)
			setEditTitle("")
		} catch (err) {
			setError(err?.response?.data?.detail || err.message)
		} finally {
			setActionLoading(false)
		}
	}

	const handleDelete = async (relatorioId) => {
		if (window.confirm("Tem certeza que deseja excluir este roteiro?")) {
			try {
				setActionLoading(true)
				await relatorioService.deleteRelatorio(relatorioId)
				window.alert("Roteiro excluído com sucesso!")
				await loadRelatorios()
			} catch (err) {
				setError(err?.response?.data?.detail || err.message)
			} finally {
				setActionLoading(false)
			}
		}
	}

	useEffect(() => {
		const authData = authController.getAuthData()
		const token = authData?.token
		const user = authData?.user

		if (!token || user?.role !== "admin") {
			router.replace("/admin")
		}
	}, [router])

	if (loading) {
		return (
			<div className="flex justify-center items-center min-h-screen bg-slate-900 ">
				<div className="animate-spin rounded-full h-12 w-12 border-4 border-t-4 border-gray-400 border-t-blue-600"></div>
			</div>
		)
	}

	if (error) {
		return (
			<div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 p-4">
				<div className="backdrop-blur-xl bg-red-500/20 border border-red-400/30 text-red-200 px-6 py-4 rounded-2xl shadow-2xl max-w-md w-full">
					<div className="flex items-center space-x-3">
						<svg
							className="h-6 w-6 text-red-400 flex-shrink-0"
							viewBox="0 0 20 20"
							fill="currentColor"
						>
							<title>Ícone de erro</title>
							<path
								fillRule="evenodd"
								d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
								clipRule="evenodd"
							/>
						</svg>
						<p className="text-sm font-medium">{error}</p>
					</div>
				</div>
			</div>
		)
	}

	return (
		<div className="min-h-screen bg-slate-900 relative overflow-hidden">
			<div className="absolute inset-0 overflow-hidden">
				<div className="absolute -top-40 -right-40 w-80 h-80 bg-purple-500 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-blob"></div>
				<div className="absolute -bottom-40 -left-40 w-80 h-80 bg-blue-500 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-blob animation-delay-2000"></div>
				<div className="absolute top-40 left-40 w-80 h-80 bg-pink-500 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-blob animation-delay-4000"></div>
			</div>

			<div className="relative z-10 p-4 sm:p-6">
				<div className="max-w-7xl mx-auto">
					<div className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-3xl shadow-2xl p-6 mb-8 relative overflow-hidden">
						<div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent -skew-x-12 -translate-x-full animate-shimmer"></div>
						<div className="relative z-10 flex justify-between items-center">
							<div>
								<h1 className="text-3xl font-bold bg-gradient-to-r from-white to-gray-300 bg-clip-text text-transparent mb-2">
									Gerenciar Roteiros
								</h1>
								<p className="text-gray-300 text-sm font-medium">Gerencie os roteiros enviados</p>
							</div>
							<div className="flex items-center space-x-3">
								<div className="bg-white/10 backdrop-blur-sm border border-white/20 rounded-xl px-4 py-2">
									<span className="text-white text-sm font-semibold">
										Total: {relatorios.length} roteiros
									</span>
								</div>
							</div>
						</div>
					</div>

					{relatorios && relatorios.length > 0 ? (
						<div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
							{relatorios.map((r) => (
								<div
									key={r.id}
									className="group backdrop-blur-xl bg-white/10 border border-white/20 rounded-3xl shadow-2xl overflow-hidden relative hover:scale-[1.02] transition-all duration-300 p-6"
								>
									<div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent -skew-x-12 -translate-x-full animate-shimmer opacity-0 group-hover:opacity-100"></div>
									<div className="relative z-10 space-y-4">
										{editingRelatorio?.id === r.id ? (
											<div className="space-y-4">
												<input
													type="text"
													value={editTitle}
													onChange={(e) => setEditTitle(e.target.value)}
													className="relative w-full px-4 py-3 bg-white/10 backdrop-blur-sm border border-white/20 rounded-xl focus:ring-2 focus:ring-blue-400 focus:outline-none text-white placeholder-gray-400"
													placeholder="Digite o novo título"
												/>
												<div className="flex space-x-3">
													<button
														type="button"
														onClick={handleSaveEdit}
														disabled={actionLoading}
														className={`flex-1 relative group cursor-pointer ${
															actionLoading ? "opacity-50 cursor-not-allowed" : ""
														}`}
													>
														<div className="relative px-4 py-3 bg-gradient-to-r from-green-600 to-emerald-600 text-white rounded-xl hover:from-green-700 hover:to-emerald-700 transition-all duration-300 font-semibold text-sm flex justify-center items-center">
															{actionLoading ? (
																<div className="animate-spin h-4 w-4 border-2 border-white border-t-transparent rounded-full mr-2"></div>
															) : null}
															Salvar
														</div>
													</button>
													<button
														type="button"
														onClick={() => {
															setEditingRelatorio(null)
															setEditTitle("")
														}}
														disabled={actionLoading}
														className={`flex-1 relative group cursor-pointer ${
															actionLoading ? "opacity-50 cursor-not-allowed" : ""
														}`}
													>
														<div className="relative px-4 py-3 bg-gradient-to-r from-gray-600 to-slate-600 text-white rounded-xl hover:from-gray-700 hover:to-slate-700 transition-all duration-300 font-semibold text-sm">
															Cancelar
														</div>
													</button>
												</div>
											</div>
										) : (
											<div className="space-y-2">
												<h2 className="text-lg font-semibold text-white line-clamp-2 group-hover:text-gray-200 transition-colors duration-300">
													{r.title}
												</h2>
												<p className="text-sm text-gray-300">{BANK_LABELS[r.bank] || r.bank}</p>
												<div className="flex space-x-3 pt-2">
													<a
														href={r.file}
														target="_blank"
														rel="noopener noreferrer"
														className="flex-1 relative group cursor-pointer"
													>
														<div className="relative px-4 py-3 bg-gradient-to-r from-indigo-500 to-indigo-600 text-white rounded-xl hover:from-indigo-600 hover:to-indigo-700 transition-all duration-300 font-semibold text-sm text-center">
															Abrir
														</div>
													</a>
													<button
														type="button"
														onClick={() => handleEdit(r)}
														disabled={actionLoading}
														className={`flex-1 relative group cursor-pointer ${
															actionLoading ? "opacity-50 cursor-not-allowed" : ""
														}`}
													>
														<div className="relative px-4 py-3 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-xl hover:from-blue-600 hover:to-blue-700 transition-all duration-300 font-semibold text-sm">
															Editar
														</div>
													</button>
													<button
														type="button"
														onClick={() => handleDelete(r.id)}
														disabled={actionLoading}
														className={`flex-1 relative group cursor-pointer ${
															actionLoading ? "opacity-50 cursor-not-allowed" : ""
														}`}
													>
														<div className="relative px-4 py-3 bg-gradient-to-r from-red-700 to-red-800 text-white rounded-xl hover:from-red-800 hover:to-red-900 transition-all duration-300 font-semibold text-sm">
															Excluir
														</div>
													</button>
												</div>
											</div>
										)}
									</div>
								</div>
							))}
						</div>
					) : (
						<div className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-3xl shadow-2xl p-12 relative overflow-hidden">
							<div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent -skew-x-12 -translate-x-full animate-shimmer"></div>
							<div className="relative z-10 flex flex-col items-center justify-center text-center">
								<div className="relative mb-6">
									<div className="absolute inset-0 bg-gradient-to-r from-gray-400 to-gray-600 rounded-full blur-lg opacity-50 animate-pulse"></div>
									<svg
										className="relative h-16 w-16 text-gray-400"
										fill="none"
										viewBox="0 0 24 24"
										stroke="currentColor"
									>
										<title>Ícone de arquivo</title>
										<path
											strokeLinecap="round"
											strokeLinejoin="round"
											strokeWidth={2}
											d="M7 4h10l3 3v13a2 2 0 01-2 2H7a2 2 0 01-2-2V6a2 2 0 012-2z"
										/>
									</svg>
								</div>
								<h3 className="text-xl font-semibold text-white mb-2">Nenhum roteiro encontrado</h3>
								<p className="text-gray-300 text-sm">Envie seu primeiro roteiro para começar</p>
							</div>
						</div>
					)}
				</div>
			</div>

			<div className="absolute inset-0 pointer-events-none">
				<div className="absolute top-1/4 left-1/4 w-2 h-2 bg-blue-400 rounded-full animate-ping"></div>
				<div className="absolute top-3/4 right-1/4 w-1 h-1 bg-purple-400 rounded-full animate-pulse"></div>
				<div className="absolute bottom-1/4 left-1/3 w-1.5 h-1.5 bg-pink-400 rounded-full animate-bounce"></div>
				<div className="absolute top-1/2 right-1/3 w-1 h-1 bg-green-400 rounded-full animate-ping animation-delay-2000"></div>
			</div>
		</div>
	)
}
