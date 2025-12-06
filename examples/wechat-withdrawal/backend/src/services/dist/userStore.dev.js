"use strict";

Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.createOrLoadUser = createOrLoadUser;
exports.getUserById = getUserById;
exports.attachSession = attachSession;
exports.resolveUserBySession = resolveUserBySession;
exports.clearSession = clearSession;
exports.bindWechat = bindWechat;
exports.recordWithdrawal = recordWithdrawal;
exports.getWithdrawalsForUser = getWithdrawalsForUser;

var _crypto = _interopRequireDefault(require("crypto"));

function _interopRequireDefault(obj) { return obj && obj.__esModule ? obj : { "default": obj }; }

var usersById = new Map();
var sessions = new Map();
var withdrawals = [];

function createUser(username) {
  var id = _crypto["default"].randomUUID();

  var user = {
    id: id,
    username: username,
    wechat: {
      isBound: false,
      openid: null,
      unionid: null
    },
    balance: 5000
  };
  usersById.set(id, user);
  return user;
}

function createOrLoadUser(username) {
  var _iteratorNormalCompletion = true;
  var _didIteratorError = false;
  var _iteratorError = undefined;

  try {
    for (var _iterator = usersById.values()[Symbol.iterator](), _step; !(_iteratorNormalCompletion = (_step = _iterator.next()).done); _iteratorNormalCompletion = true) {
      var user = _step.value;

      if (user.username === username) {
        return user;
      }
    }
  } catch (err) {
    _didIteratorError = true;
    _iteratorError = err;
  } finally {
    try {
      if (!_iteratorNormalCompletion && _iterator["return"] != null) {
        _iterator["return"]();
      }
    } finally {
      if (_didIteratorError) {
        throw _iteratorError;
      }
    }
  }

  return createUser(username);
}

function getUserById(id) {
  return usersById.get(id) || null;
}

function attachSession(sessionId, userId) {
  sessions.set(sessionId, userId);
}

function resolveUserBySession(sessionId) {
  var userId = sessions.get(sessionId);
  return userId ? getUserById(userId) : null;
}

function clearSession(sessionId) {
  sessions["delete"](sessionId);
}

function bindWechat(userId, _ref) {
  var openid = _ref.openid,
      unionid = _ref.unionid;
  var user = getUserById(userId);

  if (!user) {
    throw new Error('user not found when binding wechat');
  }

  user.wechat = {
    isBound: true,
    openid: openid,
    unionid: unionid || null
  };
  return user;
}

function recordWithdrawal(_ref2) {
  var userId = _ref2.userId,
      amount = _ref2.amount,
      note = _ref2.note;
  var user = getUserById(userId);

  if (!user) {
    throw new Error('cannot withdraw for missing user');
  }

  if (!user.wechat.isBound) {
    throw new Error('wechat not bound');
  }

  var tx = {
    id: _crypto["default"].randomUUID(),
    userId: userId,
    amount: amount,
    note: note,
    createdAt: new Date().toISOString()
  };
  withdrawals.push(tx);
  user.balance -= amount;
  return tx;
}

function getWithdrawalsForUser(userId) {
  return withdrawals.filter(function (tx) {
    return tx.userId === userId;
  });
}