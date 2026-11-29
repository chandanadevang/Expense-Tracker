const reportService = require('../services/report.service');
const ApiResponse = require('../utils/apiResponse');

class ReportController {
  async getSummaryReport(req, res, next) {
    try {
      const { startDate, endDate } = req.query;
      const report = await reportService.generateSummaryReport(req.user.id, startDate, endDate);
      return ApiResponse.success(res, 'Report generated successfully', report);
    } catch (err) {
      next(err);
    }
  }

  async exportCsv(req, res, next) {
    try {
      const { startDate, endDate } = req.query;
      const csvContent = await reportService.generateCsvReport(req.user.id, startDate, endDate);

      const filename = `expenses-export-${new Date().toISOString().split('T')[0]}.csv`;
      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
      return res.status(200).send(csvContent);
    } catch (err) {
      next(err);
    }
  }
}

module.exports = new ReportController();
