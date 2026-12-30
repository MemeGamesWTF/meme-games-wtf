import type { Metadata } from "next";
import { ProfilePageContent } from "@/components/auth/profile-page";
import { PublicPageFrame } from "@/components/marketing/public-page";

export const metadata: Metadata = {
  title: "Player Profile | MemeGames.wtf",
  description: "Manage your MemeGames player identity and account.",
};

export default function ProfilePage() {
  return (
    <PublicPageFrame>
      <ProfilePageContent />
    </PublicPageFrame>
  );
}
