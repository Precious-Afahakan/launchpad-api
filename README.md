# Launchpad API

Backend API for Launchpad, an idea validation platform where users can share and discover startup ideas, vote on them, and leave feedback through comments.

## Live URL
`https://launchpad-api-ayxd.onrender.com`

## Tech Stack
- Node.js + Express + TypeScript
- MongoDB + Mongoose
- JWT Authentication
- Deployed on Render

## Getting Started

```bash
git clone https://github.com/Precious-Afahakan/launchpad-api.git
cd launchpad-api
pnpm install
```

Create a `.env` file:
```env
PORT=5000
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
JWT_EXPIRES_IN=7d
NODE_ENV=development
```

Then run:
```bash
pnpm dev
```

## API Endpoints

### Auth
| Method | Endpoint | Protected |
|--------|----------|-----------|
| POST | `/api/auth/register` | No |
| POST | `/api/auth/login` | No |
| GET | `/api/auth/me` | Yes |
| PATCH | `/api/auth/me` | Yes |

### Ideas
| Method | Endpoint | Protected |
|--------|----------|-----------|
| GET | `/api/ideas` | No |
| GET | `/api/ideas/trending` | No |
| GET | `/api/ideas/:id` | No |
| POST | `/api/ideas` | Yes |
| PATCH | `/api/ideas/:id` | Yes |
| DELETE | `/api/ideas/:id` | Yes |
| POST | `/api/ideas/:id/vote` | Yes |

### Categories
| Method | Endpoint | Protected |
|--------|----------|-----------|
| GET | `/api/categories` | No |
| GET | `/api/categories/:id` | No |
| POST | `/api/categories` | Yes |
| PATCH | `/api/categories/:id` | Yes |
| DELETE | `/api/categories/:id` | Yes |

### Comments
| Method | Endpoint | Protected |
|--------|----------|-----------|
| GET | `/api/comments/idea/:ideaId` | No |
| POST | `/api/comments/idea/:ideaId` | Yes |
| PATCH | `/api/comments/:id` | Yes |
| DELETE | `/api/comments/:id` | Yes |

For protected routes, pass the token in the Authorization header:
```
Authorization: Bearer <token>
```

### Filtering & Sorting (GET /api/ideas)
- `?search=keyword` — search by title or description
- `?category=id` — filter by category
- `?tags=AI,finance` — filter by tags
- `?sort=newest|oldest|most_voted|trending`
- `?page=1&limit=10` — pagination

## Some Notes on Implementation

**Voting** — votes are stored as an array of user IDs on the idea. Voting again removes the vote, so it's a toggle. One vote per user per idea is enforced this way.

**Trending** — uses a time-decay formula where newer ideas with fewer votes can still outrank older ones. Score is recalculated on every vote.

**Comments** — support one level of replies via a `parentComment` field. Deleting a comment also deletes its replies.