import { db } from '../db.js';

/** GET /api/farmer/active - the logged-in farmer's contracts with ledger totals */
export async function getActiveContracts(req, res, next) {
  try {
    const [contracts] = await db.execute(
      `SELECT ContractID, CropName, ContractedQtyKg, PricePerKg, Status, CreatedAt,
              CAST(ContractedQtyKg * PricePerKg AS DECIMAL(14,2)) AS ContractValue
       FROM ActiveContracts
       WHERE FarmerID = ?
       ORDER BY CASE Status WHEN 'Active' THEN 0 ELSE 1 END, CreatedAt DESC`,
      [req.user.farmerId]
    );

    const active = contracts.filter((c) => c.Status === 'Active');
    const summary = {
      activeCount: active.length,
      totalContractedKg: active.reduce((s, c) => s + Number(c.ContractedQtyKg), 0),
      totalActiveValue: active.reduce((s, c) => s + Number(c.ContractValue), 0),
    };

    res.json({ contracts, summary });
  } catch (err) {
    next(err);
  }
}

/** GET /api/farmer/applications - the farmer's own applications (powers the Pending stat) */
export async function getMyApplications(req, res, next) {
  try {
    const [rows] = await db.execute(
      `SELECT a.AppID, a.PostID, p.CropName, p.ImageURL, a.ProposedAcres, a.Status, a.AppliedAt
       FROM FarmerApplications a
       JOIN PostedContracts p ON p.PostID = a.PostID
       WHERE a.FarmerID = ?
       ORDER BY a.AppliedAt DESC`,
      [req.user.farmerId]
    );
    res.json(rows);
  } catch (err) {
    next(err);
  }
}
