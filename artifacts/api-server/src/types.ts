export interface Account {
  id: string;
  name: string;
  environment: "production" | "staging" | "development" | "sandbox";
  role_arn: string;
  regions: string[];
  status: string;
  health_score: number | null;
  last_crawled_at: string | null;
}

export interface EBSVolume {
  volume_id: string;
  size_gb: number;
  encrypted: boolean;
  volume_type: string;
}

export interface EC2Instance {
  instance_id: string;
  name: string;
  state: string;
  instance_type: string;
  availability_zone: string;
  region: string;
  account_id: string;
  account_name: string;
  private_ip: string | null;
  public_ip: string | null;
  elastic_ip: string | null;
  platform: string;
  ami_id: string;
  ami_age_days: number;
  cpu_percent: number | null;
  disk_percent: number | null;
  memory_percent: number | null;
  ssm_status: string;
  cw_agent_installed: boolean;
  encrypted_volumes: boolean;
  iam_profile: string | null;
  security_groups: string[];
  tags: Record<string, string>;
  health_status: "healthy" | "warning" | "critical";
  health_issues: string[];
  launch_time: string;
  uptime_hours: number;
  alarm_count: number;
  volumes?: EBSVolume[];
}

export interface RDSInstance {
  db_identifier: string;
  engine: string;
  engine_version: string;
  db_class: string;
  status: string;
  region: string;
  account_id: string;
  account_name: string;
  multi_az: boolean;
  encrypted: boolean;
  backup_retention_days: number;
  latest_backup: string | null;
  cpu_percent: number | null;
  storage_percent: number | null;
  connections: number | null;
  health_status: "healthy" | "warning" | "critical";
  health_issues: string[];
  pending_maintenance: string | null;
  tags: Record<string, string>;
  endpoint: string | null;
  port: number | null;
  vpc_id: string | null;
  maintenance_window: string | null;
}

export interface CloudWatchAlarm {
  alarm_name: string;
  alarm_arn: string;
  state: "OK" | "ALARM" | "INSUFFICIENT_DATA";
  metric_name: string;
  namespace: string;
  threshold: number;
  comparison_operator: string;
  account_id: string;
  region: string;
  updated_at: string;
  description: string | null;
}

export interface ResourceInventory {
  id: string;
  account_id: string;
  account_name: string;
  region: string;
  service: string;
  resource_type: string;
  resource_id: string;
  resource_name: string;
  arn: string;
  status: string;
  health_status: "healthy" | "warning" | "critical";
  tags: Record<string, string>;
  last_crawled_at: string;
}

export interface AuditEntry {
  id: string;
  action: string;
  account_id: string;
  account_name: string;
  user_id: string;
  details: string | null;
  timestamp: string;
}
