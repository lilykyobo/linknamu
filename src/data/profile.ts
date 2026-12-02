export interface LinkItem {
  id: string;
  label: string;
  url: string;
  icon?: string;
}

export interface Profile {
  name: string;
  bio: string;
  imageUrl: string;
  links: LinkItem[];
}

export const profile: Profile = {
  name: "Lily",
  bio: "서비스 기획자 | 요즘에는 AI 개발에 관심이 많아요",
  imageUrl: "/profile.webp",
  links: [
    {
      id: "github",
      label: "GitHub",
      url: "https://github.com",
      icon: "💻",
    },
    {
      id: "linkedin",
      label: "LinkedIn",
      url: "https://linkedin.com",
      icon: "💼",
    },
    {
      id: "blog",
      label: "Blog",
      url: "https://blog.example.com",
      icon: "✍️",
    },
  ],
};
