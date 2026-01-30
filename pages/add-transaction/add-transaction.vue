<template>
    <view class="container">
        <view class="card">
            <view class="input-group">
                <text class="input-label">选择账户</text>
                <picker 
                    mode="selector" 
                    :range="accounts" 
                    range-key="name"
                    :value="selectedAccountIndex"
                    @change="onAccountChange"
                >
                    <view class="picker-view">
                        {{ selectedAccount ? selectedAccount.name : '请选择账户' }}
                    </view>
                </picker>
            </view>

            <view class="input-group">
                <text class="input-label">交易类型</text>
                <view class="type-selector">
                    <view 
                        class="type-item" 
                        :class="{ active: transactionType === 'income' }"
                        @click="transactionType = 'income'"
                    >
                        <text class="type-icon">💰</text>
                        <text class="type-text">收入</text>
                    </view>
                    <view 
                        class="type-item" 
                        :class="{ active: transactionType === 'expense' }"
                        @click="transactionType = 'expense'"
                    >
                        <text class="type-icon">💸</text>
                        <text class="type-text">支出</text>
                    </view>
                </view>
            </view>

            <view class="input-group">
                <text class="input-label">金额</text>
                <input 
                    class="input-field" 
                    type="digit" 
                    v-model="amount" 
                    placeholder="请输入金额"
                />
            </view>

            <view class="input-group">
                <text class="input-label">备注说明</text>
                <textarea 
                    class="textarea-field" 
                    v-model="description" 
                    placeholder="请输入备注说明（可选）"
                    maxlength="100"
                />
            </view>

            <button 
                class="btn-primary" 
                :class="transactionType === 'income' ? 'btn-success' : 'btn-danger'"
                @click="saveTransaction"
            >
                保存交易
            </button>
        </view>
    </view>
</template>

<script>
import { getAllAccounts, addTransaction } from '../../utils/db.js'

export default {
    data() {
        return {
            accounts: [],
            selectedAccountIndex: 0,
            selectedAccount: null,
            transactionType: 'expense',
            amount: '',
            description: ''
        }
    },
    onLoad(options) {
        if (options.accountId) {
            this.accountId = parseInt(options.accountId);
        }
        this.loadAccounts();
    },
    methods: {
        async loadAccounts() {
            try {
                if (typeof plus !== 'undefined') {
                    const accounts = await getAllAccounts();
                    this.accounts = accounts;
                } else {
                    // H5环境模拟
                    const stored = uni.getStorageSync('accounts') || '[]';
                    this.accounts = JSON.parse(stored);
                }

                // 如果有预设账户ID，选中它
                if (this.accountId) {
                    const index = this.accounts.findIndex(a => a.id === this.accountId);
                    if (index >= 0) {
                        this.selectedAccountIndex = index;
                        this.selectedAccount = this.accounts[index];
                    }
                } else if (this.accounts.length > 0) {
                    this.selectedAccount = this.accounts[0];
                }
            } catch (error) {
                console.error('加载账户失败', error);
                uni.showToast({
                    title: '加载账户失败',
                    icon: 'none'
                });
            }
        },
        onAccountChange(e) {
            this.selectedAccountIndex = e.detail.value;
            this.selectedAccount = this.accounts[e.detail.value];
        },
        async saveTransaction() {
            if (!this.selectedAccount) {
                uni.showToast({
                    title: '请选择账户',
                    icon: 'none'
                });
                return;
            }

            if (!this.amount || parseFloat(this.amount) <= 0) {
                uni.showToast({
                    title: '请输入有效金额',
                    icon: 'none'
                });
                return;
            }

            const amount = parseFloat(this.amount);

            try {
                if (typeof plus !== 'undefined') {
                    await addTransaction(
                        this.selectedAccount.id,
                        this.transactionType,
                        amount,
                        this.description.trim()
                    );
                } else {
                    // H5环境模拟
                    const transactions = JSON.parse(uni.getStorageSync('transactions') || '[]');
                    const newTransaction = {
                        id: Date.now(),
                        account_id: this.selectedAccount.id,
                        type: this.transactionType,
                        amount: amount,
                        description: this.description.trim(),
                        create_time: new Date().toISOString()
                    };
                    transactions.push(newTransaction);
                    uni.setStorageSync('transactions', JSON.stringify(transactions));

                    // 更新账户余额
                    const accounts = JSON.parse(uni.getStorageSync('accounts') || '[]');
                    const accountIndex = accounts.findIndex(a => a.id === this.selectedAccount.id);
                    if (accountIndex >= 0) {
                        if (this.transactionType === 'income') {
                            accounts[accountIndex].balance += amount;
                        } else {
                            accounts[accountIndex].balance -= amount;
                        }
                        accounts[accountIndex].update_time = new Date().toISOString();
                        uni.setStorageSync('accounts', JSON.stringify(accounts));
                    }
                }

                uni.showToast({
                    title: '保存成功',
                    icon: 'success'
                });

                setTimeout(() => {
                    uni.navigateBack();
                }, 1500);
            } catch (error) {
                console.error('保存交易失败', error);
                uni.showToast({
                    title: '保存失败',
                    icon: 'none'
                });
            }
        }
    }
}
</script>

<style scoped>
.container {
    padding: 20rpx;
}

.card {
    background-color: #ffffff;
    border-radius: 20rpx;
    padding: 40rpx;
    margin-top: 20rpx;
}

.input-group {
    margin-bottom: 40rpx;
}

.input-label {
    font-size: 28rpx;
    color: #333;
    margin-bottom: 15rpx;
    display: block;
    font-weight: 500;
}

.input-field {
    width: 100%;
    padding: 24rpx;
    border: 2rpx solid #e0e0e0;
    border-radius: 12rpx;
    font-size: 30rpx;
    box-sizing: border-box;
    background-color: #fafafa;
}

.textarea-field {
    width: 100%;
    min-height: 150rpx;
    padding: 24rpx;
    border: 2rpx solid #e0e0e0;
    border-radius: 12rpx;
    font-size: 30rpx;
    box-sizing: border-box;
    background-color: #fafafa;
}

.picker-view {
    padding: 24rpx;
    border: 2rpx solid #e0e0e0;
    border-radius: 12rpx;
    background-color: #fafafa;
    font-size: 30rpx;
    color: #333;
}

.type-selector {
    display: flex;
    gap: 20rpx;
}

.type-item {
    flex: 1;
    padding: 30rpx;
    border: 2rpx solid #e0e0e0;
    border-radius: 16rpx;
    text-align: center;
    background-color: #fafafa;
    transition: all 0.3s;
}

.type-item.active {
    border-color: #667eea;
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    color: #ffffff;
}

.type-icon {
    font-size: 48rpx;
    display: block;
    margin-bottom: 10rpx;
}

.type-text {
    font-size: 28rpx;
    display: block;
}

.btn-primary {
    width: 100%;
    margin-top: 40rpx;
}
</style>

