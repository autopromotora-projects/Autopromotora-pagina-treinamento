"use client"

import { authController } from "@/controllers/auth"
import Image from "next/image"
import { useRouter } from "next/navigation"
import { useCallback, useEffect, useState } from "react"
import { videoService } from "../services/videoService"

export default function GerenciarVideos() {
	const router = useRouter()
	const [videos, setVideos] = useState([])
	const [loading, setLoading] = useState(true)
	const [error, setError] = useState(null)
	const [editingVideo, setEditingVideo] = useState(null)
	const [editTitle, setEditTitle] = useState("")

	const loadVideos = useCallback(async () => {
		try {
			const data = await videoService.getVideos()
			setVideos(data)
		} catch (err) {
			setError(err.message)
		} finally {
			setLoading(false)
		}
	}, [])

	useEffect(() => {
		loadVideos()
	}, [loadVideos])

	const handleEdit = (video) => {
		setEditingVideo(video)
		setEditTitle(video.title)
	}

	const handleSaveEdit = async () => {
		try {
			setLoading(true)
			await videoService.updateVideo(editingVideo.id, { title: editTitle })
			await loadVideos()
			setEditingVideo(null)
			setEditTitle("")
		} catch (err) {
			setError(err.message)
		} finally {
			setLoading(false)
		}
	}

	const handleDelete = async (videoId) => {
		if (window.confirm("Tem certeza que deseja excluir este vídeo?")) {
			try {
				setLoading(true)
				await videoService.deleteVideo(videoId)
				window.alert("Vídeo excluído com sucesso!")
				await loadVideos()
			} catch (err) {
				setError(err.message)
			} finally {
				setLoading(false)
			}
		}
	}

	useEffect(() => {
		const { token, user } = authController.getAuthData()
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
			{/* Background animated elements */}
			<div className="absolute inset-0 overflow-hidden">
				<div className="absolute -top-40 -right-40 w-80 h-80 bg-purple-500 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-blob"></div>
				<div className="absolute -bottom-40 -left-40 w-80 h-80 bg-blue-500 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-blob animation-delay-2000"></div>
				<div className="absolute top-40 left-40 w-80 h-80 bg-pink-500 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-blob animation-delay-4000"></div>
			</div>

			<div className="relative z-10 p-4 sm:p-6">
				<div className="max-w-7xl mx-auto">
					{/* Header */}
					<div className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-3xl shadow-2xl p-6 mb-8 relative overflow-hidden">
						<div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent -skew-x-12 -translate-x-full animate-shimmer"></div>
						<div className="relative z-10 flex justify-between items-center">
							<div>
								<h1 className="text-3xl font-bold bg-gradient-to-r from-white to-gray-300 bg-clip-text text-transparent mb-2">
									Gerenciar Vídeos
								</h1>
								<p className="text-gray-300 text-sm font-medium">
									Gerencie todos os vídeos da plataforma
								</p>
							</div>
							<div className="flex items-center space-x-3">
								<div className="bg-white/10 backdrop-blur-sm border border-white/20 rounded-xl px-4 py-2">
									<span className="text-white text-sm font-semibold">
										Total: {videos.length} vídeos
									</span>
								</div>
							</div>
						</div>
					</div>

					{/* Videos Grid */}
					{videos && videos.length > 0 ? (
						<div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
							{videos.map((video) => (
								<div
									key={video.id}
									className="group backdrop-blur-xl bg-white/10 border border-white/20 rounded-3xl shadow-2xl overflow-hidden relative hover:scale-[1.02] transition-all duration-300"
								>
									{/* Shimmer effect */}
									<div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent -skew-x-12 -translate-x-full animate-shimmer opacity-0 group-hover:opacity-100"></div>

									<div className="relative z-10">
										<div className="relative aspect-video overflow-hidden">
											<Image
												src={video.thumbnail || `/${video.bank}.png`}
												alt={video.title}
												fill
												className="object-cover group-hover:scale-110 transition-transform duration-500"
												sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, (max-width: 1280px) 33vw, 25vw"
											/>
											<div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
										</div>

										<div className="p-6">
											{editingVideo?.id === video.id ? (
												<div className="space-y-4">
													<div className="relative group">
														<div className="absolute inset-0 rounded-xl blur opacity-25 group-hover:opacity-40 transition-opacity duration-300"></div>
														<input
															type="text"
															value={editTitle}
															onChange={(e) => setEditTitle(e.target.value)}
															className="relative w-full px-4 py-3 bg-white/10 backdrop-blur-sm border border-white/20 rounded-xl focus:ring-2 focus:ring-blue-400 focus:outline-none text-white placeholder-gray-400"
															placeholder="Digite o novo título"
														/>
													</div>
													<div className="flex space-x-3">
														<button
															type="button"
															onClick={handleSaveEdit}
															className="flex-1 relative group cursor-pointer"
														>
															<div className="absolute inset-0 bg-gradient-to-r from-green-600 to-emerald-600 rounded-xl blur opacity-75 group-hover:opacity-100 transition-opacity duration-300"></div>
															<div className="relative px-4 py-3 bg-gradient-to-r from-green-600 to-emerald-600 text-white rounded-xl hover:from-green-700 hover:to-emerald-700 transition-all duration-300 font-semibold text-sm">
																Salvar
															</div>
														</button>
														<button
															type="button"
															onClick={() => {
																setEditingVideo(null)
																setEditTitle("")
															}}
															className="flex-1 relative group cursor-pointer"
														>
															<div className="absolute inset-0 bg-gradient-to-r from-gray-600 to-slate-600 rounded-xl blur opacity-75 group-hover:opacity-100 transition-opacity duration-300"></div>
															<div className="relative px-4 py-3 bg-gradient-to-r from-gray-600 to-slate-600 text-white rounded-xl hover:from-gray-700 hover:to-slate-700 transition-all duration-300 font-semibold text-sm">
																Cancelar
															</div>
														</button>
													</div>
												</div>
											) : (
												<div className="space-y-4">
													<h2 className="text-lg font-semibold text-white line-clamp-2 group-hover:text-gray-200 transition-colors duration-300">
														{video.title}
													</h2>
													<div className="flex space-x-3">
														<button
															type="button"
															onClick={() => handleEdit(video)}
															className="flex-1 relative group cursor-pointer"
														>
															<div className="relative px-4 py-3 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-xl hover:from-blue-600 hover:to-blue-700 transition-all duration-300 font-semibold text-sm">
																Editar
															</div>
														</button>
														<button
															type="button"
															onClick={() => handleDelete(video.id)}
															className="flex-1 relative group cursor-pointer"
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
										<title>Ícone de vídeo</title>
										<path
											strokeLinecap="round"
											strokeLinejoin="round"
											strokeWidth={2}
											d="M7 4v16M17 4v16M3 8h4m10 0h4M3 12h18M3 16h4m10 0h4"
										/>
									</svg>
								</div>
								<h3 className="text-xl font-semibold text-white mb-2">Nenhum vídeo encontrado</h3>
								<p className="text-gray-300 text-sm">Adicione seu primeiro vídeo para começar</p>
							</div>
						</div>
					)}
				</div>
			</div>

			{/* Floating particles */}
			<div className="absolute inset-0 pointer-events-none">
				<div className="absolute top-1/4 left-1/4 w-2 h-2 bg-blue-400 rounded-full animate-ping"></div>
				<div className="absolute top-3/4 right-1/4 w-1 h-1 bg-purple-400 rounded-full animate-pulse"></div>
				<div className="absolute bottom-1/4 left-1/3 w-1.5 h-1.5 bg-pink-400 rounded-full animate-bounce"></div>
				<div className="absolute top-1/2 right-1/3 w-1 h-1 bg-green-400 rounded-full animate-ping animation-delay-2000"></div>
			</div>
		</div>
	)
}
