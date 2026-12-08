// app/admin/layout.js
import "@/app/globals.css"

export const metadata = {
	title: "Login",
	description: "Login de Treinameento",
	icons: {
		icon: [{ rel: "icon", url: "data:;base64," }],
	},
}

export default function AdminLayout({ children }) {
	return <>{children}</>
}
