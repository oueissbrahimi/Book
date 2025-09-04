const express = require('express');
let books = require("./booksdb.js");
let isValid = require("./auth_users.js").isValid;
let users = require("./auth_users.js").users;
const public_users = express.Router();

function exist(a) {
    let usersa = users.filter((user)=>{
        return user.username === a ; 
    })
    if (usersa.length ===0) {
        return false
    }
    else {
        return true ; 
    }
}

// Register new user (you’ll implement later in Part C/D)
public_users.post("/register", (req,res) => {
  let username=req.body.username ; 
  let pass  = req.body.password ; 
  if (username && pass) {
    if (!exist(username)) {
      users.push({ username: username, password: pass });
     return res.status(200).json({ message: "User registered successfully" });
    }
    else{
     return res.status(401).send("this username already exist") ;    
    }

  }
  else {
   return res.status(401).send("Username or password missing ") ; 
  }
});

// Get the book list available in the shop (async/await)
public_users.get('/', async function (req, res) {
  try { 
    const allbooks = await new Promise((resolve) => {
      setTimeout(() => { resolve(books) }, 1000);
    });
    res.status(200).json({
      message: "These are all the books",
      books: allbooks
    });
  } 
  catch(err) {
    res.status(404).json({errmessage : "Error ! "})
  }
});

// Get book details based on ISBN (Promise)
public_users.get('/isbn/:isbn', (req, res) => {
  let iisbn = req.params.isbn;
  new Promise((resolve, reject) => { 
      let booksisbn = Object.values(books).filter((book) => book.isbn === iisbn);
      if (booksisbn.length > 0) {
        resolve(booksisbn); 
      } else {
        reject();    
      }
  })
  .then((ress) => { res.status(200).json(ress); })
  .catch(() => { res.status(404).send("No books found with this ISBN!"); });
});

// Get book details based on author (Promise)
public_users.get('/author/:author', (req, res) => {
  let aauthor = req.params.author;
  new Promise((resolve, reject) => {
    let booksau = Object.values(books).filter((book) => book.author === aauthor);
    if (booksau.length > 0) {
      resolve(booksau);
    } else {
      reject();
    }
  })
  .then((ress) => { res.status(200).json(ress); })
  .catch(() => { res.status(404).send("No books found with this author!"); });
});

// Get all books based on title (Promise)
public_users.get('/title/:title', (req, res) => {
  let tit = req.params.title;
  new Promise((resolve, reject) => {
    let bookstitle = Object.values(books).filter((book) => book.title === tit);
    if (bookstitle.length > 0) {
      resolve(bookstitle);
    } else {
      reject();
    }
  })
  .then((ress) => { res.status(200).json(ress); })
  .catch(() => { res.status(404).send("No books found with this title!"); });
});

// Get book review (simple sync route)
public_users.get('/review/:isbn', (req, res) => {
  let i = req.params.isbn; 
  let bookk = Object.values(books).find((b) => b.isbn === i);
  if (bookk) {
    res.status(200).json({
      message: "This is the reviews on the book with ISBN " + i,
      reviews: bookk.reviews
    }); 
  }
  else {
    res.status(400).send("The book with the ISBN " + i + " doesn’t exist"); 
  }
});

module.exports.general = public_users;
