import { getPool, sql } from '../db.js';

/** GET /api/farmer/active - the logged-in farmer's contracts with ledger totals */
export async function getActiveContracts(req, res, next) {
  try {
    const pool = await getPool();
    const result = await pool
      .request()
      .input('farmerId', sql.Int, req.user.farmerId)
      .query(`
        SELECT ContractID, CropName, ContractedQtyKg, PricePerKg, Status, CreatedAt,
               CAST(ContractedQtyKg * PricePerKg AS DECIMAL(14,2)) AS ContractValue
        FROM dbo.ActiveContracts
        WHERE FarmerID = @farmerId
        ORDER BY CASE Status WHEN 'Active' THEN 0 ELSE 1 END, CreatedAt DESC
      `);

    const contracts = result.recordset;
    const summary = {
      activeCount: contracts.filter((c) => c.Status === 'Active').length,
      totalContractedKg: contracts
        .filter((c) => c.Status === 'Active')
        .reduce((s, c) => s + Number(c.ContractedQtyKg), 0),
      totalActiveValue: contracts
        .filter((c) => c.Status === 'Active')
        .reduce((s, c) => s + Number(c.ContractValue), 0),
    };

    res.json({ contracts, summary });
  } catch (err) {
    next(err);
  }
}

/** GET /api/farmer/applications - the farmer's applications (used for the Pending stat + history) */
export async function getMyApplications(req, res, next) {
  try {
    const pool = await getPool();
    const result = await pool
      .request()
      .input('farmerId', sql.Int, req.user.farmerId)
      .query(`
        SELECT a.AppID, a.PostID, p.CropName, p.ImageURL, a.ProposedAcres, a.Status, a.AppliedAt
        FROM dbo.FarmerApplications a
        JOIN dbo.PostedContracts p ON p.PostID = a.PostID
        WHERE a.FarmerID = @farmerId
        ORDER BY a.AppliedAt DESC
      `);
    res.json(result.recordset);
  } catch (err) {
    next(err);
  }
}
