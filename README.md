# Madlen AI Chat Gateway

## 1. Overview

Web-based chat interface that provides interaction with different AI models through OpenRouter.

## 2. Core Value

-   **Real-time Streaming** - Instant message flow with SSE
-   **Multi-Model Support** - Models through OpenRouter
-   **Multi-modal Capability** - Image upload and processing
-   **Distributed Tracing** - OpenTelemetry + Jaeger observability
-   **Error Management** - User-friendly error messages
-   **Responsive Design** - Mobile and desktop compatible

## 3. Feature Summary

-   **Chat:** Streaming responses, model selection, message history, export
-   **Multi-modal:** Image upload, base64 encoding, vision model support
-   **Tracing:** OpenTelemetry spans, Jaeger UI, error tracking
-   **State:** localStorage persistence, conversation management
-   **Error:** API error mapping, network error handling, user feedback

## 4. Architecture

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Frontend      │    │   Backend       │    │   OpenRouter    │
│   (React)       │◄──►│   (Spring Boot) │◄──►│   API           │
│   Port: 5173    │    │   Port: 8080    │    │   External      │
└─────────────────┘    └─────────────────┘    └─────────────────┘
         │                       │
         │                       │
         ▼                       ▼
┌─────────────────┐    ┌─────────────────┐
│   Browser       │    │   Jaeger        │
│   Storage       │    │   Port: 16686   │
│   (localStorage)│    │   (Tracing)     │
└─────────────────┘    └─────────────────┘
```

-   **Client:** React 18, TypeScript, Tailwind CSS, shadcn/ui, Vite
-   **Server:** Spring Boot 3.5.6, Java 17, WebFlux, OpenTelemetry
-   **Infrastructure:** Docker, Jaeger, OpenRouter API

## 5. Setup

### Option A: Docker Compose (Recommended)

```bash
git clone https://github.com/irfansubasi/madlen-ai-chat-gateway-case.git
cd madlen-ai-chat-gateway-case
echo "OPENROUTER_API_KEY=sk-or-v1-your-api-key-here" > .env
docker-compose up --build
```

**Access:**

-   Frontend: http://localhost:5173
-   Backend: http://localhost:8080
-   Jaeger UI: http://localhost:16686

### Option B: Manual Setup

**Backend:**

**Linux/macOS:**

```bash
cd backend
export OPENROUTER_API_KEY=sk-or-v1-your-api-key-here
./mvnw spring-boot:run
```

**Windows (PowerShell):**

```powershell
cd backend
$env:OPENROUTER_API_KEY="sk-or-v1-your-api-key-here"
./mvnw.cmd spring-boot:run
```

**Frontend:**

```bash
cd frontend
npm install
npm run dev
```

## 6. Environment Variables

**Docker (.env):**

```bash
OPENROUTER_API_KEY=sk-or-v1-your-api-key-here
```

**Manual:**

```bash
export OPENROUTER_API_KEY=sk-or-v1-your-api-key-here
```

## 7. Example Endpoints

| Endpoint           | Method | Purpose              |
| ------------------ | ------ | -------------------- |
| `/api/chat/stream` | POST   | Chat streaming (SSE) |
| `/api/models`      | GET    | Model list           |
| `/actuator/health` | GET    | Health check         |

## 8. Cross-Platform Setup

### Windows

```powershell
# PowerShell
echo "OPENROUTER_API_KEY=sk-or-v1-your-api-key-here" > .env
docker-compose up --build
```

### macOS/Linux

```bash
echo "OPENROUTER_API_KEY=sk-or-v1-your-api-key-here" > .env
docker-compose up --build
```

## 9. OpenTelemetry

**Trace Coverage:**

-   Backend API calls
-   OpenRouter API requests
-   Error scenarios
-   Performance bottlenecks

**Jaeger UI:** http://localhost:16686
**Trace Endpoints:** `/api/chat/stream`, `/api/models`

## 10. Error Management

**Error Flow:**

```
OpenRouter API Error → ChatService → ChatController → Frontend → User Message
```

## 11. Development

**Hot Reload:**

```bash
# Frontend
cd frontend && npm run dev

# Backend
cd backend && ./mvnw spring-boot:run
```

**Docker Development:**

```bash
docker-compose up --build
```

## 12. Technical Choices

-   **Frontend:** React 18 (concurrent features), TypeScript (type safety), Tailwind CSS (rapid styling), shadcn/ui (accessible components)

-   **Backend:** Spring Boot 3.5.6 (enterprise grade), WebFlux (reactive), Java 17 (modern features), OpenTelemetry (observability)

-   **Infrastructure:** Docker (containerization), Jaeger (tracing), OpenRouter (AI models)
