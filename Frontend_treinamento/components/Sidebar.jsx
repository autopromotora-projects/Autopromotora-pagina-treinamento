"use client"

import { relatorioService } from "@/app/services/relatorioService"
import { videoService } from "@/app/services/videoService"
import { authController } from "@/controllers/auth"
import { useRouter } from "next/navigation"
import { useCallback, useEffect, useRef, useState } from "react"
import { BANK_LABELS } from "../utils/utils"
import MenuItem from "./MenuItem"
import SidebarSection from "./SideBarSection"

const Sidebar = ({ onToggle }) => {
	const [isOpen, setIsOpen] = useState(true)
	const [isMobile, setIsMobile] = useState(false)
	const [error, setError] = useState(null)
	const [currentUser, setCurrentUser] = useState(null)
	const [menuItems, setMenuItems] = useState([])
	const [corbeeItem, setCorbeeItem] = useState(null)
	const [openSections, setOpenSections] = useState({
		bancos: false,
		parceiros: false,
		videos: false,
	})

	const toggleSection = (key) => {
		setOpenSections((prev) => ({ ...prev, [key]: !prev[key] }))
	}
	const hasLoaded = useRef(false)
	const router = useRouter()

	const loadVideos = useCallback(async () => {
		if (hasLoaded.current) return
		hasLoaded.current = true

		const videos = await videoService.getVideos()
		const relatorios = await relatorioService.getRelatorios()
		const videoBanks = videos.map((item) => item.bank)
		const relatorioBanks = relatorios.map((item) => item.bank)
		const uniqueBanks = [...new Set([...videoBanks, ...relatorioBanks])]
		const excludedBank = "corbee"
		const excludedBanks = ["corbee", "crefisa", "granatech"]

		const dynamicMenuItems = uniqueBanks
			.filter((bank) => !excludedBanks.includes(bank.toLowerCase()) && BANK_LABELS[bank])
			.map((bank) => ({
				name: BANK_LABELS[bank],
				path: `/${bank.toLowerCase().replace(/\s+/g, "-")}`,
			}))

		const corbeeItem = {
			name: BANK_LABELS[excludedBank],
			path: `/${excludedBank.toLowerCase().replace(/\s+/g, "-")}`,
		}

		setCorbeeItem(corbeeItem)
		setMenuItems(dynamicMenuItems)
	}, [])

	useEffect(() => {
		const checkMobile = () => {
			const mobile = window.innerWidth < 768
			setIsMobile(mobile)
			loadVideos()
		}

		checkMobile()
		window.addEventListener("resize", checkMobile)
		return () => window.removeEventListener("resize", checkMobile)
	}, [loadVideos])

	const handleToggle = () => {
		const newState = !isOpen
		setIsOpen(newState)
		onToggle?.(newState)
	}

	const handleLogout = () => {
		authController.clearAuthData()
		setCurrentUser(null)
		router.push("/login")
	}

	useEffect(() => {
		const fetchUserData = async () => {
			try {
				const userData = await authController.getCurrentUser()
				setCurrentUser(userData)
			} catch (err) {
				setError(err.message)
			}
		}

		fetchUserData()
	}, [])

	return (
		<>
			{/* Overlay para mobile - só aparece quando o menu está aberto em mobile */}
			{isMobile && isOpen && (
				<button type="button" onClick={() => setIsOpen(false)} aria-label="Fechar menu" />
			)}

			<div
				className={`fixed left-0 top-0 h-screen bg-slate-900 shadow-lg transition-all duration-300 z-50 ${
					isOpen ? "w-64" : "w-16"
				}`}
			>
				<div className="p-4 flex justify-between items-center bg-slate-800 border-b border-slate-700">
					{isOpen && currentUser ? (
						<div className="flex items-center space-x-3">
							<div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center">
								<span className="text-white text-sm font-medium">A</span>
							</div>
							<div className="text-white">
								<p className="text-xs text-gray-300">{currentUser.email}</p>
							</div>
						</div>
					) : (
						<div className="w-8" /> // ← espaço reservado para manter alinhamento
					)}
					<button
						type="button"
						className="border-none cursor-pointer text-xl text-white p-2 rounded-md hover:bg-slate-700 transition-colors"
						onClick={handleToggle}
						aria-label={isOpen ? "Recolher menu" : "Expandir menu"}
					>
						☰
					</button>
				</div>

				{isOpen && (
					<nav className="p-4 flex flex-col h-[calc(100vh-4rem)] overflow-y-auto">
						<ul className="space-y-2 flex-grow">
							<SidebarSection
								title="Bancos"
								isOpen={openSections.bancos}
								onToggle={() => toggleSection("bancos")}
							>
								{corbeeItem &&
									(currentUser ? (
										<MenuItem key={corbeeItem.name} name={corbeeItem.name} path={corbeeItem.path} />
									) : (
										""
									))}
								{menuItems.map((item) => (
									<MenuItem key={item.name} name={item.name} path={item.path} />
								))}
							</SidebarSection>

							{currentUser?.role === "admin" && (
								<SidebarSection
									title="Painel Admin"
									isOpen={openSections.videos}
									onToggle={() => toggleSection("videos")}
								>
									<MenuItem
										key={"Adicionar Vídeo"}
										name={"Adicionar Vídeo"}
										path={"/adicionar-video"}
									/>
									<MenuItem
										key={"Gerenciar Videos"}
										name={"Gerenciar Videos"}
										path={"/gerenciar-videos"}
									/>
									<MenuItem
										key={"Adicionar Roteiro"}
										name={"Adicionar Roteiro"}
										path={"/adicionar-roteiro"}
									/>
									<MenuItem
										key={"Gerenciar Roteiros"}
										name={"Gerenciar Roteiros"}
										path={"/gerenciar-roteiros"}
									/>
								</SidebarSection>
							)}
						</ul>

						<div className="mt-auto">
							<div className="border-t border-gray-700 my-4"></div>
							<ul className="space-y-2">
								{currentUser && (
									<li>
										<button
											type="button"
											onClick={handleLogout}
											className="w-full flex items-center px-4 py-2 text-gray-300 hover:text-white hover:bg-slate-700 rounded-md transition-colors cursor-pointer"
										>
											<svg
												className="w-5 h-5 mr-3"
												fill="none"
												stroke="currentColor"
												viewBox="0 0 24 24"
												xmlns="http://www.w3.org/2000/svg"
											>
												<title>Sair</title>
												<path
													strokeLinecap="round"
													strokeLinejoin="round"
													strokeWidth="2"
													d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"
												></path>
											</svg>
											Sair
										</button>
									</li>
								)}
							</ul>
						</div>
					</nav>
				)}
				{error && isOpen && <div className="p-4 text-red-400 text-sm">{error}</div>}
			</div>
		</>
	)
}

export default Sidebar
