/* ============================================================
   Migration 003 - Roles + TEST admin account
   Run once against NjoroFarmerPortal. Safe to re-run.

   STEP A: generate a bcrypt hash of the admin password (from the backend folder):
       node -e "console.log(require('bcryptjs').hashSync('admin',12))"
   STEP B: paste the output into @AdminHash below, then run the whole script.

   WARNING: phone 0000000000 / password "admin" is for LOCAL TESTING ONLY.
   Delete or change it before this database is reachable by anyone else:
       DELETE FROM dbo.Farmers WHERE Phone = '254000000000';
   ============================================================ */
USE NjoroFarmerPortal;
GO

/* ---------- 1. Role column (existing farmers become 'Farmer') ---------- */
IF COL_LENGTH('dbo.Farmers', 'Role') IS NULL
BEGIN
    ALTER TABLE dbo.Farmers ADD Role VARCHAR(20) NOT NULL
        CONSTRAINT DF_Farmers_Role DEFAULT 'Farmer'
        CONSTRAINT CK_Farmers_Role CHECK (Role IN ('Farmer','Admin'));
END
GO

/* ---------- 2. Test admin ----------
   Login normalises "0000000000" -> "254000000000", so that is what must be stored. */
DECLARE @AdminHash NVARCHAR(255) = N'<PASTE_BCRYPT_HASH_HERE>';

IF @AdminHash LIKE N'<%'
    THROW 50001, 'Paste a bcrypt hash into @AdminHash before running (see header).', 1;

IF NOT EXISTS (SELECT 1 FROM dbo.Farmers WHERE Phone = '254000000000')
    INSERT INTO dbo.Farmers (FullName, Phone, PasswordHash, County, Role)
    VALUES (N'Factory Admin (TEST)', '254000000000', @AdminHash, NULL, N'Admin');
ELSE
    UPDATE dbo.Farmers SET Role = 'Admin' WHERE Phone = '254000000000';
GO
