// components/LayoutWrapper.js
"use client"

import { usePathname, useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import { authController } from "@/controllers/auth"
import ClientLayout from "./ClientLayout"

export default function LayoutWrapper({ children }) {
	const pathname = usePathname()
	const router = useRouter()
	const [isLoginRoute, setIsLoginRoute] = useState(false)
	const [authChecked, setAuthChecked] = useState(false)

	useEffect(() => {
		setIsLoginRoute(pathname.startsWith("/login"))
	}, [pathname])

	useEffect(() => {
		// Não aplicar proteção na rota de login
		if (isLoginRoute) {
			setAuthChecked(true)
			return
		}

		// Aplicar redirecionamento apenas quando o host for o domínio alvo
		const isTargetHost =
			typeof window !== "undefined" && window.location.hostname === "treinamento.maisistemasdev.com"
		if (!isTargetHost) {
			setAuthChecked(true)
			return
		}

		try {
			const { token } = authController.getAuthData()
			if (!token) {
				router.replace("/login")
				return
			}
			setAuthChecked(true)
		} catch {
			router.replace("/login")
		}
	}, [isLoginRoute, router])

	// Evita flash de conteúdo enquanto checa autenticação
	if (!authChecked && !isLoginRoute) {
		return null
	}

	if (isLoginRoute) {
		return <>{children}</>
	}

	return <ClientLayout>{children}</ClientLayout>
}
