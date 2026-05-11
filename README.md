# Autonomous Network Slicing Marketplace Demo

This folder contains a static web demo for the ECE3280 final project:

**Autonomous Network Slicing Marketplace for Bandwidth Allocation with Adaptive Tenant Strategies**

The demo verifies two project modes:

- **Basic mode:** one manually entered auction round.
- **Frontier mode:** the first round uses the same manually entered bids, and later rounds are generated automatically by adaptive bidding strategies.

## Files to Send

Send these files together in the same folder:

- `index.html`
- `style.css`
- `app.js`
- `README.md`

The webpage depends on all three web files. If you only send `index.html`, the page will open without the correct styling and simulator logic.

Recommended sharing format:

1. Put the four files above into one folder.
2. Compress the folder into a `.zip` file.
3. Send the `.zip` file to others.

## Quick Start

### Option 1: Open Directly

1. Unzip the folder.
2. Double-click `index.html`.
3. The demo should open in the browser.

This is the simplest way and should work because the demo uses only local HTML, CSS, and JavaScript.

### Option 2: Run with a Local Server

If the browser blocks local JavaScript for any reason, run a local server.

On Windows PowerShell, open the folder containing the files and run:

```powershell
python -m http.server 8080 --bind 127.0.0.1
```

Then open:

```text
http://127.0.0.1:8080/index.html
```

If port `8080` is already used, replace it with another port, such as `8090`.

## How to Use the Demo

1. Choose a scenario:
   - `Balanced`
   - `Scarce`
   - `Heterogeneous`

2. Adjust experiment parameters:
   - `Tenants`: number of tenants in the market.
   - `Capacity`: total available bandwidth.
   - `Rounds`: number of repeated auction rounds for the frontier simulator.
   - `Seed`: reproducible random seed for tenant demand, QoS, value, and strategy generation.

3. Adjust the strategy mix:
   - `Conservative`
   - `Aggressive`
   - `Utility-aware`

4. Enter manual first-round bids:
   - Use the `Manual Round-1 Bids` panel.
   - These bids are used by the basic one-shot auction.
   - The frontier simulator also uses these same bids in round 1.
   - From round 2 onward, the computer updates bids using the adaptive strategies.

5. Click `Run Simulation`.

## What the Demo Shows

The page compares:

- `Basic: manual one-shot`
- `Frontier: adaptive multi-round`
- `Fixed manual-bid baseline`
- `Equal share`

The evaluation metrics are:

- **Social welfare:** total tenant utility.
- **Operator revenue:** total payment collected by the operator.
- **QoS violation rate:** fraction of tenants below minimum required bandwidth.
- **Jain fairness index:** fairness of bandwidth allocation.
- **Bid stability:** average bid movement across repeated rounds.

## Adaptive Strategy Rules

The frontier simulator uses three interpretable strategy types.

### Conservative

- If QoS is unmet, increase bid mildly.
- If payment per bandwidth unit is too high, decrease bid.
- Otherwise, decrease bid slightly to avoid overpaying.

### Aggressive

- If QoS is unmet, increase bid strongly.
- If full demand is satisfied, decrease bid slightly.
- Otherwise, keep increasing bid to improve allocation priority.

### Utility-aware

- If QoS is unmet, increase bid.
- If utility is negative, decrease bid sharply.
- If service is high but expensive, decrease bid.
- Otherwise, increase bid slightly for exploration.

## Verification Logic

The `Frontier Verification` panel checks:

1. The basic one-shot result equals frontier round 1 before adaptive updates.
2. From round 2 onward, adaptive strategies change bids or outcomes compared with the fixed-bid baseline.
3. The simulator supports sensitivity tests by changing seed, tenant count, capacity, rounds, and strategy mix.

## Troubleshooting

If the page looks unstyled or the simulator does not run:

- Make sure `index.html`, `style.css`, and `app.js` are in the same folder.
- Do not rename the files unless you also update the references inside `index.html`.
- Try running the local server method above.

If Python is not installed:

- Try opening `index.html` directly.
- Or use another static server, such as VS Code Live Server.

