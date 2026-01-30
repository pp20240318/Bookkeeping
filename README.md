# 银行卡余额管理应用

一个基于uni-app开发的移动应用，用于管理多个银行卡的余额和交易记录。

## 功能特性

- ✅ 多账户管理：支持添加多个银行卡账户
- ✅ 实时余额：自动计算每个账户的实时余额
- ✅ 交易记录：记录每笔收入和支出
- ✅ 账户关联：每笔交易关联到具体账户
- ✅ SQLite数据库：数据存储在手机本地

## 技术栈

- uni-app (Vue 3)
- SQLite数据库
- HBuilder X开发工具

## 项目结构

```
Bookkeeping/
├── pages/              # 页面文件
│   ├── index/         # 账户列表页
│   ├── add-account/   # 添加账户页
│   ├── transaction/   # 交易记录页
│   └── add-transaction/ # 添加交易页
├── utils/             # 工具类
│   └── db.js         # 数据库操作工具
├── common/            # 公共样式
│   └── common.css    # 公共CSS
├── static/            # 静态资源（图标等）
├── App.vue           # 应用入口
├── main.js           # 主入口文件
├── manifest.json     # 应用配置
└── pages.json        # 页面配置
```

## 数据库设计

### accounts 表（账户表）
- id: 主键
- name: 账户名称
- balance: 账户余额
- create_time: 创建时间
- update_time: 更新时间

### transactions 表（交易表）
- id: 主键
- account_id: 账户ID（外键）
- type: 交易类型（income/expense）
- amount: 交易金额
- description: 备注说明
- create_time: 创建时间

## 使用说明

1. 使用HBuilder X打开项目
2. 运行到手机或模拟器
3. 首次打开会自动初始化数据库
4. 添加账户：点击首页的"+"按钮
5. 添加交易：在交易页面点击"+"按钮，选择账户和交易类型

## 注意事项

- 需要真机运行才能使用SQLite数据库功能
- H5环境会使用localStorage模拟数据存储
- 建议在Android或iOS真机上测试完整功能

