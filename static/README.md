# 静态资源目录

此目录用于存放应用的静态资源文件。

## TabBar 图标

需要在 `static/` 目录下添加以下图标文件（建议尺寸：81x81px）：

- `home.png` - 账户页面未选中图标
- `home-active.png` - 账户页面选中图标  
- `transaction.png` - 交易页面未选中图标
- `transaction-active.png` - 交易页面选中图标

可以使用在线图标库（如 iconfont、iconify）或设计工具制作这些图标。

如果暂时没有图标，可以：
1. 使用纯色图片作为占位符
2. 或者修改 `pages.json` 中的 tabBar 配置，移除 iconPath 和 selectedIconPath（但某些平台可能要求必须有图标）

