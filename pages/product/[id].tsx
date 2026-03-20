import { useEffect, useState } from "react";
import { useRouter } from "next/router";
import { doc, getDoc } from "firebase/firestore";
import { db } from "../../lib/firebase";
import type { Product } from "../../types/product";

const STRIPE_PAYMENT_LINK = "https://buy.stripe.com/test_placeholder";

export default function ProductDetailsPage() {
	const router = useRouter();
	const { id } = router.query;

	const [product, setProduct] = useState<Product | null>(null);
	const [isLoading, setIsLoading] = useState(true);
	const [error, setError] = useState("");

	useEffect(() => {
		const fetchProduct = async () => {
			if (!router.isReady) {
				return;
			}

			if (!id || typeof id !== "string") {
				setError("Invalid product ID.");
				setIsLoading(false);
				return;
			}

			setIsLoading(true);
			setError("");

			try {
				const productRef = doc(db, "products", id);
				const productSnapshot = await getDoc(productRef);

				if (!productSnapshot.exists()) {
					setError("Product not found.");
					setProduct(null);
					return;
				}

				setProduct({
					id: productSnapshot.id,
					...(productSnapshot.data() as Omit<Product, "id">),
				});
			} catch (fetchError) {
				console.error("Failed to fetch product", fetchError);
				setError("Failed to load product. Please try again.");
				setProduct(null);
			} finally {
				setIsLoading(false);
			}
		};

		fetchProduct();
	}, [id, router.isReady]);

	const resolvedDownloadURL = product?.downloadURL || product?.fileURL || "";
	const showPostPaymentMessage = router.query.paid === "true";

	const handlePayNow = () => {
		if (typeof window === "undefined") {
			return;
		}

		if (!id || typeof id !== "string") {
			window.location.href = STRIPE_PAYMENT_LINK;
			return;
		}

		// Placeholder redirect flow only; no payment verification is performed yet.
		const successReturnUrl = `${window.location.origin}/product/${id}?paid=true`;
		const stripeCheckoutUrl = `${STRIPE_PAYMENT_LINK}?success_url=${encodeURIComponent(successReturnUrl)}`;

		window.location.href = stripeCheckoutUrl;
	};

	return (
		<main className="px-2 py-4">
			<div className="app-surface mx-auto max-w-4xl p-8">
				<button
					type="button"
					onClick={() => router.push("/dashboard")}
					className="app-button-secondary mb-6"
				>
					Back to Dashboard
				</button>

				{isLoading ? (
					<div className="rounded-xl border border-border bg-surface-muted px-4 py-3 text-sm text-slate-600">
						Loading product...
					</div>
				) : null}

				{!isLoading && error ? (
					<div className="rounded-xl border border-rose-400/40 bg-rose-950/50 px-4 py-3 text-sm text-rose-200">
						{error}
					</div>
				) : null}

				{!isLoading && !error && product ? (
					<div className="space-y-5">
						<p className="text-xs uppercase tracking-[0.22em] text-sky-600">
							Product Details
						</p>
						<h1 className="text-3xl font-semibold text-slate-900">{product.title}</h1>
						<p className="text-base leading-relaxed text-slate-700">
							{product.description}
						</p>

						<button type="button" onClick={handlePayNow} className="app-button">
							Pay Now
						</button>

						{showPostPaymentMessage ? (
							<p className="rounded-lg border border-emerald-400/40 bg-emerald-950/50 px-4 py-3 text-sm text-emerald-200">
								After payment, you will receive the download link
							</p>
						) : null}

						{resolvedDownloadURL ? (
							<a
								href={resolvedDownloadURL}
								target="_blank"
								rel="noopener noreferrer"
								className="app-button"
							>
								Download
							</a>
						) : (
							<p className="rounded-lg border border-rose-400/40 bg-rose-950/50 px-4 py-3 text-sm text-rose-200">
								Download URL is not available for this product.
							</p>
						)}
					</div>
				) : null}
			</div>
		</main>
	);
}
