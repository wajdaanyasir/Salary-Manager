<?php
/**
 * InvertiSOL Salary Manager - Employees Management View
 */
if (session_status() === PHP_SESSION_NONE) {
    session_start();
}

$activeShopId = isset($_SESSION['active_shop_id']) ? $_SESSION['active_shop_id'] : 'main';
$lang = isset($_SESSION['language']) ? $_SESSION['language'] : 'English';

// Fetch employees list
$stmt = $pdo->prepare("SELECT * FROM employees WHERE shop_id = ? ORDER BY name ASC");
$stmt->execute([$activeShopId]);
$employeesList = $stmt->fetchAll();
?>

<!-- Header controls -->
<div class="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
    <!-- Search Bar -->
    <div class="relative flex-1 max-w-md">
        <span class="absolute inset-y-0 left-3 flex items-center pl-1 text-slate-400">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path></svg>
        </span>
        <input type="text" id="employee-search" oninput="filterEmployees()" placeholder="<?php echo getTranslation('searchEmployees', $lang); ?>" class="w-full bg-white border border-slate-100 rounded-2xl py-3 pl-11 pr-4 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-violet-500 shadow-sm text-slate-800">
    </div>

    <!-- Add Employee Button -->
    <button onclick="openAddModal()" class="inline-flex items-center justify-center bg-violet-600 hover:bg-violet-700 text-white font-extrabold text-xs px-5 py-3.5 rounded-2xl cursor-pointer focus:outline-none transition-all active:scale-95 shadow-lg shadow-violet-600/10 gap-2">
        <svg class="w-4 h-4 stroke-current" fill="none" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M12 4v16m8-8H4"></path></svg>
        <?php echo getTranslation('addEmployee', $lang); ?>
    </button>
</div>

<!-- Employees Grid -->
<div class="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3" id="employees-grid">
    <?php if (empty($employeesList)): ?>
        <div class="col-span-full bg-white rounded-3xl p-12 text-center border border-slate-100 shadow-sm" id="empty-state">
            <div class="w-14 h-14 bg-violet-50 text-violet-600 rounded-3xl flex items-center justify-center mx-auto mb-4">
                <svg class="w-6 h-6" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"></path></svg>
            </div>
            <h5 class="font-extrabold text-slate-700 text-sm mb-1"><?php echo $lang === 'English' ? 'No Employees Found' : 'کوئی ملازم نہیں ملا'; ?></h5>
            <p class="text-xs text-slate-400 font-semibold"><?php echo $lang === 'English' ? 'Get started by adding your first shop employee.' : 'اپنا پہلا ملازم شامل کر کے آغاز کریں۔'; ?></p>
        </div>
    <?php else: ?>
        <?php foreach ($employeesList as $emp): ?>
            <div class="employee-card bg-white rounded-3xl p-5 border border-slate-100 shadow-sm hover:shadow-md transition-shadow flex items-center justify-between" data-name="<?php echo htmlspecialchars(strtolower($emp['name'])); ?>">
                <div class="flex items-center gap-3.5 min-w-0">
                    <div class="w-11 h-11 rounded-2xl bg-violet-50 text-violet-600 flex items-center justify-center font-black text-sm uppercase flex-shrink-0">
                        <?php echo htmlspecialchars(mb_substr($emp['name'], 0, 1)); ?>
                    </div>
                    <div class="min-w-0">
                        <h4 class="font-bold text-slate-800 text-sm truncate"><?php echo htmlspecialchars($emp['name']); ?></h4>
                        <p class="text-[10px] text-slate-400 font-semibold mt-0.5">
                            <?php echo getTranslation('monthlySalaryLabel', $lang); ?>: <span class="text-slate-600 font-extrabold">Rs. <?php echo number_format($emp['monthly_salary']); ?></span>
                        </p>
                    </div>
                </div>

                <div class="flex items-center gap-1.5 flex-shrink-0">
                    <!-- Edit Button -->
                    <button onclick="openEditModal('<?php echo $emp['id']; ?>', '<?php echo htmlspecialchars($emp['name'], ENT_QUOTES); ?>', <?php echo $emp['monthly_salary']; ?>)" class="p-2.5 rounded-xl border border-slate-100 hover:bg-slate-50 transition-colors text-slate-500 cursor-pointer focus:outline-none">
                        <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z"></path></svg>
                    </button>
                    <!-- Delete Button -->
                    <button onclick="openDeleteModal('<?php echo $emp['id']; ?>', '<?php echo htmlspecialchars($emp['name'], ENT_QUOTES); ?>', <?php echo $emp['monthly_salary']; ?>)" class="p-2.5 rounded-xl border border-rose-50 text-rose-500 hover:bg-rose-50 transition-colors cursor-pointer focus:outline-none">
                        <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path></svg>
                    </button>
                </div>
            </div>
        <?php endforeach; ?>
    <?php endif; ?>
</div>

<!-- Modal: Add Employee -->
<div id="add-employee-modal" class="hidden fixed inset-0 bg-slate-900/40 backdrop-blur-[2px] flex items-center justify-center p-4 z-50">
    <div class="bg-white rounded-3xl shadow-2xl w-full max-w-md overflow-hidden border border-slate-100 animate-scaleUp">
        <div class="flex items-center justify-between px-6 py-4 border-b border-slate-50">
            <h3 class="font-extrabold text-slate-800 text-sm"><?php echo getTranslation('createEmployee', $lang); ?></h3>
            <button onclick="closeAddModal()" class="p-1 rounded-lg text-slate-400 hover:text-slate-600 cursor-pointer focus:outline-none">
                <svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12"></path></svg>
            </button>
        </div>
        <form action="actions.php" method="POST" class="p-6 space-y-4">
            <input type="hidden" name="action" value="add_employee">
            <input type="hidden" name="current_tab" value="employees">
            
            <div class="space-y-1.5">
                <label class="text-[10px] font-bold text-slate-400 tracking-wider uppercase"><?php echo getTranslation('name', $lang); ?></label>
                <input type="text" name="name" required class="w-full border border-slate-100 rounded-xl px-4 py-3 text-xs focus:outline-none focus:ring-2 focus:ring-violet-500 font-semibold text-slate-700">
            </div>

            <div class="space-y-1.5">
                <label class="text-[10px] font-bold text-slate-400 tracking-wider uppercase"><?php echo getTranslation('monthlySalaryLabel', $lang); ?> (Rs.)</label>
                <input type="number" name="salary" min="1000" required class="w-full border border-slate-100 rounded-xl px-4 py-3 text-xs focus:outline-none focus:ring-2 focus:ring-violet-500 font-semibold text-slate-700">
            </div>

            <div class="flex items-center gap-3 pt-3">
                <button type="button" onclick="closeAddModal()" class="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold py-3.5 px-4 rounded-xl text-xs transition-all cursor-pointer focus:outline-none"><?php echo getTranslation('cancel', $lang); ?></button>
                <button type="submit" class="flex-1 bg-violet-600 hover:bg-violet-700 text-white font-bold py-3.5 px-4 rounded-xl text-xs transition-all shadow-md shadow-violet-600/10 cursor-pointer focus:outline-none"><?php echo getTranslation('createEmployee', $lang); ?></button>
            </div>
        </form>
    </div>
</div>

<!-- Modal: Edit Employee -->
<div id="edit-employee-modal" class="hidden fixed inset-0 bg-slate-900/40 backdrop-blur-[2px] flex items-center justify-center p-4 z-50">
    <div class="bg-white rounded-3xl shadow-2xl w-full max-w-md overflow-hidden border border-slate-100 animate-scaleUp">
        <div class="flex items-center justify-between px-6 py-4 border-b border-slate-50">
            <h3 class="font-extrabold text-slate-800 text-sm"><?php echo getTranslation('editEmployee', $lang); ?></h3>
            <button onclick="closeEditModal()" class="p-1 rounded-lg text-slate-400 hover:text-slate-600 cursor-pointer focus:outline-none">
                <svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12"></path></svg>
            </button>
        </div>
        <form action="actions.php" method="POST" class="p-6 space-y-4">
            <input type="hidden" name="action" value="edit_employee">
            <input type="hidden" name="current_tab" value="employees">
            <input type="hidden" name="id" id="edit-emp-id">
            
            <div class="space-y-1.5">
                <label class="text-[10px] font-bold text-slate-400 tracking-wider uppercase"><?php echo getTranslation('name', $lang); ?></label>
                <input type="text" name="name" id="edit-emp-name" required class="w-full border border-slate-100 rounded-xl px-4 py-3 text-xs focus:outline-none focus:ring-2 focus:ring-violet-500 font-semibold text-slate-700">
            </div>

            <div class="space-y-1.5">
                <label class="text-[10px] font-bold text-slate-400 tracking-wider uppercase"><?php echo getTranslation('monthlySalaryLabel', $lang); ?> (Rs.)</label>
                <input type="number" name="salary" id="edit-emp-salary" min="1000" required class="w-full border border-slate-100 rounded-xl px-4 py-3 text-xs focus:outline-none focus:ring-2 focus:ring-violet-500 font-semibold text-slate-700">
            </div>

            <div class="flex items-center gap-3 pt-3">
                <button type="button" onclick="closeEditModal()" class="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold py-3.5 px-4 rounded-xl text-xs transition-all cursor-pointer focus:outline-none"><?php echo getTranslation('cancel', $lang); ?></button>
                <button type="submit" class="flex-1 bg-violet-600 hover:bg-violet-700 text-white font-bold py-3.5 px-4 rounded-xl text-xs transition-all shadow-md shadow-violet-600/10 cursor-pointer focus:outline-none"><?php echo getTranslation('saveChanges', $lang); ?></button>
            </div>
        </form>
    </div>
</div>

<!-- Modal: Custom Delete Confirmation -->
<div id="delete-employee-modal" class="hidden fixed inset-0 bg-slate-900/40 backdrop-blur-[2px] flex items-center justify-center p-4 z-50">
    <div class="bg-white rounded-3xl shadow-2xl w-full max-w-md overflow-hidden border border-slate-100 animate-scaleUp">
        <div class="flex items-center justify-between px-6 py-4 border-b border-slate-50">
            <h3 class="font-extrabold text-slate-800 text-sm">
                <?php echo $lang === 'English' ? 'Confirm Deletion' : 'حذف کی تصدیق کریں'; ?>
            </h3>
            <button onclick="closeDeleteModal()" class="p-1 rounded-lg text-slate-400 hover:text-slate-600 cursor-pointer focus:outline-none">
                <svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12"></path></svg>
            </button>
        </div>
        <form action="actions.php" method="POST" class="p-6 space-y-6">
            <input type="hidden" name="action" value="delete_employee">
            <input type="hidden" name="current_tab" value="employees">
            <input type="hidden" name="id" id="delete-emp-id">

            <p class="text-sm font-semibold text-slate-600 leading-relaxed">
                <?php echo getTranslation('confirmDeleteEmployee', $lang); ?>
            </p>

            <!-- Employee Card Preview inside modal (Mirroring React design exactly) -->
            <div class="bg-slate-50 border border-slate-100 rounded-2xl p-4 flex items-center gap-3">
                <div id="delete-emp-avatar" class="w-10 h-10 rounded-full bg-violet-50 text-violet-600 flex items-center justify-center font-black text-sm uppercase">
                    Y
                </div>
                <div>
                    <h5 id="delete-emp-name-text" class="font-bold text-slate-800 text-xs">Yasir</h5>
                    <p class="text-[10px] text-slate-400 font-semibold mt-0.5">
                        <?php echo getTranslation('monthlySalaryLabel', $lang); ?>: <span class="text-slate-600 font-extrabold" id="delete-emp-salary-text">Rs. 30,000</span>
                    </p>
                </div>
            </div>

            <div class="flex items-center gap-3 pt-2">
                <button type="button" onclick="closeDeleteModal()" class="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold py-3 px-4 rounded-xl text-xs transition-all active:scale-95 cursor-pointer focus:outline-none">
                    <?php echo getTranslation('cancel', $lang); ?>
                </button>
                <button type="submit" class="flex-1 bg-rose-600 hover:bg-rose-700 text-white font-bold py-3 px-4 rounded-xl text-xs transition-all active:scale-95 shadow-md shadow-rose-600/10 cursor-pointer focus:outline-none">
                    <?php echo getTranslation('delete', $lang); ?>
                </button>
            </div>
        </form>
    </div>
</div>

<script>
// Search filter
function filterEmployees() {
    const q = document.getElementById('employee-search').value.toLowerCase().trim();
    const cards = document.querySelectorAll('.employee-card');
    let hasResults = false;
    
    cards.forEach(card => {
        const name = card.getAttribute('data-name');
        if (name.includes(q)) {
            card.classList.remove('hidden');
            card.classList.add('flex');
            hasResults = true;
        } else {
            card.classList.add('hidden');
            card.classList.remove('flex');
        }
    });

    const emptyState = document.getElementById('empty-state');
    if (emptyState) {
        if (hasResults) {
            emptyState.classList.add('hidden');
        } else {
            emptyState.classList.remove('hidden');
        }
    }
}

// Add modal
function openAddModal() {
    document.getElementById('add-employee-modal').classList.remove('hidden');
}
function closeAddModal() {
    document.getElementById('add-employee-modal').classList.add('hidden');
}

// Edit modal
function openEditModal(id, name, salary) {
    document.getElementById('edit-emp-id').value = id;
    document.getElementById('edit-emp-name').value = name;
    document.getElementById('edit-emp-salary').value = salary;
    document.getElementById('edit-employee-modal').classList.remove('hidden');
}
function closeEditModal() {
    document.getElementById('edit-employee-modal').classList.add('hidden');
}

// Custom Delete modal
function openDeleteModal(id, name, salary) {
    document.getElementById('delete-emp-id').value = id;
    document.getElementById('delete-emp-name-text').innerText = name;
    document.getElementById('delete-emp-avatar').innerText = name.charAt(0).toUpperCase();
    document.getElementById('delete-emp-salary-text').innerText = 'Rs. ' + Number(salary).toLocaleString();
    document.getElementById('delete-employee-modal').classList.remove('hidden');
}
function closeDeleteModal() {
    document.getElementById('delete-employee-modal').classList.add('hidden');
}
</script>
