"use strict";

Object.defineProperty(exports, "__esModule", {
  value: true
});
exports["default"] = void 0;

var _express = _interopRequireDefault(require("express"));

var _crypto = _interopRequireDefault(require("crypto"));

var _config = require("../config.js");

var _userStore = require("../services/userStore.js");

var _wechatClient = require("../wechatClient.js");

function _interopRequireDefault(obj) { return obj && obj.__esModule ? obj : { "default": obj }; }

var router = _express["default"].Router();

function createSessionId() {
  return _crypto["default"].randomBytes(16).toString("hex");
}

router.post("/login", function (req, res) {
  var username = req.body.username;

  if (!username) {
    return res.status(400).json({
      message: "username is required"
    });
  }

  var user = (0, _userStore.createOrLoadUser)(username);
  var sessionId = createSessionId();
  (0, _userStore.attachSession)(sessionId, user.id);
  res.cookie(_config.sessionConfig.cookieName, sessionId, {
    maxAge: _config.sessionConfig.maxAgeMs,
    httpOnly: true,
    sameSite: "lax",
    signed: true
  });
  res.json({
    message: "logged in",
    user: user
  });
});
router.post("/logout", function (req, res) {
  var sessionId = req.signedCookies[_config.sessionConfig.cookieName];

  if (sessionId) {
    (0, _userStore.clearSession)(sessionId);
    res.clearCookie(_config.sessionConfig.cookieName);
  }

  res.json({
    message: "logged out"
  });
});
router.get("/wechat/authorize", function (req, res) {
  var sessionId = req.signedCookies[_config.sessionConfig.cookieName];

  if (!sessionId) {
    return res.status(401).json({
      message: "login required before binding wechat"
    });
  }

  var url = _config.appConfig.wechat.useMock ? (0, _wechatClient.buildMockAuthorizeUrl)({
    redirectUri: _config.appConfig.wechat.redirectUri,
    state: sessionId
  }) : (0, _wechatClient.buildAuthorizeUrl)({
    appId: _config.appConfig.wechat.appId,
    redirectUri: _config.appConfig.wechat.redirectUri,
    scope: _config.appConfig.wechat.scope,
    state: sessionId
  });
  res.json({
    authorizeUrl: url
  });
});
router.get("/wechat/callback", function _callee(req, res) {
  var _req$query, code, state, error, mock, user, useMock, token;

  return regeneratorRuntime.async(function _callee$(_context) {
    while (1) {
      switch (_context.prev = _context.next) {
        case 0:
          console.log("wechat callback query", req.query);
          _req$query = req.query, code = _req$query.code, state = _req$query.state, error = _req$query.error, mock = _req$query.mock;

          if (!error) {
            _context.next = 4;
            break;
          }

          return _context.abrupt("return", res.redirect("".concat(_config.appConfig.clientBaseUrl, "/#/withdraw?wechatBind=denied")));

        case 4:
          if (!(!code || !state)) {
            _context.next = 6;
            break;
          }

          return _context.abrupt("return", res.status(400).json({
            message: "missing code or state"
          }));

        case 6:
          user = (0, _userStore.resolveUserBySession)(state);

          if (user) {
            _context.next = 9;
            break;
          }

          return _context.abrupt("return", res.redirect("".concat(_config.appConfig.clientBaseUrl, "/#/withdraw?wechatBind=sessionLost")));

        case 9:
          _context.prev = 9;
          useMock = mock === "1" || _config.appConfig.wechat.useMock;

          if (!useMock) {
            _context.next = 15;
            break;
          }

          _context.t0 = {
            openid: "mock-openid-".concat(state.slice(0, 6)),
            unionid: null
          };
          _context.next = 18;
          break;

        case 15:
          _context.next = 17;
          return regeneratorRuntime.awrap((0, _wechatClient.exchangeCodeForToken)({
            appId: _config.appConfig.wechat.appId,
            appSecret: _config.appConfig.wechat.appSecret,
            code: code
          }));

        case 17:
          _context.t0 = _context.sent;

        case 18:
          token = _context.t0;
          (0, _userStore.bindWechat)(user.id, {
            openid: token.openid,
            unionid: token.unionid
          });
          return _context.abrupt("return", res.redirect("".concat(_config.appConfig.clientBaseUrl, "/#/withdraw?wechatBind=success&openid=").concat(token.openid)));

        case 23:
          _context.prev = 23;
          _context.t1 = _context["catch"](9);
          console.error("wechat bind failed", _context.t1.message);
          return _context.abrupt("return", res.redirect("".concat(_config.appConfig.clientBaseUrl, "/#/withdraw?wechatBind=failed")));

        case 27:
        case "end":
          return _context.stop();
      }
    }
  }, null, null, [[9, 23]]);
});
var _default = router;
exports["default"] = _default;