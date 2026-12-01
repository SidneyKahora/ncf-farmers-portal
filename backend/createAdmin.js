import { getPool } from './db.js';
import bcrypt from 'bcrypt';

async function createTestAdmin() {
    try {
        const pool = await getPool();
        
        // Let Node.js natively encrypt the password
        const passwordHash = await bcrypt.hash('farmer123', 10);
        
        await pool.request().query(`
            -- Ensure the Role column exists
            IF NOT EXISTS (SELECT * FROM sys.columns WHERE object_id = OBJECT_ID('dbo.Farmers') AND name = 'Role')
            BEGIN
                ALTER TABLE dbo.Farmers ADD Role VARCHAR(20) NOT NULL DEFAULT 'Farmer' CONSTRAINT CK_Farmer_Role CHECK (Role IN ('Farmer', 'Admin'));
            END
            
            -- Wipe the broken SQL admin
            DELETE FROM Farmers WHERE Phone = '254000000000';
            
            -- Insert the correct Node admin
            INSERT INTO Farmers (FullName, Phone, PasswordHash, County, Role) 
            VALUES ('Factory Admin', '254000000000', '${passwordHash}', 'Nakuru', 'Admin');
        `);
        
        console.log('✅ Admin created successfully!');
        process.exit(0);
    } catch (error) {
        console.error('Error creating admin:', error);
        process.exit(1);
    }
}

createTestAdmin();