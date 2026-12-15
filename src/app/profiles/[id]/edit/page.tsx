import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import type { Profile } from "@/lib/health";
import { ProfileForm } from "../../profile-form";

async function Edit({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: p } = await supabase.from("profiles").select("*").eq("id", id).maybeSingle<Profile>();
  if (!p) notFound(); // also what someone from another household sees

  return (
    <>
      <header className="relative flex h-11 items-center justify-center">
        <Link href={`/profiles/${p.id}`} aria-label="Back to profile" className="icon-btn absolute left-0 -ml-3"><ChevronLeft size={24} /></Link>
        <h1 className="text-title font-semibold">Edit {p.full_name.split(" ")[0]}</h1>
      </header>
      <ProfileForm p={p} />
    </>
  );
}

export default function Page({ params }: { params: Promise<{ id: string }> }) {
  return (
    <main className="mx-auto flex w-full max-w-md flex-col gap-6 px-6 pb-32 pt-4">
      <Suspense fallback={[0, 1, 2, 3, 4].map((i) => <div key={i} className="skeleton h-16" />)}>
        <Edit params={params} />
      </Suspense>
    </main>
  );
}
