import express from 'express';
import { recordWithdrawal, getWithdrawalsForUser } from '../services/userStore.js';

const router = express.Router();

router.get('/me', (req, res) => {
  if (!req.user) {
    return res.status(401).json({ message: 'not authenticated' });
  }
  res.json({
    id: req.user.id,
    username: req.user.username,
    balance: req.user.balance,
    wechat: req.user.wechat,
    withdrawals: getWithdrawalsForUser(req.user.id)
  });
});

router.post('/withdraw', (req, res) => {
  if (!req.user) {
    return res.status(401).json({ message: 'not authenticated' });
  }
  const { amount, note } = req.body;
  const parsedAmount = Number(amount);
  if (!parsedAmount || parsedAmount <= 0) {
    return res.status(400).json({ message: 'invalid amount' });
  }
  if (!req.user.wechat.isBound) {
    return res.status(400).json({ message: 'wechat not bound' });
  }
  const tx = recordWithdrawal({ userId: req.user.id, amount: parsedAmount, note: note || '' });
  res.json({ message: 'withdrawal requested', transaction: tx });
});

export default router;
