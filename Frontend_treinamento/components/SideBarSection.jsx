const SidebarSection = ({ title, isOpen, onToggle, children }) => (
	<>
		<li>
			<button
				type="button"
				onClick={onToggle}
				className="w-full cursor-pointer flex justify-between items-center px-4 py-3 text-gray-300 hover:text-white hover:bg-slate-700 rounded-md"
			>
				{title}
				<svg
					className={`w-4 h-4 transform transition-transform ${isOpen ? "rotate-90" : ""}`}
					stroke="currentColor"
					fill="none"
					viewBox="0 0 24 24"
				>
					<title>Expandir</title>
					<path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
				</svg>
			</button>
		</li>
		{isOpen && <ul className="ml-4">{children}</ul>}
	</>
)

export default SidebarSection
