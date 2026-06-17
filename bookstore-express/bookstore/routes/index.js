var express = require('express');
var router = express.Router();

/* GET page d'accueil : redirige vers la liste des livres. */
router.get('/', function(req, res, next) {
  res.redirect('/books');
});

module.exports = router;
