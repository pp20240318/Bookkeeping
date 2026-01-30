<template>
    <view class="container">
        <!-- 总余额卡片 -->
        <view class="total-balance-card">
            <view class="total-label">总余额</view>
            <view class="total-amount">¥{{ totalBalance.toFixed(2) }}</view>
        </view>

        <!-- 账户列表 -->
        <view v-if="accounts.length > 0">
            <view 
                v-for="account in accounts" 
                :key="account.id" 
                class="account-card"
                @click="viewAccountDetail(account)"
            >
                <view class="account-header">
                    <view class="account-name">{{ account.name }}</view>
                    <view class="account-balance" :class="account.balance >= 0 ? 'positive' : 'negative'">
                        ¥{{ account.balance.toFixed(2) }}
                    </view>
                </view>
                <view class="account-info">
                    <text class="info-text">创建时间: {{ formatDate(account.create_time) }}</text>
                </view>
            </view>
        </view>

        <!-- 空状态 -->
        <view v-else class="empty-state">
            <view class="empty-state-icon">💳</view>
            <view class="empty-text">还没有账户，点击下方按钮添加</view>
        </view>

        <!-- 添加账户按钮 -->
        <view class="fab-container">
            <button class="fab-button" @click="addAccount">+</button>
        </view>
    </view>
</template>

<script>
import { initDatabase, getAllAccounts } from '../../utils/db.js'

export default {
    data() {
        return {
            accounts: [],
            totalBalance: 0
        }
    },
    onLoad() {
        this.initDbAndLoadAccounts();
    },
    onShow() {
        // 每次显示页面时刷新数据
        this.loadAccounts();
    },
    onPullDownRefresh() {
        this.loadAccounts().finally(() => {
            uni.stopPullDownRefresh();
        });
    },
    methods: {
        async initDbAndLoadAccounts() {
            try {
                // 检查是否在App环境中
                if (typeof plus !== 'undefined') {
                    await initDatabase();
                } else {
                    // H5环境，使用localStorage模拟
                    console.log('H5环境，使用localStorage');
                }
                await this.loadAccounts();
            } catch (error) {
                console.error('初始化失败', error);
                uni.showToast({
                    title: '初始化失败',
                    icon: 'none'
                });
            }
        },
        async loadAccounts() {
            try {
                if (typeof plus !== 'undefined') {
                    const accounts = await getAllAccounts();
                    this.accounts = accounts;
                    this.calculateTotalBalance();
                } else {
                    // H5环境模拟数据
                    const stored = uni.getStorageSync('accounts') || '[]';
                    this.accounts = JSON.parse(stored);
                    this.calculateTotalBalance();
                }
            } catch (error) {
                console.error('加载账户失败', error);
                uni.showToast({
                    title: '加载失败',
                    icon: 'none'
                });
            }
        },
        calculateTotalBalance() {
            this.totalBalance = this.accounts.reduce((sum, account) => {
                return sum + (parseFloat(account.balance) || 0);
            }, 0);
        },
        addAccount() {
            uni.navigateTo({
                url: '/pages/add-account/add-account'
            });
        },
        viewAccountDetail(account) {
            uni.navigateTo({
                url: `/pages/add-transaction/add-transaction?accountId=${account.id}&accountName=${account.name}`
            });
        },
        formatDate(dateString) {
            if (!dateString) return '';
            const date = new Date(dateString);
            return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
        }
    }
}
</script>

<style scoped>
.container {
    padding: 20rpx;
    padding-bottom: 120rpx;
}

.total-balance-card {
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    border-radius: 24rpx;
    padding: 40rpx;
    margin-bottom: 30rpx;
    color: #ffffff;
    box-shadow: 0 8rpx 24rpx rgba(102, 126, 234, 0.3);
}

.total-label {
    font-size: 28rpx;
    opacity: 0.9;
    margin-bottom: 10rpx;
}

.total-amount {
    font-size: 56rpx;
    font-weight: bold;
}

.account-card {
    background-color: #ffffff;
    border-radius: 20rpx;
    padding: 30rpx;
    margin-bottom: 20rpx;
    box-shadow: 0 4rpx 12rpx rgba(0, 0, 0, 0.08);
    transition: transform 0.2s;
}

.account-card:active {
    transform: scale(0.98);
}

.account-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 15rpx;
}

.account-name {
    font-size: 32rpx;
    font-weight: bold;
    color: #333;
}

.account-balance {
    font-size: 36rpx;
    font-weight: bold;
}

.account-balance.positive {
    color: #52c41a;
}

.account-balance.negative {
    color: #ff4d4f;
}

.account-info {
    font-size: 24rpx;
    color: #999;
}

.info-text {
    margin-right: 20rpx;
}

.empty-state {
    text-align: center;
    padding: 150rpx 0;
}

.empty-state-icon {
    font-size: 120rpx;
    margin-bottom: 30rpx;
}

.empty-text {
    font-size: 28rpx;
    color: #999;
}

.fab-container {
    position: fixed;
    right: 40rpx;
    bottom: 120rpx;
    z-index: 999;
}

.fab-button {
    width: 100rpx;
    height: 100rpx;
    border-radius: 50%;
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    color: #ffffff;
    font-size: 48rpx;
    border: none;
    box-shadow: 0 8rpx 20rpx rgba(102, 126, 234, 0.4);
    display: flex;
    align-items: center;
    justify-content: center;
    line-height: 1;
}

.fab-button:active {
    transform: scale(0.95);
}
</style>

