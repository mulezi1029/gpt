export const appConfig = {
  port: process.env.PORT || 3001,
  clientBaseUrl: process.env.CLIENT_BASE_URL || 'http://localhost:8080',
  wechat: {
    appId: process.env.WECHAT_APP_ID || 'your-app-id',
    appSecret: process.env.WECHAT_APP_SECRET || 'your-app-secret',
    scope: process.env.WECHAT_SCOPE || 'snsapi_userinfo',
    redirectUri: process.env.WECHAT_REDIRECT_URI || 'http://localhost:3001/auth/wechat/callback',
    /**
     * To make the demo runnable without a real WeChat appId/appSecret, the backend can
     * short-circuit the OAuth call and generate a fake openid. Set USE_MOCK_WECHAT=false
     * when testing against the real WeChat service.
     */
    useMock: process.env.USE_MOCK_WECHAT !== 'false'
  }
};

export const sessionConfig = {
  cookieName: 'demo_session',
  secret: process.env.SESSION_SECRET || 'change-me',
  maxAgeMs: 7 * 24 * 60 * 60 * 1000
};
