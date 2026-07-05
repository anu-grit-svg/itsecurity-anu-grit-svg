# IT Security Assignment

## Description

This project is a simple chat application where users can:

- Register an account
- Log in
- Search for users
- Send messages
- View received and sent messages

The assignment focuses on improving the frontend security of the application.

---

## Security Improvements

The following security improvements were implemented:

- Replaced `innerHTML` with safer DOM manipulation where appropriate.
- Improved authentication handling.
- Removed sensitive user information when logging out.
- Added proper error handling.
- Protected dashboard access by checking authentication before rendering.
- Stored authentication token and current user securely using local storage.

---

## Technologies

- HTML
- CSS
- JavaScript (ES Modules)
- Node.js
- Express

---

## Installation

### Server

```bash
cd server
npm install
npm start
```

The server runs on:

- HTTP: http://localhost:8080
- HTTPS: https://localhost:8443

### Client

Open a new terminal.

```bash
cd client
npm install
npm run dev
```

The client runs on:

```
http://localhost:3000
```

---

## Testing

The application was tested by:

- Registering a new user
- Logging in
- Searching for users
- Sending messages
- Verifying that messages are displayed correctly
- Testing logout functionality

---

## Author

Anusree Rajan Nair
