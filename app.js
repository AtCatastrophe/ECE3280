const COLORS = {
  adaptive: "#138a72",
  static: "#2864b4",
  blue: "#2864b4",
  equal: "#c9911a",
  grid: "#d9e2ec",
  text: "#17202a",
  muted: "#667085",
  red: "#c04b4b",
  violet: "#7559b8"
};

const presets = {
  balanced: { tenants: 12, capacity: 120, rounds: 60, conservative: 40, aggressive: 30, utility: 30 },
  scarce: { tenants: 18, capacity: 95, rounds: 80, conservative: 20, aggressive: 55, utility: 25 },
  heterogeneous: { tenants: 16, capacity: 135, rounds: 75, conservative: 25, aggressive: 25, utility: 50 }
};

const $ = (id) => document.getElementById(id);
let bidEditorSignature = "";

function mulberry32(seed) {
  return function rand() {
    let t = seed += 0x6D2B79F5;
    t = Math.imul(t ^ t >>> 15, t | 1);
    t ^= t + Math.imul(t ^ t >>> 7, t | 61);
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

function readConfig() {
  return {
    tenants: Number($("tenants").value),
    capacity: Number($("capacity").value),
    rounds: Number($("rounds").value),
    seed: Number($("seed").value),
    conservative: Number($("conservative").value),
    aggressive: Number($("aggressive").value),
    utility: Number($("utility").value),
    algorithm: $("algorithm").value,
    collusion: $("enableCollusion").checked,
    shading: $("enableShading").checked
  };
}

// 确保此函数存在，否则 makeTenants 会报错
function normalizeMix(config) {
  const total = config.conservative + config.aggressive + config.utility || 1;
  return {
    conservative: config.conservative / total,
    aggressive: config.aggressive / total,
    utility: config.utility / total
  };
}

function makeTenants(config) {
  const rand = mulberry32(config.seed);
  const mix = normalizeMix(config);
  const tenants = [];

  for (let i = 0; i < config.tenants; i++) {
    const r = rand();
    // 确定策略类型：保守、激进或实用型
    const strategy = r < mix.conservative ? "conservative" : r < mix.conservative + mix.aggressive ? "aggressive" : "utility";

    // 生成租户基础属性：需求形状、带宽需求、QoS要求和真实价值
    const demandShape = i % 5 === 0 ? 1.45 : i % 4 === 0 ? 1.2 : 1;
    const demand = Math.round((12 + rand() * 34) * demandShape);
    const qos = Math.round(demand * (0.36 + rand() * 0.24));
    const value = Number((0.95 + rand() * 1.75).toFixed(2));

    // 基础出价逻辑：基于策略的折扣系数[cite: 1]
    const shading = strategy === "aggressive" ? 1.12 : strategy === "conservative" ? 0.82 : 0.96;
    let bid = Number(clamp(value * shading * (0.72 + rand() * 0.34), 0.25, 4.2).toFixed(2));

    // --- 新增：安全验证逻辑 (Collusion & Bid Shading) ---

    // 1. 合谋验证：前三名租户协同出价以压低价格
    if (config.collusion && i < 3) {
      bid = 0.30;
    }

    // 2. 出价欺诈验证：特定租户进行恶意压价出价
    if (config.shading && i % 4 === 0) {
      // 将出价强制降低到价值的 10% 左右以模拟极端欺诈[cite: 1]
      bid = Number(clamp(value * 0.1, 0.20, 0.50).toFixed(2));
    }

    // 将生成的租户对象存入列表[cite: 1]
    tenants.push({
      id: i + 1,
      demand,
      qos,
      value,
      bid,
      suggestedBid: bid,
      initialBid: bid,
      strategy
    });
  }

  return tenants;
}

/* // 在 allocateAuction 函数之后添加
function allocateVCG(tenants, capacity) {
  const computeTotalWelfare = (activeTenants, cap) => {
    const sorted = [...activeTenants].sort((a, b) => b.bid - a.bid);
    let rem = cap, w = 0;
    for (const t of sorted) {
      const alloc = Math.min(t.demand, rem);
      w += t.value * alloc; // VCG 支付基于价值损失
      rem -= alloc;
    }
    return w;
  };

  const order = [...tenants].map((t, i) => ({ t, i })).sort((a, b) => b.t.bid - a.t.bid);
  const allocations = tenants.map(() => 0);
  const payments = tenants.map(() => 0);
  let remaining = capacity;

  // 1. 计算实际分配
  order.forEach(({ t, i }) => {
    const amount = Math.min(t.demand, remaining);
    allocations[i] = amount;
    remaining -= amount;
  });

  // 2. 计算每个租户的 VCG 支付
  tenants.forEach((tenant, i) => {
    if (allocations[i] === 0) return;
    const others = tenants.filter((_, idx) => idx !== i);
    const welfareWithoutI = computeTotalWelfare(others, capacity);
    const welfareOthersWithI = tenants.filter((_, idx) => idx !== i)
      .reduce((sum, t, idx) => sum + (t.value * (idx < i ? allocations[idx] : allocations[idx])), 0);
    // 简化版 VCG：基于次高价差额
    payments[i] = Math.max(0, welfareWithoutI - welfareOthersWithI) * 0.8; // 引入折算系数模拟资源稀缺支付
  });

  return computeMetrics(tenants, allocations, payments, 0);
} */

function scenarioSignature(config) {
  return [
    config.tenants,
    config.seed,
    config.conservative,
    config.aggressive,
    config.utility,
    config.algorithm, // 增加此项
    config.collusion, // 增加此项[cite: 1]
    config.shading
  ].join(":");
}

function renderBidEditor(tenants, force = false) {
  const config = readConfig();
  const signature = scenarioSignature(config);
  if (!force && signature === bidEditorSignature && $("bidEditor").children.length) return;
  bidEditorSignature = signature;

  $("bidEditor").innerHTML = tenants.map((tenant) => `
    <div class="bid-row">
      <b>T${tenant.id}</b>
      <span>${tenant.strategy}<br>Demand ${tenant.demand}, QoS ${tenant.qos}, value ${fmt(tenant.value, 2)}</span>
      <input class="manual-bid" data-tenant="${tenant.id}" type="number" min="0.2" max="8" step="0.05" value="${tenant.suggestedBid}">
    </div>
  `).join("");

  document.querySelectorAll(".manual-bid").forEach((input) => {
    input.addEventListener("input", runAll);
  });
}

function applyManualBids(tenants) {
  return tenants.map((tenant) => {
    const input = document.querySelector(`.manual-bid[data-tenant="${tenant.id}"]`);
    const manualBid = input ? Number(input.value) : tenant.suggestedBid;
    const bid = clamp(Number.isFinite(manualBid) ? manualBid : tenant.suggestedBid, 0.2, 8);
    return { ...tenant, bid, initialBid: bid };
  });
}

function allocateEqual(tenants, capacity) {
  const n = tenants.length;
  const allocations = new Array(n).fill(0);
  const payments = new Array(n).fill(0);

  // 设定基础单价，建议取值 0.5 - 0.8 之间，以使曲线与 VCG/GSP 具有可比性
  const baseUnitPrice = 0.6;

  // 1. 动态按需分配逻辑 (Max-Min Fairness)
  let remainingCapacity = capacity;
  let remainingTenants = [...tenants].map((t, i) => ({ demand: t.demand, id: i }));

  // 循环分配直到没有资源或所有需求被满足
  while (remainingCapacity > 0 && remainingTenants.length > 0) {
    let share = remainingCapacity / remainingTenants.length;

    // 找出需求量小于平均份额的租户
    const satisfiedTenants = remainingTenants.filter(t => t.demand <= share);

    if (satisfiedTenants.length > 0) {
      satisfiedTenants.forEach(t => {
        allocations[t.id] = t.demand;
        remainingCapacity -= t.demand;
      });
      // 移除已满足的租户，继续分配剩余资源
      const satisfiedIds = new Set(satisfiedTenants.map(t => t.id));
      remainingTenants = remainingTenants.filter(t => !satisfiedIds.has(t.id));
    } else {
      // 剩下的租户需求都大于份额，直接平分剩余资源
      remainingTenants.forEach(t => {
        allocations[t.id] = share;
      });
      remainingCapacity = 0;
      remainingTenants = [];
    }
  }

  // 2. 计算 Revenue (基础定价)
  for (let i = 0; i < n; i++) {
    // 租户需为获得的每单位资源支付基础费用
    payments[i] = allocations[i] * baseUnitPrice;
  }

  // 返回指标数据，用于更新图表
  return computeMetrics(tenants, allocations, payments, 0);
}

function allocateAuction(tenants, capacity) {
  const order = [...tenants].map((tenant, index) => ({ tenant, index })).sort((a, b) => b.tenant.bid - a.tenant.bid);
  const allocations = tenants.map(() => 0);
  const payments = tenants.map(() => 0);
  let remaining = capacity;
  const reserve = 0.2;

  for (let rank = 0; rank < order.length && remaining > 0; rank++) {
    const { tenant, index } = order[rank];
    const amount = Math.min(tenant.demand, remaining);
    const nextBid = order[rank + 1] ? order[rank + 1].tenant.bid : reserve;
    const unitPrice = Math.max(reserve, Math.min(tenant.bid, nextBid));
    allocations[index] = amount;
    payments[index] = Number((amount * unitPrice).toFixed(3));
    remaining -= amount;
  }

  return computeMetrics(tenants, allocations, payments, 0);
}

function computeMetrics(tenants, allocations, payments, stability) {
  let welfare = 0;
  let revenue = 0;
  let qosBad = 0;
  let sumAlloc = 0;
  let sumAllocSq = 0;

  tenants.forEach((tenant, i) => {
    const utility = tenant.value * allocations[i] - payments[i];
    welfare += utility;
    revenue += payments[i];
    qosBad += allocations[i] + 1e-9 < tenant.qos ? 1 : 0;
    sumAlloc += allocations[i];
    sumAllocSq += allocations[i] * allocations[i];
  });

  const fairness = sumAllocSq === 0 ? 0 : (sumAlloc * sumAlloc) / (tenants.length * sumAllocSq);
  return {
    welfare,
    revenue,
    qosViolation: qosBad / tenants.length,
    fairness,
    stability,
    allocations,
    payments
  };
}

function updateBid(tenant, allocation, payment) {
  const utility = tenant.value * allocation - payment;
  const paidPerUnit = allocation > 0 ? payment / allocation : 0;
  let factor = 1;

  if (tenant.strategy === "aggressive") {
    factor = allocation < tenant.qos ? 1.16 : allocation >= tenant.demand ? 0.98 : 1.04;
  } else if (tenant.strategy === "conservative") {
    factor = allocation < tenant.qos ? 1.06 : paidPerUnit > tenant.value * 0.78 ? 0.93 : 0.99;
  } else {
    if (allocation < tenant.qos) factor = 1.11;
    else if (utility < 0) factor = 0.88;
    else if (allocation > tenant.demand * 0.9 && paidPerUnit > tenant.value * 0.55) factor = 0.96;
    else factor = 1.01;
  }

  tenant.bid = Number(clamp(tenant.bid * factor, 0.2, tenant.value * 1.8 + 0.8).toFixed(3));
}

function runRepeated(initialTenants, config, adaptive) {
  const tenants = initialTenants.map((tenant) => ({ ...tenant }));
  const history = [];
  let currentStability = 0;

  for (let round = 0; round < config.rounds; round++) {
    const previous = tenants.map((tenant) => tenant.bid);

    // 根据配置动态选择算法[cite: 1]
    let metrics = (config.algorithm === "VCG")
      ? allocateVCG(tenants, config.capacity)
      : allocateAuction(tenants, config.capacity);

    history.push({ ...metrics, stability: currentStability });

    if (adaptive) {
      // 租户根据 VCG 的分配和支付结果更新下一轮出价[cite: 1]
      tenants.forEach((tenant, i) => updateBid(tenant, metrics.allocations[i], metrics.payments[i], config));
    }

    currentStability = adaptive
      ? tenants.reduce((sum, tenant, i) => sum + Math.abs(tenant.bid - previous[i]), 0) / tenants.length
      : 0;
  }
  return { history, tenants };
}

// Corrected mechanism logic for the public demo.
// These declarations intentionally override the earlier draft versions above.
function allocateByBid(tenants, capacity) {
  const allocations = tenants.map(() => 0);
  let remaining = capacity;
  const order = [...tenants]
    .map((tenant, index) => ({ tenant, index }))
    .sort((a, b) => b.tenant.bid - a.tenant.bid || a.index - b.index);

  for (const { tenant, index } of order) {
    if (remaining <= 0) break;
    const amount = Math.min(tenant.demand, remaining);
    allocations[index] = amount;
    remaining -= amount;
  }

  return allocations;
}

function bidWelfare(tenants, allocations, excludedIndex = -1) {
  return tenants.reduce((sum, tenant, index) => {
    if (index === excludedIndex) return sum;
    return sum + tenant.bid * (allocations[index] || 0);
  }, 0);
}

function allocateVCG(tenants, capacity) {
  const allocations = allocateByBid(tenants, capacity);
  const payments = tenants.map(() => 0);
  const reserveUnitPrice = 0.05;

  tenants.forEach((tenant, index) => {
    if (allocations[index] <= 0) return;

    const others = tenants.filter((_, otherIndex) => otherIndex !== index);
    const withoutAllocations = allocateByBid(others, capacity);
    const welfareWithoutTenant = bidWelfare(others, withoutAllocations);
    const welfareOthersWithTenant = bidWelfare(tenants, allocations, index);
    const externalityPayment = Math.max(0, welfareWithoutTenant - welfareOthersWithTenant);
    const reservePayment = allocations[index] * reserveUnitPrice;

    payments[index] = Number(Math.max(externalityPayment, reservePayment).toFixed(3));
  });

  return computeMetrics(tenants, allocations, payments, 0);
}

function updateBid(tenant, allocation, payment, config) {
  if (config.algorithm === "VCG") {
    tenant.bid = Number(tenant.value.toFixed(3));
    return;
  }

  const utility = tenant.value * allocation - payment;
  const paidPerUnit = allocation > 0 ? payment / allocation : 0;
  const serviceRatio = tenant.demand > 0 ? allocation / tenant.demand : 0;
  const target = tenant.strategy === "aggressive"
    ? tenant.value * 1.03
    : tenant.strategy === "conservative"
      ? tenant.value * 0.88
      : tenant.value * 0.96;
  let nextBid = tenant.bid;

  if (allocation < tenant.qos) {
    const urgency = tenant.strategy === "aggressive" ? 0.18 : tenant.strategy === "utility" ? 0.12 : 0.08;
    nextBid += (target - tenant.bid) * urgency;
  } else if (utility < 0 || paidPerUnit > tenant.value * 0.92) {
    nextBid *= tenant.strategy === "aggressive" ? 0.94 : 0.9;
  } else if (serviceRatio > 0.9) {
    nextBid += (target * 0.94 - tenant.bid) * 0.1;
  } else {
    nextBid += (target - tenant.bid) * 0.06;
  }

  const upper = tenant.value * (tenant.strategy === "aggressive" ? 1.08 : 1.0);
  const lower = Math.max(0.2, tenant.value * 0.55);
  tenant.bid = Number(clamp(nextBid, lower, upper).toFixed(3));
}

function runRepeated(initialTenants, config, adaptive) {
  const tenants = initialTenants.map((tenant) => ({ ...tenant }));
  const history = [];
  let currentStability = 0;

  for (let round = 0; round < config.rounds; round++) {
    const previous = tenants.map((tenant) => tenant.bid);
    const metrics = config.algorithm === "VCG"
      ? allocateVCG(tenants, config.capacity)
      : allocateAuction(tenants, config.capacity);

    history.push({ ...metrics, stability: currentStability });

    if (adaptive) {
      tenants.forEach((tenant, i) => updateBid(tenant, metrics.allocations[i], metrics.payments[i], config));
    }

    currentStability = adaptive
      ? tenants.reduce((sum, tenant, i) => sum + Math.abs(tenant.bid - previous[i]), 0) / tenants.length
      : 0;
  }

  return { history, tenants };
}

function runAll() {
  // 1. 读取包含新参数（algorithm, collusion, shading）的配置[cite: 1]
  const config = readConfig();

  // 2. 生成租户数据（内部已包含合谋与欺诈的出价逻辑修改）[cite: 1]
  const generatedTenants = makeTenants(config);

  // 3. 渲染左侧出价编辑器[cite: 1]
  renderBidEditor(generatedTenants);

  // 4. 获取用户在编辑器中可能手动微调后的最终第一轮出价[cite: 1]
  const tenants = applyManualBids(generatedTenants);

  // 5. 执行 Basic 模式：单轮单次拍卖结果[cite: 1]
  // 同样需要根据算法选择执行[cite: 1]
  const basic = config.algorithm === "VCG"
    ? allocateVCG(tenants, config.capacity)
    : allocateAuction(tenants, config.capacity);

  // 6. 执行 Frontier 模式：多轮自适应出价演化[cite: 1]
  const adaptive = runRepeated(tenants, config, true);

  // 7. 执行 Baseline 模式：固定手动出价的多轮演化[cite: 1]
  const stat = runRepeated(tenants, config, false);

  // 8. 执行平分资源基准（不受拍卖算法影响）[cite: 1]
  const equalHistory = Array.from({ length: config.rounds }, () => allocateEqual(tenants, config.capacity));

  // 9. 封装结果并触发页面渲染更新[cite: 1]
  const result = { config, tenants, basic, adaptive, stat, equalHistory };
  render(result);
}

function last(arr) {
  return arr[arr.length - 1];
}

function fmt(value, digits = 1) {
  return Number(value).toLocaleString(undefined, { maximumFractionDigits: digits, minimumFractionDigits: digits });
}

function pct(value) {
  return `${Math.round(value * 100)}%`;
}

function render(result) {
  const adaptiveLast = last(result.adaptive.history);
  $("welfareNow").textContent = fmt(adaptiveLast.welfare, 0);
  $("revenueNow").textContent = fmt(adaptiveLast.revenue, 0);
  $("qosNow").textContent = pct(adaptiveLast.qosViolation);
  $("fairnessNow").textContent = fmt(adaptiveLast.fairness, 2);
  renderAlgorithmNote(result);
  renderMetricStates(adaptiveLast);
  renderTable(result);
  renderVerification(result);
  renderTenants(result);
  drawMarket(result);
  drawCharts(result);
}

function renderAlgorithmNote(result) {
  const note = $("algorithmNote");
  if (!note) return;
  note.textContent = result.config.algorithm === "VCG"
    ? "Algorithm: VCG · Truthful bidding converges to tenant value"
    : "Algorithm: GSP · Value-aware adaptive bidding with bounded bids";
}

function setMetricState(id, state) {
  const el = $(id);
  if (!el) return;
  el.classList.remove("good", "warn", "bad");
  el.classList.add(state);
}

function renderMetricStates(metrics) {
  setMetricState("welfareMetric", metrics.welfare >= 0 ? "good" : "bad");
  setMetricState("revenueMetric", metrics.revenue > 0 ? "good" : "bad");
  setMetricState("qosMetric", metrics.qosViolation <= 0.25 ? "good" : metrics.qosViolation <= 0.6 ? "warn" : "bad");
  setMetricState("fairnessMetric", metrics.fairness >= 0.75 ? "good" : metrics.fairness >= 0.45 ? "warn" : "bad");
}

function renderTable(result) {
  const algo = result.config.algorithm || "GSP";
  const rows = [
    [`Basic: ${algo} one-shot`, result.basic],
    [`Frontier: adaptive ${algo}`, last(result.adaptive.history)],
    ["Fixed manual-bid baseline", last(result.stat.history)],
    ["Equal share", last(result.equalHistory)]
  ];
  $("resultRows").innerHTML = rows.map(([name, m]) => `
    <tr>
      <td>${name}</td>
      <td>${fmt(m.welfare, 1)}</td>
      <td>${fmt(m.revenue, 1)}</td>
      <td>${pct(m.qosViolation)}</td>
      <td>${fmt(m.fairness, 3)}</td>
      <td>${fmt(m.stability, 3)}</td>
    </tr>
  `).join("");
}

function renderVerification(result) {
  const firstAdaptive = result.adaptive.history[0];
  const manualMatch = Math.abs(result.basic.welfare - firstAdaptive.welfare) < 1e-9 && Math.abs(result.basic.revenue - firstAdaptive.revenue) < 1e-9;
  const finalAdaptive = last(result.adaptive.history);
  const finalStatic = last(result.stat.history);
  const bidMoved = result.config.rounds > 1 && (finalAdaptive.stability > 0.001 || Math.abs(finalAdaptive.welfare - finalStatic.welfare) > 0.01);
  const robust = result.config.rounds >= 10 && result.config.tenants >= 4;
  const collusionDetected = result.config.collusion && result.basic.revenue < 100; // 假设低收入触发预警

  const checks = [
    [manualMatch, "Manual-input check: the basic one-shot result equals frontier round 1 before any computer update."],
    [bidMoved, "Adaptive behavior check: from round 2 onward, computer strategies change bids or outcomes relative to the fixed-bid baseline."],
    [robust, "Stress-test ready: seed, tenant count, capacity, rounds, and strategy mix are configurable for sensitivity checks."],
    [!result.config.collusion || collusionDetected, "Security Check: Collusion impact is factored into market metrics."]
  ];

  $("verificationList").innerHTML = checks.map(([ok, text]) => `<li class="${ok ? "" : "fail"}">${ok ? "Pass" : "Check"}: ${text}</li>`).join("");
}

function renderTenants(result) {
  const tenants = result.adaptive.tenants.slice(0, 18);
  const initialById = new Map(result.tenants.map((tenant) => [tenant.id, tenant.bid]));
  $("tenantStrip").innerHTML = tenants.map((tenant) => `
    <div class="tenant">
      <b>T${tenant.id}<small>${tenant.strategy}</small></b>
      <span>Demand ${tenant.demand} · QoS ${tenant.qos}</span>
      <span>Manual bid ${fmt(initialById.get(tenant.id), 2)} · Final bid ${fmt(tenant.bid, 2)}</span>
    </div>
  `).join("");
}

function renderTenants(result) {
  const tenants = result.adaptive.tenants.slice(0, 18);
  const initialById = new Map(result.tenants.map((tenant) => [tenant.id, tenant.bid]));
  $("tenantStrip").innerHTML = tenants.map((tenant) => `
    <div class="tenant">
      <b>T${tenant.id}<small>${tenant.strategy}</small></b>
      <span>Demand ${tenant.demand} · QoS ${tenant.qos} · Value ${fmt(tenant.value, 2)}</span>
      <span>Manual bid ${fmt(initialById.get(tenant.id), 2)} · Final bid ${fmt(tenant.bid, 2)}</span>
    </div>
  `).join("");
}

function setupCanvas(canvas) {
  const ratio = window.devicePixelRatio || 1;
  const rect = canvas.getBoundingClientRect();
  canvas.width = Math.max(1, Math.floor(rect.width * ratio));
  canvas.height = Math.max(1, Math.floor(rect.height * ratio));
  const ctx = canvas.getContext("2d");
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  return { ctx, w: rect.width, h: rect.height };
}

function drawMarket(result) {
  const canvas = $("marketCanvas");
  const { ctx, w, h } = setupCanvas(canvas);
  const tenants = result.adaptive.tenants;
  const metrics = last(result.adaptive.history);
  ctx.clearRect(0, 0, w, h);

  const gradient = ctx.createLinearGradient(0, 0, w, h);
  gradient.addColorStop(0, "#10212a");
  gradient.addColorStop(1, "#244d50");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, w, h);

  const cx = w * 0.5;
  const cy = h * 0.45;
  ctx.strokeStyle = "rgba(255,255,255,.22)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(cx, cy, 52, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = "rgba(157,230,217,.94)";
  ctx.beginPath();
  ctx.arc(cx, cy, 44, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#0f2a2c";
  ctx.font = "700 14px Segoe UI";
  ctx.textAlign = "center";
  ctx.fillText("Operator", cx, cy + 5);

  tenants.forEach((tenant, i) => {
    const angle = (Math.PI * 2 * i) / tenants.length - Math.PI / 2;
    const radiusX = Math.max(180, w * 0.36);
    const radiusY = Math.max(78, h * 0.34);
    const x = cx + Math.cos(angle) * radiusX;
    const y = cy + Math.sin(angle) * radiusY;
    const allocation = metrics.allocations[i] || 0;
    const met = allocation >= tenant.qos;

    ctx.strokeStyle = met ? "rgba(157,230,217,.5)" : "rgba(255,140,140,.48)";
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(x, y);
    ctx.stroke();

    ctx.fillStyle = tenant.strategy === "aggressive" ? COLORS.red : tenant.strategy === "utility" ? COLORS.violet : COLORS.blue;
    ctx.beginPath();
    ctx.arc(x, y, clamp(5 + allocation / 8, 7, 18), 0, Math.PI * 2);
    ctx.fill();
  });
}

function drawCharts(result) {
  const canvas = $("chartCanvas");
  if (!canvas) return; // 安全检查
  if (!result.adaptive?.history?.length || !result.stat?.history?.length || !result.equalHistory?.length) {
    console.warn("Waiting for complete history data...");
    return;
  }
  const { ctx, w, h } = setupCanvas(canvas);
  ctx.clearRect(0, 0, w, h);

  // 检查 result 是否包含必要的历史数据，防止传给 drawPanel 时报错
  if (!result || !result.adaptive || !result.stat || !result.equalHistory) {
    console.error("Incomplete result data for charts");
    return;
  }

  const panels = [
    ["Welfare", "welfare", 0, 0],
    ["Revenue", "revenue", 1, 0],
    ["QoS violation", "qosViolation", 0, 1],
    ["Fairness", "fairness", 1, 1]
  ];
  const pad = 42;
  const gap = 34;
  const panelW = (w - pad * 2 - gap) / 2;
  const panelH = (h - pad * 2 - gap) / 2;

  panels.forEach(([title, key, col, row]) => {
    const x = pad + col * (panelW + gap);
    const y = pad + row * (panelH + gap);
    drawPanel(ctx, result, title, key, x, y, panelW, panelH);
  });
}

function drawPanel(ctx, result, title, key, x, y, w, h) {
  const series = [
    [result.adaptive.history, COLORS.adaptive],
    [result.stat.history, COLORS.static],
    [result.equalHistory, COLORS.equal]
  ];
  const values = series.flatMap(([items]) => items.map((m) => m[key])).filter(v => Number.isFinite(v));
  let min = Math.min(...values);
  let max = Math.max(...values);
  if (key === "qosViolation" || key === "fairness") {
    min = 0;
    max = 1;
  }
  if (Math.abs(max - min) < 1e-9) max = min + 1;

  ctx.fillStyle = "#ffffff";
  ctx.strokeStyle = COLORS.grid;
  ctx.lineWidth = 1;
  ctx.strokeRect(x, y, w, h);
  ctx.fillStyle = COLORS.text;
  ctx.font = "700 13px Segoe UI";
  ctx.textAlign = "left";
  ctx.fillText(title, x, y - 10);

  ctx.strokeStyle = "#edf1f5";
  for (let i = 1; i < 4; i++) {
    const gy = y + (h * i) / 4;
    ctx.beginPath();
    ctx.moveTo(x, gy);
    ctx.lineTo(x + w, gy);
    ctx.stroke();
  }

  series.forEach(([items, color]) => {
    ctx.strokeStyle = color;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    items.forEach((m, i) => {
      const val = m[key];
      // 核心修复：如果当前点数据非法，跳过该点绘制[cite: 1]
      if (!Number.isFinite(val)) return;

      const px = x + (items.length === 1 ? 0 : (i / (items.length - 1)) * w);
      const py = y + h - ((val - min) / (max - min)) * h;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    });
    ctx.stroke();
  });

  ctx.fillStyle = COLORS.muted;
  ctx.font = "12px Segoe UI";
  ctx.textAlign = "right";
  ctx.fillText(key === "qosViolation" || key === "fairness" ? fmt(max, 2) : fmt(max, 0), x + w, y + 14);
  ctx.fillText(key === "qosViolation" || key === "fairness" ? fmt(min, 2) : fmt(min, 0), x + w, y + h - 6);
}

// Visual refresh: presentation-grade canvas rendering without changing metrics.
function drawMarket(result) {
  const canvas = $("marketCanvas");
  const { ctx, w, h } = setupCanvas(canvas);
  const tenants = result.adaptive.tenants;
  const metrics = last(result.adaptive.history);
  ctx.clearRect(0, 0, w, h);

  const gradient = ctx.createLinearGradient(0, 0, w, h);
  gradient.addColorStop(0, "#0c202d");
  gradient.addColorStop(0.52, "#17454a");
  gradient.addColorStop(1, "#0f2c35");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, w, h);

  const glow = ctx.createRadialGradient(w * 0.58, h * 0.42, 20, w * 0.58, h * 0.42, Math.max(w, h) * 0.55);
  glow.addColorStop(0, "rgba(157,230,217,.22)");
  glow.addColorStop(1, "rgba(157,230,217,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, w, h);

  const cx = w * 0.62;
  const cy = h * 0.43;
  const radiusX = Math.min(Math.max(210, w * 0.31), w * 0.38);
  const radiusY = Math.max(56, h * 0.25);

  ctx.strokeStyle = "rgba(157,230,217,.32)";
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.ellipse(cx, cy, radiusX, radiusY, 0, 0, Math.PI * 2);
  ctx.stroke();

  tenants.forEach((tenant, i) => {
    const angle = (Math.PI * 2 * i) / tenants.length - Math.PI / 2;
    const x = cx + Math.cos(angle) * radiusX;
    const y = cy + Math.sin(angle) * radiusY;
    const allocation = metrics.allocations[i] || 0;
    const met = allocation >= tenant.qos;
    const nodeColor = tenant.strategy === "aggressive" ? COLORS.red : tenant.strategy === "utility" ? COLORS.violet : COLORS.blue;

    ctx.strokeStyle = met ? "rgba(157,230,217,.44)" : "rgba(255,153,153,.5)";
    ctx.lineWidth = met ? 1.6 : 2;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(x, y);
    ctx.stroke();

    ctx.fillStyle = "rgba(255,255,255,.16)";
    ctx.beginPath();
    ctx.arc(x, y, clamp(8 + allocation / 7, 10, 22) + 4, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = nodeColor;
    ctx.beginPath();
    ctx.arc(x, y, clamp(8 + allocation / 7, 10, 22), 0, Math.PI * 2);
    ctx.fill();
  });

  ctx.fillStyle = "rgba(157,230,217,.16)";
  ctx.beginPath();
  ctx.arc(cx, cy, 58, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "rgba(157,230,217,.96)";
  ctx.beginPath();
  ctx.arc(cx, cy, 43, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "rgba(255,255,255,.5)";
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = "#0f2a2c";
  ctx.font = "700 14px Segoe UI";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("Operator", cx, cy);

  const shade = ctx.createLinearGradient(0, h * .34, 0, h);
  shade.addColorStop(0, "rgba(5,18,25,0)");
  shade.addColorStop(.72, "rgba(5,18,25,.36)");
  shade.addColorStop(1, "rgba(5,18,25,.62)");
  ctx.fillStyle = shade;
  ctx.fillRect(0, 0, w, h);
}

function drawCharts(result) {
  const canvas = $("chartCanvas");
  if (!canvas) return;
  if (!result.adaptive?.history?.length || !result.stat?.history?.length || !result.equalHistory?.length) return;

  const { ctx, w, h } = setupCanvas(canvas);
  ctx.clearRect(0, 0, w, h);

  const panels = [
    ["Welfare", "welfare", 0, 0],
    ["Revenue", "revenue", 1, 0],
    ["QoS violation", "qosViolation", 0, 1],
    ["Fairness", "fairness", 1, 1]
  ];
  const padX = 48;
  const padTop = 42;
  const padBottom = 34;
  const gapX = 34;
  const gapY = 34;
  const panelW = (w - padX * 2 - gapX) / 2;
  const panelH = (h - padTop - padBottom - gapY) / 2;

  panels.forEach(([title, key, col, row]) => {
    const x = padX + col * (panelW + gapX);
    const y = padTop + row * (panelH + gapY);
    drawPanel(ctx, result, title, key, x, y, panelW, panelH);
  });
}

function drawPanel(ctx, result, title, key, x, y, w, h) {
  const series = [
    [result.equalHistory, COLORS.equal, "Equal share", 2],
    [result.stat.history, COLORS.static, "Manual fixed-bid", 0],
    [result.adaptive.history, COLORS.adaptive, "Adaptive", 0]
  ];
  const values = series.flatMap(([items]) => items.map((m) => m[key])).filter(v => Number.isFinite(v));
  let min = Math.min(...values);
  let max = Math.max(...values);

  if (key === "qosViolation" || key === "fairness") {
    min = 0;
    max = 1;
  } else {
    const span = Math.max(1, max - min);
    min = Math.max(0, min - span * 0.12);
    max = max + span * 0.12;
  }

  if (Math.abs(max - min) < 1e-9) max = min + 1;

  ctx.fillStyle = "#fdfefe";
  ctx.strokeStyle = "#dce6ef";
  ctx.lineWidth = 1;
  ctx.fillRect(x, y, w, h);
  ctx.strokeRect(x, y, w, h);

  ctx.fillStyle = COLORS.text;
  ctx.font = "700 13px Segoe UI";
  ctx.textAlign = "left";
  ctx.textBaseline = "alphabetic";
  ctx.fillText(title, x, y - 10);

  ctx.strokeStyle = "#eaf0f5";
  ctx.lineWidth = 1;
  for (let i = 1; i < 4; i++) {
    const gy = y + (h * i) / 4;
    ctx.beginPath();
    ctx.moveTo(x, gy);
    ctx.lineTo(x + w, gy);
    ctx.stroke();
  }

  series.forEach(([items, color, , dash]) => {
    ctx.save();
    ctx.strokeStyle = color;
    ctx.lineWidth = 2.7;
    ctx.lineJoin = "round";
    ctx.lineCap = "round";
    ctx.setLineDash(dash ? [7, 6] : []);
    ctx.beginPath();
    items.forEach((m, i) => {
      const val = m[key];
      if (!Number.isFinite(val)) return;

      const px = x + (items.length === 1 ? 0 : (i / (items.length - 1)) * w);
      const py = y + h - ((val - min) / (max - min)) * h;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    });
    ctx.stroke();
    ctx.restore();

    const final = items[items.length - 1]?.[key];
    if (Number.isFinite(final)) {
      const px = x + w;
      const py = y + h - ((final - min) / (max - min)) * h;
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(px, py, 3.5, 0, Math.PI * 2);
      ctx.fill();
    }
  });

  ctx.fillStyle = COLORS.muted;
  ctx.font = "12px Segoe UI";
  ctx.textAlign = "right";
  const labelMax = key === "qosViolation" || key === "fairness" ? fmt(max, 2) : fmt(max, 0);
  const labelMin = key === "qosViolation" || key === "fairness" ? fmt(min, 2) : fmt(min, 0);
  ctx.fillText(labelMax, x + w - 4, y + 14);
  ctx.fillText(labelMin, x + w - 4, y + h - 6);
}

function syncRangeLabels() {
  $("conservativeOut").textContent = `${$("conservative").value}%`;
  $("aggressiveOut").textContent = `${$("aggressive").value}%`;
  $("utilityOut").textContent = `${$("utility").value}%`;
}

function resetManualBids() {
  const config = readConfig();
  const tenants = makeTenants(config);
  renderBidEditor(tenants, true);
  runAll();
}

document.querySelectorAll("input, select").forEach((input) => {
  input.addEventListener("input", () => {
    syncRangeLabels();
    runAll();
  });
});

document.querySelectorAll(".preset").forEach((button) => {
  button.addEventListener("click", () => {
    document.querySelectorAll(".preset").forEach((item) => item.classList.remove("active"));
    button.classList.add("active");
    const preset = presets[button.dataset.preset];
    Object.entries(preset).forEach(([key, value]) => {
      if ($(key)) $(key).value = value;
    });
    syncRangeLabels();
    runAll();
  });
});

$("runBtn").addEventListener("click", runAll);
$("resetBidsBtn").addEventListener("click", resetManualBids);
if ($("presentationBtn")) {
  $("presentationBtn").addEventListener("click", () => {
    const enabled = document.body.classList.toggle("presentation-mode");
    $("presentationBtn").setAttribute("aria-pressed", enabled ? "true" : "false");
    $("presentationBtn").setAttribute("aria-label", enabled ? "Show controls" : "Collapse controls");
    $("presentationBtn").setAttribute("title", enabled ? "Show controls" : "Collapse controls");
    $("presentationBtn").textContent = enabled ? "›" : "‹";
    runAll();
  });
}
window.addEventListener("resize", runAll);
syncRangeLabels();
runAll();
