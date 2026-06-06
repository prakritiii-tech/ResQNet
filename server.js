console.log("1. Server File Started");

const express = require("express");
console.log("2. Express Loaded");

const cors = require("cors");
console.log("3. Cors Loaded");

const dotenv = require("dotenv");
console.log("4. Dotenv Loaded");

const http = require("http");
console.log("5. HTTP Loaded");

const { Server } = require("socket.io");
console.log("6. Socket Loaded");

const connectDB = require("./config/db");
console.log("7. DB File Loaded");

dotenv.config();
console.log("8. ENV Loaded");

connectDB();
console.log("9. DB Function Called");

const app = express();
console.log("10. App Created");

const server = http.createServer(app);
console.log("11. Server Created");

const io = new Server(server, {
  cors: {
    origin: "*",
  },
});

console.log("12. Socket Server Created");

app.use(cors());

app.use(express.json());

/* =========================
   STATIC IMAGE FOLDER
========================= */

app.use(
  "/uploads",
  express.static("uploads")
);

console.log("13. Middleware Added");

/* =========================
   ROUTES
========================= */

app.use(
  "/api/auth",
  require("./routes/authRoutes")
);

app.use(
  "/api/reports",
  require("./routes/reportRoutes")
);

app.use(
  "/api/hospitals",
  require("./routes/hospitalRoutes")
);


app.get("/", (req, res) => {
  res.send("ResQNet API Running");
});
io.on("connection", (socket) => {

  console.log("User Connected:", socket.id);

  socket.on("newReport", (data) => {

    console.log("New Accident:", data);

    io.emit("receiveReport", data);

  });

});

const PORT = process.env.PORT || 9999;

server.listen(PORT, () => {
  console.log(`14. Server Running on ${PORT}`);
});