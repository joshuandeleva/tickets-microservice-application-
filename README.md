# EventFlow - Event Management Microservices Platform

A production-ready event management platform built with NestJS microservices architecture, featuring event creation, ticket purchasing, and real-time notifications.

## Architecture Overview

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                              Client Applications                             │
└─────────────────────────────────────────────────────────────────────────────┘
                                       │
                                       ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                          API Gateway (Port 3000)                             │
│                    JWT Authentication & Request Routing                      │
└─────────────────────────────────────────────────────────────────────────────┘
                    │              │              │              │
         ┌──────────┘              │              │              └──────────┐
         ▼                         ▼              ▼                         ▼
┌─────────────────┐    ┌─────────────────┐   ┌─────────────────┐   ┌─────────────────┐
│  Auth Service   │    │ Events Service  │   │ Tickets Service │   │  Notifications  │
│   (Port 3001)   │    │   (Port 3003)   │   │   (Port 3004)   │   │   (Port 3006)   │
└─────────────────┘    └─────────────────┘   └─────────────────┘   └─────────────────┘
         │                         │              │                         ▲
         └─────────────────────────┴──────────────┴─────────────────────────┤
                                       │                                     │
                                       ▼                                     │
                        ┌─────────────────────────────┐                      │
                        │    Transactional Outbox     │──────────────────────┤
                        │      (PostgreSQL Table)     │                      │
                        └─────────────────────────────┘                      │
                                       │                                     │
                                       ▼                                     │
                        ┌─────────────────────────────┐                      │
                        │     Apache Kafka Broker     │──────────────────────┘
                        │       (Port 9093)           │
                        └─────────────────────────────┘
```

## Tech Stack

| Category | Technology |
|----------|------------|
| Framework | NestJS 11 |
| Language | TypeScript 5.7 |
| Database | PostgreSQL 17 |
| ORM | Drizzle ORM |
| Message Broker | Apache Kafka |
| Authentication | JWT + Passport.js |
| Email | Nodemailer + Mailhog |
| Package Manager | pnpm |
| Containerization | Docker Compose |

## Features

- **User Authentication** - Registration, login, JWT-based authorization
- **Role-Based Access Control** - USER, ORGANIZER, and ADMIN roles
- **Event Management** - Create, update, publish, and cancel events
- **Ticket System** - Purchase tickets, check-in, cancellation
- **Email Notifications** - Welcome emails, ticket confirmations
- **Transactional Outbox Pattern** - Reliable event delivery to Kafka
- **API Gateway** - Centralized routing and authentication

## Project Structure

```
eventflow/
├── apps/
│   ├── api-gateway/          # REST API entry point (Port 3000)
│   ├── auth/                 # Authentication service (Port 3001)
│   ├── events/               # Event management service (Port 3003)
│   ├── tickets/              # Ticket service (Port 3004)
│   └── notifications/        # Email notification service (Port 3006)
├── libs/
│   ├── common/               # Shared DTOs, interfaces, constants
│   ├── database/             # Drizzle ORM, schemas, outbox pattern
│   └── kafka/                # Kafka configuration and topics
├── docker-compose.yaml       # Infrastructure services
├── drizzle.config.ts         # Database migration config
└── nest-cli.json             # NestJS monorepo config
```

## Getting Started

### Prerequisites

- Node.js 20+
- pnpm
- Docker & Docker Compose

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/yourusername/eventflow.git
   cd eventflow
   ```

2. **Install dependencies**
   ```bash
   pnpm install
   ```

3. **Start infrastructure services**
   ```bash
   docker-compose up -d
   ```

4. **Configure environment variables**

   Create a `.env` file in the root directory:
   ```env
   # Database
   DATABASE_URL=postgresql://eventflow:eventflow_password@localhost:5433/eventflow?schema=public

   # JWT
   JWT_SECRET=your-super-secret-jwt-key-here

   # Kafka
   KAFKA_BROKER=localhost:9093

   # Email (optional - defaults to Mailhog)
   EMAIL_HOST=localhost
   EMAIL_PORT=1025
   # For production SMTP:
   # EMAIL_USER=your-email@gmail.com
   # EMAIL_PASS=your-app-password
   ```

5. **Run database migrations**
   ```bash
   pnpm drizzle-kit push
   ```

6. **Start the services**
   ```bash
   # Start all services in separate terminals
   pnpm run start:dev api-gateway
   pnpm run start:dev auth
   pnpm run start:dev events
   pnpm run start:dev tickets
   pnpm run start:dev notifications
   ```

## API Endpoints

### Authentication

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | `/auth/register` | Register new user | No |
| POST | `/auth/login` | Login user | No |
| GET | `/auth/profile` | Get user profile | Yes |

### Events

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/events` | Get all published events | No |
| POST | `/events/create` | Create new event | Yes |
| GET | `/events/my-events` | Get organizer's events | Yes |
| GET | `/events/:id/event` | Get event by ID | No |
| PUT | `/events/:id/event-update` | Update event | Yes |
| PUT | `/events/:id/event-publish` | Publish event | Yes |
| PUT | `/events/:id/event-cancel` | Cancel event | Yes |

### Tickets

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | `/ticket/purchase` | Purchase ticket | Yes |
| GET | `/ticket/my-tickets` | Get user's tickets | Yes |
| GET | `/ticket/:id` | Get ticket by ID | Yes |
| GET | `/ticket/event/:id` | Get tickets for event | Yes |
| POST | `/ticket/check-in` | Check-in ticket | Yes |
| POST | `/ticket/:id/cancel` | Cancel ticket | Yes |

## Database Schema

### Users
```sql
- id: UUID (PK)
- email: VARCHAR(255) UNIQUE
- password: VARCHAR(255)
- name: VARCHAR(255)
- role: ENUM('USER', 'ORGANIZER', 'ADMIN')
- created_at, updated_at: TIMESTAMP
```

### Events
```sql
- id: UUID (PK)
- title: VARCHAR(255)
- description: TEXT
- date: TIMESTAMP
- location: VARCHAR(255)
- capacity: INTEGER
- price: INTEGER
- status: ENUM('DRAFT', 'PUBLISHED', 'CANCELLED')
- organizer_id: UUID (FK -> users.id)
- created_at, updated_at: TIMESTAMP
```

### Tickets
```sql
- id: UUID (PK)
- event_id: UUID (FK -> events.id)
- user_id: UUID (FK -> users.id)
- quantity: INTEGER
- total_price: INTEGER
- status: ENUM('PENDING', 'CONFIRMED', 'CHECKED_IN', 'CANCELLED')
- ticket_code: VARCHAR(20) UNIQUE
- purchased_at, checked_in_at: TIMESTAMP
- created_at, updated_at: TIMESTAMP
```

### Outbox (Transactional Outbox Pattern)
```sql
- id: UUID (PK)
- topic: VARCHAR(255)
- key: VARCHAR(255)
- payload: TEXT (JSON)
- status: ENUM('PENDING', 'PROCESSING', 'COMPLETED', 'FAILED')
- retry_count, max_retries: INTEGER
- error_message: TEXT
- created_at, processed_at: TIMESTAMP
```

## Kafka Topics

| Topic | Publisher | Consumer | Description |
|-------|-----------|----------|-------------|
| `user-registered` | Auth | Notifications | User registration event |
| `user-login` | Auth | - | User login event |
| `event.created` | Events | - | Event creation event |
| `event.published` | Events | - | Event published event |
| `event.cancelled` | Events | - | Event cancellation event |
| `ticket.purchased` | Tickets | Notifications | Ticket purchase event |
| `ticket.cancelled` | Tickets | - | Ticket cancellation event |
| `ticket.checked.in` | Tickets | - | Ticket check-in event |

## Infrastructure Services

| Service | Port | Description |
|---------|------|-------------|
| PostgreSQL | 5433 | Primary database |
| Kafka | 9093 | Message broker |
| Zookeeper | 2181 | Kafka coordination |
| Kafka UI | 8080 | Kafka monitoring dashboard |
| Redis | 6380 | Caching (optional) |
| Mailhog SMTP | 1025 | Email testing |
| Mailhog UI | 8085 | Email web interface |

## Development

### Available Scripts

```bash
# Development
pnpm run start:dev <service>     # Start service in watch mode

# Building
pnpm run build                   # Build all services

# Testing
pnpm run test                    # Run unit tests
pnpm run test:e2e                # Run e2e tests
pnpm run test:cov                # Generate coverage report

# Code Quality
pnpm run lint                    # Run ESLint
pnpm run format                  # Run Prettier

# Database
pnpm drizzle-kit push            # Push schema changes
pnpm drizzle-kit generate        # Generate migrations
pnpm drizzle-kit studio          # Open Drizzle Studio
```

### Testing with REST Client

A `rest.http` file is included for testing API endpoints. Use the VS Code REST Client extension or similar tools.

```http
### Login and get token
# @name login
POST http://localhost:3000/auth/login
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "password123"
}

### Use token for authenticated requests
GET http://localhost:3000/auth/profile
Authorization: Bearer {{login.response.body.access_token}}
```

## Transactional Outbox Pattern

This project implements the Transactional Outbox Pattern for reliable event delivery:

1. **Write Phase** - Events are written to the `outbox` table within the same database transaction as the business operation
2. **Poll Phase** - OutboxProcessor polls pending events every 5 seconds
3. **Publish Phase** - Events are published to Kafka topics
4. **Retry Logic** - Failed events are retried up to 5 times with automatic recovery

This ensures:
- No lost events even if Kafka is temporarily unavailable
- Exactly-once delivery semantics
- Consistent state between database and message broker

## Monitoring

- **Kafka UI**: http://localhost:8080 - Monitor topics, consumers, and messages
- **Mailhog**: http://localhost:8085 - View sent emails during development
- **Drizzle Studio**: `pnpm drizzle-kit studio` - Database management UI

## License

MIT

## Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request
