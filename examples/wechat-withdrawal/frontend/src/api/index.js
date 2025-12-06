import http from './http';

export function login(username) {
  return http.post('/auth/login', { username }).then((resp) => resp.data);
}

export function logout() {
  return http.post('/auth/logout').then((resp) => resp.data);
}

export function fetchProfile() {
  return http.get('/api/me').then((resp) => resp.data);
}

export function requestWechatAuthorize() {
  return http.get('/auth/wechat/authorize').then((resp) => resp.data.authorizeUrl);
}

export function submitWithdraw(payload) {
  return http.post('/api/withdraw', payload).then((resp) => resp.data);
}
