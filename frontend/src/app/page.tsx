"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { AuthView } from "@/components/AuthView";
import { getStoredToken } from "@/lib/api";

export default function HomePage() {
  const router = useRouter();
  const [checked, setChecked] = useState(false);

  useEffect(() => {
    const token = getStoredToken();
    if (token) {
      router.replace("/dashboard");
    } else {
      setChecked(true);
    }
  }, [router]);

  if (!checked) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center text-sm text-slate-400">
        Carregando VagaPulse...
      </div>
    );
  }

  return <AuthView onSuccess={() => router.push("/dashboard")} />;
}
