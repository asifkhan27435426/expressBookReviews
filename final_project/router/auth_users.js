const express = require('express');
const jwt = require('jsonwebtoken');
let books = require("./booksdb.js");
const regd_users = express.Router();

let users = [];

// Check if username already exists in the users array
const isValid = (username) => {
  let userswithsamename = users.filter((user) => {
    return user.username === username;
  });
  return userswithsamename.length > 0;
};

// Check if username and password match a registered user
const authenticatedUser = (username, password) => {
  let validusers = users.filter((user) => {
    return (user.username === username && user.password === password);
  });
  return validusers.length > 0;
};

// Task 7: Only registered users can login
regd_users.post("/login", (req, res) => {
  const username = req.body.username;
  const password = req.body.password;

  if (!username || !password) {
    return res.status(404).json({ message: "Error logging in" });
  }

  if (authenticatedUser(username, password)) {
    let accessToken = jwt.sign({
      data: password
    }, 'access', { expiresIn: 60 * 60 });

    req.session.authorization = {
      accessToken, username
    };
    return res.status(200).send("User successfully logged in");
  } else {
    return res.status(208).json({ message: "Invalid Login. Check username and password" });
  }
});

// Task 8: Add or modify a book review
regd_users.put("/auth/review/:isbn", (req, res) => {
  const isbn = req.params.isbn;
  let filtered_book = books[isbn];

  if (filtered_book) {
    let review = req.query.review;
    let reviewer = req.session.authorization['username'];
    if (review) {
      filtered_book['reviews'][reviewer] = review;
      books[isbn] = filtered_book;
    }
    return res.send(`The review for the book with ISBN ${isbn} has been added/updated.`);
  } else {
    return res.status(404).send("Unable to find this ISBN!");
  }
});

// Task 9: Delete a book review
regd_users.delete("/auth/review/:isbn", (req, res) => {
  const isbn = req.params.isbn;
  let reviewer = req.session.authorization['username'];
  let filtered_book = books[isbn];

  if (filtered_book) {
    if (filtered_book['reviews'][reviewer]) {
      delete filtered_book['reviews'][reviewer];
      return res.send(`Reviews for the ISBN ${isbn} posted by the user ${reviewer} deleted.`);
    } else {
      return res.status(404).send("No review found for this user on this book.");
    }
  } else {
    return res.status(404).send("Unable to find this ISBN!");
  }
});

module.exports.authenticated = regd_users;
module.exports.isValid = isValid;
module.exports.users = users;