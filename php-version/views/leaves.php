<?php
/**
 * InvertiSOL Salary Manager - Leaves Management View
 */
if (session_status() === PHP_SESSION_NONE) {
    session_start();
}

$activeShopId = isset($_SESSION['active_shop_id']) ? $_SESSION['active_shop_id'] : 'main';
$lang = isset($_SESSION['language']) ? $_SESSION['language'] : 'English';

// Fetch employees of active shop
$empStmt = $pdo->prepare("SELECT * FROM employees WHERE shop_id = ? ORDER BY name ASC");
$empStmt->execute([$activeShopId]);
$employeesList = $empStmt->fetchAll();

// Fetch leaves history with employee names joined
$leavesStmt = $pdo->prepare("SELECT l.*, e.name as employee_name FROM leaves l JOIN employees e ON l.employee_id = e.id WHERE l.shop_id = ? ORDER BY l.start_date DESC");
$leavesStmt->execute([$activeShopId]);
$leavesList = $leavesStmt->fetchAll();
?>

<div class="grid grid-cols-1 gap-6 lg:grid-cols-3">
    <!-- Apply Leave Form -->
    <div class="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm flex flex-col gap-5 h-fit">
        <h4 class="font-extrabold text-slate-800 text-sm border-b border-slate-50 pb-2">
            <?php echo getTranslation('applyLeave', $lang); ?>
        </h4>

        <!-- Informational Warning Banner -->
        <div class="p-3 bg-amber-50/50 text-amber-700 text-[10px] font-bold rounded-xl border border-amber-100/50 leading-relaxed flex gap-2">
            <svg class="w-4 h-4 flex-shrink-0 text-amber-500" fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"></path></svg>
            <span><?php echo getTranslation('leaveWarningMsg', $lang); ?></span>
        </div>

        <form action="actions.php" method="POST" class="space-y-4">
            <input type="hidden" name="action" value="apply_leave">
            <input type="hidden" name="current_tab" value="leaves">

            <!-- Employee Dropdown -->
            <div class="space-y-1.5">
                <label class="text-[9px] font-bold text-slate-400 tracking-wider uppercase"><?php echo getTranslation('employeesDropdown', $lang); ?></label>
                <select name="employee_id" required class="w-full bg-slate-50 border border-slate-100 rounded-xl px-4 py-3 text-xs font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-violet-500 cursor-pointer">
                    <option value="" disabled selected><?php echo getTranslation('selectEmployeePlaceholder', $lang); ?></option>
                    <?php foreach ($employeesList as $emp): ?>
                        <option value="<?php echo $emp['id']; ?>"><?php echo htmlspecialchars($emp['name']); ?></option>
                    <?php endforeach; ?>
                </select>
            </div>

            <!-- Start & End Date -->
            <div class="grid grid-cols-2 gap-3">
                <div class="space-y-1.5">
                    <label class="text-[9px] font-bold text-slate-400 tracking-wider uppercase"><?php echo getTranslation('startDate', $lang); ?></label>
                    <input type="date" name="start_date" required value="<?php echo date('Y-m-d'); ?>" class="w-full bg-slate-50 border border-slate-100 rounded-xl px-4 py-2.5 text-xs font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-violet-500 cursor-pointer">
                </div>
                <div class="space-y-1.5">
                    <label class="text-[9px] font-bold text-slate-400 tracking-wider uppercase"><?php echo getTranslation('endDate', $lang); ?></label>
                    <input type="date" name="end_date" required value="<?php echo date('Y-m-d'); ?>" class="w-full bg-slate-50 border border-slate-100 rounded-xl px-4 py-2.5 text-xs font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-violet-500 cursor-pointer">
                </div>
            </div>

            <!-- Leave Type Radio -->
            <div class="space-y-1.5">
                <label class="text-[9px] font-bold text-slate-400 tracking-wider uppercase"><?php echo getTranslation('type', $lang); ?></label>
                <div class="grid grid-cols-3 gap-2">
                    <label class="flex items-center justify-center py-2.5 bg-slate-50 hover:bg-slate-100 border border-slate-100/50 rounded-xl cursor-pointer text-xs font-bold text-slate-600 transition-colors select-none">
                        <input type="radio" name="type" value="casual" checked class="mr-1.5 accent-violet-600">
                        <?php echo getTranslation('casual', $lang); ?>
                    </label>
                    <label class="flex items-center justify-center py-2.5 bg-slate-50 hover:bg-slate-100 border border-slate-100/50 rounded-xl cursor-pointer text-xs font-bold text-slate-600 transition-colors select-none">
                        <input type="radio" name="type" value="sick" class="mr-1.5 accent-violet-600">
                        <?php echo getTranslation('sick', $lang); ?>
                    </label>
                    <label class="flex items-center justify-center py-2.5 bg-slate-50 hover:bg-slate-100 border border-slate-100/50 rounded-xl cursor-pointer text-xs font-bold text-slate-600 transition-colors select-none">
                        <input type="radio" name="type" value="other" class="mr-1.5 accent-violet-600">
                        <?php echo getTranslation('other', $lang); ?>
                    </label>
                </div>
            </div>

            <!-- Paid checkbox -->
            <div class="flex items-center justify-between bg-slate-50 border border-slate-100/50 rounded-2xl p-4">
                <span class="text-xs font-bold text-slate-600"><?php echo getTranslation('paidLeaveCheckbox', $lang); ?></span>
                <label class="relative inline-flex items-center cursor-pointer">
                    <input type="checkbox" name="is_paid" value="1" checked class="sr-only peer">
                    <div class="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-violet-600"></div>
                </label>
            </div>

            <!-- Reason -->
            <div class="space-y-1.5">
                <label class="text-[9px] font-bold text-slate-400 tracking-wider uppercase"><?php echo getTranslation('reason', $lang); ?></label>
                <input type="text" name="reason" placeholder="<?php echo getTranslation('reasonPlaceholder', $lang); ?>" required class="w-full bg-slate-50 border border-slate-100 rounded-xl px-4 py-3 text-xs focus:outline-none focus:ring-2 focus:ring-violet-500 font-semibold text-slate-700">
            </div>

            <button type="submit" class="w-full bg-violet-600 hover:bg-violet-700 text-white font-extrabold text-xs py-3.5 px-4 rounded-2xl transition-all shadow-lg shadow-violet-600/10 cursor-pointer focus:outline-none">
                <?php echo getTranslation('submitLeaveRequest', $lang); ?>
            </button>
        </form>
    </div>

    <!-- Leaves Ledger -->
    <div class="lg:col-span-2 bg-white rounded-3xl p-6 border border-slate-100 shadow-sm flex flex-col h-[550px]">
        <h4 class="font-extrabold text-slate-800 text-sm border-b border-slate-50 pb-2 mb-4">
            <?php echo getTranslation('leaveHistory', $lang); ?>
        </h4>

        <div class="flex-1 overflow-y-auto pr-1">
            <?php if (empty($leavesList)): ?>
                <div class="h-full flex flex-col items-center justify-center text-slate-300">
                    <svg class="w-12 h-12 mb-2 stroke-current" fill="none" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"></path></svg>
                    <span class="text-xs font-bold text-slate-400"><?php echo getTranslation('noLeaveRecords', $lang); ?></span>
                </div>
            <?php else: ?>
                <div class="space-y-3">
                    <?php foreach ($leavesList as $leave): ?>
                        <div class="bg-slate-50 border border-slate-100/50 p-4 rounded-3xl flex flex-col sm:flex-row justify-between gap-3.5">
                            <div class="space-y-1">
                                <div class="flex items-center gap-2 flex-wrap">
                                    <h5 class="font-bold text-slate-800 text-xs"><?php echo htmlspecialchars($leave['employee_name']); ?></h5>
                                    <span class="text-[9px] font-black uppercase px-2 py-0.5 rounded-md <?php 
                                        if ($leave['type'] === 'casual') echo 'bg-sky-50 text-sky-700 border border-sky-100';
                                        elseif ($leave['type'] === 'sick') echo 'bg-emerald-50 text-emerald-700 border border-emerald-100';
                                        else echo 'bg-slate-100 text-slate-700 border border-slate-200';
                                    ?>">
                                        <?php echo getTranslation($leave['type'], $lang); ?>
                                    </span>
                                    <span class="text-[9px] font-bold px-2 py-0.5 rounded-md <?php echo $leave['is_paid'] ? 'bg-violet-50 text-violet-700 border border-violet-100' : 'bg-rose-50 text-rose-700 border border-rose-100'; ?>">
                                        <?php echo $leave['is_paid'] ? ($lang === 'English' ? 'Paid' : 'تنخواہ کے ساتھ') : ($lang === 'English' ? 'Unpaid' : 'بغیر تنخواہ'); ?>
                                    </span>
                                </div>
                                <p class="text-[10px] text-slate-400 font-bold"><?php echo date('d M Y', strtotime($leave['start_date'])); ?> - <?php echo date('d M Y', strtotime($leave['end_date'])); ?></p>
                                <p class="text-xs font-semibold text-slate-600 bg-white border border-slate-100 rounded-xl p-2.5 leading-relaxed"><?php echo htmlspecialchars($leave['reason']); ?></p>
                            </div>

                            <div class="flex sm:flex-col items-center justify-end gap-2 sm:self-center">
                                <?php if ($leave['status'] === 'pending'): ?>
                                    <!-- Approve -->
                                    <form action="actions.php" method="POST" class="flex-1 sm:flex-initial">
                                        <input type="hidden" name="action" value="update_leave_status">
                                        <input type="hidden" name="current_tab" value="leaves">
                                        <input type="hidden" name="id" value="<?php echo $leave['id']; ?>">
                                        <input type="hidden" name="status" value="approved">
                                        <button type="submit" class="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-black text-[10px] py-2 px-3 rounded-xl transition-all cursor-pointer focus:outline-none uppercase tracking-wider">
                                            Approve
                                        </button>
                                    </form>
                                    <!-- Reject -->
                                    <form action="actions.php" method="POST" class="flex-1 sm:flex-initial">
                                        <input type="hidden" name="action" value="update_leave_status">
                                        <input type="hidden" name="current_tab" value="leaves">
                                        <input type="hidden" name="id" value="<?php echo $leave['id']; ?>">
                                        <input type="hidden" name="status" value="rejected">
                                        <button type="submit" class="w-full bg-rose-100 hover:bg-rose-200 text-rose-700 font-black text-[10px] py-2 px-3 rounded-xl transition-all cursor-pointer focus:outline-none uppercase tracking-wider">
                                            Reject
                                        </button>
                                    </form>
                                <?php else: ?>
                                    <span class="text-[10px] font-black uppercase px-3 py-1.5 rounded-xl <?php echo $leave['status'] === 'approved' ? 'bg-emerald-50 text-emerald-700 border border-emerald-100' : 'bg-rose-50 text-rose-700 border border-rose-100'; ?>">
                                        <?php echo $leave['status']; ?>
                                    </span>
                                <?php endif; ?>

                                <!-- Delete -->
                                <form action="actions.php" method="POST" class="flex-shrink-0">
                                    <input type="hidden" name="action" value="delete_leave">
                                    <input type="hidden" name="current_tab" value="leaves">
                                    <input type="hidden" name="id" value="<?php echo $leave['id']; ?>">
                                    <button type="submit" onclick="return confirm('Are you sure you want to delete this leave request?')" class="p-2 border border-slate-200 hover:bg-rose-50 hover:text-rose-600 rounded-xl text-slate-400 cursor-pointer focus:outline-none transition-colors">
                                        <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path></svg>
                                    </button>
                                </form>
                            </div>
                        </div>
                    <?php endforeach; ?>
                </div>
            <?php endif; ?>
        </div>
    </div>
</div>
