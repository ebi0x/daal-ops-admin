import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/session";
import AdminDashboard from "@/components/admin-dashboard";

export default async function Page() {
  const admin = await getAdminSession();
  if (!admin) redirect("/login");
  return <AdminDashboard name={admin.full_name || admin.username || "مدیر"} accountKey={admin.username} />;
}
