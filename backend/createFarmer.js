import { getPool } from './db.js';
import bcrypt from 'bcrypt';

async function createTestFarmer() {
    try {
        const pool = await getPool();
        
        // Let the backend encrypt the password exactly how it wants it
        const passwordHash = await bcrypt.hash('farmer123', 10);
        
        // We will insert all 3 possible phone formats just to be absolutely certain it catches it!
        await pool.request().query(`
            DELETE FROM Farmers; 
            
            INSERT INTO Farmers (FullName, Phone, PasswordHash, County) 
            VALUES 
            ('Jane Doe', '+254712345678', '${passwordHash}', 'Nakuru'),
            ('Jane Doe 2', '254712345678', '${passwordHash}', 'Nakuru'),
            ('Jane Doe 3', '0712345678', '${passwordHash}', 'Nakuru');
        `);
        
        console.log('✅ Test farmers created successfully!');
        process.exit(0);
    } catch (error) {
        console.error('Error creating farmer:', error);
        process.exit(1);
    }
}

createTestFarmer();