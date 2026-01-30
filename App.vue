<template>
    <view id="app">
        <!-- 应用入口 -->
    </view>
</template>

<script>
export default {
    onLaunch: function() {
        console.log('App Launch');
        // 初始化数据库
        this.initDatabase();
    },
    onShow: function() {
        console.log('App Show');
    },
    onHide: function() {
        console.log('App Hide');
    },
    methods: {
        async initDatabase() {
            const db = uni.getStorageSync('db_initialized');
            if (!db) {
                // 数据库将在首页初始化
                console.log('数据库将在首页初始化');
            }
        }
    }
}
</script>

<style>
/*每个页面公共css */
@import './common/common.css';
</style>

