<?php
/**
 * InvertiSOL Salary Manager - Dashboard View
 */
if (session_status() === PHP_SESSION_NONE) {
    session_start();
}

$activeShopId = isset($_SESSION['active_shop_id']) ? $_SESSION['active_shop_id'] : 'main';
$lang = isset($_SESSION['language']) ? $_SESSION['language'] : 'English';
$today = date('Y-m-d');
$currentMonth = date('m');
$currentYear = date('Y');

// Fetch counts
// 1. Total active shop staff
$empCountStmt = $pdo->prepare("SELECT COUNT(*) FROM employees WHERE shop_id = ?");
$empCountStmt->execute([$activeShopId]);
$totalEmployees = $empCountStmt->fetchColumn();

// 2. Today's attendance counts
$attStmt = $pdo->prepare("SELECT status, COUNT(*) as cnt FROM attendance WHERE shop_id = ? AND date = ? GROUP BY status");
$attStmt->execute([$activeShopId, $today]);
$attRows = $attStmt->fetchAll();
$presentsToday = 0;
$absentsToday = 0;
$leavesToday = 0;
foreach ($attRows as $row) {
    if ($row['status'] === 'present' || $row['status'] === 'extra') {
        $presentsToday += $row['cnt'];
    } elseif ($row['status'] === 'absent') {
        $absentsToday += $row['cnt'];
    } elseif ($row['status'] === 'leave') {
        $leavesToday += $row['cnt'];
    }
}

// 3. Extra Work count today
$extraCountStmt = $pdo->prepare("SELECT COUNT(*) FROM attendance WHERE shop_id = ? AND date = ? AND (has_extra_work = 1 OR status = 'extra')");
$extraCountStmt->execute([$activeShopId, $today]);
$extraWorkToday = $extraCountStmt->fetchColumn();

// Fetch employees list for monthly snapshot
$empStmt = $pdo->prepare("SELECT * FROM employees WHERE shop_id = ? ORDER BY name ASC");
$empStmt->execute([$activeShopId]);
$employeesList = $empStmt->fetchAll();

// Get settings
$workingDays = isset($settings['workingDaysPerMonth']) ? intval($settings['workingDaysPerMonth']) : 26;
$extraRate = isset($settings['extraWorkRate']) ? floatval($settings['extraWorkRate']) : 1.5;

// Compute snapshot estimated payouts
$estimatedPayout = 0;
$snapshotItems = [];

foreach ($employeesList as $emp) {
    $dailyRate = round($emp['monthly_salary'] / $workingDays);
    
    // Fetch employee records for the current month
    $recordsStmt = $pdo->prepare("SELECT * FROM attendance WHERE employee_id = ? AND strftime('%m', date) = ? AND strftime('%Y', date) = ?");
    $recordsStmt->execute([$emp['id'], $currentMonth, $currentYear]);
    $empRecords = $recordsStmt->fetchAll();

    $presentCount = 0;
    $extraEarnings = 0;
    
    foreach ($empRecords as $r) {
        $isLegacyExtra = $r['status'] === 'extra';
        $hasExtra = ($r['has_extra_work'] == 1 || $isLegacyExtra);

        if ($r['status'] === 'present' || $r['status'] === 'extra') {
            $presentCount++;
        }

        if ($hasExtra) {
            $type = $r['extra_work_type'] ?? 'full_day';
            if ($type === 'hours') {
                $hours = $r['extra_work_hours'] ?? 2;
                $hourlyRate = ($dailyRate / 8) * $extraRate;
                $extraEarnings += round($hours * $hourlyRate);
            } elseif ($type === 'amount') {
                $extraEarnings += $r['extra_work_amount'] ?? 500;
            } else {
                // full day
                $extraEarnings += round($dailyRate * $extraRate);
            }
        }
    }

    // Fetch leaves
    $leavesStmt = $pdo->prepare("SELECT COUNT(*) FROM leaves WHERE employee_id = ? AND status = 'approved' AND is_paid = 1 AND strftime('%m', start_date) = ? AND strftime('%Y', start_date) = ?");
    $leavesStmt->execute([$emp['id'], $currentMonth, $currentYear]);
    $paidLeavesCount = $leavesStmt->fetchColumn();

    $payable = ($presentCount * $dailyRate) + ($paidLeavesCount * $dailyRate) + $extraEarnings;
    $estimatedPayout += $payable;

    $snapshotItems[] = [
        'name' => $emp['name'],
        'monthly_salary' => $emp['monthly_salary'],
        'present' => $presentCount,
        'extra' => $extraEarnings,
        'payable' => $payable
    ];
}

// Fetch logs
$logsStmt = $pdo->query("SELECT * FROM activity_logs ORDER BY timestamp DESC LIMIT 8");
$logsList = $logsStmt->fetchAll();
?>

<!-- KPI Stat Cards -->
<div class="grid grid-cols-1 gap-5 sm:grid-cols-3">
    <!-- Total Staff Card -->
    <div class="bg-white overflow-hidden shadow-sm border border-slate-100 rounded-3xl p-6 flex items-center justify-between">
        <div class="space-y-1">
            <p class="text-[10px] font-bold text-slate-400 tracking-wider uppercase">
                <?php echo getTranslation('totalEmployees', $lang); ?>
            </p>
            <h4 class="text-3xl font-black text-slate-800 tracking-tight">
                <?php echo $totalEmployees; ?>
            </h4>
        </div>
        <div class="w-12 h-12 rounded-2xl bg-violet-50 text-violet-600 flex items-center justify-center font-bold">
            <svg class="w-6 h-6" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"></path></svg>
        </div>
    </div>

    <!-- Presents Today Card -->
    <div class="bg-white overflow-hidden shadow-sm border border-slate-100 rounded-3xl p-6 flex items-center justify-between">
        <div class="space-y-1">
            <p class="text-[10px] font-bold text-slate-400 tracking-wider uppercase">
                <?php echo getTranslation('todaysAttendance', $lang); ?>
            </p>
            <h4 class="text-3xl font-black text-emerald-600 tracking-tight">
                <?php echo $presentsToday; ?><span class="text-xs text-slate-400 font-bold ml-1">/ <?php echo $totalEmployees; ?></span>
            </h4>
        </div>
        <div class="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold">
            <svg class="w-6 h-6" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
        </div>
    </div>

    <!-- Extra Work Card -->
    <div class="bg-white overflow-hidden shadow-sm border border-slate-100 rounded-3xl p-6 flex items-center justify-between">
        <div class="space-y-1">
            <p class="text-[10px] font-bold text-slate-400 tracking-wider uppercase">
                <?php echo getTranslation('extraWork', $lang); ?>
            </p>
            <h4 class="text-3xl font-black text-amber-600 tracking-tight">
                <?php echo $extraWorkToday; ?><span class="text-xs text-slate-400 font-semibold ml-1"><?php echo $lang === 'English' ? ' staff' : ' عملہ'; ?></span>
            </h4>
        </div>
        <div class="w-12 h-12 rounded-2xl bg-amber-50 text-amber-500 flex items-center justify-center font-bold">
            <svg class="w-6 h-6" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
        </div>
    </div>
</div>

<!-- Quick Link Actions Grid -->
<div class="grid grid-cols-2 gap-4 sm:grid-cols-4 pt-2">
    <button onclick="switchTab('employees')" class="bg-white hover:bg-slate-50 transition-all p-4 rounded-2xl border border-slate-100 shadow-sm flex flex-col items-center justify-center gap-2 cursor-pointer focus:outline-none group">
        <div class="w-10 h-10 rounded-xl bg-violet-50 text-violet-600 flex items-center justify-center group-hover:scale-110 transition-transform">
            <svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z"></path></svg>
        </div>
        <span class="text-xs font-bold text-slate-600"><?php echo getTranslation('quickAddEmployee', $lang); ?></span>
    </button>
    <button onclick="switchTab('attendance')" class="bg-white hover:bg-slate-50 transition-all p-4 rounded-2xl border border-slate-100 shadow-sm flex flex-col items-center justify-center gap-2 cursor-pointer focus:outline-none group">
        <div class="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center group-hover:scale-110 transition-transform">
            <svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"></path></svg>
        </div>
        <span class="text-xs font-bold text-slate-600"><?php echo getTranslation('quickAttendance', $lang); ?></span>
    </button>
    <button onclick="switchTab('salary')" class="bg-white hover:bg-slate-50 transition-all p-4 rounded-2xl border border-slate-100 shadow-sm flex flex-col items-center justify-center gap-2 cursor-pointer focus:outline-none group">
        <div class="w-10 h-10 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center group-hover:scale-110 transition-transform">
            <svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
        </div>
        <span class="text-xs font-bold text-slate-600"><?php echo getTranslation('quickSalary', $lang); ?></span>
    </button>
    <button onclick="switchTab('reports')" class="bg-white hover:bg-slate-50 transition-all p-4 rounded-2xl border border-slate-100 shadow-sm flex flex-col items-center justify-center gap-2 cursor-pointer focus:outline-none group">
        <div class="w-10 h-10 rounded-xl bg-violet-50 text-violet-600 flex items-center justify-center group-hover:scale-110 transition-transform">
            <svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"></path></svg>
        </div>
        <span class="text-xs font-bold text-slate-600"><?php echo getTranslation('quickReports', $lang); ?></span>
    </button>
</div>

<!-- Layout: Snapshot Table & Recent Activity Panel -->
<div class="grid grid-cols-1 gap-6 lg:grid-cols-3">
    <!-- Monthly Snapshot -->
    <div class="lg:col-span-2 bg-white shadow-sm border border-slate-100 rounded-3xl p-6 flex flex-col">
        <div class="flex items-center justify-between mb-4">
            <div class="space-y-0.5">
                <h4 class="font-extrabold text-slate-800 text-sm">
                    <?php echo getTranslation('monthlySnapshot', $lang); ?>
                </h4>
                <p class="text-[10px] text-slate-400 font-semibold uppercase tracking-wider">
                    <?php echo date('F Y'); ?>
                </p>
            </div>
            <div class="text-right">
                <span class="text-[10px] font-bold text-slate-400 block uppercase tracking-wider">Est. Payout</span>
                <span class="font-black text-violet-700 text-sm">Rs. <?php echo number_format($estimatedPayout); ?></span>
            </div>
        </div>

        <div class="overflow-x-auto flex-1">
            <table class="min-w-full divide-y divide-slate-50">
                <thead class="bg-slate-50/50">
                    <tr class="text-[10px] text-slate-400 font-bold uppercase tracking-wider">
                        <th class="px-4 py-2.5 text-left <?php echo $lang === 'Urdu' ? 'text-right' : ''; ?>"><?php echo getTranslation('name', $lang); ?></th>
                        <th class="px-4 py-2.5 text-left <?php echo $lang === 'Urdu' ? 'text-right' : ''; ?>"><?php echo getTranslation('presentDaysCol', $lang); ?></th>
                        <th class="px-4 py-2.5 text-left <?php echo $lang === 'Urdu' ? 'text-right' : ''; ?>"><?php echo getTranslation('extraCol', $lang); ?></th>
                        <th class="px-4 py-2.5 text-right"><?php echo getTranslation('payableCol', $lang); ?></th>
                    </tr>
                </thead>
                <tbody class="divide-y divide-slate-100 text-xs text-slate-600 font-semibold">
                    <?php if (empty($snapshotItems)): ?>
                        <tr>
                            <td colspan="4" class="px-4 py-8 text-center text-slate-400 font-bold">
                                <?php echo $lang === 'English' ? 'No staff preloaded.' : 'کوئی عملہ لوڈ نہیں ہے۔'; ?>
                            </td>
                        </tr>
                    <?php else: ?>
                        <?php foreach ($snapshotItems as $item): ?>
                            <tr class="hover:bg-slate-50/40 transition-colors">
                                <td class="px-4 py-3 font-bold text-slate-800"><?php echo htmlspecialchars($item['name']); ?></td>
                                <td class="px-4 py-3"><?php echo $item['present']; ?></td>
                                <td class="px-4 py-3">Rs. <?php echo number_format($item['extra']); ?></td>
                                <td class="px-4 py-3 text-right font-extrabold text-violet-600">Rs. <?php echo number_format($item['payable']); ?></td>
                            </tr>
                        <?php endforeach; ?>
                    <?php endif; ?>
                </tbody>
            </table>
        </div>
    </div>

    <!-- Recent Activity Log Panel -->
    <div class="bg-white shadow-sm border border-slate-100 rounded-3xl p-6 flex flex-col h-[350px]">
        <div class="flex items-center justify-between mb-4 border-b border-slate-50 pb-2">
            <h4 class="font-extrabold text-slate-800 text-sm">
                <?php echo getTranslation('recentActivity', $lang); ?>
            </h4>
            <form action="actions.php" method="POST">
                <input type="hidden" name="action" value="clear_logs">
                <button type="submit" class="text-[10px] font-bold text-slate-400 hover:text-rose-500 cursor-pointer focus:outline-none transition-colors uppercase tracking-wider">
                    <?php echo getTranslation('clearAll', $lang); ?>
                </button>
            </form>
        </div>

        <div class="flex-1 overflow-y-auto space-y-3 pr-1">
            <?php if (empty($logsList)): ?>
                <div class="h-full flex flex-col items-center justify-center text-slate-300">
                    <svg class="w-10 h-10 mb-2 stroke-current" fill="none" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4"></path></svg>
                    <span class="text-xs font-bold text-slate-400"><?php echo $lang === 'English' ? 'No recent activity.' : 'کوئی حالیہ سرگرمی نہیں ہے۔'; ?></span>
                </div>
            <?php else: ?>
                <?php foreach ($logsList as $log): ?>
                    <div class="flex gap-2.5 items-start p-2.5 rounded-2xl bg-slate-50 border border-slate-50 hover:bg-slate-100/50 transition-colors">
                        <div class="mt-1 w-2 h-2 rounded-full flex-shrink-0 <?php 
                            if ($log['type'] === 'attendance') echo 'bg-emerald-500';
                            elseif ($log['type'] === 'leave') echo 'bg-sky-500';
                            elseif ($log['type'] === 'employee') echo 'bg-violet-500';
                            else echo 'bg-slate-500';
                        ?>"></div>
                        <div class="flex-1 min-w-0">
                            <p class="text-[11px] font-semibold text-slate-600 leading-normal">
                                <?php echo htmlspecialchars($lang === 'English' ? $log['message_en'] : $log['message_ur']); ?>
                            </p>
                            <span class="text-[9px] text-slate-400 font-bold block mt-0.5">
                                <?php echo date('h:i A', strtotime($log['timestamp'])); ?>
                            </span>
                        </div>
                    </div>
                <?php endforeach; ?>
            <?php endif; ?>
        </div>
    </div>
</div>
