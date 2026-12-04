<div align="center">

# Real-Time Chat App

**A full-stack, real-time chat application (MERN + Socket.IO)**: rooms, live messaging, typing indicators, file and image sharing, message search, and JWT authentication.

![React](https://img.shields.io/badge/React-20232A?logo=react&logoColor=61DAFB)
![Node.js](https://img.shields.io/badge/Node.js-339933?logo=nodedotjs&logoColor=white)
![Express](https://img.shields.io/badge/Express-000?logo=express&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-47A248?logo=mongodb&logoColor=white)
![Socket.IO](https://img.shields.io/badge/Socket.IO-010101?logo=socketdotio&logoColor=white)
![JWT](https://img.shields.io/badge/JWT-auth-000?logo=jsonwebtokens)

</div>

## Features

- **Accounts:** register, log in and view or update your profile. Passwords are hashed with bcrypt, and sessions use JWT.
- **Rooms:** create rooms, browse all rooms, and join or leave them.
- **Real-time messaging over Socket.IO:** live delivery, typing indicators, and room presence handlers.
- **Message actions:** send, edit and delete messages, and search a conversation.
- **File and image sharing:** uploads go through Multer, with image previews and a dedicated upload rate limit.
- **Hardening:** API rate limiting, request validation, central error handling with an `ApiError` class, and structured logging.
- **React frontend:** auth, chat and socket contexts; custom hooks (`useChat`, `useMessages`, `useRooms`, `useSocket`, `useNotification`); and protected routes.

## Tech stack

| Layer | Technology |
| --- | --- |
| Frontend | React 18, React Router 7, Axios, socket.io-client |
| Backend | Node.js, Express, Socket.IO |
| Database | MongoDB + Mongoose (User, Room, Message models) |
| Auth and security | JWT, bcryptjs, express-rate-limit |
| Uploads | Multer |

## Architecture

```mermaid
flowchart LR
  UI[React app] -- REST / Axios --> API[Express API]
  UI <-- WebSocket --> IO[Socket.IO server]
  API --> DB[(MongoDB)]
  IO --> DB
```

```
backend/src/
├── config/        db, env, socket
├── controllers/   auth, message, room, user
├── middleware/    auth, errorHandler, rateLimiter, upload, validate
├── models/        User, Room, Message
├── routes/        auth, message, room, upload, user
├── services/      auth, message, room, upload
├── socket/        chatHandler, roomHandler, typingHandler
└── utils/         ApiError, helpers, logger
frontend/src/
├── components/    auth · chat · common · sidebar
├── context/       Auth, Chat, Socket
├── hooks/         useAuth, useChat, useMessages, useRooms, useSocket, useNotification
└── pages/         Login, Register, Chat, NotFound
```

### REST API

| Method | Route | Description |
| --- | --- | --- |
| `POST` | `/api/auth/register` · `/api/auth/login` | Create an account / log in |
| `GET` | `/api/auth/me` | The current user |
| `GET` · `PUT` | `/api/users/profile` | View / update your profile |
| `GET` · `POST` | `/api/rooms` | Your rooms / create a room |
| `GET` | `/api/rooms/all` · `/api/rooms/:roomId` | All rooms / one room |
| `POST` | `/api/rooms/:roomId/join` · `/leave` | Join or leave a room |
| `GET` | `/api/messages/:roomId` | Messages in a room |
| `POST` · `PUT` · `DELETE` | `/api/messages` · `/api/messages/:messageId` | Send, edit, delete |
| `POST` | `/api/upload` | Upload a file (rate-limited) |

Uploaded files are served from `/uploads`. Every `/api` route is rate-limited, and `/api/auth` has a stricter limit.

## Getting started

Requirements: Node.js 18+ and a MongoDB connection string.

```bash
# Backend
cd backend
npm install
# create backend/.env with:
#   MONGO_URI=mongodb://localhost:27017/realtime-chat
#   JWT_SECRET=a-long-random-string
#   JWT_EXPIRE=7d
#   CLIENT_URL=http://localhost:3000
#   PORT=4000
npm run dev            # nodemon server.js

# Frontend (new terminal)
cd frontend
npm install
npm start              # http://localhost:3000
```

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md).

---

Built by [Ambuj Sharma](https://ambujsharma.com) · [LinkedIn](https://www.linkedin.com/in/ambuj-sharma-213a7663/) · [YouTube](https://www.youtube.com/@ambujsharma7642)
