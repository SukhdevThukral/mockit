export type Role = "admin" | "editor" | "viewer";

export interface Address {
    street: string;
    city: string;
    country: string;
}

export interface Comment {
    id: string;
    text: string;
    createdAt: Date;
}

export interface Post {
    id: string;
    title: string;
    published: boolean;
    role: Role;
    address: Address;
    comments: Comment[];
    tags: string[];
}