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
    <main className="min-h-screen bg-gradient-to-b from-green-100 to-emerald-50 flex items-center justify-center px-4 py-16">
      <div className="w-full max-w-sm bg-white rounded-3xl shadow-lg px-8 py-10 flex flex-col items-center">

        {/* 원형 프로필 사진 */}
        <div className="relative w-28 h-28 rounded-full overflow-hidden bg-green-100 mb-5 ring-4 ring-green-100 shadow-md">
          {profile.imageUrl ? (
            <Image
              src={profile.imageUrl}
              alt={profile.name}
              fill
              className="object-cover"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-4xl font-bold text-green-600">
              {profile.name.charAt(0)}
            </div>
          )}
        </div>

        {/* 이름, 한 줄 소개 */}
        <h1 className="text-xl font-bold text-gray-900 tracking-tight">
          {profile.name}
        </h1>
        <p className="text-sm text-gray-500 mt-1 mb-8">{profile.bio}</p>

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
