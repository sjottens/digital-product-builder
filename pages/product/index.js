import { useRouter } from "next/router";
import ProductForm from "../../components/ProductForm";

export default function ProductPage() {
	const router = useRouter();

	return (
		<main className="px-2 py-4">
			<div className="mx-auto max-w-4xl space-y-6">
				<ProductForm />
				<button
					type="button"
					onClick={() => router.push("/dashboard")}
					className="app-button-secondary"
				>
					Back to Dashboard
				</button>
			</div>
		</main>
	);
}
