import Image from "next/image";
import LinkCard from "@/components/LinkCard";
import { profile } from "@/data/profile";
import clientPromise from "@/lib/mongodb";

async function getClickCounts(): Promise<Record<string, number>> {
  try {
    const client = await clientPromise;
    const db = client.db("linknamu");
    const docs = await db.collection("clicks").find({}).toArray();
    return Object.fromEntries(docs.map((d) => [d.linkId, d.count ?? 0]));
  } catch {
    return {};
  }
}

export default async function Home() {
  const counts = await getClickCounts();

  return (
    <main
      className="min-h-screen flex items-center justify-center px-6 py-20"
      style={{
        background:
          "linear-gradient(160deg, #fff8f0 0%, #fde8d0 55%, #fce4ec 100%)",
      }}
    >
      <div className="w-full max-w-xs flex flex-col items-center">
        {/* 프로필 이미지 */}
        <div
          className="relative w-28 h-28 rounded-full overflow-hidden ring-4 ring-white mb-6"
          style={{
            boxShadow:
              "0 8px 32px rgba(252,166,120,0.45), 0 2px 8px rgba(0,0,0,0.07)",
          }}
        >
          {profile.imageUrl ? (
            <Image
              src={profile.imageUrl}
              alt={profile.name}
              fill
              className="object-cover"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-4xl font-bold text-orange-300">
              {profile.name.charAt(0)}
            </div>
          )}
        </div>

        {/* 이름 */}
        <h1 className="text-xl font-bold text-gray-800 tracking-tight">
          {profile.name}
        </h1>

        {/* 한 줄 소개 */}
        <p className="text-sm text-gray-500 mt-2 mb-10 text-center leading-relaxed">
          {profile.bio}
        </p>

        {/* 링크 카드 목록 */}
        <div className="w-full flex flex-col gap-3">
          {profile.links.map((link) => (
            <LinkCard
              key={link.id}
              link={link}
              initialCount={counts[link.id] ?? 0}
            />
          ))}
        </div>
      </div>
    </main>
  );
}
