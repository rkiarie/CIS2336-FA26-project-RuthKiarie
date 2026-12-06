// start your backend for the project with this file
// Ruth Kiarie CIS 2336- 12083
// app.js my backend for my UH Sugar Land Student Center website
// I used Express to show the website and to handle the room bookings.


const express = require("express");
const path = require("path");

const app = express();
const PORT = 8080;

// will let server read JSON from booking form
app.use(express.json());

// will show the html, css and the js files on the frontend
app.use(express.static(path.join(__dirname, "../frontend")));


//5 rooms available for booking
const rooms = {
    "study a": {name: "Study Roomm A", capacity: 4 },
    "study b": {name: "Study Room B", capacity: 6 },
    "colllab-lab": {name: "Collaboration Lab", capacity: 10 },
    "media-studio": {name: "Media Studio", capacity: 3 },
    "conference": {name: "Conference Room", capacity: 16 }
};

//the booked rooms will be stored here... every room has a list of its bookings
let bookings = {
    "study-a": [],
    "study-b": [],
    "collab-lab": [],
    "media-studio": [],
    "conference": []

};

//this is used to make confirmation numbers
let bookingCount = 0;

//makes the time into minutes so its easy to compare
function getMinutes(time) {
    let parts = time.split(":");
    return parseInt(parts[0]) * 60 + Number(parts[1]);
}

// this checks if a room is already booked for the time someone wants to book
function isRoomTaken(room, date, startTime, endTime) {
    let start = getMinutes(startTime);
    let end = getMinutes(endTime);

    for (let i = 0; i < bookings[room].length; i++) {
        let b = bookings[room][i];
        if (b.date === date && start < getMinutes(b.endTime) && end > getMinutes(b.startTime)) {
            return b;
        }
    }
    return null;
}

// this shows all the rooms and when they are booked
app.get("/api/rooms", (req, res) => {
  let roomList = [];
  for (let id in rooms) {
    roomList.push({
        id: id,
        name: rooms[id].name,
        capacity: rooms[id].capacity,
        bookings: bookings[id]
    });
  }
  res.json(roomList);
});

// GET will check if one room is available
app.get("/api/rooms/:id/availability", (req, res) => {
    let room = req.params.id;
    let date = req.query.date;
    let startTime = req.startTime;
    let endTime = req.quesry.endTime;

    if (!rooms[room]) {
        return res.status(404).json({ available: false, message: "Room not found" });

    }
    if (!date || !startTime || !endTime) {
        return res.status(400).json({ available: false, message: "Please give a date, start time and end time."});

    }
    let taken = isRoomTaken(room, date, startTime, endTime);
    if (taken) {
        res.json({available: false, message: rooms[room].name + "is booked from" + taken.startTime + " to " + taken.endTime + "."});
    } else {
        res.json({available: true, message: rooms[room].name + " is available for booking."});
    }
});

// shows every booking that has been made
app.get("/api/bookings", (req, res) => {
    let allBookings = [];
    for (let room in bookings) {
        allBookings = allBookings.concat(bookings[room]);
    }
    res.json(allBookings);
});

// gets the booking form data and sends back a confirmation or a decline
app.post("/api/bookings", (req, res) => {
    let { name, email, psid, room, date, startTime, endTime, attendees } = req.body;

    //checking again on server in case someone did not fill out the form
    if (!name || !email || !psid || !room || !date || !startTime || !endTime || !attendees) {
        return res.status(400).json({ success: false, message: "Please fill in all required fields."});
    }

    if (!rooms[room]) {
        return res.status(400).json({ success: false, message: "Room does not exist."});
    }
    
    let start = getMinutes(startTime);
    let end = getMinutes(endTime);

    if (end <= start) {
        return res.status(400).json({ success: false, message: "End time has to be after start time."});

    }

    // open 8:00 am to 9:00 pm
    if (start < 8 * 60 || end > 21 * 60) {
        return res.status(400).json({ success: false, mesage: "Rooms can only be booked from 8AM to 9PM."});

    }

    // 3hours max in a room
    if (end - start > 180) {
        return res.status(400).json({success: false, message: "You can only book a room for up to 3 hours."});

    }

    if (attendees > rooms[room].capacity) {
        return res.status(400).json({ success: false, message: rooms[room].name + " only fits " + rooms[room].capcity + " people." });
    }


// check if room is available to book
let taken = isRoomTaken(room, date, startTime, endTime);
if (taken) {
    return res.status(409).json({
        success: false,
        message: "Sorry, " + rooms[room].name + " is already booked from " + taken.startTime + " to " + taken.endTime + " on " + date + ". Please pick another time or pick another room. "
    });
}

// if room is free...save the booking
bookingCount++;
let newBooking = {
    id: "UHSL-" + bookingCount,
    name: name,
    email: email,
    room: room,
    date: date,
    startTime: startTime,
    endTime: endTime,
    attendees: attendees
    };
    bookings[room].push(newBooking);

    console.log("New booking:", newBooking.id, rooms[rooms].name, date, startTime + "-" + endTime);

    res.status(201).json({ success: true, message: "Booking confirmed!", booking: newBooking });
});

//start server
app.listen(PORT, () => {
    console.log("Server is running at http://localhost:" + PORT);

});
