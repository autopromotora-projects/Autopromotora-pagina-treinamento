"use client"
import { useState } from "react"
import Sidebar from "./Sidebar"

export default function ClientLayout({ children }) {
	const [isSidebarOpen, setIsSidebarOpen] = useState(true)

	return (
		<div className="flex min-h-screen bg-white">
			<Sidebar onToggle={setIsSidebarOpen} />
			<main className={`flex-1 transition-all duration-300 ${isSidebarOpen ? "ml-64" : "ml-16"}`}>
				{children}
			</main>
		</div>
	)
}
