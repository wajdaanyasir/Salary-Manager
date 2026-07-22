<?php
/**
 * InvertiSOL Salary Manager - Backend Actions Controller
 */
if (session_status() === PHP_SESSION_NONE) {
    session_start();
}

require_once __DIR__ . '/database.php';

// Helper to log activities
function logActivity($pdo, $type, $en, $ur) {
    $id = bin2hex(random_bytes(4));
    $stmt = $pdo->prepare("INSERT INTO activity_logs (id, type, message_en, message_ur, timestamp) VALUES (?, ?, ?, ?, CURRENT_TIMESTAMP)");
    $stmt->execute([$id, $type, $en, $ur]);
}

// Redirect helper
function redirectWithState($tab = 'dashboard', $date = null) {
    $url = "index.php?tab=" . urlencode($tab);
    if ($date) {
        $url .= "&date=" . urlencode($date);
    }
    header("Location: " . $url);
    exit();
}

// Initialize db
$pdo = getDbConnection();

// Get settings
$settingsStmt = $pdo->query("SELECT * FROM settings");
$settings = [];
while ($row = $settingsStmt->fetch()) {
    $settings[$row['key_name']] = $row['val_value'];
}
$securityPin = isset($settings['securityPin']) ? $settings['securityPin'] : '1234';

// Handle incoming action
$action = isset($_POST['action']) ? $_POST['action'] : '';

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $tab = isset($_POST['current_tab']) ? $_POST['current_tab'] : 'dashboard';
    $date = isset($_POST['current_date']) ? $_POST['current_date'] : date('Y-m-d');
    $activeShopId = isset($_SESSION['active_shop_id']) ? $_SESSION['active_shop_id'] : 'main';

    if ($action === 'login') {
        $pin = isset($_POST['pin']) ? $_POST['pin'] : '';
        if ($pin === $securityPin) {
            $_SESSION['is_logged_in'] = true;
            $_SESSION['success_msg'] = "Welcome back!";
        } else {
            $_SESSION['error_msg'] = "Incorrect PIN, please try again.";
        }
        header("Location: index.php");
        exit();
    }

    if ($action === 'logout') {
        $_SESSION['is_logged_in'] = false;
        unset($_SESSION['is_logged_in']);
        session_destroy();
        header("Location: index.php");
        exit();
    }

    // Check auth for all subsequent actions
    if (!isset($_SESSION['is_logged_in']) || $_SESSION['is_logged_in'] !== true) {
        $_SESSION['error_msg'] = "Please log in first.";
        header("Location: index.php");
        exit();
    }

    switch ($action) {
        case 'add_employee':
            $name = trim($_POST['name'] ?? '');
            $salary = intval($_POST['salary'] ?? 0);
            if ($name !== '' && $salary > 0) {
                $id = bin2hex(random_bytes(4));
                $stmt = $pdo->prepare("INSERT INTO employees (id, shop_id, name, monthly_salary, join_date) VALUES (?, ?, ?, ?, CURRENT_DATE)");
                $stmt->execute([$id, $activeShopId, $name, $salary]);
                
                logActivity($pdo, 'employee', 
                    "Created employee \"$name\" with salary Rs. " . number_format($salary), 
                    "ملازم \"$name\" بنایا گیا جس کی تنخواہ " . number_format($salary) . " روپے ہے"
                );
                $_SESSION['success_msg'] = "Employee added successfully!";
            } else {
                $_SESSION['error_msg'] = "Invalid name or salary.";
            }
            redirectWithState('employees', $date);
            break;

        case 'edit_employee':
            $id = $_POST['id'] ?? '';
            $name = trim($_POST['name'] ?? '');
            $salary = intval($_POST['salary'] ?? 0);
            if ($id !== '' && $name !== '' && $salary > 0) {
                $stmt = $pdo->prepare("UPDATE employees SET name = ?, monthly_salary = ? WHERE id = ?");
                $stmt->execute([$name, $salary, $id]);
                
                logActivity($pdo, 'employee', 
                    "Updated employee \"$name\" details.", 
                    "ملازم \"$name\" کی تفصیلات اپ ڈیٹ کی گئیں"
                );
                $_SESSION['success_msg'] = "Employee updated successfully!";
            }
            redirectWithState('employees', $date);
            break;

        case 'delete_employee':
            $id = $_POST['id'] ?? '';
            if ($id !== '') {
                // Fetch name first
                $nameStmt = $pdo->prepare("SELECT name FROM employees WHERE id = ?");
                $nameStmt->execute([$id]);
                $emp = $nameStmt->fetch();
                $name = $emp ? $emp['name'] : 'Employee';

                // Delete employee and cascade manually
                $stmt = $pdo->prepare("DELETE FROM employees WHERE id = ?");
                $stmt->execute([$id]);
                $pdo->prepare("DELETE FROM attendance WHERE employee_id = ?")->execute([$id]);
                $pdo->prepare("DELETE FROM leaves WHERE employee_id = ?")->execute([$id]);

                logActivity($pdo, 'employee', 
                    "Deleted employee \"$name\" and purged all associated records.", 
                    "ملازم \"$name\" اور ان کا تمام متعلقہ ریکارڈ حذف کر دیا گیا"
                );
                $_SESSION['success_msg'] = "Employee and associated records deleted.";
            }
            redirectWithState('employees', $date);
            break;

        case 'mark_attendance':
            $employeeId = $_POST['employee_id'] ?? '';
            $status = $_POST['status'] ?? 'present';
            
            if ($employeeId !== '' && $date !== '') {
                // Check if attendance record exists
                $checkStmt = $pdo->prepare("SELECT id FROM attendance WHERE employee_id = ? AND date = ?");
                $checkStmt->execute([$employeeId, $date]);
                $record = $checkStmt->fetch();

                if ($record) {
                    $stmt = $pdo->prepare("UPDATE attendance SET status = ? WHERE id = ?");
                    $stmt->execute([$status, $record['id']]);
                } else {
                    $id = bin2hex(random_bytes(4));
                    $stmt = $pdo->prepare("INSERT INTO attendance (id, employee_id, shop_id, date, status, has_extra_work) VALUES (?, ?, ?, ?, ?, 0)");
                    $stmt->execute([$id, $employeeId, $activeShopId, $date, $status]);
                }
                
                // Get name for logging
                $nameStmt = $pdo->prepare("SELECT name FROM employees WHERE id = ?");
                $nameStmt->execute([$employeeId]);
                $emp = $nameStmt->fetch();
                $name = $emp ? $emp['name'] : 'Employee';

                logActivity($pdo, 'attendance', 
                    "Marked \"$name\" as " . ucfirst($status) . " on $date", 
                    "ملازم \"$name\" کی حاضری بتاریخ $date بطور " . ($status === 'present' ? 'حاضر' : ($status === 'absent' ? 'غیر حاضر' : 'رخصت')) . " مارک کی گئی"
                );
                $_SESSION['success_msg'] = "Attendance updated!";
            }
            redirectWithState('attendance', $date);
            break;

        case 'update_extra_work':
            $employeeId = $_POST['employee_id'] ?? '';
            $hasExtra = intval($_POST['has_extra_work'] ?? 0);
            $type = $_POST['extra_work_type'] ?? 'full_day';
            $hours = floatval($_POST['extra_work_hours'] ?? 2);
            $amount = intval($_POST['extra_work_amount'] ?? 500);

            if ($employeeId !== '' && $date !== '') {
                $checkStmt = $pdo->prepare("SELECT id, status FROM attendance WHERE employee_id = ? AND date = ?");
                $checkStmt->execute([$employeeId, $date]);
                $record = $checkStmt->fetch();

                if ($record) {
                    $stmt = $pdo->prepare("UPDATE attendance SET has_extra_work = ?, extra_work_type = ?, extra_work_hours = ?, extra_work_amount = ? WHERE id = ?");
                    $stmt->execute([$hasExtra, $type, $hours, $amount, $record['id']]);
                } else {
                    $id = bin2hex(random_bytes(4));
                    // Default status to 'present' when extra work is added
                    $stmt = $pdo->prepare("INSERT INTO attendance (id, employee_id, shop_id, date, status, has_extra_work, extra_work_type, extra_work_hours, extra_work_amount) VALUES (?, ?, ?, ?, 'present', ?, ?, ?, ?)");
                    $stmt->execute([$id, $employeeId, $activeShopId, $date, $hasExtra, $type, $hours, $amount]);
                }

                $_SESSION['success_msg'] = "Extra work updated!";
            }
            redirectWithState('attendance', $date);
            break;

        case 'mark_all_present':
            if ($date !== '') {
                // Fetch all active shop employees
                $empStmt = $pdo->prepare("SELECT id FROM employees WHERE shop_id = ?");
                $empStmt->execute([$activeShopId]);
                $employeesList = $empStmt->fetchAll();

                foreach ($employeesList as $emp) {
                    $checkStmt = $pdo->prepare("SELECT id FROM attendance WHERE employee_id = ? AND date = ?");
                    $checkStmt->execute([$emp['id'], $date]);
                    $record = $checkStmt->fetch();

                    if ($record) {
                        $pdo->prepare("UPDATE attendance SET status = 'present' WHERE id = ?")->execute([$record['id']]);
                    } else {
                        $id = bin2hex(random_bytes(4));
                        $pdo->prepare("INSERT INTO attendance (id, employee_id, shop_id, date, status, has_extra_work) VALUES (?, ?, ?, ?, 'present', 0)")
                            ->execute([$id, $emp['id'], $activeShopId, $date]);
                    }
                }

                logActivity($pdo, 'attendance', 
                    "Marked all staff as Present on $date", 
                    "$date کو تمام ملازمین کی حاضری حاضر لگائی گئی"
                );
                $_SESSION['success_msg'] = "All employees marked present!";
            }
            redirectWithState('attendance', $date);
            break;

        case 'apply_leave':
            $employeeId = $_POST['employee_id'] ?? '';
            $startDate = $_POST['start_date'] ?? '';
            $endDate = $_POST['end_date'] ?? '';
            $type = $_POST['type'] ?? 'casual';
            $isPaid = intval($_POST['is_paid'] ?? 0);
            $reason = trim($_POST['reason'] ?? '');

            if ($employeeId !== '' && $startDate !== '' && $endDate !== '') {
                // Strict validation: check for present or extra work attendance in this date range
                $conflictStmt = $pdo->prepare("SELECT COUNT(*) as count FROM attendance WHERE employee_id = ? AND date >= ? AND date <= ? AND (status = 'present' OR status = 'extra')");
                $conflictStmt->execute([$employeeId, $startDate, $endDate]);
                $conflictCount = $conflictStmt->fetch()['count'];

                if ($conflictCount > 0) {
                    $_SESSION['error_msg'] = "Cannot apply leave: Employee already has work attendance (Present/Extra) within this date range.";
                } else {
                    $id = bin2hex(random_bytes(4));
                    $stmt = $pdo->prepare("INSERT INTO leaves (id, employee_id, shop_id, start_date, end_date, type, is_paid, reason, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'pending')");
                    $stmt->execute([$id, $employeeId, $activeShopId, $startDate, $endDate, $type, $isPaid, $reason]);

                    $empStmt = $pdo->prepare("SELECT name FROM employees WHERE id = ?");
                    $empStmt->execute([$employeeId]);
                    $empName = $empStmt->fetch()['name'] ?? 'Employee';

                    logActivity($pdo, 'leave', 
                        "Leave requested for \"$empName\" from $startDate to $endDate ($type)", 
                        "ملازم \"$empName\" کے لیے $startDate سے $endDate تک چھٹی کی درخواست دی گئی"
                    );
                    $_SESSION['success_msg'] = "Leave request submitted successfully!";
                }
            }
            redirectWithState('leaves', $date);
            break;

        case 'update_leave_status':
            $id = $_POST['id'] ?? '';
            $status = $_POST['status'] ?? 'approved'; // 'approved' or 'rejected'

            if ($id !== '') {
                // Fetch leave request details
                $leaveStmt = $pdo->prepare("SELECT * FROM leaves WHERE id = ?");
                $leaveStmt->execute([$id]);
                $leaveReq = $leaveStmt->fetch();

                if ($leaveReq) {
                    $pdo->prepare("UPDATE leaves SET status = ? WHERE id = ?")->execute([$status, $id]);

                    $empStmt = $pdo->prepare("SELECT name FROM employees WHERE id = ?");
                    $empStmt->execute([$leaveReq['employee_id']]);
                    $empName = $empStmt->fetch()['name'] ?? 'Employee';

                    // If approved, automatically update attendance records to 'leave' in date range
                    if ($status === 'approved') {
                        $start = new DateTime($leaveReq['start_date']);
                        $end = new DateTime($leaveReq['end_date']);
                        $interval = new DateInterval('P1D');
                        $period = new DatePeriod($start, $interval, $end->modify('+1 day'));

                        foreach ($period as $d) {
                            $dateStr = $d->format('Y-m-d');
                            $checkStmt = $pdo->prepare("SELECT id FROM attendance WHERE employee_id = ? AND date = ?");
                            $checkStmt->execute([$leaveReq['employee_id'], $dateStr]);
                            $rec = $checkStmt->fetch();

                            if ($rec) {
                                $pdo->prepare("UPDATE attendance SET status = 'leave' WHERE id = ?")->execute([$rec['id']]);
                            } else {
                                $attId = bin2hex(random_bytes(4));
                                $pdo->prepare("INSERT INTO attendance (id, employee_id, shop_id, date, status, has_extra_work) VALUES (?, ?, ?, ?, 'leave', 0)")
                                    ->execute([$attId, $leaveReq['employee_id'], $leaveReq['shop_id'], $dateStr]);
                            }
                        }
                    }

                    logActivity($pdo, 'leave', 
                        "Leave request for \"$empName\" has been $status", 
                        "ملازم \"$empName\" کی چھٹی کی درخواست " . ($status === 'approved' ? 'منظور' : 'مسترد') . " کر دی گئی"
                    );
                    $_SESSION['success_msg'] = "Leave status updated to $status!";
                }
            }
            redirectWithState('leaves', $date);
            break;

        case 'delete_leave':
            $id = $_POST['id'] ?? '';
            if ($id !== '') {
                $pdo->prepare("DELETE FROM leaves WHERE id = ?")->execute([$id]);
                logActivity($pdo, 'leave', 'Deleted leave record', 'چھٹی کا ریکارڈ حذف کر دیا گیا');
                $_SESSION['success_msg'] = "Leave record deleted.";
            }
            redirectWithState('leaves', $date);
            break;

        case 'add_shop':
            $name = trim($_POST['name'] ?? '');
            if ($name !== '') {
                $shopId = bin2hex(random_bytes(4));
                $pdo->prepare("INSERT INTO shops (id, name, is_active) VALUES (?, ?, 0)")->execute([$shopId, $name]);
                $_SESSION['active_shop_id'] = $shopId;
                
                logActivity($pdo, 'system', 
                    "Created and switched to new shop branch: \"$name\"", 
                    "نیا برانچ دکان بنایا گیا اور اس پر منتقل ہوا: \"$name\""
                );
                $_SESSION['success_msg'] = "New branch created and switched!";
            }
            redirectWithState('dashboard', $date);
            break;

        case 'edit_shop':
            $id = $_POST['id'] ?? '';
            $name = trim($_POST['name'] ?? '');
            if ($id !== '' && $name !== '') {
                $pdo->prepare("UPDATE shops SET name = ? WHERE id = ?")->execute([$name, $id]);
                logActivity($pdo, 'system', "Renamed branch shop to \"$name\"", "برانچ دکان کا نام بدل کر \"$name\" رکھ دیا گیا");
                $_SESSION['success_msg'] = "Branch name updated!";
            }
            redirectWithState('settings', $date);
            break;

        case 'delete_shop':
            $id = $_POST['id'] ?? '';
            
            // Count total shops
            $count = $pdo->query("SELECT COUNT(*) FROM shops")->fetchColumn();
            if ($id !== '' && $count > 1) {
                $pdo->prepare("DELETE FROM shops WHERE id = ?")->execute([$id]);
                $pdo->prepare("DELETE FROM employees WHERE shop_id = ?")->execute([$id]);
                $pdo->prepare("DELETE FROM attendance WHERE shop_id = ?")->execute([$id]);
                $pdo->prepare("DELETE FROM leaves WHERE shop_id = ?")->execute([$id]);

                if ($activeShopId === $id) {
                    $nextShopId = $pdo->query("SELECT id FROM shops LIMIT 1")->fetchColumn();
                    $_SESSION['active_shop_id'] = $nextShopId;
                }

                logActivity($pdo, 'system', 'Deleted shop branch and purged its local data', 'برانچ دکان اور اس کا ڈیٹا حذف کر دیا گیا');
                $_SESSION['success_msg'] = "Branch and its entire database deleted!";
            }
            redirectWithState('settings', $date);
            break;

        case 'switch_shop':
            $id = $_POST['id'] ?? '';
            if ($id !== '') {
                $_SESSION['active_shop_id'] = $id;
                
                $shopName = $pdo->query("SELECT name FROM shops WHERE id = '$id'")->fetchColumn();
                logActivity($pdo, 'system', "Switched active branch to \"$shopName\"", "فعال برانچ کو \"$shopName\" پر تبدیل کر دیا گیا");
                $_SESSION['success_msg'] = "Switched to branch \"$shopName\"!";
            }
            redirectWithState('dashboard', $date);
            break;

        case 'update_settings':
            $languageInput = $_POST['language'] ?? 'English';
            $workingDays = intval($_POST['workingDaysPerMonth'] ?? 26);
            $extraRate = floatval($_POST['extraWorkRate'] ?? 1.5);
            $newPin = trim($_POST['securityPin'] ?? '');

            $brandNameInput = trim($_POST['brandName'] ?? 'InvertiSOL');
            $brandSubtitleInput = trim($_POST['brandSubtitle'] ?? 'Salary Manager');
            $logoTypeInput = trim($_POST['logoType'] ?? 'emoji');
            $logoValueInput = trim($_POST['logoValue'] ?? 'iS');

            // Language update
            $pdo->prepare("INSERT OR REPLACE INTO settings (key_name, val_value) VALUES ('language', ?)")->execute([$languageInput]);
            $_SESSION['language'] = $languageInput;

            // Working days
            $pdo->prepare("INSERT OR REPLACE INTO settings (key_name, val_value) VALUES ('workingDaysPerMonth', ?)")->execute([strval($workingDays)]);

            // Extra rate
            $pdo->prepare("INSERT OR REPLACE INTO settings (key_name, val_value) VALUES ('extraWorkRate', ?)")->execute([strval($extraRate)]);

            // Brand name, subtitle, logo
            $pdo->prepare("INSERT OR REPLACE INTO settings (key_name, val_value) VALUES ('brandName', ?)")->execute([$brandNameInput]);
            $pdo->prepare("INSERT OR REPLACE INTO settings (key_name, val_value) VALUES ('brandSubtitle', ?)")->execute([$brandSubtitleInput]);
            $pdo->prepare("INSERT OR REPLACE INTO settings (key_name, val_value) VALUES ('logoType', ?)")->execute([$logoTypeInput]);
            $pdo->prepare("INSERT OR REPLACE INTO settings (key_name, val_value) VALUES ('logoValue', ?)")->execute([$logoValueInput]);

            // Pin update if matches
            if ($newPin !== '') {
                $confirmPin = trim($_POST['confirmPin'] ?? '');
                if ($newPin === $confirmPin) {
                    if (strlen($newPin) === 4 && ctype_digit($newPin)) {
                        $pdo->prepare("INSERT OR REPLACE INTO settings (key_name, val_value) VALUES ('securityPin', ?)")->execute([$newPin]);
                        $_SESSION['success_msg'] = "PIN changed successfully!";
                    } else {
                        $_SESSION['error_msg'] = "PIN must be exactly 4 digits.";
                    }
                } else {
                    $_SESSION['error_msg'] = "PINs do not match, please try again.";
                }
            } else {
                $_SESSION['success_msg'] = "General application settings updated.";
            }

            logActivity($pdo, 'system', 'Updated general application settings', 'عام ایپلیکیشن کی ترتیبات کو اپ ڈیٹ کر دیا گیا');
            redirectWithState('settings', $date);
            break;

        case 'clear_logs':
            $pdo->exec("DELETE FROM activity_logs");
            redirectWithState('dashboard', $date);
            break;
    }
}
