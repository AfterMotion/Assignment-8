# Lost and Found System API

Backend REST API for reporting found items, organizing item categories, submitting ownership claims, and managing user profiles. Built with TypeScript, Express.js, Prisma ORM, PostgreSQL, Zod validation, and JWT authentication.

## Live Deployment

- Live API URL: `https://your-deployment-url.vercel.app` (replace with your deployed URL after hosting)

## Key Features

- Transactional user registration creating both `User` and `UserProfile` atomically via `prisma.$transaction`
- Password hashing with `bcryptjs` and stateless JWT authentication (`Authorization: <token>` or `Bearer <token>`)
- Protected endpoints for creating found item categories, reporting found items, submitting claims, reviewing claims, and managing profiles
- Public paginated search, filtering, and sorting for found items (`searchTerm`, `foundItemName`, `page`, `limit`, `sortBy`, `sortOrder`)
- Centralized Zod validation and Prisma error normalization with consistent JSON error responses

## Technology Stack

- Runtime: Node.js
- Language: TypeScript
- Framework: Express.js 5
- ORM: Prisma 6
- Database: PostgreSQL
- Validation: Zod 4
- Authentication: JSON Web Tokens (`jsonwebtoken`) and `bcryptjs`
- Testing: Vitest and Supertest

## Data Models

1. **User**: Stores account credentials (`id`, `name`, `email`, hashed `password`, timestamps).
2. **UserProfile**: One-to-one profile linked to `User` (`id`, `userId`, `bio`, `age`, timestamps).
3. **FoundItemCategory**: Unique categories for found items (`id`, `name`, timestamps).
4. **FoundItem**: Reported found items linked to reporter `User` and `FoundItemCategory` (`id`, `userId`, `categoryId`, `foundItemName`, `description`, `location`, timestamps).
5. **Claim**: Ownership claims linked to claimant `User` and `FoundItem` (`id`, `userId`, `foundItemId`, `status`, `distinguishingFeatures`, `lostDate`, timestamps). Status defaults to `PENDING` and accepts `PENDING`, `APPROVED`, or `REJECTED`.

## API Endpoints

### Public Endpoints

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/` | Health check endpoint |
| `POST` | `/api/register` | Register a new user and user profile |
| `POST` | `/api/login` | Authenticate user and receive JWT token |
| `GET` | `/api/found-items` | List found items with search, filter, pagination, and sorting |

Query parameters supported by `GET /api/found-items`:
- `searchTerm`: Case-insensitive partial match across `foundItemName`, `location`, and `description`
- `foundItemName`: Case-insensitive exact match on `foundItemName`
- `page`: Page number (default: `1`)
- `limit`: Page size (default: `10`, max: `100`)
- `sortBy`: Sort field (`foundItemName`, `category`, or `foundDate`)
- `sortOrder`: `asc` or `desc` (default: `desc`)

### Protected Endpoints

Include `Authorization: <JWT_TOKEN>` (or `Authorization: Bearer <JWT_TOKEN>`) in request headers.

| Method | Endpoint | Description |
| --- | --- | --- |
| `POST` | `/api/found-item-categories` | Create a new found item category |
| `POST` | `/api/found-items` | Report a new found item |
| `POST` | `/api/claims` | Submit a claim for a found item |
| `GET` | `/api/claims` | Retrieve all claims with item, reporter, and category details |
| `PUT` | `/api/claims/:claimId` | Update a claim status (`PENDING`, `APPROVED`, `REJECTED`) |
| `GET` | `/api/my-profile` | Retrieve the authenticated user's profile |
| `PUT` | `/api/my-profile` | Update `bio` and/or `age` on the authenticated user's profile |

## Local Setup

### 1. Prerequisites

- Node.js 20 or higher
- PostgreSQL 14 or higher

### 2. Install Dependencies

```bash
npm install
```

### 3. Configure Environment Variables

Copy `.env.example` to `.env` and update the values for your PostgreSQL database and JWT secret:

```bash
cp .env.example .env
```

Example `.env`:

```env
NODE_ENV=development
PORT=5000
DATABASE_URL="postgresql://postgres:your_password@localhost:5432/lost_and_found?schema=public"
JWT_SECRET="replace-with-a-strong-random-secret"
JWT_EXPIRES_IN="7d"
BCRYPT_SALT_ROUNDS=12
```

### 4. Generate Prisma Client and Run Migrations

```bash
npx prisma generate
npx prisma migrate dev --name init
```

### 5. Run the Server

Development mode with hot reload:

```bash
npm run dev
```

Production build and start:

```bash
npm run build
npm start
```

### 6. Run Tests and Type Checking

```bash
npm run typecheck
npm test
```

## Project Structure

```text
Assignment-8/
├── prisma/
│   └── schema.prisma
├── src/
│   ├── config/
│   │   └── env.ts
│   ├── constants/
│   │   └── prismaSelects.ts
│   ├── errors/
│   │   └── AppError.ts
│   ├── lib/
│   │   └── prisma.ts
│   ├── middlewares/
│   │   ├── auth.ts
│   │   ├── globalErrorHandler.ts
│   │   ├── notFoundHandler.ts
│   │   └── validateRequest.ts
│   ├── modules/
│   │   ├── auth/
│   │   ├── claim/
│   │   ├── foundItem/
│   │   ├── foundItemCategory/
│   │   └── profile/
│   ├── routes/
│   │   └── index.ts
│   ├── types/
│   │   └── express.d.ts
│   ├── utils/
│   │   ├── catchAsync.ts
│   │   ├── jwt.ts
│   │   ├── pagination.ts
│   │   └── sendResponse.ts
│   ├── app.ts
│   └── server.ts
├── tests/
│   └── api.test.ts
├── .env.example
├── .gitignore
├── package.json
├── tsconfig.json
├── vercel.json
└── vitest.config.mts
```
