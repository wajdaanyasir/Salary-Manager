<?php
/**
 * InvertiSOL Salary Manager - Salary View
 */
if (session_status() === PHP_SESSION_NONE) {
    session_start();
}

$activeShopId = isset($_SESSION['active_shop_id']) ? $_SESSION['active_shop_id'] : 'main';
$lang = isset($_SESSION['language']) ? $_SESSION['language'] : 'English';
$selectedMonthYear = isset($_GET['month']) ? $_GET['month'] : date('Y-m');

$parts = explode('-', $selectedMonthYear);
$targetMonth = $parts[1] ?? date('m');
$targetYear = $parts[0] ?? date('Y');

// Fetch employees of active shop
$empStmt = $pdo->prepare("SELECT * FROM employees WHERE shop_id = ? ORDER BY name ASC");
$empStmt->execute([$activeShopId]);
$employeesList = $empStmt->fetchAll();

$workingDays = isset($settings['workingDaysPerMonth']) ? intval($settings['workingDaysPerMonth']) : 26;
$extraRateMultiplier = isset($settings['extraWorkRate']) ? floatval($settings['extraWorkRate']) : 1.5;

$totalMonthlyPayout = 0;
$salaryLedger = [];

foreach ($employeesList as $emp) {
    $dailyRate = round($emp['monthly_salary'] / $workingDays);

    // Fetch attendance for this month
    $recordsStmt = $pdo->prepare("SELECT * FROM attendance WHERE employee_id = ? AND strftime('%m', date) = ? AND strftime('%Y', date) = ?");
    $recordsStmt->execute([$emp['id'], $targetMonth, $targetYear]);
    $empRecords = $recordsStmt->fetchAll();

    $presentCount = 0;
    $extraEarnings = 0;
    $extraDaysCount = 0;
    
    foreach ($empRecords as $r) {
        $isLegacyExtra = $r['status'] === 'extra';
        $hasExtra = ($r['has_extra_work'] == 1 || $isLegacyExtra);

        if ($r['status'] === 'present' || $r['status'] === 'extra') {
            $presentCount++;
        }

        if ($hasExtra) {
            $extraDaysCount++;
            $type = $r['extra_work_type'] ?? 'full_day';
            if ($type === 'hours') {
                $hours = $r['extra_work_hours'] ?? 2;
                $hourlyRate = ($dailyRate / 8) * $extraRateMultiplier;
                $extraEarnings += round($hours * $hourlyRate);
            } elseif ($type === 'amount') {
                $extraEarnings += $r['extra_work_amount'] ?? 500;
            } else {
                // full day
                $extraEarnings += round($dailyRate * $extraRateMultiplier);
            }
        }
    }

    // Fetch leaves for this month
    $leavesStmt = $pdo->prepare("SELECT COUNT(*) FROM leaves WHERE employee_id = ? AND status = 'approved' AND is_paid = 1 AND strftime('%m', start_date) = ? AND strftime('%Y', start_date) = ?");
    $leavesStmt->execute([$emp['id'], $targetMonth, $targetYear]);
    $paidLeavesCount = $leavesStmt->fetchColumn();

    $payableSalary = ($presentCount * $dailyRate) + ($paidLeavesCount * $dailyRate) + $extraEarnings;
    $totalMonthlyPayout += $payableSalary;

    $salaryLedger[] = [
        'id' => $emp['id'],
        'name' => $emp['name'],
        'base_salary' => $emp['monthly_salary'],
        'daily_rate' => $dailyRate,
        'presents' => $presentCount,
        'paid_leaves' => $paidLeavesCount,
        'extra_days' => $extraDaysCount,
        'extra_earnings' => $extraEarnings,
        'net_payable' => $payableSalary
    ];
}
?>

<!-- Month selection control -->
<div class="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 bg-white p-5 border border-slate-100 rounded-3xl shadow-sm">
    <div class="flex items-center gap-3">
        <label class="text-[10px] font-bold text-slate-400 tracking-wider uppercase whitespace-nowrap">
            <?php echo $lang === 'English' ? 'SALARY PERIOD' : 'تنخواہ کا دورانیہ'; ?>:
        </label>
        <input type="month" id="salary-month" value="<?php echo $selectedMonthYear; ?>" onchange="changeSalaryMonth(this.value)" class="bg-slate-50 border border-slate-100 rounded-xl px-4 py-2.5 text-xs font-bold text-slate-700 focus:outline-none focus:ring-2 focus:ring-violet-500 cursor-pointer">
    </div>

    <!-- Estimated payout snapshot -->
    <div class="text-right">
        <span class="text-[9px] font-bold text-slate-400 block uppercase tracking-wider"><?php echo getTranslation('estimatedTotalPayout', $lang); ?></span>
        <span class="font-black text-violet-700 text-lg">Rs. <?php echo number_format($totalMonthlyPayout); ?></span>
    </div>
</div>

<!-- Salary Sheet Card -->
<div class="bg-white rounded-3xl border border-slate-100 shadow-sm p-6 overflow-hidden flex flex-col">
    <div class="flex items-center justify-between border-b border-slate-50 pb-3 mb-4">
        <h4 class="font-extrabold text-slate-800 text-sm">
            <?php echo getTranslation('salarySummary', $lang); ?>
        </h4>
        <span class="text-[10px] font-black uppercase text-slate-400 tracking-wider">
            <?php echo date('F Y', strtotime($selectedMonthYear . "-01")); ?>
        </span>
    </div>

    <div class="overflow-x-auto">
        <table class="min-w-full divide-y divide-slate-50">
            <thead class="bg-slate-50/50">
                <tr class="text-[10px] text-slate-400 font-bold uppercase tracking-wider">
                    <th class="px-4 py-3 text-left <?php echo $lang === 'Urdu' ? 'text-right' : ''; ?>"><?php echo getTranslation('name', $lang); ?></th>
                    <th class="px-4 py-3 text-right"><?php echo $lang === 'English' ? 'Base Salary' : 'بنیادی تنخواہ'; ?></th>
                    <th class="px-4 py-3 text-right"><?php echo getTranslation('presentDaysCol', $lang); ?></th>
                    <th class="px-4 py-3 text-right"><?php echo getTranslation('paidLvCol', $lang); ?></th>
                    <th class="px-4 py-3 text-right"><?php echo getTranslation('extraCol', $lang); ?></th>
                    <th class="px-4 py-3 text-right"><?php echo getTranslation('payableCol', $lang); ?></th>
                    <th class="px-4 py-3 text-center">Breakdown</th>
                </tr>
            </thead>
            <tbody class="divide-y divide-slate-100 text-xs text-slate-600 font-semibold">
                <?php if (empty($salaryLedger)): ?>
                    <tr>
                        <td colspan="7" class="px-4 py-12 text-center text-slate-400 font-bold">
                            <?php echo $lang === 'English' ? 'No records to compute.' : 'کوئی ملازمین دستیاب نہیں ہیں۔'; ?>
                        </td>
                    </tr>
                <?php else: ?>
                    <?php foreach ($salaryLedger as $row): ?>
                        <tr class="hover:bg-slate-50/30 transition-colors">
                            <td class="px-4 py-3.5 font-bold text-slate-800"><?php echo htmlspecialchars($row['name']); ?></td>
                            <td class="px-4 py-3.5 text-right font-extrabold text-slate-700">Rs. <?php echo number_format($row['base_salary']); ?></td>
                            <td class="px-4 py-3.5 text-right"><?php echo $row['presents']; ?></td>
                            <td class="px-4 py-3.5 text-right text-sky-600 font-bold"><?php echo $row['paid_leaves']; ?></td>
                            <td class="px-4 py-3.5 text-right text-amber-600 font-bold">Rs. <?php echo number_format($row['extra_earnings']); ?></td>
                            <td class="px-4 py-3.5 text-right font-black text-violet-600">Rs. <?php echo number_format($row['net_payable']); ?></td>
                            <td class="px-4 py-3.5 text-center">
                                <button onclick="openBreakdownModal('<?php echo htmlspecialchars($row['name'], ENT_QUOTES); ?>', <?php echo $row['base_salary']; ?>, <?php echo $row['daily_rate']; ?>, <?php echo $row['presents']; ?>, <?php echo $row['paid_leaves']; ?>, <?php echo $row['extra_earnings']; ?>, <?php echo $row['net_payable']; ?>)" class="px-3 py-1.5 bg-slate-50 hover:bg-slate-100 text-slate-500 font-bold rounded-xl transition-all cursor-pointer focus:outline-none">
                                    View
                                </button>
                            </td>
                        </tr>
                    <?php endforeach; ?>
                <?php endif; ?>
            </tbody>
        </table>
    </div>
</div>

<!-- Modal: Payout Breakdown Detail (Mirroring React salary breakdown popup) -->
<div id="breakdown-modal" class="hidden fixed inset-0 bg-slate-900/40 backdrop-blur-[2px] flex items-center justify-center p-4 z-50">
    <div class="bg-white rounded-3xl shadow-2xl w-full max-w-md overflow-hidden border border-slate-100 animate-scaleUp">
        <div class="flex items-center justify-between px-6 py-4 border-b border-slate-50">
            <h3 class="font-extrabold text-slate-800 text-sm"><?php echo getTranslation('payoutBreakdown', $lang); ?></h3>
            <button onclick="closeBreakdownModal()" class="p-1 rounded-lg text-slate-400 hover:text-slate-600 cursor-pointer focus:outline-none">
                <svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12"></path></svg>
            </button>
        </div>
        <div class="p-6 space-y-5 text-slate-600 font-semibold">
            <!-- Employee header -->
            <div class="flex items-center gap-3">
                <div id="bd-avatar" class="w-10 h-10 rounded-full bg-violet-50 text-violet-600 flex items-center justify-center font-black text-sm uppercase"></div>
                <div>
                    <h4 id="bd-name" class="font-bold text-slate-800 text-sm"></h4>
                    <p class="text-[9px] text-slate-400 font-bold uppercase"><?php echo date('F Y', strtotime($selectedMonthYear . "-01")); ?></p>
                </div>
            </div>

            <!-- Mathematical breakdown steps -->
            <div class="space-y-3.5 pt-2 border-t border-slate-50 text-xs">
                <!-- Base monthly -->
                <div class="flex justify-between">
                    <span class="text-slate-400"><?php echo getTranslation('baseMonthly', $lang); ?>:</span>
                    <span id="bd-base" class="text-slate-700"></span>
                </div>
                <!-- Daily rate -->
                <div class="flex justify-between">
                    <span class="text-slate-400"><?php echo getTranslation('dailyRate', $lang); ?> (<?php echo $workingDays; ?> Days/mo):</span>
                    <span id="bd-rate" class="text-slate-700"></span>
                </div>
                <!-- Work Days -->
                <div class="flex justify-between">
                    <span class="text-slate-400"><?php echo getTranslation('presentDaysCol', $lang); ?>:</span>
                    <span id="bd-work" class="text-slate-700"></span>
                </div>
                <!-- Paid leaves -->
                <div class="flex justify-between">
                    <span class="text-slate-400"><?php echo getTranslation('paidLvCol', $lang); ?>:</span>
                    <span id="bd-leaves" class="text-sky-600"></span>
                </div>
                <!-- Extra work -->
                <div class="flex justify-between">
                    <span class="text-slate-400"><?php echo getTranslation('extraWorkBtn', $lang); ?>:</span>
                    <span id="bd-extra" class="text-amber-600"></span>
                </div>
            </div>

            <!-- Net payable footer -->
            <div class="pt-4 border-t border-slate-50 flex justify-between items-center bg-slate-50 -mx-6 -mb-6 p-6">
                <span class="font-extrabold text-slate-700 text-sm"><?php echo getTranslation('payableCol', $lang); ?>:</span>
                <span id="bd-net" class="font-black text-violet-600 text-lg"></span>
            </div>
        </div>
    </div>
</div>

<script>
function changeSalaryMonth(val) {
    window.location.href = `index.php?tab=salary&month=${val}`;
}

function openBreakdownModal(name, base, rate, presents, leaves, extra, net) {
    document.getElementById('bd-avatar').innerText = name.charAt(0).toUpperCase();
    document.getElementById('bd-name').innerText = name;
    document.getElementById('bd-base').innerText = 'Rs. ' + Number(base).toLocaleString();
    document.getElementById('bd-rate').innerText = 'Rs. ' + Number(rate).toLocaleString();
    document.getElementById('bd-work').innerText = presents + ' Days (Rs. ' + (presents * rate).toLocaleString() + ')';
    document.getElementById('bd-leaves').innerText = leaves + ' Days (Rs. ' + (leaves * rate).toLocaleString() + ')';
    document.getElementById('bd-extra').innerText = 'Rs. ' + Number(extra).toLocaleString();
    document.getElementById('bd-net').innerText = 'Rs. ' + Number(net).toLocaleString();
    
    document.getElementById('breakdown-modal').classList.remove('hidden');
}

function closeBreakdownModal() {
    document.getElementById('breakdown-modal').classList.add('hidden');
}
</script>
