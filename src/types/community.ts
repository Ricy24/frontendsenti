export interface Post {
  id: number;
  content: string;
  author: {
    id: number;
    username: string;
    avatar?: string;
  };
  created_at: string;
  likes: number;
  comments_count: number;
  image?: string;
}

export interface Group {
  id: number;
  name: string;
  icon: string;
  members_count: number;
  description: string;
}

export interface Member {
  id: number;
  username: string;
  is_active: boolean;
  last_seen?: string;
}

export interface Blog {
  id: number;
  title: string;
  excerpt: string;
  image: string;
  created_at: string;  // Cambiado de date a created_at
  read_time: string;
  content: string;
  author: {
    id: number;
    username: string;
  };
}
