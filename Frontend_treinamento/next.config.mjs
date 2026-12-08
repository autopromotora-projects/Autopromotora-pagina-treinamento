/** @type {import('next').NextConfig} */
const API_URL = process.env.NEXT_PUBLIC_API_URL?.replace(/^https?:\/\//, "").replace(
	/\/api\/?$/,
	"",
)

const nextConfig = {
	images: {
		remotePatterns: API_URL
			? [
					{
						protocol: "http",
						hostname: API_URL,
						pathname: "/**",
					},
				]
			: [], // se vazio, não adiciona nenhum hostname
	},
}

export default nextConfig
