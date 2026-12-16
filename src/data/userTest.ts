import { User } from "../models/user";

export const testUsers: User[] = [
  {
    id: 1,
    name: "John Doe",
    email: "john.doe@gmail.com",
    password: "Password123",
    createdAt: new Date("2023-01-01T00:00:00Z"),
    updatedAt: new Date("2023-01-01T00:00:00Z"),
  },
];
