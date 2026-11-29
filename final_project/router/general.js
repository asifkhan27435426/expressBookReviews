const express = require('express');
const axios = require('axios');
let books = require("./booksdb.js");
let isValid = require("./auth_users.js").isValid;
let users = require("./auth_users.js").users;
const public_users = express.Router();

// Task 6: Register a new user
public_users.post("/register", (req, res) => {
  const username = req.body.username;
  const password = req.body.password;

  if (username && password) {
    if (!isValid(username)) {
      users.push({ "username": username, "password": password });
      return res.status(200).json({ message: "User successfully registered. Now you can login" });
    } else {
      return res.status(404).json({ message: "User already exists!" });
    }
  }
  return res.status(404).json({ message: "Unable to register user. Username and/or password not provided." });
});

// Helper route serving local books data for Axios requests
public_users.get('/booksdata', (req, res) => {
  res.json(books);
});

// Task 10: Get the book list available in the shop using async/await with Axios
public_users.get('/', async function (req, res) {
  try {
    const response = await axios.get('http://localhost:5000/booksdata');
    res.send(JSON.stringify(response.data, null, 4));
  } catch (error) {
    res.status(500).json({ message: "Error fetching book list", error: error.message });
  }
});

// Task 11: Get book details based on ISBN using async/await with Axios
public_users.get('/isbn/:isbn', async function (req, res) {
  const isbn = req.params.isbn;
  try {
    const response = await axios.get('http://localhost:5000/booksdata');
    const book = response.data[isbn];
    if (book) {
      res.send(book);
    } else {
      res.status(404).json({ message: "Book not found" });
    }
  } catch (error) {
    res.status(500).json({ message: "Error fetching book by ISBN", error: error.message });
  }
});

// Task 12: Get book details based on author using async/await with Axios
public_users.get('/author/:author', async function (req, res) {
  const author = req.params.author;
  try {
    const response = await axios.get('http://localhost:5000/booksdata');
    const allBooks = response.data;
    let booksbyauthor = [];
    let isbns = Object.keys(allBooks);

    isbns.forEach((isbn) => {
      if (allBooks[isbn]["author"] === author) {
        booksbyauthor.push({
          "isbn": isbn,
          "title": allBooks[isbn]["title"],
          "reviews": allBooks[isbn]["reviews"]
        });
      }
    });

    res.send(JSON.stringify({ booksbyauthor }, null, 4));
  } catch (error) {
    res.status(500).json({ message: "Error fetching books by author", error: error.message });
  }
});

// Task 13: Get all books based on title using async/await with Axios
public_users.get('/title/:title', async function (req, res) {
  const title = req.params.title;
  try {
    const response = await axios.get('http://localhost:5000/booksdata');
    const allBooks = response.data;
    let booksbytitle = [];
    let isbns = Object.keys(allBooks);

    isbns.forEach((isbn) => {
      if (allBooks[isbn]["title"] === title) {
        booksbytitle.push({
          "isbn": isbn,
          "author": allBooks[isbn]["author"],
          "reviews": allBooks[isbn]["reviews"]
        });
      }
    });

    res.send(JSON.stringify({ booksbytitle }, null, 4));
  } catch (error) {
    res.status(500).json({ message: "Error fetching books by title", error: error.message });
  }
});

// Task 5: Get book review
public_users.get('/review/:isbn', function (req, res) {
  const isbn = req.params.isbn;
  res.send(books[isbn]["reviews"]);
});

module.exports.general = public_users;