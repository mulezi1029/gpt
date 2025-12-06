/*
 * @Author: cy 1205766513@qq.com
 * @Date: 2025-12-06 21:27:50
 * @LastEditors: cy 1205766513@qq.com
 * @LastEditTime: 2025-12-06 22:36:21
 * @FilePath: \gpt\examples\wechat-withdrawal\backend\src\wechatClient.js
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
 */
import axios from "axios";
import qs from "qs";
export async function fetchWechatUserInfo(accessToken, openid) {
  const url = `https://api.weixin.qq.com/sns/userinfo?access_token=${accessToken}&openid=${openid}&lang=zh_CN`;
  const response = await axios.get(url);
  console.log(" fetchWechatUserInfo response", response.data);
  return response.data;
}
export function buildAuthorizeUrl({ appId, redirectUri, scope, state }) {
  const params = {
    appid: appId,
    redirect_uri: redirectUri,
    response_type: "code",
    scope,
    state,
  };
  const query = qs.stringify(params, { encode: true });
  return `https://open.weixin.qq.com/connect/oauth2/authorize?${query}#wechat_redirect`;
}

export function buildMockAuthorizeUrl({ redirectUri, state }) {
  const url = new URL(redirectUri);
  url.searchParams.set("code", "mock-code");
  url.searchParams.set("state", state);
  url.searchParams.set("mock", "1");
  return url.toString();
}

export async function exchangeCodeForToken({ appId, appSecret, code }) {
  const url = "https://api.weixin.qq.com/sns/oauth2/access_token";
  const params = {
    appid: appId,
    secret: appSecret,
    code,
    grant_type: "authorization_code",
  };
  const response = await axios.get(url, { params });
  console.log("first exchangeCodeForToken response", response.data);
  if (response.data.errcode) {
    throw new Error(
      `wechat error ${response.data.errcode}: ${response.data.errmsg}`
    );
  }
  return response.data;
}
