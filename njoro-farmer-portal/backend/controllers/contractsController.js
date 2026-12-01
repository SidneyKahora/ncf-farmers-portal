import { getPool, sql } from '../db.js';

/** GET /api/contracts/posted - all Open tenders, flagged with whether this farmer already applied */
export async function getPostedContracts(req, res, next) {
  try {
    const pool = await getPool();
    const result = await pool
      .request()
      .input('farmerId', sql.Int, req.user.farmerId)
      .query(`
        SELECT p.PostID, p.CropName, p.PricePerKg, p.ExpectedDurationDays, p.Status, p.ImageURL,
               CASE WHEN EXISTS (
                 SELECT 1 FROM dbo.FarmerApplications a
                 WHERE a.PostID = p.PostID AND a.FarmerID = @farmerId
               ) THEN 1 ELSE 0 END AS HasApplied
        FROM dbo.PostedContracts p
        WHERE p.Status = 'Open'
        ORDER BY p.CreatedAt DESC
      `);

    res.json(result.recordset.map((r) => ({ ...r, HasApplied: !!r.HasApplied })));
  } catch (err) {
    next(err);
  }
}

/** POST /api/contracts/apply  { postId, proposedAcres } */
export async function applyForContract(req, res, next) {
  try {
    const postId = Number(req.body?.postId);
    const acres = Number(req.body?.proposedAcres);

    if (!Number.isInteger(postId) || postId <= 0) {
      return res.status(400).json({ message: 'Invalid contract.' });
    }
    if (!Number.isFinite(acres) || acres <= 0 || acres > 10000) {
      return res.status(400).json({ message: 'Enter a valid acreage greater than zero.' });
    }

    const pool = await getPool();

    const post = await pool
      .request()
      .input('postId', sql.Int, postId)
      .query("SELECT PostID FROM dbo.PostedContracts WHERE PostID = @postId AND Status = 'Open'");

    if (!post.recordset.length) {
      return res.status(404).json({ message: 'This contract is no longer open for applications.' });
    }

    try {
      const inserted = await pool
        .request()
        .input('postId', sql.Int, postId)
        .input('farmerId', sql.Int, req.user.farmerId)
        .input('acres', sql.Decimal(8, 2), acres)
        .query(`
          INSERT INTO dbo.FarmerApplications (PostID, FarmerID, ProposedAcres)
          OUTPUT INSERTED.AppID, INSERTED.Status
          VALUES (@postId, @farmerId, @acres)
        `);

      res.status(201).json({
        message: 'Application submitted. The factory team will review it shortly.',
        application: inserted.recordset[0],
      });
    } catch (err) {
      // 2627 / 2601 = unique constraint violation (already applied)
      if (err.number === 2627 || err.number === 2601) {
        return res.status(409).json({ message: 'You have already applied for this contract.' });
      }
      throw err;
    }
  } catch (err) {
    next(err);
  }
}
