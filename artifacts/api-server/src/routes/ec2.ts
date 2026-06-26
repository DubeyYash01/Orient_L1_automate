import { Router } from "express";
import { MOCK_EC2_INSTANCES } from "../mock/mockData";

const router = Router();

router.get("/ec2", (req, res) => {
  const { account_id, region, status, health, search, page = "1", limit = "50" } = req.query as Record<string, string>;

  let instances = [...MOCK_EC2_INSTANCES];

  if (account_id) {
    instances = instances.filter((i) => i.account_id === account_id);
  }
  if (region) {
    instances = instances.filter((i) => i.region === region);
  }
  if (status) {
    instances = instances.filter((i) => i.state === status);
  }
  if (health) {
    instances = instances.filter((i) => i.health_status === health);
  }
  if (search) {
    const q = search.toLowerCase();
    instances = instances.filter(
      (i) =>
        i.name.toLowerCase().includes(q) ||
        i.instance_id.toLowerCase().includes(q)
    );
  }

  const total = instances.length;
  const pageNum = Math.max(1, parseInt(page, 10));
  const limitNum = Math.max(1, Math.min(200, parseInt(limit, 10)));
  const start = (pageNum - 1) * limitNum;
  const paginated = instances.slice(start, start + limitNum);

  const all = MOCK_EC2_INSTANCES;
  const filtered = account_id ? all.filter((i) => i.account_id === account_id) : all;

  const stats = {
    total: filtered.length,
    running: filtered.filter((i) => i.state === "running").length,
    stopped: filtered.filter((i) => i.state === "stopped").length,
    critical: filtered.filter((i) => i.health_status === "critical").length,
    warning: filtered.filter((i) => i.health_status === "warning").length,
    healthy: filtered.filter((i) => i.health_status === "healthy").length,
  };

  res.json({ instances: paginated, total, page: pageNum, limit: limitNum, stats });
});

export default router;
