<template>
  <section class="card">
    <header class="card__header">登录状态</header>
    <div class="card__body" v-if="user">
      <p><strong>用户：</strong>{{ user.username }} (ID: {{ user.id }})</p>
      <p><strong>余额：</strong>{{ user.balance }} 元</p>
      <p>
        <strong>微信绑定：</strong>
        <span v-if="user.wechat.isBound">已绑定 (openid: {{ user.wechat.openid }})</span>
        <span v-else>未绑定</span>
      </p>
      <ul v-if="user.withdrawals && user.withdrawals.length" class="card__list">
        <li v-for="item in user.withdrawals" :key="item.id">
          {{ item.createdAt }} 提现金额: {{ item.amount }} 元 ({{ item.note || '无备注' }})
        </li>
      </ul>
    </div>
    <div v-else class="card__body">请先登录。</div>
  </section>
</template>

<script>
export default {
  name: 'LoginStatus',
  props: {
    user: {
      type: Object,
      required: false,
      default: null
    }
  }
};
</script>

<style scoped>
.card {
  background: #fff;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  padding: 16px;
  margin-bottom: 16px;
}
.card__header {
  font-weight: 600;
  margin-bottom: 8px;
}
.card__list {
  padding-left: 18px;
  margin: 8px 0 0;
  color: #606266;
}
</style>
