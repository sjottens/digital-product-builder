import { useState, type FormEvent } from "react";
import { addDoc, collection, serverTimestamp } from "firebase/firestore";
import { auth, db } from "../lib/firebase";

export default function ProductForm() {
	const [title, setTitle] = useState("");
	const [description, setDescription] = useState("");
	const [downloadURL, setDownloadURL] = useState("");
	const [isSubmitting, setIsSubmitting] = useState(false);
	const [error, setError] = useState("");
	const [successMessage, setSuccessMessage] = useState("");

	const resetForm = () => {
		setTitle("");
		setDescription("");
		setDownloadURL("");
	};

	const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
		event.preventDefault();
		setError("");
		setSuccessMessage("");

		const user = auth.currentUser;
		if (!user) {
			setError("You must be logged in to create a product.");
			return;
		}

		const normalizedTitle = title.trim();
		const normalizedDescription = description.trim();
		const normalizedDownloadURL = downloadURL.trim();

		if (!normalizedTitle || !normalizedDescription) {
			setError("Title and description are required.");
			return;
		}

		if (!normalizedDownloadURL) {
			setError("Download URL is required.");
			return;
		}

		setIsSubmitting(true);

		try {
			await addDoc(collection(db, "products"), {
				title: normalizedTitle,
				description: normalizedDescription,
				downloadURL: normalizedDownloadURL,
				userId: user.uid,
				createdAt: serverTimestamp(),
			});

			resetForm();
			setSuccessMessage("Product created successfully.");
		} catch (submitError) {
			console.error("Failed to create product", submitError);
			setError("Failed to create product. Please try again.");
		} finally {
			setIsSubmitting(false);
		}
	};

	return (
		<form
			onSubmit={handleSubmit}
			className="app-surface space-y-5"
			noValidate
		>
			<div>
				<h2 className="text-2xl font-semibold text-slate-900">Create Product</h2>
				<p className="mt-1 text-sm text-slate-600">
					Add your product details and a Google Drive download link.
				</p>
			</div>

			<div className="space-y-2">
				<label htmlFor="title" className="text-sm font-medium text-slate-700">
					Product Title
				</label>
				<input
					id="title"
					type="text"
					value={title}
					onChange={(event) => {
						setTitle(event.target.value);
						if (error) setError("");
						if (successMessage) setSuccessMessage("");
					}}
					required
					className="app-input"
					placeholder="e.g. Ultimate Productivity Playbook"
				/>
			</div>

			<div className="space-y-2">
				<label
					htmlFor="description"
					className="text-sm font-medium text-slate-700"
				>
					Description
				</label>
				<textarea
					id="description"
					value={description}
					onChange={(event) => {
						setDescription(event.target.value);
						if (error) setError("");
						if (successMessage) setSuccessMessage("");
					}}
					required
					rows={5}
					className="app-input"
					placeholder="Briefly describe what the buyer will get."
				/>
			</div>

			<div className="space-y-2">
				<label htmlFor="downloadURL" className="text-sm font-medium text-slate-700">
					Download URL (Google Drive)
				</label>
				<input
					id="downloadURL"
					type="url"
					value={downloadURL}
					onChange={(event) => {
						setDownloadURL(event.target.value);
						if (error) setError("");
						if (successMessage) setSuccessMessage("");
					}}
					required
					className="app-input"
					placeholder="https://drive.google.com/..."
				/>
				<p className="text-xs text-slate-500">Paste a public Google Drive file link.</p>
			</div>

			{error ? (
				<p className="rounded-lg border border-rose-400/40 bg-rose-950/50 px-3 py-2 text-sm text-rose-200">
					{error}
				</p>
			) : null}

			{successMessage ? (
				<p className="rounded-lg border border-emerald-400/40 bg-emerald-950/50 px-3 py-2 text-sm text-emerald-200">
					{successMessage}
				</p>
			) : null}

			<button
				type="submit"
				disabled={isSubmitting}
				className="app-button w-full"
			>
				{isSubmitting ? "Creating product..." : "Create Product"}
			</button>
		</form>
	);
}
