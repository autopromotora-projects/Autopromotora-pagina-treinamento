"use client"

import Image from "next/image"
import { useParams } from "next/navigation"
import { useEffect, useState } from "react"
import { BANK_LABELS } from "@/utils/utils"
import { relatorioService } from "../services/relatorioService"
import { videoService } from "../services/videoService"

export default function BankPage() {
	const [videos, setVideos] = useState([])
	const [loading, setLoading] = useState(true)
	const [error, setError] = useState(null)
	const [relatorios, setRelatorios] = useState([])
	const [activeSection, setActiveSection] = useState("videos")
	const params = useParams()
	let bank = params.bank
	if (typeof window !== "undefined") {
		// garante que estamos no cliente
		const host = window.location.host
		if (host === "treinamento.bluplastoggy.com.br") {
			bank = bank.replace("vendedor", "")
		}
	}

	useEffect(() => {
		const fetchData = async () => {
			try {
				const [videosData, relatoriosData] = await Promise.all([
					videoService.getVideos({ bank }),
					relatorioService.getRelatorios({ bank }),
				])
				setVideos(videosData)
				setRelatorios(relatoriosData)
			} catch (err) {
				setError(err.message)
			} finally {
				setLoading(false)
			}
		}

		fetchData()
	}, [bank])

	if (loading) {
		return (
			<div className="flex justify-center items-center min-h-screen bg-gray-100">
				<div className="animate-spin rounded-full h-12 w-12 border-4 border-t-4 border-gray-400 border-t-blue-600"></div>
			</div>
		)
	}

	if (error) {
		return (
			<div className="p-4 sm:p-6">
				<div className="bg-red-50 border-l-4 border-red-500 p-4 rounded-r-lg" role="alert">
					<div className="flex items-center">
						<div className="flex-shrink-0">
							<svg className="h-5 w-5 text-red-500" viewBox="0 0 20 20" fill="currentColor">
								<title>Erro</title>
								<path
									fillRule="evenodd"
									d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
									clipRule="evenodd"
								/>
							</svg>
						</div>
						<div className="ml-3">
							<p className="text-sm text-red-700">{error}</p>
						</div>
					</div>
				</div>
			</div>
		)
	}

	return (
		<div className="bg-gradient-to-br from-slate-100 via-slate-50 to-slate-200 min-h-screen p-6 sm:p-10">
			<div className="max-w-7xl mx-auto">
				<div className="flex justify-between items-center mb-10">
					<h1 className="text-3xl sm:text-4xl font-extrabold text-gray-800 tracking-tight drop-shadow-md">
						{BANK_LABELS[bank] || "Banco"}
					</h1>
					<div className="flex items-center space-x-3">
						<button
							type="button"
							onClick={() => setActiveSection("videos")}
							className={`px-4 py-3 rounded-xl border shadow-sm text-left transition cursor-pointer ${
								activeSection === "videos"
									? "bg-blue-600 text-white border-blue-600"
									: "bg-white text-gray-700 border-gray-200 hover:bg-gray-50"
							}`}
						>
							<div className="text-sm font-semibold">Vídeos</div>
							<div className="text-xs opacity-80">Total: {videos.length}</div>
						</button>
						<button
							type="button"
							onClick={() => setActiveSection("roteiros")}
							className={`px-4 py-3 rounded-xl border shadow-sm text-left transition cursor-pointer ${
								activeSection === "roteiros"
									? "bg-blue-600 text-white border-blue-600"
									: "bg-white text-gray-700 border-gray-200 hover:bg-gray-50"
							}`}
						>
							<div className="text-sm font-semibold">Roteiros</div>
							<div className="text-xs opacity-80">Total: {relatorios.length}</div>
						</button>
					</div>
				</div>

				{activeSection === "videos" && (
					<div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
						{videos.map((video) => (
							<div
								key={video.id}
								className="bg-white rounded-2xl shadow-lg hover:shadow-2xl transition-shadow duration-300 overflow-hidden border border-gray-100 group flex flex-col"
							>
								<div className="relative aspect-video bg-gray-200 group-hover:bg-gray-300 transition-colors duration-200 flex items-center justify-center">
									<Image
										src={video.thumbnail || `/${bank}.png`}
										alt={`Logo do banco ${BANK_LABELS[bank] || bank}`}
										fill
										className="object-cover rounded-t-2xl group-hover:scale-105 transition-transform duration-300"
										sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, (max-width: 1280px) 33vw, 25vw"
									/>
									<a
										href={video.video_file}
										target="_blank"
										rel="noopener noreferrer"
										className="absolute inset-0 flex items-center justify-center group"
										aria-label="Assistir vídeo"
									>
										<span className="bg-white/80 rounded-full p-4 shadow-lg hover:bg-gray-800 text-gray-700 hover:text-white transition-colors duration-200">
											<svg className="w-10 h-10" fill="currentColor" viewBox="0 0 24 24">
												<title>Play</title>
												<path d="M8 5v14l11-7z" />
											</svg>
										</span>
									</a>
								</div>
								<div className="p-4 flex flex-col flex-grow">
									<h2 className="text-base font-semibold text-gray-900 font-sans ">
										{video.title}
									</h2>
								</div>
							</div>
						))}
					</div>
				)}

				{activeSection === "roteiros" && (
					<div className="mt-12">
						<div className="flex justify-between items-center mb-6">
							<h2 className="text-2xl font-bold text-gray-800">Roteiros</h2>
							<span className="text-base text-gray-500 font-medium bg-white/80 px-4 py-1 rounded-full shadow-sm">
								Total: {relatorios.length} arquivos
							</span>
						</div>
						{relatorios.length === 0 ? (
							<p className="text-gray-600">Nenhum roteiro disponível para este banco.</p>
						) : (
							<ul className="space-y-3">
								{relatorios.map((r) => (
									<li
										key={r.id}
										className="bg-white rounded-lg shadow border border-gray-100 p-4 flex items-center justify-between"
									>
										<div>
											<p className="text-gray-900 font-medium">{r.title}</p>
											<p className="text-sm text-gray-500">{BANK_LABELS[r.bank] || r.bank}</p>
										</div>
										<a
											href={r.file}
											target="_blank"
											rel="noopener noreferrer"
											className="inline-flex items-center px-3 py-1.5 rounded-md bg-blue-600 text-white text-sm hover:bg-blue-700"
										>
											Abrir
										</a>
									</li>
								))}
							</ul>
						)}
					</div>
				)}
			</div>
		</div>
	)
}
