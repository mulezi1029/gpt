import crypto from "crypto";

const usersById = new Map();
const sessions = new Map();
const withdrawals = [];

function createUser(username) {
  const id = crypto.randomUUID();
  const user = {
    id,
    username,
    wechat: { isBound: false, openid: null, unionid: null },
    balance: 5000,
  };
  usersById.set(id, user);
  return user;
}

export function createOrLoadUser(username) {
  for (const user of usersById.values()) {
    if (user.username === username) {
      return user;
    }
  }
  return createUser(username);
}

export function getUserById(id) {
  return usersById.get(id) || null;
}

export function attachSession(sessionId, userId) {
  sessions.set(sessionId, userId);
}

export function resolveUserBySession(sessionId) {
  const userId = sessions.get(sessionId);
  return userId ? getUserById(userId) : null;
}

export function clearSession(sessionId) {
  sessions.delete(sessionId);
}

export function bindWechat(userId, { openid, unionid, ...wechatUserInfo }) {
  const user = getUserById(userId);
  if (!user) {
    throw new Error("user not found when binding wechat");
  }
  user.wechat = {
    isBound: true,
    openid,
    unionid: unionid || null,
    ...wechatUserInfo,
  };
  return user;
}

export function recordWithdrawal({ userId, amount, note }) {
  const user = getUserById(userId);
  if (!user) {
    throw new Error("cannot withdraw for missing user");
  }
  if (!user.wechat.isBound) {
    throw new Error("wechat not bound");
  }
  const tx = {
    id: crypto.randomUUID(),
    userId,
    amount,
    note,
    createdAt: new Date().toISOString(),
  };
  withdrawals.push(tx);
  user.balance -= amount;
  return tx;
}

export function getWithdrawalsForUser(userId) {
  return withdrawals.filter((tx) => tx.userId === userId);
}
