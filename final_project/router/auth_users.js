const express = require('express');
const jwt = require('jsonwebtoken');
let books = require("./booksdb.js");
const regd_users = express.Router();

let users = [];

const isValid = (username) => {
  return users.some(u => u.username === username);
};


const authenticatedUser = (username, password) => {
  return users.some(u => u.username === username && u.password === password);
};



//only registered users can login
regd_users.post("/login", (req,res) => {
  const username = req.body.username;
  const password = req.body.password;

  if (!username || !password) {
    return res.status(400).send("Username or password missing");
  }

  if (authenticatedUser(username, password)) {
    const token = jwt.sign({ username }, "secret$£", { expiresIn: 60*60 });
    req.session.authorization = { accessToken: token , 
                username: username,   
      };
    return res.status(200).send("User logged in successfully");
  } else {
    return res.status(401).send("Wrong password or username not registered");
  }
});


// Add/modify a book review
regd_users.put("/auth/review/:isbn", (req, res) => {
    const isbn = req.params.isbn;
    const book = books[isbn];

    if (!book) {
        return res.status(404).send("Book not found");
    }

    const reviewText = req.query.review;
    if (!reviewText) {
        return res.status(400).send("Review is missing in query");
    }

 let username;
  if (req.session.authorization) {
    username = req.session.authorization.username;
 }   else {
    username = null; // user not logged in
  }
    if (!username) {
        return res.status(401).send("User not logged in");
    }

    if (!book.reviews) {
        book.reviews = {};
    }

    book.reviews[username] = reviewText;

    return res.status(200).json({
        message: `Review for ISBN ${isbn} added/updated successfully`,
        reviews: book.reviews
    });
});

//delete review 

regd_users.delete("/auth/review/:isbn", (req, res) => {
    const isbn = req.params.isbn;
    const book = books[isbn];

    if (!book) {
        return res.status(404).send("Book not found");
    }

    // Check if user is logged in
    const username = req.session.authorization ? req.session.authorization.username : null;
    if (!username) {
        return res.status(401).send("User not logged in");
    }

    // Check if the user has a review for this book
    if (!book.reviews || !book.reviews[username]) {
        return res.status(404).send("No review found by this user for this book");
    }

    // Delete the review
    delete book.reviews[username];

    return res.status(200).json({
        message: `Review for ISBN ${isbn} by ${username} deleted successfully`,
        reviews: book.reviews
    });
});




module.exports.authenticated = regd_users;
module.exports.isValid = isValid;
module.exports.users = users;
