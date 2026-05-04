# Spring Boot Backend Demo

This Spring Boot backend is created only for demonstration purposes.
The actual backend of the Smart Campus Stationery Portal is implemented using Node.js and Express.
This module is not connected to the running system and does not affect application functionality.

## Notes

- Uses `server.port=9090`
- Uses an in-memory H2 database for demo purposes only
- No PostgreSQL integration is configured
- No frontend integration is included
- Fully isolated from the main Node.js backend and React frontend

## Run

From `springboot-backend`:

```bash
mvn spring-boot:run
```

Then open:

- `http://localhost:9090/api/users`
- `http://localhost:9090/api/auth/status`
- `http://localhost:9090/api/requests`
- `http://localhost:9090/api/categories`
- `http://localhost:9090/api/balance/logs`
- `http://localhost:9090/api/analytics/dashboard`
