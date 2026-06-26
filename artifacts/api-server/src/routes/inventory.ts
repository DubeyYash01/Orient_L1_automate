import { Router } from "express";
import { MOCK_INVENTORY_RESOURCES, MOCK_ACCOUNTS } from "../mock/mockData";

const router = Router();

const crawlStatus: Record<string, { status: string; regions_done: number; regions_total: number; started_at: string | null; last_completed_at: string | null }> = {};

router.get("/inventory", (req, res) => {
  const {
    account_id,
    region,
    service,
    health,
    search,
    tag_key,
    tag_value,
    page = "1",
    limit = "100",
  } = req.query as Record<string, string>;

  let resources = [...MOCK_INVENTORY_RESOURCES];

  if (account_id) {
    const ids = account_id.split(",");
    resources = resources.filter((r) => ids.includes(r.account_id));
  }
  if (region) {
    const regions = region.split(",");
    resources = resources.filter((r) => regions.includes(r.region));
  }
  if (service) {
    const services = service.split(",");
    resources = resources.filter((r) => services.map((s) => s.toLowerCase()).includes(r.service.toLowerCase()));
  }
  if (health) {
    resources = resources.filter((r) => r.health_status === health);
  }
  if (search) {
    const q = search.toLowerCase();
    resources = resources.filter(
      (r) =>
        r.resource_name.toLowerCase().includes(q) ||
        r.resource_id.toLowerCase().includes(q) ||
        r.arn.toLowerCase().includes(q)
    );
  }
  if (tag_key) {
    resources = resources.filter((r) => Object.keys(r.tags).some((k) => k.toLowerCase().includes(tag_key.toLowerCase())));
    if (tag_value) {
      resources = resources.filter((r) =>
        Object.entries(r.tags).some(([k, v]) => k.toLowerCase().includes(tag_key.toLowerCase()) && v.toLowerCase().includes(tag_value.toLowerCase()))
      );
    }
  }

  const total = resources.length;
  const pageNum = Math.max(1, parseInt(page, 10));
  const limitNum = Math.max(1, Math.min(500, parseInt(limit, 10)));
  const start = (pageNum - 1) * limitNum;
  const paginated = resources.slice(start, start + limitNum);

  res.json({ resources: paginated, total, page: pageNum, limit: limitNum });
});

router.get("/inventory/summary", (_req, res) => {
  const resources = MOCK_INVENTORY_RESOURCES;

  const byService: Record<string, number> = {};
  const byRegion: Record<string, number> = {};

  for (const r of resources) {
    byService[r.service] = (byService[r.service] ?? 0) + 1;
    byRegion[r.region] = (byRegion[r.region] ?? 0) + 1;
  }

  const byHealth = {
    healthy: resources.filter((r) => r.health_status === "healthy").length,
    warning: resources.filter((r) => r.health_status === "warning").length,
    critical: resources.filter((r) => r.health_status === "critical").length,
  };

  const accountsLastCrawled = MOCK_ACCOUNTS.map((acc) => {
    const cs = crawlStatus[acc.id];
    return {
      account_id: acc.id,
      name: acc.name,
      last_crawled_at: acc.last_crawled_at,
      status: cs?.status === "running" ? "running" : ("idle" as "idle" | "running" | "error"),
      regions_count: acc.regions.length,
    };
  });

  res.json({
    total_resources: resources.length,
    by_service: byService,
    by_region: byRegion,
    by_health: byHealth,
    accounts_last_crawled: accountsLastCrawled,
  });
});

router.post("/inventory/refresh", (req, res) => {
  const { account_id } = req.query as { account_id: string };

  if (!account_id) {
    res.status(400).json({ error: true, code: "MISSING_ACCOUNT_ID", message: "account_id is required" });
    return;
  }

  const account = MOCK_ACCOUNTS.find((a) => a.id === account_id);
  if (!account) {
    res.status(404).json({ error: true, code: "ACCOUNT_NOT_FOUND", message: "Account not found" });
    return;
  }

  const jobId = `job-${Date.now()}-${account_id}`;
  const regionsTotal = account.regions.length;

  crawlStatus[account_id] = {
    status: "running",
    regions_done: 0,
    regions_total: regionsTotal,
    started_at: new Date().toISOString(),
    last_completed_at: null,
  };

  // Simulate crawl completing after a delay
  let done = 0;
  const interval = setInterval(() => {
    done++;
    if (crawlStatus[account_id]) {
      crawlStatus[account_id].regions_done = done;
    }
    if (done >= regionsTotal) {
      clearInterval(interval);
      if (crawlStatus[account_id]) {
        crawlStatus[account_id].status = "idle";
        crawlStatus[account_id].last_completed_at = new Date().toISOString();
      }
      account.last_crawled_at = new Date().toISOString();
    }
  }, 1500);

  res.json({ job_id: jobId, status: "started", account_id });
});

router.get("/inventory/crawl-status", (req, res) => {
  const { account_id } = req.query as { account_id: string };

  if (!account_id) {
    res.status(400).json({ error: true, code: "MISSING_ACCOUNT_ID", message: "account_id is required" });
    return;
  }

  const account = MOCK_ACCOUNTS.find((a) => a.id === account_id);
  if (!account) {
    res.status(404).json({ error: true, code: "ACCOUNT_NOT_FOUND", message: "Account not found" });
    return;
  }

  const cs = crawlStatus[account_id] ?? {
    status: "idle",
    regions_done: 0,
    regions_total: account.regions.length,
    started_at: null,
    last_completed_at: account.last_crawled_at,
  };

  res.json({ account_id, ...cs });
});

export default router;
