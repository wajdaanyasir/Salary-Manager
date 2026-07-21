<?php
/**
 * InvertiSOL Salary Manager - Database Connection Helper
 * Automatically handles SQLite or MySQL connection and schema creation.
 */

define('DB_MODE', 'sqlite'); // Options: 'sqlite' or 'mysql'

// MySQL Credentials (only used if DB_MODE is 'mysql')
define('MYSQL_HOST', 'localhost');
define('MYSQL_USER', 'your_database_user');
define('MYSQL_PASS', 'your_database_password');
define('MYSQL_NAME', 'your_database_name');

function getDbConnection() {
    try {
        if (DB_MODE === 'sqlite') {
            $dbPath = __DIR__ . '/database.sqlite';
            $dbExists = file_exists($dbPath);
            $pdo = new PDO("sqlite:" . $dbPath);
            $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
            $pdo->setAttribute(PDO::ATTR_DEFAULT_FETCH_MODE, PDO::FETCH_ASSOC);
            
            if (!$dbExists) {
                // Secure SQLite file
                @chmod($dbPath, 0666);
            }
            
            initDatabaseSchema($pdo);
            return $pdo;
        } else {
            // MySQL Connection
            $dsn = "mysql:host=" . MYSQL_HOST . ";charset=utf8mb4";
            $pdo = new PDO($dsn, MYSQL_USER, MYSQL_PASS);
            $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
            $pdo->setAttribute(PDO::ATTR_DEFAULT_FETCH_MODE, PDO::FETCH_ASSOC);
            
            // Create database if not exists
            $pdo->exec("CREATE DATABASE IF NOT EXISTS `" . MYSQL_NAME . "` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci");
            $pdo->exec("USE `" . MYSQL_NAME . "`");
            
            initDatabaseSchema($pdo);
            return $pdo;
        }
    } catch (PDOException $e) {
        die("<div style='font-family: sans-serif; padding: 20px; background: #fff5f5; color: #c53030; border: 1px solid #feb2b2; margin: 20px; border-radius: 8px;'>
            <h3 style='margin-top: 0;'>Database Connection Error</h3>
            <p>Could not connect to the database. Error detail: " . htmlspecialchars($e->getMessage()) . "</p>
            " . (DB_MODE === 'sqlite' ? "<p><strong>Troubleshooting SQLite:</strong> Make sure the directory <code>" . htmlspecialchars(__DIR__) . "</code> is writable by your web server, and that the PHP SQLite extension is enabled in your PHP settings.</p>" : "<p><strong>Troubleshooting MySQL:</strong> Make sure database credentials in <code>database.php</code> are correct and your MySQL server is running.</p>") . "
        </div>");
    }
}

function initDatabaseSchema($pdo) {
    // 1. Create Shops Table
    $pdo->exec("CREATE TABLE IF NOT EXISTS shops (
        id VARCHAR(50) PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        is_active INT DEFAULT 0
    )");

    // 2. Create Employees Table
    $pdo->exec("CREATE TABLE IF NOT EXISTS employees (
        id VARCHAR(50) PRIMARY KEY,
        shop_id VARCHAR(50) NOT NULL,
        name VARCHAR(255) NOT NULL,
        monthly_salary INT NOT NULL,
        join_date DATE NOT NULL
    )");

    // 3. Create Attendance Table
    $pdo->exec("CREATE TABLE IF NOT EXISTS attendance (
        id VARCHAR(50) PRIMARY KEY,
        employee_id VARCHAR(50) NOT NULL,
        shop_id VARCHAR(50) NOT NULL,
        date DATE NOT NULL,
        status VARCHAR(20) NOT NULL,
        has_extra_work INT DEFAULT 0,
        extra_work_type VARCHAR(20) DEFAULT 'full_day',
        extra_work_hours REAL DEFAULT 2.0,
        extra_work_amount INT DEFAULT 500
    )");

    // 4. Create Leaves Table
    $pdo->exec("CREATE TABLE IF NOT EXISTS leaves (
        id VARCHAR(50) PRIMARY KEY,
        employee_id VARCHAR(50) NOT NULL,
        shop_id VARCHAR(50) NOT NULL,
        start_date DATE NOT NULL,
        end_date DATE NOT NULL,
        type VARCHAR(20) NOT NULL,
        reason TEXT,
        is_paid INT DEFAULT 0,
        status VARCHAR(20) DEFAULT 'pending'
    )");

    // 5. Create Activity Logs Table
    $pdo->exec("CREATE TABLE IF NOT EXISTS activity_logs (
        id VARCHAR(50) PRIMARY KEY,
        type VARCHAR(20) NOT NULL,
        message_en TEXT NOT NULL,
        message_ur TEXT NOT NULL,
        timestamp DATETIME DEFAULT CURRENT_TIMESTAMP
    )");

    // 6. Create Settings Table
    $pdo->exec("CREATE TABLE IF NOT EXISTS settings (
        key_name VARCHAR(50) PRIMARY KEY,
        val_value TEXT NOT NULL
    )");

    // Seeding: Check if we have any shops. If none, seed defaults.
    $stmt = $pdo->query("SELECT COUNT(*) as count FROM shops");
    $shopCount = $stmt->fetch()['count'];
    
    if ($shopCount == 0) {
        // Generate random unique IDs for seeds
        $shopId = 'main';
        $empId = 'yasir';
        
        // Seed main branch
        $pdo->exec("INSERT INTO shops (id, name, is_active) VALUES ('$shopId', 'Main Branch', 1)");
        
        // Seed employee
        $pdo->exec("INSERT INTO employees (id, shop_id, name, monthly_salary, join_date) 
                    VALUES ('$empId', '$shopId', 'Yasir', 30000, '2026-07-21')");
        
        // Seed attendance record for Yasir on 2026-07-21
        $pdo->exec("INSERT INTO attendance (id, employee_id, shop_id, date, status) 
                    VALUES ('record_1', '$empId', '$shopId', '2026-07-21', 'present')");
        
        // Seed default app settings
        $pdo->exec("INSERT INTO settings (key_name, val_value) VALUES ('language', 'English')");
        $pdo->exec("INSERT INTO settings (key_name, val_value) VALUES ('workingDaysPerMonth', '26')");
        $pdo->exec("INSERT INTO settings (key_name, val_value) VALUES ('extraWorkRate', '1.5')");
        $pdo->exec("INSERT INTO settings (key_name, val_value) VALUES ('securityPin', '1234')");
        
        // Seed initial activity logs
        $pdo->exec("INSERT INTO activity_logs (id, type, message_en, message_ur, timestamp) 
                    VALUES ('log_init', 'system', 'InvertiSOL Salary Manager successfully loaded.', 'انورٹی سول سیلری مینیجر کامیابی سے لوڈ ہو گیا ہے۔', '2026-07-21 10:00:00')");
        $pdo->exec("INSERT INTO activity_logs (id, type, message_en, message_ur, timestamp) 
                    VALUES ('log_emp_yasir', 'employee', 'Preloaded employee: Yasir (Salary: Rs. 30,000) for Main Branch.', 'پہلے سے لوڈ کردہ ملازم: یاسر (تنخواہ: 30,000 روپے) مین برانچ کے لیے۔', '2026-07-21 10:30:00')");
    }
}
