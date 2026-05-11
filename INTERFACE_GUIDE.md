# Interface Guide / 界面说明文档

## 1. Project Overview / 项目概述

**EN:**  
This demo is an interactive web interface for the project **Autonomous Network Slicing Marketplace for Bandwidth Allocation with Adaptive Tenant Strategies**.

It simulates a network slicing marketplace where multiple tenants compete for limited bandwidth. The interface compares basic one-shot bidding, adaptive repeated bidding, a fixed-bid baseline, and an equal-share baseline.

**中文：**  
这个 demo 是项目 **Autonomous Network Slicing Marketplace for Bandwidth Allocation with Adaptive Tenant Strategies** 的交互式网页界面。

它模拟了一个网络切片市场：多个租户竞争有限的带宽资源。界面用于比较基础单轮拍卖、自适应多轮拍卖、固定出价 baseline 和平均分配 baseline。

The interface helps verify:

- Configurable market scenarios.
- Manual first-round bidding.
- GSP and VCG-style mechanisms.
- Adaptive tenant strategies.
- Welfare, revenue, QoS violation, fairness, and bid stability.

该界面主要用于验证：

- 市场场景可以配置。
- 第一轮出价可以手动输入。
- 支持 GSP 和 VCG-style 两种机制。
- 支持自适应租户策略。
- 可以观察 welfare、revenue、QoS violation、fairness 和 bid stability。

## 2. Overall Layout / 整体布局

**EN:**  
The page has two main regions:

- **Left control panel:** used to configure the simulation.
- **Right workspace:** used to display results and visualizations.

The left side answers: **what experiment are we running?**  
The right side answers: **what happened after running it?**

**中文：**  
页面分成两个主要区域：

- **左侧控制面板：** 用来配置仿真实验。
- **右侧结果区域：** 用来展示仿真结果和可视化图表。

左侧回答的是：**我们正在运行什么实验？**  
右侧回答的是：**运行之后发生了什么？**

## 3. Top Header / 顶部标题区

### Project Title / 项目标题

**EN:**  
Displays the demo name: `Autonomous Network Slicing Marketplace`.

**中文：**  
显示 demo 名称：`Autonomous Network Slicing Marketplace`。

### Subtitle / 副标题

**EN:**  
Explains the difference between the basic and frontier modes:

- Basic mode uses one manually entered auction round.
- Frontier mode starts from the same manual bids, then updates bids automatically in later rounds.

**中文：**  
说明 basic mode 和 frontier mode 的区别：

- Basic mode 只使用一轮手动输入的拍卖。
- Frontier mode 第一轮使用同样的手动出价，后续轮次由租户策略自动更新出价。

### Run Simulation Button / 运行仿真按钮

**EN:**  
Runs the simulation using the current settings. Most inputs also trigger automatic updates, but this button is useful during presentation.

**中文：**  
根据当前参数运行仿真。大多数输入变化也会自动触发更新，但展示时点击这个按钮更清晰。

## 4. Left Control Panel / 左侧控制面板

## 4.1 Scenario / 场景选择

### Balanced / 平衡场景

**EN:**  
A moderate default setting where total capacity and tenant demand are relatively balanced.

**中文：**  
默认的中等场景，总容量和租户需求相对平衡，适合作为基础展示案例。

### Scarce / 稀缺场景

**EN:**  
A resource-constrained setting where capacity is low compared with total demand.

**中文：**  
资源紧张场景，总容量相对于租户总需求较低，适合展示竞争、QoS violation 和策略性出价压力。

### Heterogeneous / 异构场景

**EN:**  
A setting with more varied tenant properties.

**中文：**  
租户属性差异更大的场景，适合展示不同 value、demand 和 strategy 对分配结果的影响。

## 4.2 Experiment Parameters / 实验参数

### Tenants / 租户数量

**EN:**  
Controls the number of tenants in the market. Each tenant has demand, QoS, value, bid, and strategy type.

**中文：**  
控制市场中的租户数量。每个租户都有 demand、QoS、value、bid 和 strategy type。

### Capacity / 总带宽容量

**EN:**  
The total available bandwidth. Lower capacity creates stronger competition.

**中文：**  
表示可分配的总带宽。容量越低，租户之间的竞争越强。

### Rounds / 仿真轮数

**EN:**  
The number of repeated auction rounds in the frontier simulator.

**中文：**  
表示 frontier 自适应仿真的重复拍卖轮数。

### Seed / 随机种子

**EN:**  
Controls reproducible random generation of tenant demand, QoS, value, and strategy.

**中文：**  
用于可复现地生成租户的 demand、QoS、value 和 strategy。相同 seed 会得到相同实验环境。

## 4.3 Mechanism & Security / 机制与安全设置

### Allocation Algorithm / 分配算法

#### Generalized Second Price (GSP)

**EN:**  
GSP ranks tenants by bid. Higher bids receive higher allocation priority. Payments are based on the next bid or a reserve price.

In this demo, GSP adaptive bidding is value-aware and bounded, so aggressive tenants cannot endlessly raise bids far above their value.

**中文：**  
GSP 根据 bid 对租户排序。出价越高，分配优先级越高。支付价格基于下一名租户的 bid 或 reserve price。

在这个 demo 中，GSP 的自适应出价加入了 value-aware bound，因此 aggressive tenants 不能无限抬价，也不能长期远高于自己的真实 value。

#### Vickrey-Clarke-Groves (VCG)

**EN:**  
VCG-style allocation uses an externality-based payment idea. In this demo, adaptive VCG bidding converges toward truthful bidding, meaning final bids converge to tenant value.

**中文：**  
VCG-style 机制使用基于外部性的支付思想。在这个 demo 中，VCG 下的自适应出价会收敛到 truthful bidding，也就是 final bid 接近或等于 tenant value。

### Enable Collusion (T1-T3) / 启用合谋模拟

**EN:**  
When enabled, tenants T1 to T3 submit coordinated low bids. This tests how collusion affects allocation and revenue.

**中文：**  
启用后，T1 到 T3 会进行协调低价出价，用来测试合谋行为对资源分配和 revenue 的影响。

### Enable Malicious Shading / 启用恶意压价

**EN:**  
When enabled, some tenants deliberately bid far below their value. This tests the market under dishonest bidding behavior.

**中文：**  
启用后，部分租户会故意以远低于自身 value 的价格出价，用来测试市场在不诚实出价行为下的表现。

## 4.4 Strategy Mix / 策略比例

### Conservative / 保守型

**EN:**  
Conservative tenants avoid overpaying. They increase bids mildly when QoS is not met and reduce bids when payment is too high.

**中文：**  
保守型租户倾向于避免过度支付。当 QoS 不满足时会温和提高出价；当支付成本过高时会降低出价。

### Aggressive / 激进型

**EN:**  
Aggressive tenants compete more strongly for allocation priority. In GSP, their bids are bounded near value. In VCG, they converge to truthful value bidding.

**中文：**  
激进型租户更积极争夺分配优先级。在 GSP 中，它们的出价被限制在 value 附近；在 VCG 中，它们会收敛到 truthful value bidding。

### Utility-aware / 效用感知型

**EN:**  
Utility-aware tenants consider both bandwidth benefit and payment cost. They reduce bids when utility becomes negative.

**中文：**  
效用感知型租户同时考虑带宽收益和支付成本。当 utility 变成负数时，它们会降低出价。

## 4.5 Manual Round-1 Bids / 第一轮手动出价

**EN:**  
This panel lists generated tenants and their editable first-round bids.

Each row shows:

- Tenant ID.
- Strategy type.
- Demand.
- QoS requirement.
- Value.
- Editable bid.

These manual bids are used in two ways:

- Basic one-shot auction uses them directly.
- Frontier adaptive auction uses them as round-1 bids, then updates bids automatically in later rounds.

**中文：**  
这个面板列出生成的租户，并允许用户编辑第一轮出价。

每一行显示：

- 租户编号。
- 策略类型。
- Demand。
- QoS requirement。
- Value。
- 可编辑的 bid。

这些手动出价有两个用途：

- Basic one-shot auction 直接使用这些出价。
- Frontier adaptive auction 第一轮也使用这些出价，之后由策略自动更新。

### Reset Button / 重置按钮

**EN:**  
Restores generated suggested bids under the current scenario.

**中文：**  
将当前场景下的建议出价恢复为系统生成的默认值。

## 5. Right Workspace / 右侧结果区域

## 5.1 Marketplace Visualization / 市场网络可视化

**EN:**  
The top canvas visualizes the network slicing market.

- **Center node:** network operator.
- **Outer nodes:** tenants.
- **Lines:** allocation relationship between operator and tenants.
- **Node size:** roughly reflects allocated bandwidth.
- **Node color:** represents strategy type.

Color meaning:

- Blue: conservative tenant.
- Red: aggressive tenant.
- Violet: utility-aware tenant.

**中文：**  
顶部 canvas 用来可视化网络切片市场。

- **中心节点：** 网络运营商。
- **外围节点：** 租户。
- **连线：** 运营商和租户之间的资源分配关系。
- **节点大小：** 大致表示获得的带宽分配量。
- **节点颜色：** 表示租户策略类型。

颜色含义：

- 蓝色：保守型租户。
- 红色：激进型租户。
- 紫色：效用感知型租户。

## 5.2 Summary Metrics / 总览指标卡

### Adaptive Welfare / 自适应福利

**EN:**  
Shows final welfare of the adaptive auction. In this demo, welfare is based on tenant utility:

```text
value * allocation - payment
```

**中文：**  
显示 adaptive auction 最后一轮的 welfare。在本 demo 中，welfare 基于租户 utility：

```text
value * allocation - payment
```

### Operator Revenue / 运营商收益

**EN:**  
Shows total payment collected by the operator in the final adaptive round. A positive revenue indicates that the payment mechanism is working.

**中文：**  
显示运营商在 adaptive 最后一轮收取的总支付金额。Revenue 为正说明支付机制正常工作。

### QoS Violation / QoS 违约率

**EN:**  
Shows the fraction of tenants whose allocation is below their QoS requirement. Lower is better.

**中文：**  
显示最终分配低于 QoS 要求的租户比例。数值越低越好。

### Fairness / 公平性

**EN:**  
Shows Jain's fairness index. The value ranges from 0 to 1. Higher means more equal allocation.

**中文：**  
显示 Jain fairness index。取值范围是 0 到 1，越接近 1 表示分配越公平。

### Metric Status Colors / 指标状态颜色

**EN:**  
Metric cards use colors to make the result easier to interpret:

- Green: good or healthy state.
- Orange: warning state.
- Red: problematic state.

**中文：**  
指标卡会用颜色表示状态：

- 绿色：状态较好。
- 橙色：需要注意。
- 红色：结果较差或存在问题。

## 5.3 Repeated-Round Evaluation / 多轮评估图表

**EN:**  
This panel shows how metrics evolve over repeated rounds.

It contains four subcharts:

- Welfare.
- Revenue.
- QoS violation.
- Fairness.

Each chart compares three series:

- Adaptive auction.
- Manual fixed-bid auction.
- Equal share.

**中文：**  
这个面板展示多个指标在重复拍卖轮次中的变化。

包含四个子图：

- Welfare。
- Revenue。
- QoS violation。
- Fairness。

每个子图比较三条曲线：

- Adaptive auction。
- Manual fixed-bid auction。
- Equal share。

## 5.4 Algorithm Label / 当前算法标签

**EN:**  
The label under the chart title explains the currently selected mechanism.

For GSP:

```text
Algorithm: GSP · Value-aware adaptive bidding with bounded bids
```

For VCG:

```text
Algorithm: VCG · Truthful bidding converges to tenant value
```

**中文：**  
图表标题下方的标签说明当前选择的机制。

GSP 时显示：

```text
Algorithm: GSP · Value-aware adaptive bidding with bounded bids
```

VCG 时显示：

```text
Algorithm: VCG · Truthful bidding converges to tenant value
```

这个标签方便展示时让观众立刻知道当前运行的是哪种机制。

## 5.5 Collapse Controls Icon / 收起控制面板图标

**EN:**  
The circular icon near the chart legend controls whether the left control panel is visible.

- **`‹`** means collapse the left controls.
- **`›`** means show the left controls again.

This is useful during presentation because hiding the controls gives more space to charts and results.

**中文：**  
图表 legend 附近的圆形图标用于控制左侧控制面板是否显示。

- **`‹`** 表示收起左侧 controls。
- **`›`** 表示重新显示左侧 controls。

展示时收起左侧面板可以让图表和结果区更宽、更清晰。

## 5.6 Final Round Comparison / 最终轮结果对比表

**EN:**  
This table compares the final results of different mechanisms.

Rows:

- **Basic: one-shot**
  - Uses only the manually entered first-round bids.

- **Frontier: adaptive**
  - Starts from manual bids, then updates bids over repeated rounds.

- **Fixed manual-bid baseline**
  - Uses the same manual bids in every round.

- **Equal share**
  - Allocates bandwidth using a fairness-oriented non-auction baseline.

Columns:

- Welfare.
- Revenue.
- QoS violation.
- Fairness.
- Bid stability.

**中文：**  
这个表格比较不同机制在最终轮的结果。

行含义：

- **Basic: one-shot**
  - 只使用第一轮手动出价。

- **Frontier: adaptive**
  - 第一轮使用手动出价，后续轮次自动更新 bid。

- **Fixed manual-bid baseline**
  - 每一轮都使用相同的手动出价，不进行自适应更新。

- **Equal share**
  - 不使用拍卖，而是使用公平分配方式作为 baseline。

列含义：

- Welfare。
- Revenue。
- QoS violation。
- Fairness。
- Bid stability。

## 5.7 Bid Stability / 出价稳定性

**EN:**  
Bid stability measures how much tenant bids change between rounds.

It is approximately:

```text
average absolute bid change across tenants
```

Lower bid stability means bids have converged and the market is stable.

**中文：**  
Bid stability 衡量租户出价在轮次之间变化的幅度。

大致计算方式是：

```text
所有租户 bid 变化绝对值的平均值
```

Bid stability 越低，说明出价越接近收敛，市场越稳定。

## 5.8 Frontier Verification / Frontier 验证面板

**EN:**  
This panel checks whether the demo logic is internally consistent.

It verifies:

- Basic result equals frontier round 1 before adaptive updates.
- Adaptive bidding changes bids or outcomes compared with the fixed-bid baseline.
- The simulator supports sensitivity tests.
- Security behavior is reflected when collusion is enabled.

**中文：**  
这个面板用于检查 demo 内部逻辑是否一致。

它验证：

- Basic 结果是否等于 Frontier 第一轮结果。
- Adaptive bidding 是否相对于 fixed-bid baseline 改变了 bid 或 outcome。
- 模拟器是否支持改变 seed、tenant count、capacity、rounds、strategy mix 等 sensitivity tests。
- 启用 collusion 时，security behavior 是否反映在市场指标中。

## 5.9 Adaptive Strategy Rules / 自适应策略规则

### Conservative / 保守型

**EN:**  
Increases bid mildly when QoS is unmet and reduces bid when payment is too high.

**中文：**  
当 QoS 不满足时温和提高出价；当支付成本过高时降低出价。

### Aggressive / 激进型

**EN:**  
Competes more strongly for allocation priority. In the corrected demo, aggressive GSP bids are bounded near tenant value, and VCG bids converge to truthful value.

**中文：**  
更积极争夺分配优先级。在修正后的 demo 中，GSP 下 aggressive bid 被限制在 value 附近，VCG 下会收敛到 truthful value。

### Utility-aware / 效用感知型

**EN:**  
Adjusts bids based on utility, service level, and payment cost.

**中文：**  
根据 utility、服务水平和支付成本综合调整出价。

## 5.10 Tenant State Snapshot / 租户状态快照

**EN:**  
This panel shows the final state of individual tenants.

Each card includes:

- Tenant ID.
- Strategy type.
- Demand.
- QoS.
- Value.
- Manual bid.
- Final bid.

This panel is important for explaining why bids are reasonable.

In GSP:

- Final bids should remain close to tenant value.
- Aggressive tenants should not bid far above value.

In VCG:

- Final bids should converge to tenant value.

**中文：**  
这个面板展示每个租户的最终状态。

每张卡片包含：

- 租户编号。
- 策略类型。
- Demand。
- QoS。
- Value。
- Manual bid。
- Final bid。

这个面板非常适合解释为什么 bid 是合理的。

在 GSP 下：

- Final bid 应该保持在 tenant value 附近。
- Aggressive tenants 不应该远高于 value 出价。

在 VCG 下：

- Final bid 应该收敛到 tenant value。

## 6. Recommended Presentation Flow / 推荐展示流程

**EN:**

1. Start with `Balanced + GSP`.
2. Explain the left controls.
3. Run the simulation.
4. Show summary metrics.
5. Show repeated-round charts.
6. Open Tenant State Snapshot and compare value, manual bid, and final bid.
7. Switch to `VCG`.
8. Point out the algorithm label.
9. Show that VCG final bids converge to value.
10. Use the `‹` icon to collapse controls.
11. Compare mechanisms in the final-round table.
12. Optionally switch to `Scarce` to show resource pressure.

**中文：**

1. 从 `Balanced + GSP` 开始。
2. 解释左侧控制面板。
3. 点击运行仿真。
4. 展示 summary metrics。
5. 展示 repeated-round charts。
6. 打开 Tenant State Snapshot，对比 value、manual bid 和 final bid。
7. 切换到 `VCG`。
8. 指出当前算法标签。
9. 展示 VCG 下 final bid 收敛到 value。
10. 使用 `‹` 图标收起左侧 controls。
11. 在最终结果表中比较不同机制。
12. 可选切换到 `Scarce` 场景，展示资源稀缺下的竞争压力。

## 7. What Each Major Component Proves / 每个主要部分证明了什么

| Component | Meaning | 中文含义 |
| --- | --- | --- |
| Controls | The experiment is configurable and reproducible. | 实验可以配置且可复现。 |
| Marketplace visualization | The model represents a multi-tenant network allocation market. | 模型表示多租户网络资源分配市场。 |
| Summary metrics | The final adaptive result can be evaluated quantitatively. | 最终 adaptive 结果可以量化评估。 |
| Repeated-round charts | The frontier mechanism evolves over time and can be compared with baselines. | Frontier 机制会随轮次演化，并能和 baseline 比较。 |
| Final comparison table | Different mechanisms can be compared directly. | 不同机制可以直接对比。 |
| Verification panel | The implementation includes internal consistency checks. | 实现中包含内部一致性验证。 |
| Tenant snapshot | Individual tenant behavior is explainable. | 单个租户行为可以解释。 |

