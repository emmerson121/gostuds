import type { Conversation } from "./chatBox";

export const conversations: Conversation[] = [
  {
    id: 1,
    name: "Alice",
    avatar: "/avatars/a.png",
    online: true,
    messages: [
      {
        id: 1,
        type: "text",
        sender: "them",
        text: "Hi!",
        time: "10:00am",
      },
      {
        id: 2,
        type: "text",
        sender: "me",
        text: "Hello 👋",
        time: "10:01am",
      },
    ],
  },
  {
    id: 2,
    name: "Bob",
    avatar: "/avatars/b.png",
    online: false,
    messages: [],
  },
];