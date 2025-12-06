"use strict";

Object.defineProperty(exports, "__esModule", {
  value: true
});
exports["default"] = void 0;

var _express = _interopRequireDefault(require("express"));

var _userStore = require("../services/userStore.js");

function _interopRequireDefault(obj) { return obj && obj.__esModule ? obj : { "default": obj }; }

var router = _express["default"].Router();

router.get('/me', function (req, res) {
  if (!req.user) {
    return res.status(401).json({
      message: 'not authenticated'
    });
  }

  res.json({
    id: req.user.id,
    username: req.user.username,
    balance: req.user.balance,
    wechat: req.user.wechat,
    withdrawals: (0, _userStore.getWithdrawalsForUser)(req.user.id)
  });
});
router.post('/withdraw', function (req, res) {
  if (!req.user) {
    return res.status(401).json({
      message: 'not authenticated'
    });
  }

  var _req$body = req.body,
      amount = _req$body.amount,
      note = _req$body.note;
  var parsedAmount = Number(amount);

  if (!parsedAmount || parsedAmount <= 0) {
    return res.status(400).json({
      message: 'invalid amount'
    });
  }

  if (!req.user.wechat.isBound) {
    return res.status(400).json({
      message: 'wechat not bound'
    });
  }

  var tx = (0, _userStore.recordWithdrawal)({
    userId: req.user.id,
    amount: parsedAmount,
    note: note || ''
  });
  res.json({
    message: 'withdrawal requested',
    transaction: tx
  });
});
var _default = router;
exports["default"] = _default;