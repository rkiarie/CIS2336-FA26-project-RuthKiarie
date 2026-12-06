# UH Sugar Land Student Center Web App

This is a website for the new student center at the University of Houston Sugar Land campus. Students can learn about the center, read the FAQ, and book one of 5 rooms. The backend uses Node.js and Express to check if a room is available and sends back a confirmation or a decline.

Made by Ruth Kiarie (rkiarie@cougarnet.uh.edu) for CIS 2336, Fall 2026.

## Project structure

```text
project-folder/
├── frontend/
│   ├── index.html        (Homepage)
│   ├── FAQ.html          (FAQ page)
│   ├── roombooking.html  (Room booking form)
│   ├── reference.html    (References and AI prompts)
│   ├── styles.css        (Styles for all pages)
│   └── script.js         (Menu, FAQ, form validation, sends bookings to the backend)
├── backend/
│   └── app.js            (Express server and booking routes)
├── package.json
└── README.md
```

## How to test/run the app (first-time setup)

In VS Code, open a terminal in the project root (the folder containing both `frontend` and `backend`) and run:

```bash
npm install
npm start
```

(`npm start` runs `node backend/app.js`.)

Open http://localhost:8080 in a browser and test the interactive web app.

To stop the server, press `Ctrl + C` in the terminal.

**Note for Windows:** if PowerShell says "running scripts is disabled," use `npm.cmd install` and `npm.cmd start` instead.

### How to test the app

1. **Navigation:** the menu is made by `script.js` and the current page is highlighted.
2. **FAQ:** click each question to open and close it.
3. **Room booking:**
   - Submit the empty form to see the error messages.
   - Make a booking. You should get a confirmation number like `UHSL-1`.
   - Book the same room, date, and time again. It should be declined.
4. **Backend data:** open these links to see the rooms and bookings:
   - http://localhost:8080/api/rooms
   - http://localhost:8080/api/bookings

## Backend documentation

The backend code is in `backend/app.js`. It does three main things:

1. **Shows the website.** It uses `express.static` to send the files in the `frontend` folder.
2. **Reads form data.** `express.json()` lets the server read the booking data sent from the form.
3. **Handles bookings.** It has GET routes to look at rooms and bookings, and a POST route to make a booking.

### How a booking works

1. The user fills out the form and `script.js` checks it in the browser.
2. `script.js` sends the booking to the server with a POST request to `/api/bookings`.
3. The server checks the data again, because someone could send a request without using the form.
4. The server checks if the room is already booked at that time using the `isRoomTaken()` function.
5. If the room is free, the booking is saved and the server sends back a confirmation. If not, it sends back a decline message.

### Where bookings are stored

Bookings are stored in a JavaScript object called `bookings`. Each room has its own list:

```js
let bookings = {
  "study-a": [],
  "study-b": [],
  "collab-lab": [],
  "media-studio": [],
  "conference": []
};
```

This is **not permanent**. All bookings are erased when the server stops.

### The 5 rooms

| Room ID | Name | Fits |
|---------|------|------|
| study-a | Study Room A | 4 |
| study-b | Study Room B | 6 |
| collab-lab | Collaboration Lab | 10 |
| media-studio | Media Studio | 3 |
| conference | Conference Room | 16 |

### Checks the server does

- All fields are filled in
- The room exists
- The email ends in `@uh.edu` or `@cougarnet.uh.edu`
- The PSID is 7 numbers
- The end time is after the start time
- The booking is between 8 AM and 9 PM
- The booking is 3 hours or less
- The number of people fits in the room
- The room is not already booked at that time

To find a conflict, the server changes the times into minutes. Two bookings overlap if the new start time is before the old end time **and** the new end time is after the old start time.

### API routes

| Method | Route | What it does |
|--------|-------|--------------|
| GET | `/api/rooms` | Shows all rooms and their bookings |
| GET | `/api/rooms/:id/availability` | Checks if one room is free |
| GET | `/api/bookings` | Shows all bookings |
| POST | `/api/bookings` | Makes a new booking |

**Availability check example:**
```
/api/rooms/study-a/availability?date=2026-12-10&startTime=10:00&endTime=11:00
```
```json
{ "available": true, "message": "Study Room A is available." }
```

**POST /api/bookings** (data sent from the form):
```json
{
  "name": "Jane Doe",
  "email": "jdoe@cougarnet.uh.edu",
  "psid": "1234567",
  "room": "study-a",
  "date": "2026-12-10",
  "startTime": "10:00",
  "endTime": "11:00",
  "attendees": 3
}
```

If the booking works (status 201):
```json
{ "success": true, "message": "Booking confirmed!", "booking": { "id": "UHSL-1", "room": "study-a", "date": "2026-12-10", "startTime": "10:00", "endTime": "11:00" } }
```

If the room is already booked (status 409):
```json
{ "success": false, "message": "Sorry, Study Room A is already booked from 10:00 to 11:00 on 2026-12-10. Please pick another time or room." }
```

If something is wrong with the data (status 400):
```json
{ "success": false, "message": "PSID must be 7 numbers." }
```

## Credits

- [Express documentation](https://expressjs.com/)
- [MDN Web Docs](https://developer.mozilla.org/)
- [freeCodeCamp: How to Write a Good README](https://www.freecodecamp.org/news/how-to-write-a-good-readme-file)
- I used AI (Claude) for help. All my prompts are on the References page (`frontend/reference.html`).