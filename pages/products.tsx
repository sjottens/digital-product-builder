import { useEffect, useState } from "react";
import Link from "next/link";
import { collection, getDocs, orderBy, query } from "firebase/firestore";
import { db } from "../lib/firebase";
import type { Product } from "../types/product";

export default function ProductsPage() {
	const [products, setProducts] = useState<Product[]>([]);
	const [isLoading, setIsLoading] = useState(true);
	const [error, setError] = useState("");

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

	return (
		<main className="px-2 py-4">
			<div className="mx-auto max-w-6xl space-y-6">
				<header className="app-surface space-y-2 p-8">
					<p className="text-xs font-semibold uppercase tracking-[0.22em] text-sky-700">
						Marketplace
					</p>
					<h1 className="text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl">
						Available Products
					</h1>
					<p className="text-sm text-slate-600">
						Browse digital products shared by creators.
					</p>
				</header>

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
					<div className="app-surface px-4 py-3 text-sm text-slate-600">No products yet.</div>
				) : null}

				{!isLoading && !error && products.length > 0 ? (
					<ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
						{products.map((product) => (
							<li key={product.id}>
								<article className="h-full rounded-2xl border border-white/35 bg-white/90 p-5 shadow-sm backdrop-blur-sm transition hover:-translate-y-0.5 hover:shadow-md">
									<h2 className="text-lg font-semibold text-slate-900">
										{product.title || "Untitled Product"}
									</h2>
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
			</div>
		</main>
	);
}
