import AdminChrome from "@/components/admin/AdminChrome";

export const metadata = {
  title: "Panel de administrador — Lior Joyería",
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <AdminChrome>{children}</AdminChrome>;
}
