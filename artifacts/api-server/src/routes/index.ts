import { Router, type IRouter } from "express";
import healthRouter from "./health";
import accountsRouter from "./accounts";
import ec2Router from "./ec2";
import rdsRouter from "./rds";
import cloudwatchRouter from "./cloudwatch";
import inventoryRouter from "./inventory";
import auditRouter from "./audit";

const router: IRouter = Router();

router.use(healthRouter);
router.use(accountsRouter);
router.use(ec2Router);
router.use(rdsRouter);
router.use(cloudwatchRouter);
router.use(inventoryRouter);
router.use(auditRouter);

export default router;
