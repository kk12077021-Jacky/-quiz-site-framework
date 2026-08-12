# 正式内容录入格式

正式内容应替换 `src/data/` 内明确标为占位的数据：公共题为 `baseQuestions.ts`，四套终局题为 `finalQuestionSets.ts`，结果内容为 `placeholderResults.ts`（正式上线时可改名为 `results.ts`）。分支规则与最终规则分别放在 `src/utils/selectBranch.ts` 与 `src/utils/calculateFinalResult.ts`。

结果页使用 `ResultProfile`：提供稳定的 `id`、`name`、`tags`、`quote`、`profile`、3—5 条 `observations` 与 `scores`。新增其他人格时，为每个正式 `resultId` 新增一份完整对象；页面组件无需改动。

以下仅为字段格式示例，不是正式题目或规则：

```ts
{
  id: 'Q1', version: '2026-01', text: '项目方提供的题目正文', description: '可选说明', weight: 1,
  options: [{ id: 'Q1_A', text: '项目方提供的选项', dimensionEffects: { dimension_x: 1 }, subdimensionEffects: { sub_x: 1 }, weight: 1, tags: ['tag'] }]
}
```

请同时提供题库版本、全部题目/选项、维度与权重、分支规则、同分规则、结果 ID 映射、结果名称、判词和分享文案。题目与选项 ID 必须稳定且唯一；更新版本会使旧 localStorage 进度失效。
