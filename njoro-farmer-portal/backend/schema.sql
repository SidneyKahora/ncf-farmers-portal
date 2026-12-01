/* ============================================================
   Njoro Canning Factory - Farmer Portal
   MS SQL Server schema
   ============================================================ */
IF DB_ID('NjoroFarmerPortal') IS NULL CREATE DATABASE NjoroFarmerPortal;
GO
USE NjoroFarmerPortal;
GO

/* ---------- Farmers ---------- */
CREATE TABLE dbo.Farmers (
    FarmerID      INT IDENTITY(1,1) CONSTRAINT PK_Farmers PRIMARY KEY,
    FullName      NVARCHAR(150) NOT NULL,
    Phone         VARCHAR(20)   NOT NULL,           -- login identifier, normalised to 2547XXXXXXXX
    PasswordHash  NVARCHAR(255) NOT NULL,           -- bcrypt hash, never plain text
    County        NVARCHAR(80)  NULL,
    CreatedAt     DATETIME2(0)  NOT NULL CONSTRAINT DF_Farmers_Created DEFAULT SYSUTCDATETIME(),
    CONSTRAINT UQ_Farmers_Phone UNIQUE (Phone)
);
GO

/* ---------- PostedContracts (tenders) ---------- */
CREATE TABLE dbo.PostedContracts (
    PostID               INT IDENTITY(1,1) CONSTRAINT PK_PostedContracts PRIMARY KEY,
    CropName             NVARCHAR(100)  NOT NULL,
    PricePerKg           DECIMAL(10,2)  NOT NULL CONSTRAINT CK_Posted_Price CHECK (PricePerKg > 0),
    ExpectedDurationDays INT            NOT NULL CONSTRAINT CK_Posted_Days  CHECK (ExpectedDurationDays > 0),
    Status               VARCHAR(20)    NOT NULL CONSTRAINT DF_Posted_Status DEFAULT 'Open'
                         CONSTRAINT CK_Posted_Status CHECK (Status IN ('Open','Closed')),
    ImageURL             NVARCHAR(500)  NULL,
    CreatedAt            DATETIME2(0)   NOT NULL CONSTRAINT DF_Posted_Created DEFAULT SYSUTCDATETIME()
);
GO

/* ---------- FarmerApplications ---------- */
CREATE TABLE dbo.FarmerApplications (
    AppID         INT IDENTITY(1,1) CONSTRAINT PK_FarmerApplications PRIMARY KEY,
    PostID        INT           NOT NULL CONSTRAINT FK_Apps_Post   FOREIGN KEY REFERENCES dbo.PostedContracts(PostID),
    FarmerID      INT           NOT NULL CONSTRAINT FK_Apps_Farmer FOREIGN KEY REFERENCES dbo.Farmers(FarmerID),
    ProposedAcres DECIMAL(8,2)  NOT NULL CONSTRAINT CK_Apps_Acres CHECK (ProposedAcres > 0),
    Status        VARCHAR(20)   NOT NULL CONSTRAINT DF_Apps_Status DEFAULT 'Pending'
                  CONSTRAINT CK_Apps_Status CHECK (Status IN ('Pending','Approved','Rejected')),
    AppliedAt     DATETIME2(0)  NOT NULL CONSTRAINT DF_Apps_Applied DEFAULT SYSUTCDATETIME(),
    CONSTRAINT UQ_Apps_Post_Farmer UNIQUE (PostID, FarmerID)   -- one application per farmer per tender
);
GO
CREATE INDEX IX_Apps_Farmer ON dbo.FarmerApplications (FarmerID, Status);
GO

/* ---------- ActiveContracts (created by factory staff system on approval) ---------- */
CREATE TABLE dbo.ActiveContracts (
    ContractID       INT IDENTITY(1,1) CONSTRAINT PK_ActiveContracts PRIMARY KEY,
    FarmerID         INT           NOT NULL CONSTRAINT FK_Active_Farmer FOREIGN KEY REFERENCES dbo.Farmers(FarmerID),
    CropName         NVARCHAR(100) NOT NULL,
    ContractedQtyKg  DECIMAL(12,2) NOT NULL CONSTRAINT CK_Active_Qty   CHECK (ContractedQtyKg > 0),
    PricePerKg       DECIMAL(10,2) NOT NULL CONSTRAINT CK_Active_Price CHECK (PricePerKg > 0),
    Status           VARCHAR(20)   NOT NULL CONSTRAINT DF_Active_Status DEFAULT 'Active'
                     CONSTRAINT CK_Active_Status CHECK (Status IN ('Active','Completed','Terminated')),
    CreatedAt        DATETIME2(0)  NOT NULL CONSTRAINT DF_Active_Created DEFAULT SYSUTCDATETIME()
);
GO
CREATE INDEX IX_Active_Farmer ON dbo.ActiveContracts (FarmerID, Status);
GO

/* ---------- Sample data (remove in production) ---------- */
INSERT INTO dbo.PostedContracts (CropName, PricePerKg, ExpectedDurationDays, Status, ImageURL) VALUES
('Tomatoes (Roma VF)', 38.00,  95,  'Open', 'https://images.unsplash.com/photo-1592924357228-91a4daadcfea?auto=format&fit=crop&w=1200&q=80'),
('French Beans',       62.50,  70,  'Open', 'https://images.unsplash.com/photo-1567375698348-5d9d5ae99de0?auto=format&fit=crop&w=1200&q=80'),
('Sweet Corn',         24.00,  110, 'Open', 'https://images.unsplash.com/photo-1551754655-cd27e38d2076?auto=format&fit=crop&w=1200&q=80'),
('Pineapples (MD2)',   45.00,  420, 'Open', 'https://images.unsplash.com/photo-1550258987-190a2d41a8ba?auto=format&fit=crop&w=1200&q=80');
GO

/* Seed farmer: phone 254700000001 / password "Farmer@123"
   Generate real hashes with:  node -e "console.log(require('bcryptjs').hashSync('Farmer@123',12))"
   and paste the result below. */
-- INSERT INTO dbo.Farmers (FullName, Phone, PasswordHash, County)
-- VALUES (N'Grace Wanjiru', '254700000001', '<PASTE_BCRYPT_HASH>', N'Nakuru');
GO
