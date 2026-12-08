// app/layout.js

import { Manrope } from "next/font/google"
import LayoutWrapper from "@/components/LayoutWrapper"
import { ToasterProvider } from "@/components/ToasterProvider"
import "./globals.css"

const manrope = Manrope({
	subsets: ["latin"],
	display: "swap",
	variable: "--font-manrope",
	weight: ["200", "300", "400", "500", "600", "700", "800"],
})

export const metadata = {
	title: "Página de Treinamento",
	description: "Página de Treinamento",
	icons: {
		icon: [{ rel: "icon", url: "data:;base64," }],
	},
}

export default function RootLayout({ children }) {
	return (
		<html lang="pt-BR" className={manrope.variable}>
			<body className="font-sans">
				<LayoutWrapper>{children}</LayoutWrapper>
				<ToasterProvider /> {/* <- Aqui para exibir os toasts */}
			</body>
		</html>
	)
}
