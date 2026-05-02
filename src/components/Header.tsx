"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
const navItems = [
{ href: "/", label: "Weekly" },
{ href: "/all", label: "All" },
{ href: "/random", label: "Random" },
];
export default function Header() {
const pathname = usePathname();
return (
<header className="bg-white border-b border-gray-200 sticky top-0 z-10">
<div className="max-w-4xl mx-auto px-4 py-3 flex items-center justify-between">
{/* ■■■■ */}
<Link href="/" className="text-xl font-bold text-indigo-600">
NIJIUTA
</Link>
{/* ■■■■■■■ */}
<nav className="flex gap-1">
  {navItems.map((item) => (
<Link
key={item.href}
href={item.href}
className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
pathname === item.href
? "bg-indigo-600 text-white"
: "text-gray-600 hover:bg-gray-100"
}`}
>
{item.label}
</Link>
))}
</nav>
</div>
</header>
);
}