import axios from 'axios';
import qs from 'qs';

export function buildAuthorizeUrl({ appId, redirectUri, scope, state }) {
  const params = {
    appid: appId,
    redirect_uri: redirectUri,
    response_type: 'code',
    scope,
    state
  };
  const query = qs.stringify(params, { encode: true });
  return `https://open.weixin.qq.com/connect/oauth2/authorize?${query}#wechat_redirect`;
}

export function buildMockAuthorizeUrl({ redirectUri, state }) {
  const url = new URL(redirectUri);
  url.searchParams.set('code', 'mock-code');
  url.searchParams.set('state', state);
  url.searchParams.set('mock', '1');
  return url.toString();
}

export async function exchangeCodeForToken({ appId, appSecret, code }) {
  const url = 'https://api.weixin.qq.com/sns/oauth2/access_token';
  const params = {
    appid: appId,
    secret: appSecret,
    code,
    grant_type: 'authorization_code'
  };
  const response = await axios.get(url, { params });
  if (response.data.errcode) {
    throw new Error(`wechat error ${response.data.errcode}: ${response.data.errmsg}`);
  }
  return response.data;
}
