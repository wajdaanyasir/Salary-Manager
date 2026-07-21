<?php
/**
 * InvertiSOL Salary Manager - Reports & CSV Exports View
 */
if (session_status() === PHP_SESSION_NONE) {
    session_start();
}

require_once __DIR__ . '/../database.php';

$activeShopId = isset($_SESSION['active_shop_id']) ? $_SESSION['active_shop_id'] : 'main';
$lang = isset($_SESSION['language']) ? $_SESSION['language'] : 'English';

// Handle default ranges
$startDate = isset($_GET['start_date']) ? $_GET['start_date'] : date('Y-m-01');
$endDate = isset($_GET['end_date']) ? $_GET['end_date'] : date('Y-m-d');

// Read settings
$pdo = getDbConnection();
$settingsStmt = $pdo->query("SELECT * FROM settings");
$settings = [];
while ($row = $settingsStmt->fetch()) {
    $settings[$row['key_name']] = $row['val_value'];
}
$workingDays = isset($settings['workingDaysPerMonth']) ? intval($settings['workingDaysPerMonth']) : 26;
$extraRateMultiplier = isset($settings['extraWorkRate']) ? floatval($settings['extraWorkRate']) : 1.5;

// Build calculation engine for range
$empStmt = $pdo->prepare("SELECT * FROM employees WHERE shop_id = ? ORDER BY name ASC");
$empStmt->execute([$activeShopId]);
$employeesList = $empStmt->fetchAll();

$reportLedger = [];
$totalPresentsInRange = 0;
$totalExtrasInRange = 0;
$grandTotalPayout = 0;

foreach ($employeesList as $emp) {
    $dailyRate = round($emp['monthly_salary'] / $workingDays);

    // Fetch attendance for date range
    $recordsStmt = $pdo->prepare("SELECT * FROM attendance WHERE employee_id = ? AND date >= ? AND date <= ?");
    $recordsStmt->execute([$emp['id'], $startDate, $endDate]);
    $empRecords = $recordsStmt->fetchAll();

    $presentCount = 0;
    $extraEarnings = 0;
    $extraDaysCount = 0;
    
    foreach ($empRecords as $r) {
        $isLegacyExtra = $r['status'] === 'extra';
        $hasExtra = ($r['has_extra_work'] == 1 || $isLegacyExtra);

        if ($r['status'] === 'present' || $r['status'] === 'extra') {
            $presentCount++;
            $totalPresentsInRange++;
        }

        if ($hasExtra) {
            $extraDaysCount++;
            $totalExtrasInRange++;
            $type = $r['extra_work_type'] ?? 'full_day';
            if ($type === 'hours') {
                $hours = $r['extra_work_hours'] ?? 2;
                $hourlyRate = ($dailyRate / 8) * $extraRateMultiplier;
                $extraEarnings += round($hours * $hourlyRate);
            } elseif ($type === 'amount') {
                $extraEarnings += $r['extra_work_amount'] ?? 500;
            } else {
                $extraEarnings += round($dailyRate * $extraRateMultiplier);
            }
        }
    }

    // Fetch leaves in range
    $leavesStmt = $pdo->prepare("SELECT COUNT(*) FROM leaves WHERE employee_id = ? AND status = 'approved' AND is_paid = 1 AND start_date >= ? AND end_date <= ?");
    $leavesStmt->execute([$emp['id'], $startDate, $endDate]);
    $paidLeavesCount = $leavesStmt->fetchColumn();

    $payableSalary = ($presentCount * $dailyRate) + ($paidLeavesCount * $dailyRate) + $extraEarnings;
    $grandTotalPayout += $payableSalary;

    $reportLedger[] = [
        'name' => $emp['name'],
        'base_salary' => $emp['monthly_salary'],
        'presents' => $presentCount,
        'paid_leaves' => $paidLeavesCount,
        'extra_earnings' => $extraEarnings,
        'net_payable' => $payableSalary
    ];
}

// -------------------------------------------------------------
// Excel-compatible CSV EXPORT TRIGGERS (Intercepts rendering)
// -------------------------------------------------------------
if (isset($_GET['export']) && $_GET['export'] === 'csv') {
    // Clear buffer
    ob_end_clean();
    
    header('Content-Type: text/csv; charset=utf-8');
    header('Content-Disposition: attachment; filename="invertisol_salary_ledger_' . $startDate . '_to_' . $endDate . '.csv"');
    
    $output = fopen('php://output', 'w');
    // UTF-8 BOM for Excel compatibility
    fprintf($output, chr(0xEF).chr(0xBB).chr(0xBF));
    
    fputcsv($output, ['InvertiSOL Salary Ledger Report']);
    fputcsv($output, ["Date Range: $startDate to $endDate"]);
    fputcsv($output, []);
    fputcsv($output, ['Employee Name', 'Base Monthly Salary (Rs.)', 'Days Present', 'Paid Leaves Approved', 'Extra Work Earnings (Rs.)', 'Net Payable Salary (Rs.)']);
    
    foreach ($reportLedger as $row) {
        fputcsv($output, [
            $row['name'],
            $row['base_salary'],
            $row['presents'],
            $row['paid_leaves'],
            $row['extra_earnings'],
            $row['net_payable']
        ]);
    }
    
    fputcsv($output, []);
    fputcsv($output, ['GRAND TOTAL PAYOUT ESTIMATE:', '', '', '', '', $grandTotalPayout]);
    
    fclose($output);
    exit();
}
?>

<!-- Filter controls -->
<div class="bg-white p-5 border border-slate-100 rounded-3xl shadow-sm flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
    <div class="flex flex-col sm:flex-row items-start sm:items-center gap-3">
        <span class="text-[10px] font-bold text-slate-400 tracking-wider uppercase whitespace-nowrap"><?php echo getTranslation('reportFilters', $lang); ?>:</span>
        <div class="flex items-center gap-2">
            <input type="date" id="report-start" value="<?php echo $startDate; ?>" class="bg-slate-50 border border-slate-100 rounded-xl px-4 py-2 text-xs font-bold text-slate-700 focus:outline-none">
            <span class="text-xs text-slate-400 font-bold"><?php echo $lang === 'English' ? 'to' : 'تک'; ?></span>
            <input type="date" id="report-end" value="<?php echo $endDate; ?>" class="bg-slate-50 border border-slate-100 rounded-xl px-4 py-2 text-xs font-bold text-slate-700 focus:outline-none">
        </div>
        <button onclick="applyReportFilters()" class="bg-slate-100 hover:bg-slate-200 text-slate-700 font-extrabold text-xs px-5 py-2.5 rounded-xl cursor-pointer focus:outline-none transition-all">
            Filter
        </button>
    </div>

    <!-- Export Button -->
    <a href="index.php?tab=reports&export=csv&start_date=<?php echo $startDate; ?>&end_date=<?php echo $endDate; ?>" class="inline-flex items-center justify-center bg-violet-600 hover:bg-violet-700 text-white font-extrabold text-xs px-5 py-3.5 rounded-2xl cursor-pointer focus:outline-none transition-all shadow-lg shadow-violet-600/10 gap-2">
        <svg class="w-4 h-4 text-white" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path></svg>
        <?php echo getTranslation('exportToExcel', $lang); ?>
    </a>
</div>

<!-- Business statistics overview -->
<div class="grid grid-cols-1 gap-4 sm:grid-cols-3 pt-2">
    <!-- Stat 1 -->
    <div class="bg-white p-5 border border-slate-100 rounded-3xl shadow-sm flex items-center justify-between">
        <div class="space-y-0.5">
            <span class="text-[9px] font-bold text-slate-400 block uppercase tracking-wider"><?php echo getTranslation('activeStaff', $lang); ?></span>
            <h5 class="text-2xl font-black text-slate-800"><?php echo count($employeesList); ?></h5>
        </div>
        <div class="w-10 h-10 bg-violet-50 text-violet-600 rounded-xl flex items-center justify-center">
            <svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"></path></svg>
        </div>
    </div>
    <!-- Stat 2 -->
    <div class="bg-white p-5 border border-slate-100 rounded-3xl shadow-sm flex items-center justify-between">
        <div class="space-y-0.5">
            <span class="text-[9px] font-bold text-slate-400 block uppercase tracking-wider"><?php echo getTranslation('presents', $lang); ?></span>
            <h5 class="text-2xl font-black text-emerald-600"><?php echo $totalPresentsInRange; ?></h5>
        </div>
        <div class="w-10 h-10 bg-emerald-50 text-emerald-600 rounded-xl flex items-center justify-center">
            <svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
        </div>
    </div>
    <!-- Stat 3 -->
    <div class="bg-white p-5 border border-slate-100 rounded-3xl shadow-sm flex items-center justify-between">
        <div class="space-y-0.5">
            <span class="text-[9px] font-bold text-slate-400 block uppercase tracking-wider"><?php echo getTranslation('extras', $lang); ?></span>
            <h5 class="text-2xl font-black text-amber-500"><?php echo $totalExtrasInRange; ?></h5>
        </div>
        <div class="w-10 h-10 bg-amber-50 text-amber-500 rounded-xl flex items-center justify-center">
            <svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
        </div>
    </div>
</div>

<!-- Ledger Summary table card -->
<div class="bg-white rounded-3xl border border-slate-100 shadow-sm p-6 flex flex-col">
    <h4 class="font-extrabold text-slate-800 text-sm border-b border-slate-50 pb-3 mb-4">
        <?php echo getTranslation('fullLedgerExport', $lang); ?>
    </h4>

    <div class="overflow-x-auto">
        <table class="min-w-full divide-y divide-slate-50">
            <thead class="bg-slate-50/50">
                <tr class="text-[10px] text-slate-400 font-bold uppercase tracking-wider">
                    <th class="px-4 py-3 text-left <?php echo $lang === 'Urdu' ? 'text-right' : ''; ?>"><?php echo getTranslation('name', $lang); ?></th>
                    <th class="px-4 py-3 text-right">Base Salary</th>
                    <th class="px-4 py-3 text-right">Work Days</th>
                    <th class="px-4 py-3 text-right">Paid Lv</th>
                    <th class="px-4 py-3 text-right">Extra Pay</th>
                    <th class="px-4 py-3 text-right">Net Payable</th>
                </tr>
            </thead>
            <tbody class="divide-y divide-slate-100 text-xs text-slate-600 font-semibold">
                <?php if (empty($reportLedger)): ?>
                    <tr>
                        <td colspan="6" class="px-4 py-12 text-center text-slate-400 font-bold">
                            <?php echo $lang === 'English' ? 'No data in selected date range.' : 'منتخب تاریخوں میں کوئی ڈیٹا نہیں ہے۔'; ?>
                        </td>
                    </tr>
                <?php else: ?>
                    <?php foreach ($reportLedger as $row): ?>
                        <tr class="hover:bg-slate-50/30 transition-colors">
                            <td class="px-4 py-3.5 font-bold text-slate-800"><?php echo htmlspecialchars($row['name']); ?></td>
                            <td class="px-4 py-3.5 text-right font-extrabold text-slate-700">Rs. <?php echo number_format($row['base_salary']); ?></td>
                            <td class="px-4 py-3.5 text-right"><?php echo $row['presents']; ?></td>
                            <td class="px-4 py-3.5 text-right text-sky-600 font-bold"><?php echo $row['paid_leaves']; ?></td>
                            <td class="px-4 py-3.5 text-right text-amber-600 font-bold">Rs. <?php echo number_format($row['extra_earnings']); ?></td>
                            <td class="px-4 py-3.5 text-right font-black text-violet-600">Rs. <?php echo number_format($row['net_payable']); ?></td>
                        </tr>
                    <?php endforeach; ?>
                <?php endif; ?>
            </tbody>
        </table>
    </div>
</div>

<script>
function applyReportFilters() {
    const start = document.getElementById('report-start').value;
    const end = document.getElementById('report-end').value;
    window.location.href = `index.php?tab=reports&start_date=${start}&end_date=${end}`;
}
</script>
