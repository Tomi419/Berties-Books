// All routes for the bookshop. The database is passed in so the routes can be
// tested with a fake; index.js passes the real MySQL connection.
module.exports = function (app, shopData, db = global.db) {
    const page = (extra) => Object.assign({}, shopData, extra);

    // Runs a query and renders the book list, or a 500 page on error.
    const renderBooks = (res, heading, sql, params) => {
        db.query(sql, params, (err, books) => {
            if (err) {
                console.error(err.message);
                return res.status(500).render('error.ejs', page({ message: 'Could not load books.' }));
            }
            res.render('list.ejs', page({ heading, availableBooks: books }));
        });
    };

    app.get('/', (req, res) => res.render('index.ejs', shopData));
    app.get('/about', (req, res) => res.render('about.ejs', shopData));
    app.get('/search', (req, res) => res.render('search.ejs', shopData));
    app.get('/register', (req, res) => res.render('register.ejs', shopData));
    app.get('/addbook', (req, res) => res.render('addbook.ejs', shopData));

    app.get('/list', (req, res) => {
        renderBooks(res, 'Here are the books that we sell:', 'SELECT * FROM books', []);
    });

    app.get('/bargainbooks', (req, res) => {
        renderBooks(res, 'Bargain books (under £20):', 'SELECT * FROM books WHERE price < 20', []);
    });

    app.get('/search-result', (req, res) => {
        const keyword = String(req.query.keyword || '').trim();
        // Placeholders keep the keyword out of the SQL text.
        renderBooks(res, `Books matching "${keyword}":`, 'SELECT * FROM books WHERE name LIKE ?', [`%${keyword}%`]);
    });

    app.post('/registered', (req, res) => {
        const { first, last, email } = req.body;
        res.render('message.ejs', page({
            message: `Hello ${first} ${last}, you are now registered! We will send an email to you at ${email}.`,
        }));
    });

    app.post('/bookadded', (req, res) => {
        const name = String(req.body.name || '').trim();
        const price = Number(req.body.price);
        if (!name || !Number.isFinite(price) || price < 0) {
            return res.status(400).render('message.ejs', page({ message: 'Please give a book name and a price of 0 or more.' }));
        }
        db.query('INSERT INTO books (name, price) VALUES (?, ?)', [name, price], (err) => {
            if (err) {
                console.error(err.message);
                return res.status(500).render('error.ejs', page({ message: 'Could not add the book.' }));
            }
            res.render('message.ejs', page({ message: `This book is added to the database: ${name}, price £${price.toFixed(2)}.` }));
        });
    });
};
