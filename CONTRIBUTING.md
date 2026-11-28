# 参与贡献 · Contributing

欢迎为「观象玩辞」贡献新的关卡剧情、修正古籍引文或优化交互体验！

## 开发流程

1. Fork 本仓库并拉取到本地：
   ```bash
   git clone https://github.com/<你的用户名>/guanxiang-iching-game.git
   cd guanxiang-iching-game
   npm install
   ```
2. 新建功能分支：
   ```bash
   git checkout -b feat/your-feature-name
   ```
3. 提交代码前，请务必运行类型检查与构建测试：
   ```bash
   npm run lint
   npm run build
   ```

## 内容编写规范（重要）

如果你计划在 `src/data/chapters.ts` 中新增关卡或修改抉择分支，请遵守以下原则：

1. **卦象变换数学一致**：`movingLineIndex`（`0` 为初爻，`5` 为上爻）翻转后得到的之卦，必须与 `hexagramTransformationNote` 中描述的变卦名称一致。可使用 `getTransformedHexagram(primaryHexagramNum, [movingLineIndex])` 校验。
2. **引用严谨**：涉及《周易》原典卦辞、爻辞、大象传的引文需忠实通行本原文，避免杜撰古文。
3. **非非此即彼的价值导向**：选项设计应体现易经「时位」与「过犹不及」的辩证思考，避免机械贴标签。
