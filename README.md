# PulseOps — Incident Management Platform

A full-stack incident management application built using the MERN stack (MongoDB, Express.js, React.js and Node.js).

PulseOps provides a centralized platform for managing software service incidents. Users can create, track, update, search and manage incidents through an interactive dashboard with secure authentication and user-specific data access.

---

## 1. Project Overview

Software teams need a structured way to track service disruptions, monitor incident severity and manage resolution workflows.

PulseOps addresses this by providing an incident management platform where authenticated users can manage their incidents, monitor their status and access relevant statistics through a centralized interface.

The application follows a client-server architecture with a React frontend, Node.js and Express backend, and MongoDB database.

## 2. Features and Functionality

### User Authentication and Authorization
- User registration and login.
- Password hashing using bcrypt.
- JWT-based authentication.
- Protected frontend routes and backend API endpoints.
- User-specific incident ownership and access control.
- Logout functionality.

### Incident Management
- Create new incidents with relevant details.
- View individual incident information.
- Update existing incidents.
- Delete incidents.
- Track incident severity and status.
- Associate incidents with services and assignees.

### Dashboard and Incident Discovery
- Dashboard displaying incident statistics.
- Dedicated incident listing page.
- Search incidents.
- Filter incident records.
- Paginated incident listing.
- Navigation between dashboard, incident listing and individual incident pages.

### Backend and Security
- RESTful API architecture.
- MongoDB integration using Mongoose.
- Centralized error-handling middleware.
- Protected API routes.
- User-specific database queries.
- Secure password storage.

---

## 3. Technology Stack

| Category | Technologies |
|---|---|
| Frontend | React.js, JavaScript, Vite |
| Styling | CSS |
| Backend | Node.js, Express.js |
| Database | MongoDB Atlas, Mongoose |
| Authentication | JWT, bcryptjs |
| API Communication | Axios |
| Security | Helmet, CORS |
| Logging | Morgan |
| Testing | Jest, Supertest, MongoDB Memory Server |
| Version Control | Git, GitHub |

---

## 4. Application Architecture

PulseOps follows a three-layer MERN architecture.

```text
                 USER
                   |
                   v
        +----------------------+
        |    React Frontend    |
        |     (Vite + CSS)     |
        +----------------------+
                   |
                   | HTTP / REST API
                   v
        +----------------------+
        |    Express Server    |
        |       Node.js        |
        +----------------------+
                   |
          +--------+--------+
          |                 |
          v                 v
   Authentication      Incident
    Middleware        Controllers
          |                 |
          +--------+--------+
                   |
                   v
        +----------------------+
        |       Mongoose       |
        +----------------------+
                   |
                   v
        +----------------------+
        |       MongoDB        |
        +----------------------+
```

### Request Flow

1. The user interacts with the React frontend.
2. The frontend sends HTTP requests to the Express backend.
3. Protected endpoints verify the user's JWT.
4. Controllers process requests and enforce user-specific access.
5. Mongoose communicates with MongoDB.
6. The backend returns JSON responses.
7. React updates the interface based on the API response.

### Project Structure

```text
PulseOps/
|
|-- client/
|   |-- src/
|   |   |-- api/
|   |   |-- components/
|   |   |-- pages/
|   |   |-- services/
|   |   |-- App.jsx
|   |   |-- main.jsx
|   |-- package.json
|
|-- server/
|   |-- config/
|   |-- controllers/
|   |-- middleware/
|   |-- models/
|   |-- routes/
|   |-- tests/
|   |-- app.js
|   |-- server.js
|   |-- package.json
|   |-- .env.example
|
|-- screenshots/
|-- .gitignore
|-- README.md
```

---

## 5. Screenshots and Demonstration

The following screenshots demonstrate the application's main workflows.

### Dashboard

![PulseOps Dashboard](screenshots/dashboard.png)

### Incident Listing

![PulseOps Incident Listing](screenshots/incidents.png)

### Incident Details

![PulseOps Incident Details](screenshots/incident-details.png)

### Authentication

![PulseOps Login](screenshots/login.png)

### Create Incident

![PulseOps Create Incident](screenshots/create-incident.png)


---

## 6. Installation and Setup

### Prerequisites

Install the following before running the application:

- Node.js
- npm
- MongoDB Atlas account or a local MongoDB instance
- Git

### Step 1: Clone the repository

```bash
git clone https://github.com/MeetBhattad/pulseops
cd PulseOps
```

### Step 2: Install backend dependencies

```bash
cd server
npm install
```

### Step 3: Configure environment variables

Create a `.env` file inside the `server` directory.

Use the following configuration:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
CLIENT_URL=http://localhost:5173
NODE_ENV=development
JWT_SECRET=your_secure_jwt_secret
```

Replace the MongoDB connection string and JWT secret with your own values.

### Step 4: Install frontend dependencies

Open another terminal:

```bash
cd client
npm install
```

---

## 7. Running the Application

### Start the backend

From the `server` directory:

```bash
npm run dev
```

The backend runs at:

`http://localhost:5000`

### Start the frontend

From the `client` directory:

```bash
npm run dev
```

The frontend runs at:

`http://localhost:5173`

Open the frontend URL in your browser.

### Getting Started

1. Register a new account.
2. Log in using your credentials.
3. View the dashboard and incident statistics.
4. Create a new incident.
5. Search and filter incidents.
6. Open an incident to view its details.
7. Update or delete incidents as required.

---

## 8. API Documentation

Base URL:

`http://localhost:5000`

### Health Check

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/health` | Check backend status |

### Authentication APIs

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register` | Register a new user |
| POST | `/api/auth/login` | Authenticate a user |
| GET | `/api/auth/me` | Retrieve authenticated user details |

### Incident APIs

All incident endpoints require a valid JWT Bearer token.

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/incidents` | Retrieve user's incidents |
| POST | `/api/incidents` | Create an incident |
| GET | `/api/incidents/:id` | Retrieve an individual incident |
| PUT | `/api/incidents/:id` | Update an incident |
| DELETE | `/api/incidents/:id` | Delete an incident |
| GET | `/api/incidents/stats` | Retrieve dashboard statistics |

### Example Authenticated Request

```http
GET /api/incidents
Authorization: Bearer YOUR_JWT_TOKEN
```

The incident listing endpoint also supports search, filtering and pagination through query parameters.

---

## 9. Testing and Verification

The backend uses Jest and Supertest for automated API testing, with MongoDB Memory Server providing an isolated database environment.

### Automated Test Coverage

The test suite covers:

- API health check.
- Authentication protection.
- Incident creation.
- Retrieving user-specific incidents.
- Incident search.
- Incident updates.
- Preventing access to another user's incident.
- Dashboard statistics.
- Incident deletion.

### Run Backend Tests

```bash
cd server
npm test
```

### Verify Frontend Production Build

```bash
cd client
npm run build
```

Both the backend test suite and frontend production build have been executed successfully during development.

---

## 10. Code0 Development Experience

Code0 was used during application development and code review to help identify potential issues, evaluate implementation decisions and improve application quality.

### Development Activities and Code Reviews

**1. Backend Architecture and Database Connection Review**

- **Task:** Review backend architecture, database connection handling and separation of concerns.
- **Code0:** Reviewed the separation between database configuration, Express application setup and server initialization.
- **Independent verification:** Examined `db.js`, `app.js` and `server.js` to verify the database connection sequence and application structure.
- **Outcome:** Evaluated the modular backend architecture and identified improvements involving environment validation, graceful shutdown and database reliability.

**2. API Security and Incident Management Review**

- **Task:** Review incident APIs for security vulnerabilities and potential backend issues.
- **Code0:** Reviewed authentication, CORS configuration, search handling, pagination and database query logic.
- **Independent verification:** Examined authentication middleware, incident routes and controller logic. Tested protected endpoints and user-specific incident access.
- **Outcome:** Implemented JWT-based route protection and user-specific incident ownership to improve API security and data isolation.

**3. Frontend Architecture and User Experience Review**

- **Task:** Evaluate frontend organization, navigation and user experience.
- **Code0:** Reviewed opportunities to improve component organization, API communication, navigation consistency and loading/error handling.
- **Independent verification:** Tested dashboard navigation, incident listing, incident details, authentication flows and the frontend production build.
- **Outcome:** Improved navigation consistency and verified successful frontend production compilation.

**4. Backend Reliability and Automated Testing Review**

- **Task:** Evaluate backend reliability, database integrity and automated test coverage.
- **Code0:** Reviewed additional testing scenarios and potential improvements to error handling, data validation and access restrictions.
- **Independent verification:** Executed the Jest and Supertest test suite using MongoDB Memory Server and verified major API workflows.
- **Outcome:** Established automated backend integration tests covering authentication protection, incident CRUD operations, search, dashboard statistics and cross-user access restrictions.

### Code0 VS Code Extension

Code0 was specified as the AI development tool for this assessment.

Extension: https://marketplace.visualstudio.com/items?itemName=frigga.code0

**Code0-specific activities:** Only activities genuinely performed using the Code0 extension should be attributed to Code0. The four reviews above document AI-assisted review activities; they should not all be represented as Code0 interactions unless the corresponding work was actually performed through that extension.

---

## 11. Known Limitations and Future Improvements

- Advanced enterprise incident-response integrations are outside the current scope.
- Email notifications and real-time incident updates are not currently implemented.
- Production deployment and production-specific monitoring are not included in the current implementation.

Potential future improvements include:

- Real-time incident updates using WebSockets.
- Email notifications for incident status changes.
- Advanced role-based access control.
- More extensive frontend and backend test coverage.
- Production deployment and monitoring.

---

## Author
Meet Bhattad

Developed as a full-stack MERN application demonstrating frontend development, backend API design, database integration, authentication, testing and application architecture.