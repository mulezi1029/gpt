"use strict";

Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.buildAuthorizeUrl = buildAuthorizeUrl;
exports.buildMockAuthorizeUrl = buildMockAuthorizeUrl;
exports.exchangeCodeForToken = exchangeCodeForToken;

var _axios = _interopRequireDefault(require("axios"));

var _qs = _interopRequireDefault(require("qs"));

function _interopRequireDefault(obj) { return obj && obj.__esModule ? obj : { "default": obj }; }

/*
 * @Author: cy 1205766513@qq.com
 * @Date: 2025-12-06 21:27:50
 * @LastEditors: cy 1205766513@qq.com
 * @LastEditTime: 2025-12-06 22:27:42
 * @FilePath: \gpt\examples\wechat-withdrawal\backend\src\wechatClient.js
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
 */
function buildAuthorizeUrl(_ref) {
  var appId = _ref.appId,
      redirectUri = _ref.redirectUri,
      scope = _ref.scope,
      state = _ref.state;
  var params = {
    appid: appId,
    redirect_uri: redirectUri,
    response_type: "code",
    scope: scope,
    state: state
  };

  var query = _qs["default"].stringify(params, {
    encode: true
  });

  return "https://open.weixin.qq.com/connect/oauth2/authorize?".concat(query, "#wechat_redirect");
}

function buildMockAuthorizeUrl(_ref2) {
  var redirectUri = _ref2.redirectUri,
      state = _ref2.state;
  var url = new URL(redirectUri);
  url.searchParams.set("code", "mock-code");
  url.searchParams.set("state", state);
  url.searchParams.set("mock", "1");
  return url.toString();
}

function exchangeCodeForToken(_ref3) {
  var appId, appSecret, code, url, params, response;
  return regeneratorRuntime.async(function exchangeCodeForToken$(_context) {
    while (1) {
      switch (_context.prev = _context.next) {
        case 0:
          appId = _ref3.appId, appSecret = _ref3.appSecret, code = _ref3.code;
          url = "https://api.weixin.qq.com/sns/oauth2/access_token";
          params = {
            appid: appId,
            secret: appSecret,
            code: code,
            grant_type: "authorization_code"
          };
          _context.next = 5;
          return regeneratorRuntime.awrap(_axios["default"].get(url, {
            params: params
          }));

        case 5:
          response = _context.sent;
          console.log("first exchangeCodeForToken response", response.data);

          if (!response.data.errcode) {
            _context.next = 9;
            break;
          }

          throw new Error("wechat error ".concat(response.data.errcode, ": ").concat(response.data.errmsg));

        case 9:
          return _context.abrupt("return", response.data);

        case 10:
        case "end":
          return _context.stop();
      }
    }
  });
}