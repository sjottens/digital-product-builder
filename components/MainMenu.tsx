import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/router";

type NavItem = {
	label: string;
	href: string;
	match: "exact" | "prefix";
};

const NAV_ITEMS: NavItem[] = [
	{ label: "Home", href: "/", match: "exact" },
	{ label: "Product List", href: "/products", match: "prefix" },
	{ label: "Dashboard", href: "/dashboard", match: "prefix" },
	{ label: "Login", href: "/login", match: "prefix" },
];

export default function MainMenu() {
	const router = useRouter();
	const [isMobileOpen, setIsMobileOpen] = useState(false);

	useEffect(() => {
		setIsMobileOpen(false);
	}, [router.asPath]);

	const isActive = (item: NavItem) => {
		const currentPath = router.asPath.split("?")[0].split("#")[0];

		if (item.match === "exact") {
			return currentPath === item.href;
		}

		return currentPath === item.href || currentPath.startsWith(`${item.href}/`);
	};

	return (
		<header className="sticky top-0 z-50 border-b border-border bg-background/90 backdrop-blur">
			<div className="mx-auto flex w-full max-w-5xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
				<Link href="/" className="text-lg font-semibold tracking-tight text-slate-900">
					ProductHub
				</Link>

				<nav className="hidden items-center gap-2 md:flex" aria-label="Main menu">
					{NAV_ITEMS.map((item) => (
						<Link
							key={`${item.label}-${item.href}`}
							href={item.href}
							aria-current={isActive(item) ? "page" : undefined}
							className={`rounded-lg px-3 py-2 text-sm font-medium transition ${
								isActive(item)
									? "bg-sky-700 text-white shadow-sm"
									: "text-slate-700 hover:bg-sky-50 hover:text-sky-800 active:bg-sky-100"
							}`}
						>
							{item.label}
						</Link>
					))}
				</nav>

				<button
					type="button"
					onClick={() => setIsMobileOpen((open) => !open)}
					className={`inline-flex items-center justify-center rounded-lg border p-2 text-slate-700 transition md:hidden ${
						isMobileOpen
							? "border-sky-600 bg-sky-100 text-sky-800"
							: "border-border bg-surface-muted hover:bg-slate-100"
					}`}
					aria-expanded={isMobileOpen}
					aria-controls="mobile-main-menu"
					aria-label="Toggle menu"
				>
					<span className="text-sm font-semibold">Menu</span>
				</button>
			</div>

			{isMobileOpen ? (
				<nav
					id="mobile-main-menu"
					className="border-t border-border bg-background px-4 py-3 md:hidden sm:px-6"
					aria-label="Mobile main menu"
				>
					<ul className="space-y-2">
						{NAV_ITEMS.map((item) => (
							<li key={`${item.label}-${item.href}`}>
								<Link
									href={item.href}
									aria-current={isActive(item) ? "page" : undefined}
									className={`block rounded-lg px-3 py-2 text-sm font-medium transition ${
										isActive(item)
											? "bg-sky-700 text-white shadow-sm"
											: "text-slate-700 hover:bg-sky-50 hover:text-sky-800 active:bg-sky-100"
									}`}
								>
									{item.label}
								</Link>
							</li>
						))}
					</ul>
				</nav>
			) : null}
		</header>
	);
}
