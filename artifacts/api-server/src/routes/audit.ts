import { Router } from "express";
import { MOCK_AUDIT_ENTRIES } from "../mock/mockData";

const router = Router();

router.get("/audit", (req, res) => {
  const { account_id, action, page = "1", limit = "50" } = req.query as Record<string, string>;

  let entries = [...MOCK_AUDIT_ENTRIES];

  if (account_id) {
    entries = entries.filter((e) => e.account_id === account_id);
  }
  if (action) {
    const q = action.toLowerCase();
    entries = entries.filter((e) => e.action.toLowerCase().includes(q));
  }

  const total = entries.length;
  const pageNum = Math.max(1, parseInt(page, 10));
  const limitNum = Math.max(1, Math.min(200, parseInt(limit, 10)));
  const start = (pageNum - 1) * limitNum;
  const paginated = entries.slice(start, start + limitNum);

  res.json({ entries: paginated, total, page: pageNum, limit: limitNum });
});

export default router;
