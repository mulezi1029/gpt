import express from "express";
import crypto from "crypto";
import { appConfig, sessionConfig } from "../config.js";
import {
  attachSession,
  bindWechat,
  clearSession,
  createOrLoadUser,
  resolveUserBySession,
} from "../services/userStore.js";
import {
  buildAuthorizeUrl,
  buildMockAuthorizeUrl,
  exchangeCodeForToken,
  fetchWechatUserInfo,
} from "../wechatClient.js";

const router = express.Router();

function createSessionId() {
  return crypto.randomBytes(16).toString("hex");
}

router.post("/login", (req, res) => {
  const { username } = req.body;
  if (!username) {
    return res.status(400).json({ message: "username is required" });
  }
  const user = createOrLoadUser(username);
  const sessionId = createSessionId();
  attachSession(sessionId, user.id);
  res.cookie(sessionConfig.cookieName, sessionId, {
    maxAge: sessionConfig.maxAgeMs,
    httpOnly: true,
    sameSite: "lax",
    signed: true,
  });
  res.json({ message: "logged in", user });
});

router.post("/logout", (req, res) => {
  const sessionId = req.signedCookies[sessionConfig.cookieName];
  if (sessionId) {
    clearSession(sessionId);
    res.clearCookie(sessionConfig.cookieName);
  }
  res.json({ message: "logged out" });
});

router.get("/wechat/authorize", (req, res) => {
  const sessionId = req.signedCookies[sessionConfig.cookieName];
  if (!sessionId) {
    return res
      .status(401)
      .json({ message: "login required before binding wechat" });
  }
  const url = appConfig.wechat.useMock
    ? buildMockAuthorizeUrl({
        redirectUri: appConfig.wechat.redirectUri,
        state: sessionId,
      })
    : buildAuthorizeUrl({
        appId: appConfig.wechat.appId,
        redirectUri: appConfig.wechat.redirectUri,
        scope: appConfig.wechat.scope,
        state: sessionId,
      });
  res.json({ authorizeUrl: url });
});

router.get("/wechat/callback", async (req, res) => {
  console.log("wechat callback query", req.query);
  const { code, state, error, mock } = req.query;
  if (error) {
    return res.redirect(
      `${appConfig.clientBaseUrl}/#/withdraw?wechatBind=denied`
    );
  }
  if (!code || !state) {
    return res.status(400).json({ message: "missing code or state" });
  }
  const user = resolveUserBySession(state);
  if (!user) {
    return res.redirect(
      `${appConfig.clientBaseUrl}/#/withdraw?wechatBind=sessionLost`
    );
  }

  try {
    const useMock = mock === "1" || appConfig.wechat.useMock;
    const token = useMock
      ? {
          openid: `mock-openid-${state.slice(0, 6)}`,
          unionid: null,
          access_token: "mock-access-token",
        }
      : await exchangeCodeForToken({
          appId: appConfig.wechat.appId,
          appSecret: appConfig.wechat.appSecret,
          code,
        });

    const wechatUserInfo = useMock
      ? { nickname: "Mock User", headimgurl: "mock-avatar-url" }
      : await fetchWechatUserInfo(token.access_token, token.openid);

    bindWechat(user.id, {
      openid: token.openid,
      unionid: token.unionid,
      ...wechatUserInfo,
    });
    return res.redirect(
      `${appConfig.clientBaseUrl}/#/withdraw?wechatBind=success&openid=${token.openid}`
    );
  } catch (err) {
    console.error("wechat bind failed", err.message);
    return res.redirect(
      `${appConfig.clientBaseUrl}/#/withdraw?wechatBind=failed`
    );
  }
});

export default router;
