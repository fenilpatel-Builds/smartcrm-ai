import * as analyticsService from '../services/analytics/analyticsService.js';
import { AuditLog } from '../models/AuditLog.js';

export const getDashboardAnalytics = async (req, res, next) => {
  try {
    const data = await analyticsService.getDashboardMetrics(req.organizationId);
    res.json({
      success: true,
      data,
    });
  } catch (error) {
    next(error);
  }
};

export const getReports = async (req, res, next) => {
  try {
    const { startDate, endDate, reportType } = req.query;
    const reports = await analyticsService.getReportsData(req.organizationId, {
      startDate,
      endDate,
      reportType,
    });

    res.json({
      success: true,
      data: reports,
    });
  } catch (error) {
    next(error);
  }
};

export const getAuditLogs = async (req, res, next) => {
  try {
    const { search, entityType, limit = 100 } = req.query;
    const query = { organizationId: req.organizationId };

    if (entityType && entityType !== 'all') {
      query.entityType = entityType;
    }

    if (search && search.trim()) {
      const regex = { $regex: search.trim(), $options: 'i' };
      query.$or = [{ action: regex }, { entityType: regex }];
    }

    const logs = await AuditLog.find(query)
      .populate('userId', 'name email role')
      .sort({ createdAt: -1 })
      .limit(Math.min(200, Math.max(1, parseInt(limit, 10) || 100)));

    res.json({
      success: true,
      data: logs,
    });
  } catch (error) {
    next(error);
  }
};
