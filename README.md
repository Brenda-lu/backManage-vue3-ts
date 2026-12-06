## 项目开发步骤

### 配置项目的icon、标题等

### 使用 editorconfig 配置

1. 配置 `.editorconfig` 文件
2. vscode 安装 EditorConfig for VS Code 插件

### 使用 prettier 格式化代码

1. 安装 prettier 插件 `npm install prettier -D`
2. 配置 `.prettierrc` 文件

- useTabs：使用tab缩进还是空格缩进，选择false；
- tabWidth：tab是空格的情况下，是几个空格，选择2个；
- printWidth：当行字符的长度，推荐80，也有人喜欢100或者120；
- singleQuote：使用单引号还是双引号，选择true，使用单引号；
- trailingComma：在多行输入的尾逗号是否添加，设置为 none，比如对象类型的最后一个属性后面是否加一个，；
- semi：语句末尾是否要加分号，默认值true，选择false表示不加；

3. 配置 `.prettierignore` 忽略文件

```
/dist/*
.local
.output.js
/node_modules/**

**/*.svg
**/*.sh

/public/*
```

4. vscode 安装 prettier 插件

5. 在 package.json 中添加 prettier 相关的脚本

```
"scripts": {
  "prettier": "prettier --write ."
}
```

### 使用eslint检测代码规范（脚手架时需要选择eslint配置）

1. vscode 安装 eslint 插件
2. 解决 eslint和 prettier 插件的冲突
   · 安装 eslint-plugin-prettier 插件 `npm install eslint-plugin-prettier eslint-config-prettier -D`
   · 添加prettier 规则到 eslint 规则中

### 重置css样式

1. 安装 normalize.css 插件 `npm install normalize.css -D`
2. 在 `src/main.ts` 中 引入 normalize.css 样式 `@import 'normalize.css';`
3. 在 `src/assets/css` 中 自定义 reset.css 样式 + common.less 样式
4. 在 `src/main.ts` 中 引入

### 配置路由

### 插件管理

`vite-plugin-style-import`: 按需引入样式（element plus）
