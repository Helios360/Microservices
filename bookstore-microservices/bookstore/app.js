var createError = require('http-errors');
var express = require('express');
var path = require('path');
var cookieParser = require('cookie-parser');
var logger = require('morgan');
var methodOverride = require('method-override');

var indexRouter = require('./routes/index');
var booksRouter = require('./routes/books');
var ordersRouter = require('./routes/orders');
var paymentsRouter = require('./routes/payments');

var app = express();

// Configuration du moteur de vues EJS
app.set('views', path.join(__dirname, 'views'));
app.set('view engine', 'ejs');

app.use(logger('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(cookieParser());
// Permet d'utiliser les méthodes PUT / PATCH / DELETE depuis un <form> HTML
// grâce au champ caché _method (les formulaires ne gèrent que GET/POST).
app.use(methodOverride('_method'));
app.use(express.static(path.join(__dirname, 'public')));

// Routes de l'application
app.use('/', indexRouter);
app.use('/books', booksRouter);
app.use('/orders', ordersRouter);
app.use('/payments', paymentsRouter);

// Erreur 404 -> gestionnaire d'erreurs
app.use(function(req, res, next) {
  next(createError(404));
});

// Gestionnaire d'erreurs
app.use(function(err, req, res, next) {
  res.locals.message = err.message;
  res.locals.error = req.app.get('env') === 'development' ? err : {};

  res.status(err.status || 500);
  res.render('error');
});

module.exports = app;
