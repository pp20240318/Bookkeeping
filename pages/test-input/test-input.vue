<template>
    <view class="container">
        <view class="card">
            <text class="input-label">uni-app input（带 v-model）</text>
            <input 
                class="input-field"
                v-model="uniValue"
                placeholder="这里应该可以输入文字"
            />

            <view style="height: 40rpx;" />

            <text class="input-label">原生 HTML input</text>
            <!-- 注意：这是原生 input，不走 uni 组件 -->
            <view style="background:#fff;padding:20rpx;border-radius:12rpx;border:1px solid #eee;">
                <input
                    style="width:100%;padding:8px;border:1px solid #ccc;border-radius:4px;box-sizing:border-box;"
                    placeholder="这里也应该可以输入文字"
                >
            </view>

            <view style="margin-top:40rpx;font-size:28rpx;color:#666;">
                当前 uniValue：{{ uniValue }}
            </view>
        </view>
    </view>
</template>

<script>
export default {
    data() {
        return {
            uniValue: ''
        }
    }
}
</script>

<style scoped>
.container {
    padding: 20rpx;
}
.card {
    background:#fff;
    padding: 40rpx;
    border-radius: 20rpx;
    margin-top: 40rpx;
}
.input-label {
    display:block;
    font-size: 28rpx;
    margin-bottom: 16rpx;
}
.input-field {
    width: 100%;
    padding: 24rpx;
    border-radius: 12rpx;
    border: 1px solid #ccc;
    box-sizing: border-box;
    background:#fafafa;
}
</style>


