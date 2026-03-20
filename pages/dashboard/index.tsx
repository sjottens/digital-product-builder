import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/router";
import { onAuthStateChanged, signOut, type User } from "firebase/auth";
import {
	collection,
	deleteDoc,
	doc,
	onSnapshot,
	query,
	where,
} from "firebase/firestore";
import { auth, db } from "../../lib/firebase";
import ProductForm from "../../components/ProductForm";
import type { Product } from "../../types/product";

export default function DashboardPage() {
	const router = useRouter();
	const [user, setUser] = useState<User | null>(null);
	const [isCheckingAuth, setIsCheckingAuth] = useState(true);
	const [isLoggingOut, setIsLoggingOut] = useState(false);
	const [error, setError] = useState("");
	const [products, setProducts] = useState<Product[]>([]);
	const [isLoadingProducts, setIsLoadingProducts] = useState(true);
	const [productsError, setProductsError] = useState("");
	const [deleteError, setDeleteError] = useState("");
	const [deletingProductId, setDeletingProductId] = useState<string | null>(null);

	useEffect(() => {
		const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
			if (!currentUser) {
				router.replace("/login");
				return;
			}

			setUser(currentUser);
			setIsCheckingAuth(false);
		});

		return () => unsubscribe();
	}, [router]);

	useEffect(() => {
		if (!user?.uid) {
			setProducts([]);
			setIsLoadingProducts(false);
			return;
		}

		setIsLoadingProducts(true);
		setProductsError("");

		const productsQuery = query(
			collection(db, "products"),
			where("userId", "==", user.uid),
		);

		const unsubscribe = onSnapshot(
			productsQuery,
			(snapshot) => {
				const userProducts: Product[] = snapshot.docs.map((productDoc) => ({
					id: productDoc.id,
					...(productDoc.data() as Omit<Product, "id">),
				}));

				userProducts.sort((a, b) => {
					const aTimestamp = a.createdAt?.seconds ?? 0;
					const bTimestamp = b.createdAt?.seconds ?? 0;
					return bTimestamp - aTimestamp;
				});

				setProducts(userProducts);
				setIsLoadingProducts(false);
			},
			(snapshotError) => {
				console.error("Failed to fetch user products", snapshotError);
				setProductsError("Failed to load your products. Please refresh.");
				setIsLoadingProducts(false);
			},
		);

		return () => unsubscribe();
	}, [user?.uid]);

	const handleCreateProduct = () => {
		router.push("/product");
	};

	const handleLogout = async () => {
		setError("");
		setIsLoggingOut(true);

		try {
			await signOut(auth);
			await router.replace("/login");
		} catch {
			setError("Could not log out. Please try again.");
		} finally {
			setIsLoggingOut(false);
		}
	};

	const handleDeleteProduct = async (product: Product) => {
		if (!user?.uid) {
			setDeleteError("You must be logged in to delete a product.");
			return;
		}

		if (product.userId !== user.uid) {
			setDeleteError("You can only delete products that you created.");
			return;
		}

		const isConfirmed = window.confirm(
			`Delete \"${product.title || "Untitled Product"}\"? This cannot be undone.`,
		);
		if (!isConfirmed) {
			return;
		}

		setDeleteError("");
		setDeletingProductId(product.id);

		try {
			await deleteDoc(doc(db, "products", product.id));
		} catch (deleteProductError) {
			console.error("Failed to delete product", deleteProductError);
			setDeleteError("Could not delete product. Please try again.");
		} finally {
			setDeletingProductId(null);
		}
	};

	if (isCheckingAuth) {
		return (
			<main className="flex min-h-[60vh] items-center justify-center px-6 py-12">
				<div className="app-surface max-w-md px-6 py-4 text-sm text-slate-600">
					Checking your session...
				</div>
			</main>
		);
	}

	return (
		<main className="px-2 py-4">
			<div className="app-surface mx-auto max-w-4xl space-y-6 p-8">
				<p className="text-xs uppercase tracking-[0.22em] text-sky-600">
					Protected Area
				</p>
				<h1 className="mt-2 text-3xl font-semibold text-slate-900">Dashboard</h1>
				<p className="mt-4 text-sm text-slate-600">
					Signed in as <span className="font-medium text-sky-700">{user?.email}</span>
				</p>

				<section className="space-y-4 rounded-2xl border border-border bg-surface-muted p-5">
					<div>
						<h2 className="text-xl font-semibold text-slate-900">Your Products</h2>
						<p className="mt-1 text-sm text-slate-600">
							Realtime list of products you created.
						</p>
					</div>

					{isLoadingProducts ? (
						<p className="text-sm text-slate-600">Loading your products...</p>
					) : null}

					{!isLoadingProducts && productsError ? (
						<p className="rounded-lg border border-rose-400/40 bg-rose-950/50 px-3 py-2 text-sm text-rose-200">
							{productsError}
						</p>
					) : null}

					{deleteError ? (
						<p className="rounded-lg border border-rose-400/40 bg-rose-950/50 px-3 py-2 text-sm text-rose-200">
							{deleteError}
						</p>
					) : null}

					{!isLoadingProducts && !productsError && products.length === 0 ? (
						<p className="text-sm text-slate-600">No products yet. Create your first one below.</p>
					) : null}

					{!isLoadingProducts && !productsError && products.length > 0 ? (
						<ul className="grid gap-3 sm:grid-cols-2">
							{products.map((product) => (
								<li key={product.id}>
									<div className="h-full rounded-xl border border-border bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:border-sky-300 hover:shadow-md">
										<Link
											href={`/product/${product.id}`}
											className="block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500/40"
										>
											<p className="text-sm font-semibold text-slate-900">
												{product.title || "Untitled Product"}
											</p>
											<p className="mt-2 line-clamp-3 text-sm leading-relaxed text-slate-600">
												{product.description || "No description added yet."}
											</p>
											<p className="mt-3 text-xs font-semibold uppercase tracking-wide text-sky-700">
												View details
											</p>
										</Link>
										<button
											type="button"
											onClick={() => handleDeleteProduct(product)}
											disabled={deletingProductId === product.id}
											className="mt-4 inline-flex rounded-lg border border-rose-300 bg-rose-50 px-3 py-2 text-sm font-semibold text-rose-700 transition hover:bg-rose-100 disabled:cursor-not-allowed disabled:opacity-70"
										>
											{deletingProductId === product.id ? "Deleting..." : "Delete"}
										</button>
									</div>
								</li>
							))}
						</ul>
					) : null}
				</section>

				<ProductForm />

				{error ? (
					<p className="mt-4 rounded-lg border border-rose-400/40 bg-rose-950/50 px-3 py-2 text-sm text-rose-200">
						{error}
					</p>
				) : null}

				<div className="mt-8 flex flex-wrap gap-3">
					<button
						type="button"
						onClick={handleCreateProduct}
						className="app-button"
					>
						Create New Product
					</button>
					<button
						type="button"
						onClick={handleLogout}
						disabled={isLoggingOut}
						className="app-button-secondary disabled:cursor-not-allowed disabled:opacity-70"
					>
						{isLoggingOut ? "Logging out..." : "Log out"}
					</button>
				</div>
			</div>
		</main>
	);
}
