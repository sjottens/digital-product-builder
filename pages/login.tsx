import { useMemo, useState, type FormEvent } from "react";
import { useRouter } from "next/router";
import {
	createUserWithEmailAndPassword,
	signInWithEmailAndPassword,
	type AuthError,
} from "firebase/auth";
import { auth } from "../lib/firebase";

const getAuthErrorMessage = (errorCode?: string) => {
	switch (errorCode) {
		case "auth/invalid-email":
			return "Please enter a valid email address.";
		case "auth/user-disabled":
			return "This account has been disabled. Contact support.";
		case "auth/user-not-found":
		case "auth/wrong-password":
		case "auth/invalid-credential":
			return "Invalid email or password.";
		case "auth/email-already-in-use":
			return "An account with this email already exists.";
		case "auth/weak-password":
			return "Password must be at least 6 characters long.";
		case "auth/too-many-requests":
			return "Too many attempts. Please try again later.";
		default:
			return "Authentication failed. Please try again.";
	}
};

export default function LoginPage() {
	const router = useRouter();
	const [isSignup, setIsSignup] = useState(false);
	const [email, setEmail] = useState("");
	const [password, setPassword] = useState("");
	const [error, setError] = useState("");
	const [isSubmitting, setIsSubmitting] = useState(false);

	const title = useMemo(
		() => (isSignup ? "Create your account" : "Welcome back"),
		[isSignup],
	);

	const submitLabel = isSubmitting
		? isSignup
			? "Creating account..."
			: "Signing in..."
		: isSignup
			? "Sign up"
			: "Log in";

	const toggleLabel = isSignup
		? "Already have an account? Log in"
		: "Need an account? Sign up";

	const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
		event.preventDefault();
		setError("");
		setIsSubmitting(true);

		const normalizedEmail = email.trim().toLowerCase();

		try {
			if (isSignup) {
				await createUserWithEmailAndPassword(auth, normalizedEmail, password);
			} else {
				await signInWithEmailAndPassword(auth, normalizedEmail, password);
			}

			await router.replace("/dashboard");
		} catch (err) {
			setError(getAuthErrorMessage((err as AuthError).code));
		} finally {
			setIsSubmitting(false);
		}
	};

	const handleToggleMode = () => {
		if (isSubmitting) {
			return;
		}

		setIsSignup((current) => !current);
		setError("");
	};

	return (
		<div className="flex min-h-[70vh] items-center justify-center py-4">
			<div className="app-surface w-full max-w-md p-8">
				<div className="mb-7 space-y-2">
					<p className="text-xs uppercase tracking-[0.22em] text-sky-600">
						Firebase Authentication
					</p>
					<h1 className="text-3xl font-semibold leading-tight text-slate-900">{title}</h1>
					<p className="text-sm text-slate-600">
						Use your email and password to {isSignup ? "sign up" : "log in"}.
					</p>
				</div>

				<form className="space-y-5" onSubmit={handleSubmit} noValidate>
					<div className="space-y-2">
						<label className="text-sm font-medium text-slate-700" htmlFor="email">
							Email
						</label>
						<input
							id="email"
							type="email"
							autoComplete="email"
							value={email}
							onChange={(event) => setEmail(event.target.value)}
							required
							className="app-input"
							placeholder="you@example.com"
						/>
					</div>

					<div className="space-y-2">
						<label
							className="text-sm font-medium text-slate-700"
							htmlFor="password"
						>
							Password
						</label>
						<input
							id="password"
							type="password"
							autoComplete={isSignup ? "new-password" : "current-password"}
							value={password}
							onChange={(event) => setPassword(event.target.value)}
							required
							minLength={6}
							className="app-input"
							placeholder="Enter your password"
						/>
					</div>

					{error ? (
						<p className="rounded-lg border border-rose-400/40 bg-rose-950/50 px-3 py-2 text-sm text-rose-200">
							{error}
						</p>
					) : null}

					<button
						type="submit"
						disabled={isSubmitting}
						className="app-button flex w-full"
					>
						{submitLabel}
					</button>
				</form>

				<button
					type="button"
					onClick={handleToggleMode}
					disabled={isSubmitting}
					className="mt-5 text-sm font-medium text-sky-700 transition hover:text-sky-800 disabled:cursor-not-allowed disabled:text-sky-400"
				>
					{toggleLabel}
				</button>
			</div>
		</div>
	);
}
