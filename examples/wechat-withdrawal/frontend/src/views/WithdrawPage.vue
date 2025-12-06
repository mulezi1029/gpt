<template>
  <div class="page">
    <login-status :user="profile" />

    <section class="card">
      <header class="card__header">1. 登录</header>
      <div class="card__body">
        <label class="field">
          <span>用户名：</span>
          <input v-model="username" placeholder="随便输入一个名字用于演示" />
        </label>
        <button @click="handleLogin" :disabled="loading.login">
          {{ loading.login ? "登录中…" : "登录并刷新状态" }}
        </button>
        <button class="ghost" @click="handleLogout" :disabled="loading.logout">
          退出登录
        </button>
      </div>
    </section>

    <section class="card">
      <header class="card__header">2. 微信绑定</header>
      <div class="card__body">
        <p>
          若未绑定微信，请先触发网页授权。授权后将跳回本页面并更新绑定状态。
        </p>
        <button @click="startWechatAuth" :disabled="loading.auth || !profile">
          {{ loading.auth ? "跳转中…" : "发起微信网页授权" }}
        </button>
        <p v-if="wechatBindResult" class="hint">
          最近一次绑定结果：{{ wechatBindResult }}
        </p>
        <p v-if="profile && profile.wechat.nickname" class="hint">
          当前绑定微信：{{ profile.wechat.nickname }}
        </p>
        <p v-if="profile && profile.wechat.headimgurl">
          <img :src="profile.wechat.headimgurl" alt="" />
        </p>
      </div>
    </section>

    <section class="card">
      <header class="card__header">3. 发起提现</header>
      <div class="card__body">
        <label class="field">
          <span>提现金额：</span>
          <input v-model.number="withdrawAmount" type="number" min="1" />
        </label>
        <label class="field">
          <span>备注：</span>
          <input v-model="withdrawNote" placeholder="可选" />
        </label>
        <button
          @click="submitWithdraw"
          :disabled="loading.withdraw || !profile"
        >
          {{ loading.withdraw ? "提交中…" : "提交提现" }}
        </button>
        <p v-if="messages.success" class="hint success">
          {{ messages.success }}
        </p>
        <p v-if="messages.error" class="hint error">{{ messages.error }}</p>
      </div>
    </section>
  </div>
</template>

<script>
import LoginStatus from "../components/LoginStatus.vue";
import {
  fetchProfile,
  login,
  logout,
  requestWechatAuthorize,
  submitWithdraw,
} from "../api";

export default {
  name: "WithdrawPage",
  components: { LoginStatus },
  data() {
    return {
      profile: null,
      username: "",
      withdrawAmount: 100,
      withdrawNote: "",
      loading: {
        login: false,
        logout: false,
        auth: false,
        withdraw: false,
      },
      messages: {
        success: "",
        error: "",
      },
      wechatBindResult: "",
    };
  },
  created() {
    this.bootstrap();
    const params = new URLSearchParams(
      window.location.hash.split("?")[1] || ""
    );
    const result = params.get("wechatBind");
    if (result) {
      this.wechatBindResult = result;
    }
  },
  methods: {
    async bootstrap() {
      try {
        this.profile = await fetchProfile();
        console.log("Fetched profile:", this.profile);
      } catch (err) {
        this.profile = null;
      }
    },
    async handleLogin() {
      if (!this.username) {
        this.messages.error = "请填写用户名";
        return;
      }
      this.loading.login = true;
      this.messages = { success: "", error: "" };
      try {
        await login(this.username);
        await this.bootstrap();
      } catch (err) {
        this.messages.error = err.message;
      } finally {
        this.loading.login = false;
      }
    },
    async handleLogout() {
      this.loading.logout = true;
      this.messages = { success: "", error: "" };
      try {
        await logout();
        this.profile = null;
      } catch (err) {
        this.messages.error = err.message;
      } finally {
        this.loading.logout = false;
      }
    },
    async startWechatAuth() {
      if (!this.profile) {
        this.messages.error = "请先登录";
        return;
      }
      this.loading.auth = true;
      this.messages = { success: "", error: "" };
      try {
        const url = await requestWechatAuthorize();
        window.location.href = url;
      } catch (err) {
        this.messages.error = err.message;
      } finally {
        this.loading.auth = false;
      }
    },
    async submitWithdraw() {
      this.loading.withdraw = true;
      this.messages = { success: "", error: "" };
      try {
        const resp = await submitWithdraw({
          amount: this.withdrawAmount,
          note: this.withdrawNote,
        });
        this.messages.success = `提现提交成功，交易号：${resp.transaction.id}`;
        await this.bootstrap();
      } catch (err) {
        this.messages.error = err.message;
      } finally {
        this.loading.withdraw = false;
      }
    },
  },
};
</script>

<style scoped>
.page {
  max-width: 820px;
  margin: 0 auto;
}
.card {
  background: #fff;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  padding: 16px;
  margin-bottom: 16px;
}
.card__header {
  font-weight: 700;
  margin-bottom: 12px;
}
.card__body {
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.field {
  display: flex;
  align-items: center;
  gap: 8px;
}
input {
  flex: 1;
  padding: 8px 10px;
  border: 1px solid #dcdfe6;
  border-radius: 4px;
}
button {
  width: fit-content;
  padding: 8px 12px;
  border: none;
  background: #1aad19;
  color: #fff;
  border-radius: 4px;
  cursor: pointer;
}
button.ghost {
  background: transparent;
  color: #1f2d3d;
  border: 1px solid #dcdfe6;
}
button:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}
.hint {
  font-size: 13px;
  color: #909399;
}
.hint.success {
  color: #1aad19;
}
.hint.error {
  color: #f56c6c;
}
</style>
