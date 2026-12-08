"use client";
import Image from 'next/image';

export default function Home() {
	return (
		<div className="relative w-full h-screen">
			<Image
				src="/home.jpeg"
				alt="home"
				fill
				className="object-contain object-bottom-right"
				priority
			/>
		</div>
	)
}
