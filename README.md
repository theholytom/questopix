# Questopix

**No-Code Editor and Marketplace for Outdoor GPS Games**

## About the Project

Questopix is a platform designed to create, share, and play outdoor GPS-based games without requiring any coding knowledge. The project consists of:

- **No-Code Editor**: Create and customize GPS games with an intuitive interface
- **Marketplace**: Share and discover games created by the community
- **Mobile App**: Mobile app is not part of this project, you can find it on [GitHub](https://github.com/rjnk/questopix-android)

## Technology Stack

### Backend
- **Java 21** with **Spring Boot 3.4.5**
- **PostgreSQL** database
- **Keycloak** for OAuth2/OIDC authentication
- **Maven** multi-module architecture
- **Docker & Docker Compose** for containerization
- API-first development with **OpenAPI**

### Frontend
- **React 19** with **TypeScript**
- **Vite** build tool
- **TanStack Router** for routing
- **TanStack Query** for data fetching
- **Tailwind CSS** for styling
- **Radix UI** component library
- **Keycloak JS** client for authentication

## Project Structure

```
questopix/
├── backend/                    # Spring Boot application
│   ├── questopix-application/  # Main application entry point
│   ├── questopix-service/      # Service modules
│   │   ├── api-model/          # OpenAPI specification & generated interfaces
│   │   ├── game-service/       # Game domain logic
│   │   ├── user-service/       # User management & authentication
│   │   └── shared/             # Shared utilities
│   └── keycloak/               # Custom Keycloak event providers
├── frontend/                   # React application
│   └── questopix-app/          # Main frontend application
└── img/                        # Documentation images
```

## Getting Started

### Prerequisites

- **Docker** and **Docker Compose** (for backend)
- **Node.js 20+** and **npm** (for frontend)
- **Java 21** and **Maven** (optional, for local backend development)

### Running the Application

#### 1. Backend (with Docker)

The backend uses Docker Compose to run all required services:

```bash
cd backend
docker compose up --build
```

This starts:
- Spring Boot application on port **8081**
- PostgreSQL database on port **5500**
- Keycloak authentication server on port **8080**

#### 2. Frontend

The frontend is a standalone React application:

```bash
cd frontend/questopix-app

# Create environment configuration file
cp .env.local.example .env.local

npm install
npm run dev
```

**Environment Variables:**

The frontend requires a `.env.local` file with the following configuration:
- `VITE_AUTH_AUTHORITY_CLIENT_ID` - Keycloak client ID (default: `questopix-frontend`)
- `VITE_AUTH_AUTHORITY_URL` - Keycloak server URL (default: `http://localhost:8080`)
- `VITE_API_BASE_URL` - Backend API URL (default: `http://localhost:8081/questopix/api`)

See `.env.local.example` for a complete template.

### Access Points

- **Frontend**: http://localhost:5173 (default Vite dev server)
- **Backend API**: http://localhost:8081
- **Keycloak Admin Console**: http://localhost:8080
  - Username: `admin`
  - Password: `admin`

## Development

### Building the Project

**Backend:**
```bash
cd backend
mvn clean install
```

**Frontend:**
```bash
cd frontend/questopix-app
npm run build
```

### Architecture

For detailed information about the backend architecture, service layer patterns, and module structure, see:
- [Backend Architecture Documentation](backend/CLAUDE.md)

### CI/CD

The project uses GitLab CI/CD for automated builds and deployments. See `.gitlab-ci.yml` for pipeline configuration.

## License

This project is part of an academic assignment for the PM2 course.
