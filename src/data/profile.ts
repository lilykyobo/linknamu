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
  bio: "무엇이든 기획합니다",
  imageUrl: "https://i.pravatar.cc/150?img=47",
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
