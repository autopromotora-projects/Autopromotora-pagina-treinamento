"use client"

import { useState } from "react"
import { authController } from "../../controllers/auth"

export default function AdminPage() {
	const [cpf, setCpf] = useState("")
	const [password, setPassword] = useState("")
	const [error, setError] = useState("")
	const [loading, setLoading] = useState(false)

	const handleSubmit = async (e) => {
		e.preventDefault()
		setError("")
		setLoading(true)

		try {
			const { token, user } = await authController.login(cpf, password)
			authController.setAuthData(token, user, 30) 

			const currentUser = await authController.getCurrentUser()
			if (currentUser) {
				window.location.href = "/"
			} else {
				throw new Error("Falha ao verificar autenticação")
			}
		} catch (err) {
			setError(err.message)
			authController.clearAuthData()
		} finally {
			setLoading(false)
		}
	}

	return (
		<div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-800 via-gray-900 to-black relative overflow-hidden">
			{/* Background animated blobs */}
			<div className="absolute inset-0 overflow-hidden">
				<div className="absolute -top-40 -right-40 w-80 h-80 bg-slate-500 rounded-full mix-blend-multiply filter blur-xl opacity-10 animate-blob"></div>
				<div className="absolute -bottom-40 -left-40 w-80 h-80 bg-zinc-600 rounded-full mix-blend-multiply filter blur-xl opacity-10 animate-blob animation-delay-2000"></div>
				<div className="absolute top-40 left-40 w-80 h-80 bg-gray-700 rounded-full mix-blend-multiply filter blur-xl opacity-10 animate-blob animation-delay-4000"></div>
			</div>

			<div className="relative z-10 w-full max-w-md mx-4">
				{/* Glass card */}
				<div className="backdrop-blur-xl bg-white/5 border border-white/10 rounded-3xl shadow-2xl p-8 space-y-8 relative overflow-hidden">
					<div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent -skew-x-12 -translate-x-full animate-shimmer"></div>

					<div className="text-center relative z-10">
						<div className="flex justify-center mb-6">
							<div className="relative">
								<div className="absolute inset-0 bg-gradient-to-r from-slate-400 to-gray-600 rounded-full blur-lg opacity-50 animate-pulse"></div>
								<div className="relative bg-gradient-to-r from-slate-500 to-gray-600 p-4 rounded-full shadow-lg">
									<svg
										className="w-8 h-8 text-white"
										fill="none"
										stroke="currentColor"
										strokeWidth={2}
										viewBox="0 0 24 24"
									>
										<title>Usuário</title>
										<path
											strokeLinecap="round"
											strokeLinejoin="round"
											d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
										/>
									</svg>
								</div>
							</div>
						</div>
						<h2 className="text-3xl font-bold bg-gradient-to-r from-white to-gray-300 bg-clip-text text-transparent mb-2">
							Login
						</h2>
					</div>

					{error && (
						<div className="relative z-10 bg-red-500/10 backdrop-blur-sm border border-red-400/20 text-red-200 px-4 py-3 rounded-xl shadow-lg flex items-start space-x-3">
							<svg
								className="w-5 h-5 mt-1 text-red-300 flex-shrink-0"
								fill="none"
								stroke="currentColor"
								strokeWidth={2}
								viewBox="0 0 24 24"
							>
								<title>Erro</title>
								<path
									strokeLinecap="round"
									strokeLinejoin="round"
									d="M12 9v2m0 4h.01M12 4a8 8 0 100 16 8 8 0 000-16z"
								/>
							</svg>
							<span className="text-sm font-medium">{error}</span>
						</div>
					)}

					<form onSubmit={handleSubmit} className="space-y-6 relative z-10">
						<div>
							<label htmlFor="cpf" className="text-sm font-semibold text-gray-300 block mb-2">
								Usuário
							</label>
							<input
								id="cpf"
								name="cpf"
								type="text"
								required
								value={cpf}
								onChange={(e) => setCpf(e.target.value)}
								placeholder="Digite seu usuário"
								disabled={loading}
								className="w-full px-4 py-3 bg-white/5 text-white placeholder-gray-400 border border-white/10 rounded-xl focus:ring-2 focus:ring-slate-500 focus:outline-none disabled:bg-white/5 disabled:cursor-not-allowed"
							/>
						</div>

						<div>
							<label htmlFor="password" className="text-sm font-semibold text-gray-300 block mb-2">
								Senha
							</label>
							<input
								id="password"
								name="password"
								type="password"
								required
								value={password}
								onChange={(e) => setPassword(e.target.value)}
								placeholder="Digite sua senha"
								disabled={loading}
								className="w-full px-4 py-3 bg-white/5 text-white placeholder-gray-400 border border-white/10 rounded-xl focus:ring-2 focus:ring-slate-500 focus:outline-none disabled:bg-white/5 disabled:cursor-not-allowed"
							/>
						</div>

						<div className="relative group">
							<button
								type="submit"
								disabled={loading}
								className={`w-full flex justify-center items-center gap-3 py-3 text-sm font-semibold rounded-xl text-white transition-all duration-300 ${
									loading
										? "bg-gray-600 cursor-not-allowed"
										: "bg-gradient-to-r from-slate-600 to-gray-700 hover:from-slate-700 hover:to-gray-800 focus:ring-2 focus:ring-offset-2 focus:ring-slate-500"
								}`}
							>
								{loading ? (
									<>
										<svg
											className="animate-spin h-5 w-5 text-white"
											xmlns="http://www.w3.org/2000/svg"
											fill="none"
											viewBox="0 0 24 24"
										>
											<circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
											<path
												className="opacity-75"
												fill="currentColor"
												d="M4 12a8 8 0 018-8V0C5.4 0 0 5.4 0 12h4z"
											></path>
										</svg>
										<span>Entrando...</span>
									</>
								) : (
									<>
										<span>Entrar</span>
										<svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
											<path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
										</svg>
									</>
								)}
							</button>
						</div>
					</form>
				</div>
			</div>

			{/* Floating particles */}
			<div className="absolute inset-0 pointer-events-none z-0">
				<div className="absolute top-1/4 left-1/4 w-2 h-2 bg-white/20 rounded-full animate-ping"></div>
				<div className="absolute top-3/4 right-1/4 w-1 h-1 bg-white/10 rounded-full animate-pulse"></div>
				<div className="absolute bottom-1/4 left-1/3 w-1.5 h-1.5 bg-white/10 rounded-full animate-bounce"></div>
			</div>
		</div>
	)
}
