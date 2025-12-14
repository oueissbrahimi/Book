const express = require('express');
const jwt = require('jsonwebtoken');
const session = require('express-session');
const customer_routes = require('./router/auth_users.js').authenticated;
const genl_routes = require('./router/general.js').general;

const app = express();
///lqqqqqweoifhwefoujwf
app.use(express.json());

// Apply session globally
app.use(session({
  secret: "fingerprint_customer",
  resave: true,
  saveUninitialized: true
}));

// Auth middleware for protected routes
app.use("/customer/auth/*", function auth(req, res, next) {
  if (req.session.authorization) {
    let token = req.session.authorization.accessToken; // check your session storage
    jwt.verify(token, "secret$£", (err, payload) => {
      if (!err) {
        req.user = payload; // optional: store decoded token
        next();
      } else {
        res.status(403).send("Invalid token or user mismatch");
      }
    });
  } else {
    res.status(401).send("User not authenticated");
  }
});

const PORT = 5000;

// Routes
app.use("/customer", customer_routes);
app.use("/", genl_routes);

app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
