# Bertie's Books

[![tests](https://github.com/Tomi419/gs-dwa-lab-3.1-master/actions/workflows/tests.yml/badge.svg)](https://github.com/Tomi419/gs-dwa-lab-3.1-master/actions/workflows/tests.yml)

A small bookshop web app built with Node.js, Express, EJS and MySQL. I built it in the Dynamic Web Applications module at Goldsmiths, starting from the course's lab 3.1 starter.

## What it does

| Page | Route | Notes |
| --- | --- | --- |
| Home, About | `/`, `/about` | |
| List books | `/list` | All books from the `books` table |
| Bargain books | `/bargainbooks` | Books under £20 |
| Search | `/search` then `/search-result?keyword=` | Partial, case-insensitive match on the name. The keyword is passed as a query placeholder, never pasted into the SQL. |
| Add a book | `/addbook` then `POST /bookadded` | Checks the name and price before inserting |
| Register | `/register` then `POST /registered` | |

All user input reaches the page through escaped EJS output (`<%= %>`). Database errors give a 500 page instead of crashing the request.

## Running it

1. Create the database, table, sample books and app user (edit the password in the file first):

   ```bash
   mysql -u root -p < create_db.sql
   ```

2. Install and start the app, passing the database password through the environment:

   ```bash
   npm install
   DB_PASSWORD=your-password npm start   # http://localhost:8000
   ```

   `DB_HOST`, `DB_USER`, `DB_NAME` and `PORT` can be set the same way. They default to `localhost`, `appuser`, `myBookshop` and `8000`.

## Tests

`routes/main.js` takes the database connection as a parameter, so the tests give it a fake one and call the route handlers directly. They need neither MySQL nor `npm install`:

```bash
npm test   # node --test tests/*.test.js
```

The tests cover:

- each page renders the right view
- the list and bargain queries
- the search uses a placeholder, including for an injection attempt
- a database error gives a 500 page
- adding a book validates the name and price
