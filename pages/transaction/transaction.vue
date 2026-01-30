<template>
    <view class="container">
        <!-- 筛选器 -->
        <view class="filter-bar">
            <view 
                class="filter-item" 
                :class="{ active: filterType === 'all' }"
                @click="filterType = 'all'"
            >
                全部
            </view>
            <view 
                class="filter-item" 
                :class="{ active: filterType === 'income' }"
                @click="filterType = 'income'"
            >
                收入
            </view>
            <view 
                class="filter-item" 
                :class="{ active: filterType === 'expense' }"
                @click="filterType = 'expense'"
            >
                支出
            </view>
        </view>

        <!-- 交易列表 -->
        <view v-if="filteredTransactions.length > 0">
            <view 
                v-for="transaction in filteredTransactions" 
                :key="transaction.id" 
                class="transaction-card"
            >
                <view class="transaction-header">
                    <view class="transaction-left">
                        <view class="transaction-type-icon" :class="transaction.type">
                            {{ transaction.type === 'income' ? '💰' : '💸' }}
                        </view>
                        <view class="transaction-info">
                            <view class="account-name">{{ transaction.account_name || '未知账户' }}</view>
                            <view class="transaction-desc">{{ transaction.description || '无备注' }}</view>
                        </view>
                    </view>
                    <view class="transaction-amount" :class="transaction.type">
                        {{ transaction.type === 'income' ? '+' : '-' }}¥{{ transaction.amount.toFixed(2) }}
                    </view>
                </view>
                <view class="transaction-time">
                    {{ formatDateTime(transaction.create_time) }}
                </view>
            </view>
        </view>

        <!-- 空状态 -->
        <view v-else class="empty-state">
            <view class="empty-state-icon">📝</view>
            <view class="empty-text">还没有交易记录</view>
        </view>

        <!-- 添加交易按钮 -->
        <view class="fab-container">
            <button class="fab-button" @click="addTransaction">+</button>
        </view>
    </view>
</template>

<script>
import { getAllTransactions } from '../../utils/db.js'

export default {
    data() {
        return {
            transactions: [],
            filterType: 'all'
        }
    },
    computed: {
        filteredTransactions() {
            if (this.filterType === 'all') {
                return this.transactions;
            }
            return this.transactions.filter(t => t.type === this.filterType);
        }
    },
    onLoad() {
        this.loadTransactions();
    },
    onShow() {
        this.loadTransactions();
    },
    methods: {
        async loadTransactions() {
            try {
                if (typeof plus !== 'undefined') {
                    const transactions = await getAllTransactions();
                    this.transactions = transactions;
                } else {
                    // H5环境模拟
                    const transactions = JSON.parse(uni.getStorageSync('transactions') || '[]');
                    const accounts = JSON.parse(uni.getStorageSync('accounts') || '[]');
                    
                    // 关联账户名称
                    this.transactions = transactions.map(t => {
                        const account = accounts.find(a => a.id === t.account_id);
                        return {
                            ...t,
                            account_name: account ? account.name : '未知账户'
                        };
                    });
                }
            } catch (error) {
                console.error('加载交易记录失败', error);
                uni.showToast({
                    title: '加载失败',
                    icon: 'none'
                });
            }
        },
        addTransaction() {
            uni.navigateTo({
                url: '/pages/add-transaction/add-transaction'
            });
        },
        formatDateTime(dateString) {
            if (!dateString) return '';
            const date = new Date(dateString);
            const year = date.getFullYear();
            const month = String(date.getMonth() + 1).padStart(2, '0');
            const day = String(date.getDate()).padStart(2, '0');
            const hours = String(date.getHours()).padStart(2, '0');
            const minutes = String(date.getMinutes()).padStart(2, '0');
            return `${year}-${month}-${day} ${hours}:${minutes}`;
        }
    }
}
</script>

<style scoped>
.container {
    padding: 20rpx;
    padding-bottom: 120rpx;
}

.filter-bar {
    display: flex;
    gap: 20rpx;
    margin-bottom: 30rpx;
    background-color: #ffffff;
    padding: 20rpx;
    border-radius: 16rpx;
    box-shadow: 0 2rpx 8rpx rgba(0, 0, 0, 0.05);
}

.filter-item {
    flex: 1;
    text-align: center;
    padding: 16rpx 0;
    border-radius: 12rpx;
    font-size: 28rpx;
    color: #666;
    background-color: #f5f5f5;
    transition: all 0.3s;
}

.filter-item.active {
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    color: #ffffff;
    font-weight: bold;
}

.transaction-card {
    background-color: #ffffff;
    border-radius: 20rpx;
    padding: 30rpx;
    margin-bottom: 20rpx;
    box-shadow: 0 4rpx 12rpx rgba(0, 0, 0, 0.08);
}

.transaction-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 15rpx;
}

.transaction-left {
    display: flex;
    align-items: center;
    flex: 1;
}

.transaction-type-icon {
    width: 80rpx;
    height: 80rpx;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 40rpx;
    margin-right: 20rpx;
}

.transaction-type-icon.income {
    background-color: #e6f7ff;
}

.transaction-type-icon.expense {
    background-color: #fff1f0;
}

.transaction-info {
    flex: 1;
}

.account-name {
    font-size: 30rpx;
    font-weight: bold;
    color: #333;
    margin-bottom: 8rpx;
}

.transaction-desc {
    font-size: 24rpx;
    color: #999;
}

.transaction-amount {
    font-size: 36rpx;
    font-weight: bold;
}

.transaction-amount.income {
    color: #52c41a;
}

.transaction-amount.expense {
    color: #ff4d4f;
}

.transaction-time {
    font-size: 24rpx;
    color: #999;
    padding-left: 100rpx;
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

