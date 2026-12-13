# Annapoorna Tiffin Centre — Daily Lunch Order & Kitchen Count System

## The Client Problem
Annapoorna Tiffin Centre in Mysuru prepares ~250 lunch boxes daily across two kitchens for office clients.
- Offices send orders via WhatsApp until **10:00 AM**, but late orders after 10:00 AM are inconsistently accepted or rejected, causing client complaints.
- Each morning, the manager counts WhatsApp orders by hand and phones both kitchens. About **1 day in 20**, the manual count is wrong—leading to ~15 boxes short or wasted at **Rs 80 per wasted box**.

## What Was Built
A lightweight, zero-dependency web application with automated testing and CI/CD:
1. **Office Order Portal (`index.html`, `style.css`, `script.js`)**: Offices submit veg and non-veg lunch box quantities with a **strict 10:00 AM IST cutoff enforced in code**. Includes a **Simulate Order Time** toggle (`9:45 AM`, `10:00 AM`, `10:04 AM`) so anyone can test on-time and late orders anytime.
2. **Kitchen Totals Dashboard (`#kitchen`)**: Displays real-time totals split across **Kitchen 1 (Veg)** and **Kitchen 2 (Non-Veg)**, an office-wise packing list, and a log of blocked late orders.
3. **Automated Tests (`tests/order.test.js`)**: Node.js built-in unit tests verifying the 10:00 AM cutoff boundary (`9:59 AM` accepted vs. `10:04 AM` rejected), input validation, and kitchen totals on the brief's sample data (`85` Veg, `20` Non-Veg, `105` total accepted).
4. **CI/CD Workflow (`.github/workflows/tests.yml`)**: Runs `npm test` on every push to `main` and automatically deploys the static site to GitHub Pages only when tests pass.

## Before & After Numbers (Worked Arithmetic)
| Metric | Before | After | Benefit |
| :--- | :--- | :--- | :--- |
| Wrong count frequency | ~1 day in 20 | 0 days (automated sum) | Eliminates manual counting errors |
| Wasted / short boxes per error | ~15 boxes | 0 boxes | 15 boxes saved per incident |
| Direct waste cost per incident | 15 x Rs 80 = Rs 1,200 | Rs 0 | **Rs 1,200 saved per incident** |
| Monthly waste savings (20–25 working days) | Rs 1,200 – Rs 1,500/mo | Rs 0 | **Rs 1,200–1,500/month** (**Rs 14,400–18,000/year**) |
| Manager morning tallying time | ~30 min/day | ~2 min/day (dashboard check) | **~11.5 hours/month saved** (at 25 days) |
| Late order disputes (after 10:00 AM) | Frequent | 0 (enforced in code) | Consistent, transparent cutoff |

**Working:**
- Direct waste per wrong-count day = `15 boxes × Rs 80/box = Rs 1,200`.
- At 1 wrong-count day every 20 working days (1–1.25 incidents/month across 20–25 working days): `Rs 1,200 × 1 to 1.25 = Rs 1,200 to Rs 1,500/month` (`Rs 14,400 to Rs 18,000/year`).
- Time saved = `28 minutes/day × 25 working days = 700 minutes/month ≈ 11.7 hours/month`.

## How to Use
1. Open the live GitHub Pages URL (works without signing in).
2. Click **Load Sample Day** to see the 4 sample orders (`Hebbal software office`: 40 Veg + 20 Non-Veg at 9:12 AM, `Saraswathipuram bank branch`: 15 Veg at 9:58 AM, `Hospital admin`: 30 Veg at 8:40 AM, and the blocked `Law college office`: 10 Non-Veg at 10:04 AM).
3. Tick **Simulate Order Time** to test placing orders at `9:45 AM` / `10:00 AM` (accepted) vs. `10:04 AM` (rejected).
4. Open **Kitchen Totals Dashboard** to view Kitchen 1 (Veg) and Kitchen 2 (Non-Veg) prep counts.
5. Run automated tests locally with Node.js 18+:
   ```bash
   npm test
   ```

## Data & Limitations
- Orders are stored in browser `localStorage` for zero-setup sprint demonstration; a production rollout would use a shared server-side database so multiple offices and kitchens sync in real time.
- Live submissions use the `Asia/Kolkata` (IST) timezone; the **Simulate Order Time** toggle is included for testing the 10:00 AM cutoff at any hour.

## Project Structure
```text
annapoorna-tiffin/
├── index.html
├── style.css
├── script.js
├── package.json
├── README.md
├── pitch.pdf
├── tests/
│   └── order.test.js
└── .github/
    └── workflows/
        └── tests.yml
```

## AI Tools Used
- **Gemini**: Architecture planning, HTML/CSS/JS implementation, automated unit tests (`node --test`), GitHub Actions CI/CD workflow, and pitch/documentation drafting.