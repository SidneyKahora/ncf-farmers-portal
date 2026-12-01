/* ============================================================
   Migration 002 - "Pitch Your Produce" submissions (public form)
   Run once against NjoroFarmerPortal. Safe to re-run.
   The factory's PHP system can read this table and update Status.
   ============================================================ */
USE NjoroFarmerPortal;
GO

IF OBJECT_ID('dbo.ProducePitches', 'U') IS NULL
BEGIN
    CREATE TABLE dbo.ProducePitches (
        PitchID      INT IDENTITY(1,1) CONSTRAINT PK_ProducePitches PRIMARY KEY,
        FullName     NVARCHAR(150) NULL,
        CropName     NVARCHAR(100) NOT NULL,
        QuantityKg   DECIMAL(12,2) NOT NULL CONSTRAINT CK_Pitch_Qty CHECK (QuantityKg > 0),
        Location     NVARCHAR(150) NOT NULL,
        Phone        VARCHAR(20)   NOT NULL,           -- normalised to 2547XXXXXXXX
        Status       VARCHAR(20)   NOT NULL CONSTRAINT DF_Pitch_Status DEFAULT 'New'
                     CONSTRAINT CK_Pitch_Status CHECK (Status IN ('New','Reviewing','Accepted','Declined')),
        SubmittedAt  DATETIME2(0)  NOT NULL CONSTRAINT DF_Pitch_Submitted DEFAULT SYSUTCDATETIME()
    );

    CREATE INDEX IX_Pitch_Status_Date ON dbo.ProducePitches (Status, SubmittedAt DESC);
    CREATE INDEX IX_Pitch_Phone_Date  ON dbo.ProducePitches (Phone, SubmittedAt DESC);
END
GO
