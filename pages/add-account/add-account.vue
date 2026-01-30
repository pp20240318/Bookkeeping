<template>
    <view class="container">
        <view class="card">
            <view class="input-group">
                <text class="input-label">账户名称</text>
                <input 
                    class="input-field" 
                    :value="accountName"
                    @input="accountName = $event.detail.value"
                    maxlength="20"
                />
            </view>

            <view class="input-group">
                <text class="input-label">初始余额</text>
                <input 
                    class="input-field" 
                    type="number"
                    :value="initialBalance"
                    @input="initialBalance = $event.detail.value"
                    placeholder="请输入初始余额，默认为0"
                />
            </view>

            <button class="btn-primary" @click="saveAccount">保存</button>
        </view>
    </view>
</template>

<script>
import { addAccount } from '../../utils/db.js'

export default {
    data() {
        return {
            accountName: '',
            initialBalance: '0'
        }
    },
    methods: {
        async saveAccount() {
            if (!this.accountName.trim()) {
                uni.showToast({
                    title: '请输入账户名称',
                    icon: 'none'
                });
                return;
            }

            const balance = parseFloat(this.initialBalance) || 0;

            try {
                if (typeof plus !== 'undefined') {
                    await addAccount(this.accountName.trim(), balance);
                } else {
                    // H5环境模拟
                    const accounts = JSON.parse(uni.getStorageSync('accounts') || '[]');
                    const newAccount = {
                        id: Date.now(),
                        name: this.accountName.trim(),
                        balance: balance,
                        create_time: new Date().toISOString()
                    };
                    accounts.push(newAccount);
                    uni.setStorageSync('accounts', JSON.stringify(accounts));
                }

                uni.showToast({
                    title: '添加成功',
                    icon: 'success'
                });

                setTimeout(() => {
                    uni.navigateBack();
                }, 1500);
            } catch (error) {
                console.error('添加账户失败', error);
                uni.showToast({
                    title: '添加失败',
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

.input-field,
.input-field * {
    position: relative;
    z-index: 1;
    pointer-events: auto !important;
}

.input-field:focus {
    border-color: #667eea;
    background-color: #ffffff;
}

.btn-primary {
    width: 100%;
    margin-top: 40rpx;
}
</style>

