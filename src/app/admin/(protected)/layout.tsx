import { redirect } from "next/navigation";
import { getSession } from "@/lib/supabase-server";
import { logout } from "@/lib/actions";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getSession();

  if (!session) {
    redirect("/admin/login");
  }

  return (
    <div>
      <header className="bg-gray-800 text-white px-6 py-3 flex justify-between items-center">
        <span className="font-bold">NIJIUTA 管理画面</span>
        <form action={logout}>
          <button
            type="submit"
            className="text-sm text-gray-300 hover:text-white"
          >
            ログアウト
          </button>
        </form>
      </header>
      <div>{children}</div>
    </div>
  );
}
