<?php
/**
 * InvertiSOL Salary Manager - Attendance View
 */
if (session_status() === PHP_SESSION_NONE) {
    session_start();
}

$activeShopId = isset($_SESSION['active_shop_id']) ? $_SESSION['active_shop_id'] : 'main';
$lang = isset($_SESSION['language']) ? $_SESSION['language'] : 'English';
$date = isset($_GET['date']) ? $_GET['date'] : date('Y-m-d');

// Fetch employees of active shop
$empStmt = $pdo->prepare("SELECT * FROM employees WHERE shop_id = ? ORDER BY name ASC");
$empStmt->execute([$activeShopId]);
$employeesList = $empStmt->fetchAll();

// Fetch attendance records for this date
$attStmt = $pdo->prepare("SELECT * FROM attendance WHERE shop_id = ? AND date = ?");
$attStmt->execute([$activeShopId, $date]);
$attendanceRows = $attStmt->fetchAll();

$attendanceByEmp = [];
foreach ($attendanceRows as $row) {
    $attendanceByEmp[$row['employee_id']] = $row;
}

$workingDays = isset($settings['workingDaysPerMonth']) ? intval($settings['workingDaysPerMonth']) : 26;
$extraRateMultiplier = isset($settings['extraWorkRate']) ? floatval($settings['extraWorkRate']) : 1.5;
?>

<!-- Date selector and Quick actions -->
<div class="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 bg-white p-5 border border-slate-100 rounded-3xl shadow-sm">
    <div class="flex items-center gap-3">
        <label class="text-[10px] font-bold text-slate-400 tracking-wider uppercase whitespace-nowrap">
            <?php echo getTranslation('attendanceFor', $lang); ?>:
        </label>
        <input type="date" id="attendance-date" value="<?php echo $date; ?>" onchange="changeAttendanceDate(this.value)" class="bg-slate-50 border border-slate-100 rounded-xl px-4 py-2.5 text-xs font-bold text-slate-700 focus:outline-none focus:ring-2 focus:ring-violet-500 cursor-pointer">
    </div>

    <div class="flex items-center gap-2">
        <!-- Apply Leave Shortcut -->
        <button onclick="switchTab('leaves')" class="flex-1 sm:flex-initial text-center border border-slate-100 hover:bg-slate-50 text-slate-600 font-bold text-xs px-5 py-3 rounded-2xl cursor-pointer focus:outline-none transition-all">
            <?php echo getTranslation('applyLeave', $lang); ?>
        </button>
        <!-- Mark All Present Form -->
        <form action="actions.php" method="POST" class="flex-1 sm:flex-initial">
            <input type="hidden" name="action" value="mark_all_present">
            <input type="hidden" name="current_tab" value="attendance">
            <input type="hidden" name="current_date" value="<?php echo $date; ?>">
            <button type="submit" class="w-full bg-violet-600 hover:bg-violet-700 text-white font-extrabold text-xs px-5 py-3 rounded-2xl cursor-pointer focus:outline-none transition-all shadow-md shadow-violet-600/10 whitespace-nowrap">
                <?php echo getTranslation('markAllPresent', $lang); ?>
            </button>
        </form>
    </div>
</div>

<!-- Attendance Staff list -->
<div class="space-y-4">
    <?php if (empty($employeesList)): ?>
        <div class="bg-white rounded-3xl p-12 text-center border border-slate-100 shadow-sm">
            <p class="text-xs text-slate-400 font-bold"><?php echo $lang === 'English' ? 'Please add employees first before marking attendance.' : 'حاضری لگانے سے پہلے ملازمین شامل کریں۔'; ?></p>
        </div>
    <?php else: ?>
        <?php foreach ($employeesList as $emp): ?>
            <?php 
                $record = isset($attendanceByEmp[$emp['id']]) ? $attendanceByEmp[$emp['id']] : null;
                $status = $record ? $record['status'] : '';
                $hasExtra = $record ? intval($record['has_extra_work']) : 0;
                $extraType = $record ? $record['extra_work_type'] : 'full_day';
                $extraHours = $record ? floatval($record['extra_work_hours']) : 2.0;
                $extraAmount = $record ? intval($record['extra_work_amount']) : 500;
                $dailyRate = round($emp['monthly_salary'] / $workingDays);
            ?>
            <div class="bg-white rounded-3xl p-5 border border-slate-100 shadow-sm flex flex-col gap-4">
                <div class="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                    <!-- Staff Initials Card -->
                    <div class="flex items-center gap-3 min-w-0">
                        <div class="w-10 h-10 rounded-2xl bg-violet-50 text-violet-600 flex items-center justify-center font-black text-sm uppercase flex-shrink-0">
                            <?php echo htmlspecialchars(mb_substr($emp['name'], 0, 1)); ?>
                        </div>
                        <div class="min-w-0">
                            <h4 class="font-bold text-slate-800 text-xs truncate"><?php echo htmlspecialchars($emp['name']); ?></h4>
                            <p class="text-[9px] text-slate-400 font-bold uppercase mt-0.5">Rs. <?php echo number_format($emp['monthly_salary']); ?>/mo &bull; Daily: Rs. <?php echo number_format($dailyRate); ?></p>
                        </div>
                    </div>

                    <!-- Attendance Toggles -->
                    <div class="flex items-center gap-1.5 w-full sm:w-auto">
                        <!-- Present -->
                        <form action="actions.php" method="POST" class="flex-1 sm:flex-none">
                            <input type="hidden" name="action" value="mark_attendance">
                            <input type="hidden" name="current_tab" value="attendance">
                            <input type="hidden" name="current_date" value="<?php echo $date; ?>">
                            <input type="hidden" name="employee_id" value="<?php echo $emp['id']; ?>">
                            <input type="hidden" name="status" value="present">
                            <button type="submit" class="w-full sm:w-24 font-black text-xs py-2.5 rounded-xl transition-all cursor-pointer focus:outline-none <?php 
                                echo $status === 'present' 
                                    ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/15' 
                                    : 'bg-slate-50 hover:bg-slate-100 text-slate-500 border border-slate-100/50'; 
                            ?>">
                                <?php echo getTranslation('present', $lang); ?>
                            </button>
                        </form>

                        <!-- Absent -->
                        <form action="actions.php" method="POST" class="flex-1 sm:flex-none">
                            <input type="hidden" name="action" value="mark_attendance">
                            <input type="hidden" name="current_tab" value="attendance">
                            <input type="hidden" name="current_date" value="<?php echo $date; ?>">
                            <input type="hidden" name="employee_id" value="<?php echo $emp['id']; ?>">
                            <input type="hidden" name="status" value="absent">
                            <button type="submit" class="w-full sm:w-24 font-black text-xs py-2.5 rounded-xl transition-all cursor-pointer focus:outline-none <?php 
                                echo $status === 'absent' 
                                    ? 'bg-rose-600 text-white shadow-md shadow-rose-600/15' 
                                    : 'bg-slate-50 hover:bg-slate-100 text-slate-500 border border-slate-100/50'; 
                            ?>">
                                <?php echo getTranslation('absent', $lang); ?>
                            </button>
                        </form>

                        <!-- Leave -->
                        <form action="actions.php" method="POST" class="flex-1 sm:flex-none">
                            <input type="hidden" name="action" value="mark_attendance">
                            <input type="hidden" name="current_tab" value="attendance">
                            <input type="hidden" name="current_date" value="<?php echo $date; ?>">
                            <input type="hidden" name="employee_id" value="<?php echo $emp['id']; ?>">
                            <input type="hidden" name="status" value="leave">
                            <button type="submit" class="w-full sm:w-24 font-black text-xs py-2.5 rounded-xl transition-all cursor-pointer focus:outline-none <?php 
                                echo $status === 'leave' 
                                    ? 'bg-sky-600 text-white shadow-md shadow-sky-600/15' 
                                    : 'bg-slate-50 hover:bg-slate-100 text-slate-500 border border-slate-100/50'; 
                            ?>">
                                <?php echo getTranslation('leave', $lang); ?>
                            </button>
                        </form>
                    </div>
                </div>

                <!-- Extra Work Control Block -->
                <div class="border-t border-slate-50 pt-4">
                    <div class="flex items-center justify-between">
                        <button type="button" onclick="toggleExtraSection('extra-section-<?php echo $emp['id']; ?>')" class="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-violet-600 transition-colors cursor-pointer focus:outline-none">
                            <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M12 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0z"></path></svg>
                            <?php echo getTranslation('extraWorkBtn', $lang); ?>
                            <?php if ($hasExtra): ?>
                                <span class="ml-1.5 inline-block w-2 h-2 rounded-full bg-amber-500 animate-pulse"></span>
                            <?php endif; ?>
                        </button>
                        <?php if ($hasExtra): ?>
                            <span class="text-[10px] font-extrabold text-amber-600 bg-amber-50 border border-amber-100 px-2.5 py-0.5 rounded-full uppercase tracking-wider">
                                <?php 
                                    if ($extraType === 'hours') echo "$extraHours " . getTranslation('hours', $lang);
                                    elseif ($extraType === 'amount') echo "Rs. $extraAmount";
                                    else echo getTranslation('fullDay', $lang);
                                ?>
                            </span>
                        <?php endif; ?>
                    </div>

                    <!-- Expandable Extra Settings Form -->
                    <div id="extra-section-<?php echo $emp['id']; ?>" class="<?php echo $hasExtra ? '' : 'hidden'; ?> mt-4 bg-slate-50/50 border border-slate-100 rounded-2xl p-4 animate-scaleUp">
                        <form action="actions.php" method="POST" class="space-y-4">
                            <input type="hidden" name="action" value="update_extra_work">
                            <input type="hidden" name="current_tab" value="attendance">
                            <input type="hidden" name="current_date" value="<?php echo $date; ?>">
                            <input type="hidden" name="employee_id" value="<?php echo $emp['id']; ?>">

                            <!-- Toggle extra work status -->
                            <div class="flex items-center justify-between">
                                <span class="text-xs font-bold text-slate-600"><?php echo getTranslation('extraWorkSettings', $lang); ?></span>
                                <label class="relative inline-flex items-center cursor-pointer">
                                    <input type="checkbox" name="has_extra_work" value="1" <?php echo $hasExtra ? 'checked' : ''; ?> onchange="toggleInputs(this, 'inputs-<?php echo $emp['id']; ?>')" class="sr-only peer">
                                    <div class="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-amber-500"></div>
                                </label>
                            </div>

                            <div id="inputs-<?php echo $emp['id']; ?>" class="<?php echo $hasExtra ? '' : 'hidden'; ?> space-y-4">
                                <!-- Extra Type Radio -->
                                <div class="grid grid-cols-3 gap-2 bg-white p-1 rounded-xl border border-slate-100">
                                    <label class="text-center py-2 text-[10px] font-bold rounded-lg cursor-pointer transition-all peer-checked:bg-amber-100 select-none">
                                        <input type="radio" name="extra_work_type" value="hours" <?php echo $extraType === 'hours' ? 'checked' : ''; ?> onchange="changeType('<?php echo $emp['id']; ?>', 'hours')" class="sr-only">
                                        <span class="type-label px-2.5 py-1 rounded-lg block <?php echo $extraType === 'hours' ? 'bg-amber-100 text-amber-800' : 'text-slate-500'; ?>"><?php echo getTranslation('byHours', $lang); ?></span>
                                    </label>
                                    <label class="text-center py-2 text-[10px] font-bold rounded-lg cursor-pointer transition-all select-none">
                                        <input type="radio" name="extra_work_type" value="amount" <?php echo $extraType === 'amount' ? 'checked' : ''; ?> onchange="changeType('<?php echo $emp['id']; ?>', 'amount')" class="sr-only">
                                        <span class="type-label px-2.5 py-1 rounded-lg block <?php echo $extraType === 'amount' ? 'bg-amber-100 text-amber-800' : 'text-slate-500'; ?>"><?php echo getTranslation('byAmount', $lang); ?></span>
                                    </label>
                                    <label class="text-center py-2 text-[10px] font-bold rounded-lg cursor-pointer transition-all select-none">
                                        <input type="radio" name="extra_work_type" value="full_day" <?php echo $extraType === 'full_day' ? 'checked' : ''; ?> onchange="changeType('<?php echo $emp['id']; ?>', 'full_day')" class="sr-only">
                                        <span class="type-label px-2.5 py-1 rounded-lg block <?php echo $extraType === 'full_day' ? 'bg-amber-100 text-amber-800' : 'text-slate-500'; ?>"><?php echo getTranslation('fullDay', $lang); ?></span>
                                    </label>
                                </div>

                                <!-- Dynamic Input Fields -->
                                <div id="container-hours-<?php echo $emp['id']; ?>" class="<?php echo $extraType === 'hours' ? '' : 'hidden'; ?> space-y-1">
                                    <label class="text-[9px] font-bold text-slate-400 tracking-wider uppercase"><?php echo getTranslation('enterHours', $lang); ?></label>
                                    <input type="number" step="0.5" min="0.5" name="extra_work_hours" id="hours-input-<?php echo $emp['id']; ?>" value="<?php echo $extraHours; ?>" oninput="recalc('<?php echo $emp['id']; ?>')" class="w-full bg-white border border-slate-100 rounded-xl px-4 py-3 text-xs focus:outline-none focus:ring-2 focus:ring-amber-500 font-semibold text-slate-700">
                                </div>

                                <div id="container-amount-<?php echo $emp['id']; ?>" class="<?php echo $extraType === 'amount' ? '' : 'hidden'; ?> space-y-1">
                                    <label class="text-[9px] font-bold text-slate-400 tracking-wider uppercase"><?php echo getTranslation('enterAmount', $lang); ?></label>
                                    <input type="number" min="50" name="extra_work_amount" id="amount-input-<?php echo $emp['id']; ?>" value="<?php echo $extraAmount; ?>" oninput="recalc('<?php echo $emp['id']; ?>')" class="w-full bg-white border border-slate-100 rounded-xl px-4 py-3 text-xs focus:outline-none focus:ring-2 focus:ring-amber-500 font-semibold text-slate-700">
                                </div>

                                <!-- Real-time Calculation Counter -->
                                <div class="bg-amber-50/50 border border-amber-100/40 rounded-xl p-3 flex justify-between items-center text-xs">
                                    <span class="font-bold text-slate-500"><?php echo getTranslation('extraWorkPay', $lang); ?>:</span>
                                    <span class="font-black text-amber-600" id="live-pay-<?php echo $emp['id']; ?>" data-rate="<?php echo $dailyRate; ?>" data-multiplier="<?php echo $extraRateMultiplier; ?>">
                                        Rs. 0
                                    </span>
                                </div>

                                <!-- Submit Extra Work -->
                                <button type="submit" class="w-full bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold py-3 px-4 rounded-xl transition-all shadow-md shadow-amber-500/10 cursor-pointer focus:outline-none">
                                    <?php echo getTranslation('saveChanges', $lang); ?>
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            </div>
        <?php endforeach; ?>
    <?php endif; ?>
</div>

<script>
function changeAttendanceDate(val) {
    window.location.href = `index.php?tab=attendance&date=${val}`;
}

function toggleExtraSection(id) {
    const el = document.getElementById(id);
    el.classList.toggle('hidden');
}

function toggleInputs(chk, targetId) {
    const el = document.getElementById(targetId);
    if (chk.checked) {
        el.classList.remove('hidden');
    } else {
        el.classList.add('hidden');
    }
}

function changeType(empId, type) {
    const root = document.getElementById(`inputs-${empId}`);
    
    // Hide inputs
    document.getElementById(`container-hours-${empId}`).classList.add('hidden');
    document.getElementById(`container-amount-${empId}`).classList.add('hidden');
    
    if (type === 'hours') {
        document.getElementById(`container-hours-${empId}`).classList.remove('hidden');
    } else if (type === 'amount') {
        document.getElementById(`container-amount-${empId}`).classList.remove('hidden');
    }

    // Toggle styling of tabs
    const labels = root.querySelectorAll('.type-label');
    labels.forEach(label => {
        label.classList.remove('bg-amber-100', 'text-amber-800');
        label.classList.add('text-slate-500');
    });

    const activeInput = root.querySelector(`input[value="${type}"]`);
    const activeSpan = activeInput.nextElementSibling;
    activeSpan.classList.add('bg-amber-100', 'text-amber-800');
    activeSpan.classList.remove('text-slate-500');

    recalc(empId);
}

function recalc(empId) {
    const container = document.getElementById(`inputs-${empId}`);
    const activeType = container.querySelector('input[name="extra_work_type"]:checked').value;
    const output = document.getElementById(`live-pay-${empId}`);
    const dailyRate = Number(output.getAttribute('data-rate'));
    const multiplier = Number(output.getAttribute('data-multiplier'));

    let reward = 0;
    if (activeType === 'hours') {
        const hours = Number(document.getElementById(`hours-input-${empId}`).value) || 2;
        const hourlyRate = (dailyRate / 8) * multiplier;
        reward = Math.round(hours * hourlyRate);
    } else if (activeType === 'amount') {
        reward = Number(document.getElementById(`amount-input-${empId}`).value) || 500;
    } else {
        // full day
        reward = Math.round(dailyRate * multiplier);
    }

    output.innerText = 'Rs. ' + reward.toLocaleString();
}

// Initial recalculation triggers on page load
document.addEventListener('DOMContentLoaded', () => {
    const outputs = document.querySelectorAll('[id^="live-pay-"]');
    outputs.forEach(out => {
        const empId = out.id.replace('live-pay-', '');
        recalc(empId);
    });
});
</script>
