"use strict";

var _express = _interopRequireDefault(require("express"));

var _morgan = _interopRequireDefault(require("morgan"));

var _cookieParser = _interopRequireDefault(require("cookie-parser"));

var _config = require("./config.js");

var _auth = _interopRequireDefault(require("./routes/auth.js"));

var _api = _interopRequireDefault(require("./routes/api.js"));

var _userStore = require("./services/userStore.js");

function _interopRequireDefault(obj) { return obj && obj.__esModule ? obj : { "default": obj }; }

var app = (0, _express["default"])();
app.use((0, _morgan["default"])('dev'));
app.use(_express["default"].json());
app.use((0, _cookieParser["default"])(_config.sessionConfig.secret));
app.use(function (req, _res, next) {
  var sessionId = req.signedCookies[_config.sessionConfig.cookieName];

  if (sessionId) {
    req.user = (0, _userStore.resolveUserBySession)(sessionId);
  }

  next();
});
app.get('/health', function (_req, res) {
  res.json({
    status: 'ok',
    time: new Date().toISOString()
  });
});
app.use('/auth', _auth["default"]);
app.use('/api', _api["default"]);
app.use(function (req, res) {
  res.status(404).json({
    message: 'not found'
  });
});
app.use(function (err, _req, res, _next) {
  console.error('unhandled error', err);
  res.status(500).json({
    message: 'internal error'
  });
});
app.listen(_config.appConfig.port, function () {
  console.log("Backend listening on port ".concat(_config.appConfig.port));
});