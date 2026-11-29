// Route tests with a fake Express app and a fake database: no MySQL or npm
// install needed. Run with: node --test tests/
const { test } = require('node:test');
const assert = require('node:assert/strict');
const registerRoutes = require('../routes/main');

const shopData = { shopName: "Bertie's Books" };

function setup(dbResult = { err: null, rows: [] }) {
    const routes = {};
    const app = {
        get: (path, handler) => { routes[`GET ${path}`] = handler; },
        post: (path, handler) => { routes[`POST ${path}`] = handler; },
    };
    const queries = [];
    const db = {
        query: (sql, params, cb) => {
            queries.push({ sql, params });
            cb(dbResult.err, dbResult.rows);
        },
    };
    registerRoutes(app, shopData, db);

    const call = (route, req = {}) => {
        const res = { statusCode: 200 };
        res.status = (code) => { res.statusCode = code; return res; };
        res.render = (view, data) => { res.view = view; res.data = data; return res; };
        routes[route]({ query: {}, body: {}, ...req }, res);
        return res;
    };
    return { call, queries, routes };
}

test('static pages render with the shop name', () => {
    const { call } = setup();
    for (const [route, view] of [['GET /', 'index.ejs'], ['GET /about', 'about.ejs'], ['GET /addbook', 'addbook.ejs']]) {
        const res = call(route);
        assert.equal(res.view, view);
        assert.equal(res.data.shopName, "Bertie's Books");
    }
});

test('/list passes the books from the database to the view', () => {
    const books = [{ name: 'Animal Farm', price: 12.99 }];
    const { call, queries } = setup({ err: null, rows: books });
    const res = call('GET /list');
    assert.equal(queries[0].sql, 'SELECT * FROM books');
    assert.equal(res.view, 'list.ejs');
    assert.deepEqual(res.data.availableBooks, books);
});

test('/bargainbooks only asks for books under £20', () => {
    const { call, queries } = setup();
    call('GET /bargainbooks');
    assert.match(queries[0].sql, /price < 20/);
});

test('/search-result uses a placeholder, not the raw keyword, in the SQL', () => {
    const { call, queries } = setup();
    const res = call('GET /search-result', { query: { keyword: "x' OR 1=1 --" } });
    assert.equal(queries[0].sql, 'SELECT * FROM books WHERE name LIKE ?');
    assert.deepEqual(queries[0].params, ["%x' OR 1=1 --%"]);
    assert.equal(res.view, 'list.ejs');
});

test('a database error gives a 500 page instead of crashing', () => {
    const { call } = setup({ err: new Error('connection lost'), rows: undefined });
    const res = call('GET /list');
    assert.equal(res.statusCode, 500);
    assert.equal(res.view, 'error.ejs');
});

test('/bookadded inserts a valid book', () => {
    const { call, queries } = setup();
    const res = call('POST /bookadded', { body: { name: ' Dune ', price: '9.5' } });
    assert.deepEqual(queries[0].params, ['Dune', 9.5]);
    assert.match(res.data.message, /Dune, price £9\.50/);
});

test('/bookadded rejects a missing name or a bad price', () => {
    const { call, queries } = setup();
    assert.equal(call('POST /bookadded', { body: { name: '', price: '5' } }).statusCode, 400);
    assert.equal(call('POST /bookadded', { body: { name: 'Dune', price: '-1' } }).statusCode, 400);
    assert.equal(call('POST /bookadded', { body: { name: 'Dune', price: 'abc' } }).statusCode, 400);
    assert.equal(queries.length, 0);
});

test('/registered greets the user through a view (output is escaped by EJS)', () => {
    const { call } = setup();
    const res = call('POST /registered', { body: { first: 'Ada', last: 'Lovelace', email: 'ada@example.com' } });
    assert.equal(res.view, 'message.ejs');
    assert.match(res.data.message, /Ada Lovelace/);
});
