import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { ProfileForm } from "../profile-form";

export default function NewProfile() {
  return (
    <main className="mx-auto flex w-full max-w-md flex-col gap-6 px-6 pb-32 pt-4">
      <header className="relative flex h-11 items-center justify-center">
        <Link href="/" aria-label="Back to family" className="icon-btn absolute left-0 -ml-3"><ChevronLeft size={24} /></Link>
        <h1 className="text-title font-semibold">Add family member</h1>
      </header>
      <ProfileForm />
    </main>
  );
}
