# Library Management System API

A REST API for managing a library catalog, built with NestJS, Prisma, and
SQLite. It provides genre management, book search and pagination, and JWT
authentication. Book creation, updates, and deletion are restricted to
librarians.

## Features

- Full CRUD for genres and books
- Filter books by genre and search titles or authors
- Paginate book results
- Register and log in with bcrypt-hashed passwords and JWT access tokens
- Protect book write routes with librarian role authorization
- Validate request bodies and query parameters
- View the authenticated user's profile
- Submit and manage borrow requests with inventory checks and overdue fines
- List library spaces and make conflict-checked bookings
- Importable Postman collection at [`docs/postman_collection.json`](docs/postman_collection.json)

## Requirements

- Node.js 20 or later
- npm

## Getting started

1. Install dependencies:

   ```sh
   npm install
   ```

2. Create a local environment file from the example:

   ```sh
   cp .env.example .env
   ```

   On Windows PowerShell, use `Copy-Item .env.example .env`.

3. Set a private, random `JWT_SECRET` in `.env`. Keep this secret out of
   version control. The example database URL uses a local SQLite database:

   ```dotenv
   DATABASE_URL="file:./dev.db"
   JWT_SECRET="replace-with-a-long-random-secret"
   PORT=3000
   ```

4. Generate the Prisma client and apply the checked-in migrations:

   ```sh
   npm run db:generate
   npx prisma migrate deploy
   ```

5. Start the development server:

   ```sh
   npm run start:dev
   ```

The API is available at `http://localhost:3000`. The default SQLite database is
created at `prisma/dev.db`; local database files are ignored by Git.

## API reference

All endpoints are relative to the server URL. Request bodies use JSON.

| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `POST` | `/auth/register` | Public | Register a member account |
| `POST` | `/auth/login` | Public | Log in and receive a JWT |
| `GET` | `/users/profile` | Authenticated | Get the current user's profile |
| `POST` | `/genres` | Public | Create a genre |
| `GET` | `/genres` | Public | List genres |
| `GET` | `/genres/:id` | Public | Get a genre |
| `PATCH` | `/genres/:id` | Public | Update a genre |
| `DELETE` | `/genres/:id` | Public | Delete a genre (only if it has no books) |
| `GET` | `/books` | Public | List, filter, search, and paginate books |
| `GET` | `/books/:id` | Public | Get a book |
| `POST` | `/books` | Librarian | Create a book |
| `PATCH` | `/books/:id` | Librarian | Update a book |
| `DELETE` | `/books/:id` | Librarian | Delete a book |
| `POST` | `/borrow-requests` | Member | Request one or more books with `{ "bookIds": [1, 2] }` |
| `GET` | `/borrow-requests` | Librarian | List requests with pagination and optional status filter |
| `PATCH` | `/borrow-requests/:id/status` | Librarian | Approve, reject, mark borrowed, or return a request |
| `GET` | `/spaces` | Public | List spaces available for booking |
| `POST` | `/spaces` | Librarian | Create a space (`name`, optional `description`, `capacity`) |
| `POST` | `/bookings` | Authenticated | Request a space for a date and start/end times |
| `GET` | `/bookings` | Librarian | List bookings with pagination and filters |
| `PATCH` | `/bookings/:id/status` | Librarian | Confirm or cancel a booking |

### Borrow requests and fines

Members submit a request containing unique book IDs. A request starts as
`PENDING`; librarians may approve/reject it, mark an approved request as
`BORROWED`, and mark a borrowed request `RETURNED`. Approval checks the number
of approved and borrowed copies against each book's `totalCopies` inside a
serializable transaction. Returning a request records the return date and
calculates a non-negative fine using UTC calendar days after its due date.
New loans are due 14 days after submission. Set
`BORROW_FINE_RATE_PER_DAY` in `.env` to change the fine rate (defaults to 50).

### Space bookings

Create spaces as a librarian, then authenticated users can submit bookings
with `spaceId`, `date` (`YYYY-MM-DD`), `startTime`, and `endTime` (`HH:mm`).
Bookings begin as `PENDING`. The API rejects past or invalid ranges and checks
for overlapping non-cancelled bookings within a serializable transaction.
Date and time values are stored as UTC-encoded calendar fields to preserve the
submitted local wall-clock values; the API does not convert between timezones.
If simultaneous requests contend for SQLite's write lock, the losing request
receives `409 Conflict` and can be retried with another slot.

### Authentication

Register with an email and a password of 8-72 bytes:

```http
POST /auth/register
Content-Type: application/json

{
  "email": "reader@example.com",
  "password": "a-strong-password",
  "name": "Reader"
}
```

Registration returns an `accessToken`. Send it on authenticated requests using
the bearer authorization scheme:

```http
Authorization: Bearer <accessToken>
```

Passwords are hashed with bcrypt before storage. Public registration always
assigns the `MEMBER` role; it does not accept a role from the request. To grant
librarian access, an authorized operator must update the trusted user's `role`
to `LIBRARIAN` directly in the database. Do not expose role changes through a
public API.

### Book listing

`GET /books` accepts these optional query parameters:

| Parameter | Description | Default |
| --- | --- | --- |
| `genreId` | Filter by genre ID | Not set |
| `search` | Match a book title or author | Not set |
| `page` | 1-based page number | `1` |
| `limit` | Results per page (maximum `100`) | `10` |

For example:

```http
GET /books?genreId=2&search=history&page=1&limit=10
```

The response includes the matching `data`, `total` result count, `page`,
`limit`, and `totalPages`.

### Request validation

Book and genre create/update requests are validated. Book fields are `title`,
`author`, `isbn`, `totalCopies`, and `genreId`; genre fields are `name` and
optional `description`. Unknown request-body properties are stripped. Invalid
values and malformed query parameters return a `400 Bad Request`.

## Postman

Import [`docs/postman_collection.json`](docs/postman_collection.json) into
Postman. Set its `baseUrl` variable if the server is running on a different
address. Copy the `accessToken` returned by register or login into the
collection's `token` variable to try authenticated routes. Book write requests
require a librarian token.

## Development commands

| Command | Description |
| --- | --- |
| `npm run start:dev` | Start NestJS in watch mode |
| `npm run build` | Compile the application |
| `npm run lint` | Lint source and tests |
| `npm test` | Run unit tests |
| `npm run test:e2e` | Run end-to-end tests |
| `npm run db:generate` | Generate the Prisma client |
| `npx prisma migrate deploy` | Apply checked-in migrations without resetting data |

## Configuration

| Variable | Required | Description |
| --- | --- | --- |
| `DATABASE_URL` | Yes | Prisma database connection URL |
| `JWT_SECRET` | Yes | Secret used to sign and verify JWTs |
| `PORT` | No | HTTP port (defaults to `3000`) |
| `BORROW_FINE_RATE_PER_DAY` | No | Fine amount per overdue UTC calendar day (defaults to `50`) |
| `OBSERVE_APP_KEY` | No | NestJS Observe application key |
| `OBSERVE_APP_SECRET` | No | NestJS Observe application secret |
