import { Router } from "express";
import { MOCK_CLOUDWATCH_ALARMS } from "../mock/mockData";

const router = Router();

router.get("/cloudwatch/alarms", (req, res) => {
  const { account_id, state, search, page = "1", limit = "50" } = req.query as Record<string, string>;

  let alarms = [...MOCK_CLOUDWATCH_ALARMS];

  if (account_id) {
    alarms = alarms.filter((a) => a.account_id === account_id);
  }
  if (state) {
    alarms = alarms.filter((a) => a.state === state);
  }
  if (search) {
    const q = search.toLowerCase();
    alarms = alarms.filter(
      (a) =>
        a.alarm_name.toLowerCase().includes(q) ||
        a.metric_name.toLowerCase().includes(q) ||
        a.namespace.toLowerCase().includes(q)
    );
  }

  const total = alarms.length;
  const pageNum = Math.max(1, parseInt(page, 10));
  const limitNum = Math.max(1, Math.min(200, parseInt(limit, 10)));
  const start = (pageNum - 1) * limitNum;
  const paginated = alarms.slice(start, start + limitNum);

  const all = account_id ? MOCK_CLOUDWATCH_ALARMS.filter((a) => a.account_id === account_id) : MOCK_CLOUDWATCH_ALARMS;

  const stats = {
    total: all.length,
    in_alarm: all.filter((a) => a.state === "ALARM").length,
    ok: all.filter((a) => a.state === "OK").length,
    insufficient_data: all.filter((a) => a.state === "INSUFFICIENT_DATA").length,
  };

  res.json({ alarms: paginated, total, page: pageNum, limit: limitNum, stats });
});

export default router;
