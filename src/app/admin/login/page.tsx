"use client";

import { useRouter } from "next/navigation";
import AdminLoginView from "@/components/admin/AdminLoginView";

export default function AdminLoginPage() {
  const router = useRouter();

  const handleLoginSuccess = () => {
    router.push("/admin");
  };

  return <AdminLoginView onLoginSuccess={handleLoginSuccess} />;
}
