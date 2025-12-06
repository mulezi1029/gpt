"use strict";

Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.sessionConfig = exports.appConfig = void 0;
var appConfig = {
  port: process.env.PORT || 3001,
  clientBaseUrl: process.env.CLIENT_BASE_URL || "http://localhost:8080",
  wechat: {
    appId: process.env.WECHAT_APP_ID || "wx750c5bd6f4613e37",
    appSecret: process.env.WECHAT_APP_SECRET || "ae0a7ba439d8c3de8c888a4538ff20b3",
    scope: process.env.WECHAT_SCOPE || "snsapi_userinfo",
    redirectUri: process.env.WECHAT_REDIRECT_URI || "http://stromal-argelia-opulently.ngrok-free.dev/auth/wechat/callback",

    /**
     * To make the demo runnable without a real WeChat appId/appSecret, the backend can
     * short-circuit the OAuth call and generate a fake openid. Set USE_MOCK_WECHAT=false
     * when testing against the real WeChat service.
     */
    useMock: false
  }
};
exports.appConfig = appConfig;
var sessionConfig = {
  cookieName: "demo_session",
  secret: process.env.SESSION_SECRET || "change-me",
  maxAgeMs: 7 * 24 * 60 * 60 * 1000
};
exports.sessionConfig = sessionConfig;