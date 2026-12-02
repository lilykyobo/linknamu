import Image from "next/image";
import { Profile } from "@/data/profile";

interface Props {
  profile: Profile;
}

export default function ProfileCard({ profile }: Props) {
  return (
    <div className="flex flex-col items-center gap-3 mb-8">
      <div className="relative w-24 h-24 rounded-full overflow-hidden bg-green-100 border-4 border-white shadow-md">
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
      <div className="text-center">
        <h1 className="text-xl font-bold text-gray-900">{profile.name}</h1>
        <p className="text-sm text-gray-500 mt-1">{profile.bio}</p>
      </div>
    </div>
  );
}
