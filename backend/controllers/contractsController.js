import { db } from '../db.js';

/** GET /api/contracts/posted - open tenders for the portal, flagged with whether this farmer already applied */
export async function getPostedContracts(req, res, next) {
  try {
    const [rows] = await db.execute(
      `SELECT p.PostID, p.CropName, p.ExpectedDurationDays, p.Status, p.ImageURL,
              EXISTS (
                SELECT 1 FROM FarmerApplications a
                WHERE a.PostID = p.PostID AND a.FarmerID = ?
              ) AS HasApplied
       FROM PostedContracts p
       WHERE p.Status = 'Open'
       ORDER BY p.CreatedAt DESC`,
      [req.user.farmerId]
    );

    res.json(rows.map((r) => ({ ...r, HasApplied: !!r.HasApplied })));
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

    // Factory admin accounts manage tenders; they can't apply (enforced here, not just hidden in the UI)
    const [who] = await db.execute('SELECT Role FROM Farmers WHERE FarmerID = ?', [req.user.farmerId]);
    if (who[0]?.Role === 'Admin') {
      return res.status(403).json({ message: 'Admin accounts cannot apply for tenders.' });
    }

    const [open] = await db.execute("SELECT PostID FROM PostedContracts WHERE PostID = ? AND Status = 'Open'", [postId]);
    if (!open.length) {
      return res.status(404).json({ message: 'This contract is no longer open for applications.' });
    }

    try {
      const [result] = await db.execute(
        'INSERT INTO FarmerApplications (PostID, FarmerID, ProposedAcres) VALUES (?, ?, ?)',
        [postId, req.user.farmerId, acres]
      );
      res.status(201).json({
        message: 'Application submitted. The factory team will review it shortly.',
        application: { AppID: result.insertId, Status: 'Pending' },
      });
    } catch (err) {
      if (err.code === 'ER_DUP_ENTRY') {
        return res.status(409).json({ message: 'You have already applied for this contract.' });
      }
      throw err;
    }
  } catch (err) {
    next(err);
  }
}
