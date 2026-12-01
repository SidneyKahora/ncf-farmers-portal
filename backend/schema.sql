/* ============================================================
   Njoro Canning Factory - Farmer Portal
   MySQL / MariaDB (XAMPP) schema  -  database: NCF_FarmerNetwork

   Import with phpMyAdmin (Import tab) or:
       mysql -u root < schema.sql

   Safe to re-run: every table uses CREATE TABLE IF NOT EXISTS.
   NOTE: this database is shared with the PHP CRM. If the CRM already has a table
   named Farmers, PostedContracts, FarmerApplications or ActiveContracts, rename
   one side first, otherwise IF NOT EXISTS will silently keep the CRM's version.
   ============================================================ */
CREATE DATABASE IF NOT EXISTS NCF_FarmerNetwork
    CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE NCF_FarmerNetwork;

/* ---------- Farmers: portal logins (farmers and factory marketing staff) ----------
   Rows are created by the CRM after approving a registration, or with
   `npm run seed:user`. The CRM may store PHP password_hash() values: the API accepts $2y$ bcrypt. */
CREATE TABLE IF NOT EXISTS Farmers (
    FarmerID      INT           NOT NULL AUTO_INCREMENT,
    FullName      VARCHAR(150)  NOT NULL,
    Phone         VARCHAR(20)   NOT NULL COMMENT 'login id, normalised to 2547XXXXXXXX',
    PasswordHash  VARCHAR(255)  NOT NULL COMMENT 'bcrypt, never plain text',
    County        VARCHAR(80)   NULL,
    Role          ENUM('Farmer','Admin') NOT NULL DEFAULT 'Farmer',
    CreatedAt     TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (FarmerID),
    UNIQUE KEY UQ_Farmers_Phone (Phone)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

/* ---------- PostedContracts: public tenders (marketing). No price: prices are never shown publicly. ---------- */
CREATE TABLE IF NOT EXISTS PostedContracts (
    PostID                INT           NOT NULL AUTO_INCREMENT,
    CropName              VARCHAR(100)  NOT NULL,
    ExpectedDurationDays  INT           NOT NULL,
    Status                ENUM('Open','Closed') NOT NULL DEFAULT 'Open',
    ImageURL              VARCHAR(500)  NULL COMMENT 'local path such as /crops/cabbage.jpg',
    CreatedAt             TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (PostID),
    KEY IX_Posted_Status (Status, CreatedAt),
    CONSTRAINT CK_Posted_Days CHECK (ExpectedDurationDays > 0)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

/* ---------- FarmerApplications: a logged-in farmer applying for a tender (the CRM reviews these) ---------- */
CREATE TABLE IF NOT EXISTS FarmerApplications (
    AppID          INT            NOT NULL AUTO_INCREMENT,
    PostID         INT            NOT NULL,
    FarmerID       INT            NOT NULL,
    ProposedAcres  DECIMAL(8,2)   NOT NULL,
    Status         ENUM('Pending','Approved','Rejected') NOT NULL DEFAULT 'Pending',
    AppliedAt      TIMESTAMP      NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (AppID),
    UNIQUE KEY UQ_Apps_Post_Farmer (PostID, FarmerID),   -- one application per farmer per tender
    KEY IX_Apps_Farmer (FarmerID, Status),
    CONSTRAINT FK_Apps_Post   FOREIGN KEY (PostID)   REFERENCES PostedContracts(PostID),
    CONSTRAINT FK_Apps_Farmer FOREIGN KEY (FarmerID) REFERENCES Farmers(FarmerID),
    CONSTRAINT CK_Apps_Acres CHECK (ProposedAcres > 0)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

/* ---------- ActiveContracts: created by the CRM when a farmer is contracted; read-only in the portal ---------- */
CREATE TABLE IF NOT EXISTS ActiveContracts (
    ContractID       INT            NOT NULL AUTO_INCREMENT,
    FarmerID         INT            NOT NULL,
    CropName         VARCHAR(100)   NOT NULL,
    ContractedQtyKg  DECIMAL(12,2)  NOT NULL,
    PricePerKg       DECIMAL(10,2)  NOT NULL,
    Status           ENUM('Active','Completed','Terminated') NOT NULL DEFAULT 'Active',
    CreatedAt        TIMESTAMP      NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (ContractID),
    KEY IX_Active_Farmer (FarmerID, Status),
    CONSTRAINT FK_Active_Farmer FOREIGN KEY (FarmerID) REFERENCES Farmers(FarmerID),
    CONSTRAINT CK_Active_Qty   CHECK (ContractedQtyKg > 0),
    CONSTRAINT CK_Active_Price CHECK (PricePerKg > 0)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

/* ---------- FarmerRegistrations: submissions from the public 3-step registration wizard ----------
   The CRM works this queue. Status is free text on purpose so the CRM can use its own stages. */
CREATE TABLE IF NOT EXISTS FarmerRegistrations (
    RegistrationID    INT            NOT NULL AUTO_INCREMENT,
    /* Step 1 - about the farmer */
    FirstName         VARCHAR(60)    NOT NULL,
    LastName          VARCHAR(60)    NOT NULL,
    Phone             VARCHAR(20)    NOT NULL COMMENT 'normalised to 2547XXXXXXXX',
    Email             VARCHAR(150)   NULL,
    NationalID        VARCHAR(20)    NOT NULL,
    Gender            VARCHAR(30)    NOT NULL,
    County            VARCHAR(80)    NOT NULL,
    SubCounty         VARCHAR(100)   NOT NULL,
    Village           VARCHAR(150)   NOT NULL,
    /* Step 2 - the farm */
    TotalFarmAcres    DECIMAL(10,2)  NOT NULL,
    AcresForNjoro     DECIMAL(10,2)  NOT NULL,
    YearsFarming      SMALLINT       NOT NULL,
    WaterSource       VARCHAR(40)    NOT NULL,
    Cooperative       VARCHAR(120)   NULL,
    CropsGrown        VARCHAR(255)   NOT NULL DEFAULT '' COMMENT 'comma-separated, from the sourcing list',
    OtherCrops        VARCHAR(200)   NULL,
    /* Step 3 - partnership */
    PartnershipType   VARCHAR(30)    NOT NULL COMMENT 'Supply fresh produce | Contract farming | Both',
    PreferredContact  VARCHAR(20)    NOT NULL COMMENT 'Phone call | WhatsApp | SMS | Email',
    HeardAboutUs      VARCHAR(60)    NOT NULL,
    Notes             VARCHAR(1000)  NULL,
    ConsentGiven      TINYINT(1)     NOT NULL DEFAULT 0,
    /* Workflow (owned by the CRM) */
    Status            VARCHAR(20)    NOT NULL DEFAULT 'New',
    CreatedAt         TIMESTAMP      NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (RegistrationID),
    KEY IX_Reg_Status (Status, CreatedAt),
    KEY IX_Reg_Phone (Phone, CreatedAt),
    KEY IX_Reg_NationalID (NationalID)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

/* ---------- Sample tenders (delete in production; admins can also delete them in /admin) ---------- */
INSERT INTO PostedContracts (CropName, ExpectedDurationDays, Status, ImageURL)
SELECT * FROM (
    SELECT 'Cabbage'    AS CropName, 90  AS ExpectedDurationDays, 'Open' AS Status, '/crops/cabbage.jpg'    AS ImageURL UNION ALL
    SELECT 'Carrots',                100,                          'Open',           '/crops/carrots.jpg'             UNION ALL
    SELECT 'Sweet Corn',             110,                          'Open',           '/crops/sweet-corn.jpg'
) AS seed
WHERE NOT EXISTS (SELECT 1 FROM PostedContracts);

/* Logins: create them from the backend folder (passwords are hashed there, never in SQL):
     npm run seed:user -- 0700000001 "Farmer@123" Farmer "Grace Wanjiru"
     npm run seed:user -- 0000000000 "<strong password>" Admin "Marketing Admin"            */
