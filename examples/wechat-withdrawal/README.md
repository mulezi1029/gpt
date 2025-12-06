# WeChat Withdrawal Demo (Node + Vue 2)

This folder contains a minimal, fully separated example for the withdrawal + WeChat web authorization flow.

- **backend/**: Node.js + Express demo API that handles login, WeChat OAuth binding, and withdrawal submission (in-memory store).
- **frontend/**: Vue 2 single-page app that drives the login → bind WeChat → withdraw UI.

> 备注：后端默认开启 `USE_MOCK_WECHAT`（伪造 openid，无需真实 appId/appSecret 即可演示流程）。如果你要接入真实微信，请在启动前将环境变量 `USE_MOCK_WECHAT=false`，并提供合法的 `WECHAT_APP_ID`、`WECHAT_APP_SECRET`、`WECHAT_REDIRECT_URI`。

## How to run locally

1. **Start backend**
   ```bash
   cd backend
   npm install
   # update `src/config.js` with your real appId/appSecret/redirectUri
   npm run start
   ```
   The server listens on `http://localhost:3001` by default.

2. **Start frontend**
   ```bash
   cd frontend
   npm install
   npm run serve
   ```
   The dev server runs on `http://localhost:8080` and proxies `/api` and `/auth` to the backend.

3. **Demo flow**
   - Open `http://localhost:8080/#/withdraw` inside WeChat to experience the real OAuth redirect.
   - Log in with any username, trigger “发起微信网页授权” (which redirects to WeChat), then return to the page to submit a withdrawal.

> The backend uses in-memory storage for demo purposes only—no persistence or production hardening is included.
