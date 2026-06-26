import { Router } from "express";
import {
  MOCK_ACCOUNTS,
  MOCK_EC2_INSTANCES,
  MOCK_RDS_INSTANCES,
  MOCK_INVENTORY_RESOURCES,
} from "../mock/mockData";

const router = Router();

router.get("/accounts", (_req, res) => {
  res.json(MOCK_ACCOUNTS);
});

router.get("/accounts/:account_id/health", (req, res) => {
  const { account_id } = req.params;

  const account = MOCK_ACCOUNTS.find((a) => a.id === account_id);
  if (!account) {
    res.status(404).json({ error: true, code: "ACCOUNT_NOT_FOUND", message: "Account not found" });
    return;
  }

  const ec2 = MOCK_EC2_INSTANCES.filter((i) => i.account_id === account_id);
  const rds = MOCK_RDS_INSTANCES.filter((i) => i.account_id === account_id);
  const inventory = MOCK_INVENTORY_RESOURCES.filter((r) => r.account_id === account_id);

  const countHealth = (items: { health_status: string }[]) => ({
    critical: items.filter((i) => i.health_status === "critical").length,
    warning: items.filter((i) => i.health_status === "warning").length,
    healthy: items.filter((i) => i.health_status === "healthy").length,
  });

  const allResources = inventory;
  const total = allResources.length;
  const critical = allResources.filter((r) => r.health_status === "critical").length;
  const warning = allResources.filter((r) => r.health_status === "warning").length;
  const healthy = allResources.filter((r) => r.health_status === "healthy").length;

  const score = total === 0 ? 100 : Math.max(0, Math.min(100, 100 - critical * 10 - warning * 3));

  const ec2Health = countHealth(ec2);
  const rdsHealth = countHealth(rds);

  res.json({
    account_id,
    score,
    critical,
    warning,
    healthy,
    total,
    by_service: {
      EC2: ec2Health,
      RDS: rdsHealth,
    },
  });
});

export default router;
