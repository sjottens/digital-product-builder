import { useEffect, useState } from "react";
import Link from "next/link";
import { collection, getDocs, orderBy, query } from "firebase/firestore";
import { db } from "../lib/firebase";
import type { Product } from "../types/product";

const HOW_IT_WORKS_STEPS = [
	{
		title: "Create your product",
		description: "Upload your digital file and add details.",
	},
	{
		title: "Share your link",
		description: "Send your product link to customers.",
	},
	{
		title: "Get paid",
		description: "Receive payments and deliver instantly.",
	},
];

export default function HomePage() {
	const [products, setProducts] = useState<Product[]>([]);
	const [isLoading, setIsLoading] = useState(true);
	const [error, setError] = useState("");
	const [isPageVisible, setIsPageVisible] = useState(false);
	const [showBackToTop, setShowBackToTop] = useState(false);

	useEffect(() => {
		const fetchProducts = async () => {
			setIsLoading(true);
			setError("");

			try {
				const productsQuery = query(
					collection(db, "products"),
					orderBy("createdAt", "desc"),
				);
				const snapshot = await getDocs(productsQuery);

				const productItems: Product[] = snapshot.docs.map((docItem) => ({
					id: docItem.id,
					...(docItem.data() as Omit<Product, "id">),
				}));

				setProducts(productItems);
			} catch (fetchError) {
				console.error("Failed to fetch products", fetchError);
				setError("Could not load products right now. Please refresh.");
			} finally {
				setIsLoading(false);
			}
		};

		fetchProducts();
	}, []);

	useEffect(() => {
		setIsPageVisible(true);

		const handleScroll = () => {
			setShowBackToTop(window.scrollY > 500);
		};

		handleScroll();
		window.addEventListener("scroll", handleScroll, { passive: true });

		return () => {
			window.removeEventListener("scroll", handleScroll);
		};
	}, []);

	const handleBackToTop = () => {
		window.scrollTo({ top: 0, behavior: "smooth" });
	};

	const getRevealClass = () =>
		[
			"transition-all duration-700 ease-out",
			isPageVisible ? "translate-y-0 opacity-100" : "translate-y-4 opacity-0",
		].join(" ");

	return (
		<main className="px-2 py-4">
			<div className="mx-auto max-w-6xl space-y-20 md:space-y-24">
				<section
					className={`app-surface px-6 py-16 text-center sm:px-10 md:py-20 ${getRevealClass()}`}
					style={{ transitionDelay: "80ms" }}
				>
					<div className="mx-auto max-w-3xl space-y-6">
						<p className="text-xs font-semibold uppercase tracking-[0.22em] text-sky-700">
							Digital Marketplace
						</p>
						<h1 className="text-balance text-4xl font-semibold leading-tight tracking-tight text-slate-900 sm:text-5xl md:text-6xl">
							Sell and Buy Digital Products Instantly
						</h1>
						<p className="mx-auto max-w-2xl text-pretty text-base leading-relaxed text-slate-600 sm:text-lg">
							Create, share, and sell your ebooks, templates, and digital files in
							minutes.
						</p>
						<div className="flex flex-col items-center justify-center gap-3 pt-2 sm:flex-row">
							<Link href="/dashboard" className="app-button w-full sm:w-auto">
								Start Selling
							</Link>
							<Link href="/products" className="app-button-secondary w-full sm:w-auto">
								Browse Products
							</Link>
						</div>
					</div>
				</section>

				<section
					id="products"
					className={`space-y-6 ${getRevealClass()}`}
					style={{ transitionDelay: "180ms" }}
				>
					<div className="space-y-2 text-center">
						<p className="text-xs font-semibold uppercase tracking-[0.22em] text-sky-700">
							Product List
						</p>
						<h2 className="text-3xl font-semibold tracking-tight text-slate-100 sm:text-4xl">
							Discover Products from Creators
						</h2>
						<p className="mx-auto max-w-2xl text-sm leading-relaxed text-slate-300 sm:text-base">
							Creators with an account can publish products using a Google Drive PDF
							link, and users can open product pages to download.
						</p>
					</div>

					{isLoading ? (
						<div className="app-surface px-4 py-3 text-sm text-slate-600">
							Loading products...
						</div>
					) : null}

					{!isLoading && error ? (
						<div className="rounded-xl border border-rose-400/40 bg-rose-950/50 px-4 py-3 text-sm text-rose-200">
							{error}
						</div>
					) : null}

					{!isLoading && !error && products.length === 0 ? (
						<div className="app-surface px-4 py-3 text-sm text-slate-600">
							No products yet.
						</div>
					) : null}

					{!isLoading && !error && products.length > 0 ? (
						<ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
							{products.map((product) => (
								<li key={product.id}>
									<article className="h-full rounded-2xl border border-white/35 bg-white/90 p-5 shadow-sm backdrop-blur-sm transition hover:-translate-y-0.5 hover:shadow-md">
										<h3 className="text-lg font-semibold text-slate-900">
											{product.title || "Untitled Product"}
										</h3>
										<p className="mt-2 line-clamp-4 text-sm leading-relaxed text-slate-600">
											{product.description || "No description provided."}
										</p>
										<Link
											href={`/product/${product.id}`}
											className="mt-4 inline-flex rounded-lg bg-sky-700 px-3 py-2 text-sm font-semibold text-white transition hover:bg-sky-800"
										>
											View Product
										</Link>
									</article>
								</li>
							))}
						</ul>
					) : null}
				</section>

				<section
					className={`app-surface space-y-8 px-6 py-12 sm:px-10 ${getRevealClass()}`}
					style={{ transitionDelay: "280ms" }}
				>
					<div className="space-y-2 text-center">
						<p className="text-xs font-semibold uppercase tracking-[0.22em] text-sky-700">
							How It Works
						</p>
						<h2 className="text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl">
							Start Selling in Minutes
						</h2>
					</div>

					<div className="grid gap-4 md:grid-cols-3">
						{HOW_IT_WORKS_STEPS.map((step, index) => (
							<article
								key={step.title}
								className="rounded-2xl border border-border bg-surface-muted/90 p-5"
							>
								<p className="text-sm font-semibold text-sky-700">Step {index + 1}</p>
								<h3 className="mt-1 text-lg font-semibold text-slate-900">{step.title}</h3>
								<p className="mt-2 text-sm leading-relaxed text-slate-600">
									{step.description}
								</p>
							</article>
						))}
					</div>
				</section>

				<footer
					className={`pb-10 text-center ${getRevealClass()}`}
					style={{ transitionDelay: "360ms" }}
				>
					<p className="text-base font-semibold text-slate-100">ProductHub</p>
					<p className="mt-1 text-sm text-slate-300">Built for creators</p>
				</footer>
			</div>

			<button
				type="button"
				onClick={handleBackToTop}
				aria-label="Back to top"
				className={`fixed bottom-6 right-6 z-30 rounded-full bg-sky-700 px-4 py-2 text-sm font-semibold text-white shadow-lg transition-all hover:bg-sky-800 ${
					showBackToTop
						? "pointer-events-auto translate-y-0 opacity-100"
						: "pointer-events-none translate-y-3 opacity-0"
				}`}
			>
				Back to top
			</button>
		</main>
	);
}
