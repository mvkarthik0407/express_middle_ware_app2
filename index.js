const express = require("express");
const { MongoClient } = require("mongodb");
const { v4: uuidv4 } = require("uuid");
const cors = require("cors");
const path = require("path");

const app = express();
app.use(cors());
const PORT = 3000;
const URI = "mongodb://localhost:27017/";

let db;

// MongoDB connection (optional - continues without MongoDB if it fails)
MongoClient.connect(URI)
  .then(client => {
    db = client.db("express_application");
    console.log("MongoDB Connected"); 
  })
  .catch(err => {
    console.log("MongoDB not connected (continuing without DB):", err.message);
  });

// Middleware: log time, validate API key, add requestId
app.use((req, res, next) => {
  const requestTime = new Date().toISOString();
  const apiKey = req.headers["x-api-key"];

  // Optional: Comment out the API key check for testing
  // if (!apiKey) {
  //   return res.status(401).json({ error: "API key missing" });
  // }

  req.requestId = uuidv4();

  console.log(`Time: ${requestTime}, RequestID: ${req.requestId}`);

  // Store log in MongoDB (only if connected)
  if (db) {
    db.collection("application").insertOne({
      requestId: req.requestId,
      time: requestTime,
      method: req.method,
      url: req.url
    }).catch(err => console.log("DB insert error:", err.message));
  }

  next();
});

// Serve the test.html page at root
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "test.html"));
});

// Test routes
app.get("/test1", (req, res) => {
  res.json({ message: "Test 1 success", requestId: req.requestId });
});

app.get("/test2", (req, res) => {
  res.json({ message: "Test 2 success", requestId: req.requestId });
});

app.get("/test3", (req, res) => {
  res.json({ message: "Test 3 success", requestId: req.requestId });
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
