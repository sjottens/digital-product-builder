import "../styles/globals.css";
import type { AppProps } from "next/app";
import MainMenu from "../components/MainMenu";
import LiquidEtherBackground from "../components/LiquidEtherBackground";

export default function App({ Component, pageProps }: AppProps) {
	return (
		<div className="relative min-h-screen bg-slate-950 text-foreground">
			<LiquidEtherBackground />
			<MainMenu />
			<div className="relative z-10 px-4 py-8 sm:px-6 lg:px-8">
				<div className="mx-auto w-full max-w-5xl">
					<Component {...pageProps} />
				</div>
			</div>
		</div>
	);
}
