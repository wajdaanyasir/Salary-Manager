<?php
/**
 * InvertiSOL Salary Manager - Settings View
 */
if (session_status() === PHP_SESSION_NONE) {
    session_start();
}

$activeShopId = isset($_SESSION['active_shop_id']) ? $_SESSION['active_shop_id'] : 'main';
$lang = isset($_SESSION['language']) ? $_SESSION['language'] : 'English';

// Fetch all branches/shops
$shopsStmt = $pdo->query("SELECT * FROM shops ORDER BY name ASC");
$shopsList = $shopsStmt->fetchAll();

// Settings prefilled
$workingDays = isset($settings['workingDaysPerMonth']) ? intval($settings['workingDaysPerMonth']) : 26;
$extraRateMultiplier = isset($settings['extraWorkRate']) ? floatval($settings['extraWorkRate']) : 1.5;
?>

<div class="grid grid-cols-1 gap-6 lg:grid-cols-2">
    <!-- General Settings Card -->
    <div class="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm space-y-5">
        <h4 class="font-extrabold text-slate-800 text-sm border-b border-slate-50 pb-2">
            <?php echo getTranslation('generalSettings', $lang); ?>
        </h4>

        <form action="actions.php" method="POST" class="space-y-4">
            <input type="hidden" name="action" value="update_settings">
            <input type="hidden" name="current_tab" value="settings">

            <!-- Language -->
            <div class="space-y-1.5">
                <label class="text-[9px] font-bold text-slate-400 tracking-wider uppercase"><?php echo getTranslation('appLanguage', $lang); ?></label>
                <div class="grid grid-cols-2 gap-2">
                    <label class="flex items-center justify-center py-2.5 bg-slate-50 hover:bg-slate-100 border border-slate-100/50 rounded-xl cursor-pointer text-xs font-bold text-slate-600 transition-colors select-none">
                        <input type="radio" name="language" value="English" <?php echo $lang === 'English' ? 'checked' : ''; ?> class="mr-1.5 accent-violet-600">
                        English
                    </label>
                    <label class="flex items-center justify-center py-2.5 bg-slate-50 hover:bg-slate-100 border border-slate-100/50 rounded-xl cursor-pointer text-xs font-bold text-slate-600 transition-colors select-none">
                        <input type="radio" name="language" value="Urdu" <?php echo $lang === 'Urdu' ? 'checked' : ''; ?> class="mr-1.5 accent-violet-600">
                        اردو (Urdu)
                    </label>
                </div>
            </div>

            <!-- Divisors & Multipliers -->
            <div class="grid grid-cols-2 gap-3">
                <div class="space-y-1.5">
                    <label class="text-[9px] font-bold text-slate-400 tracking-wider uppercase"><?php echo getTranslation('workingDaysMonth', $lang); ?></label>
                    <input type="number" name="workingDaysPerMonth" min="15" max="31" required value="<?php echo $workingDays; ?>" class="w-full bg-slate-50 border border-slate-100 rounded-xl px-4 py-2.5 text-xs font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-violet-500">
                </div>
                <div class="space-y-1.5">
                    <label class="text-[9px] font-bold text-slate-400 tracking-wider uppercase"><?php echo getTranslation('extraWorkRate', $lang); ?></label>
                    <input type="number" step="0.1" name="extraWorkRate" min="1.0" max="3.0" required value="<?php echo $extraRateMultiplier; ?>" class="w-full bg-slate-50 border border-slate-100 rounded-xl px-4 py-2.5 text-xs font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-violet-500">
                </div>
            </div>

            <!-- PIN Modification Panel -->
            <div class="border-t border-slate-50 pt-4 space-y-4">
                <h5 class="text-xs font-extrabold text-slate-700 tracking-tight uppercase"><?php echo getTranslation('securityAccess', $lang); ?></h5>
                <p class="text-[10px] font-bold text-slate-400 uppercase leading-relaxed"><?php echo getTranslation('pinProtectionDesc', $lang); ?></p>
                
                <div class="grid grid-cols-2 gap-3">
                    <div class="space-y-1.5">
                        <label class="text-[9px] font-bold text-slate-400 tracking-wider uppercase"><?php echo getTranslation('enterNewPin', $lang); ?></label>
                        <input type="password" name="securityPin" maxlength="4" placeholder="••••" class="w-full bg-slate-50 border border-slate-100 rounded-xl px-4 py-2.5 text-xs font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-violet-500 text-center tracking-widest">
                    </div>
                    <div class="space-y-1.5">
                        <label class="text-[9px] font-bold text-slate-400 tracking-wider uppercase"><?php echo getTranslation('confirmNewPin', $lang); ?></label>
                        <input type="password" name="confirmPin" maxlength="4" placeholder="••••" class="w-full bg-slate-50 border border-slate-100 rounded-xl px-4 py-2.5 text-xs font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-violet-500 text-center tracking-widest">
                    </div>
                </div>
            </div>

            <!-- Logo & Branding Customization -->
            <div class="border-t border-slate-50 pt-4 space-y-4">
                <h5 class="text-xs font-extrabold text-slate-700 tracking-tight uppercase"><?php echo $lang === 'Urdu' ? 'لوگو اور برانڈنگ' : 'Logo & Branding'; ?></h5>
                <p class="text-[10px] font-bold text-slate-400 uppercase leading-relaxed"><?php echo $lang === 'Urdu' ? 'اپنے کاروبار کا نام، ذیلی عنوان اور متحرک لوگو تبدیل کریں' : 'Customize your business name, subtitle and dynamic logo'; ?></p>

                <div class="grid grid-cols-2 gap-3">
                    <div class="space-y-1.5">
                        <label class="text-[9px] font-bold text-slate-400 tracking-wider uppercase"><?php echo $lang === 'Urdu' ? 'برانڈ کا نام' : 'Brand Name'; ?></label>
                        <input type="text" name="brandName" value="<?php echo htmlspecialchars(isset($settings['brandName']) ? $settings['brandName'] : 'InvertiSOL'); ?>" class="w-full bg-slate-50 border border-slate-100 rounded-xl px-4 py-2.5 text-xs font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-violet-500">
                    </div>
                    <div class="space-y-1.5">
                        <label class="text-[9px] font-bold text-slate-400 tracking-wider uppercase"><?php echo $lang === 'Urdu' ? 'ایپ کا ذیلی عنوان' : 'App Subtitle'; ?></label>
                        <input type="text" name="brandSubtitle" value="<?php echo htmlspecialchars(isset($settings['brandSubtitle']) ? $settings['brandSubtitle'] : 'Salary Manager'); ?>" class="w-full bg-slate-50 border border-slate-100 rounded-xl px-4 py-2.5 text-xs font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-violet-500">
                    </div>
                </div>

                <!-- Custom Logo File Upload -->
                <div class="p-3 bg-slate-50 rounded-2xl border border-slate-100 space-y-2">
                    <div class="flex items-center justify-between">
                        <span class="text-[10px] font-bold text-slate-700 uppercase"><?php echo $lang === 'Urdu' ? 'تصویر کا لوگو اپلوڈ کریں' : 'Upload Image Logo'; ?></span>
                        <label class="cursor-pointer px-3 py-1.5 bg-violet-600 hover:bg-violet-700 text-white rounded-xl text-[10px] font-bold transition-all shadow-md shadow-violet-600/10">
                            <?php echo $lang === 'Urdu' ? 'تصویر منتخب کریں' : 'Choose File'; ?>
                            <input type="file" id="php_logo_file_input" accept="image/*" class="hidden" onchange="handlePhpLogoUpload(this)">
                        </label>
                    </div>
                    <div class="flex items-center gap-3 pt-1">
                        <div id="php_logo_preview_container" class="w-10 h-10 rounded-xl bg-white border border-slate-200 flex items-center justify-center overflow-hidden shrink-0">
                            <?php if (isset($settings['logoType']) && $settings['logoType'] === 'image_url' && !empty($settings['logoValue'])): ?>
                                <img src="<?php echo htmlspecialchars($settings['logoValue']); ?>" class="w-full h-full object-cover">
                            <?php else: ?>
                                <span class="text-lg"><?php echo htmlspecialchars(isset($settings['logoValue']) ? $settings['logoValue'] : '💼'); ?></span>
                            <?php endif; ?>
                        </div>
                        <span class="text-[10px] text-slate-400 font-medium">
                            <?php echo $lang === 'Urdu' ? 'تصویر اپلوڈ کرنے سے لوگو ازخود تبدیل ہو جائے گا' : 'Uploading an image will set it as your app logo'; ?>
                        </span>
                    </div>
                </div>

                <div class="grid grid-cols-2 gap-3">
                    <div class="space-y-1.5">
                        <label class="text-[9px] font-bold text-slate-400 tracking-wider uppercase"><?php echo $lang === 'Urdu' ? 'لوگو کی قسم' : 'Logo Type'; ?></label>
                        <select id="php_logo_type_select" name="logoType" class="w-full bg-slate-50 border border-slate-100 rounded-xl px-3.5 py-2.5 text-xs font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-violet-500 cursor-pointer">
                            <option value="emoji" <?php echo (!isset($settings['logoType']) || $settings['logoType'] === 'emoji') ? 'selected' : ''; ?>><?php echo $lang === 'Urdu' ? 'ٹیکسٹ / ایموجی' : 'Text / Emoji'; ?></option>
                            <option value="image_url" <?php echo (isset($settings['logoType']) && $settings['logoType'] === 'image_url') ? 'selected' : ''; ?>><?php echo $lang === 'Urdu' ? 'تصویر کا لنک' : 'Image URL'; ?></option>
                        </select>
                    </div>
                    <div class="space-y-1.5">
                        <label class="text-[9px] font-bold text-slate-400 tracking-wider uppercase"><?php echo $lang === 'Urdu' ? 'لوگو مواد' : 'Logo Content'; ?></label>
                        <input type="text" id="php_logo_value_input" name="logoValue" placeholder="💼 or URL" value="<?php echo htmlspecialchars(isset($settings['logoValue']) ? $settings['logoValue'] : 'iS'); ?>" class="w-full bg-slate-50 border border-slate-100 rounded-xl px-4 py-2.5 text-xs font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-violet-500">
                    </div>
                </div>
            </div>

            <script>
            function handlePhpLogoUpload(input) {
                const file = input.files && input.files[0];
                if (!file || !file.type.startsWith('image/')) return;
                const reader = new FileReader();
                reader.onload = function(e) {
                    const img = new Image();
                    img.onload = function() {
                        const canvas = document.createElement('canvas');
                        const maxDim = 300;
                        let width = img.width;
                        let height = img.height;
                        if (width > height) {
                            if (width > maxDim) {
                                height = Math.round((height * maxDim) / width);
                                width = maxDim;
                            }
                        } else {
                            if (height > maxDim) {
                                width = Math.round((width * maxDim) / height);
                                height = maxDim;
                            }
                        }
                        canvas.width = width;
                        canvas.height = height;
                        const ctx = canvas.getContext('2d');
                        if (ctx) {
                            ctx.drawImage(img, 0, 0, width, height);
                            const dataUrl = canvas.toDataURL('image/png');
                            document.getElementById('php_logo_type_select').value = 'image_url';
                            document.getElementById('php_logo_value_input').value = dataUrl;
                            document.getElementById('php_logo_preview_container').innerHTML = '<img src="' + dataUrl + '" class="w-full h-full object-cover">';
                        }
                    };
                    img.src = e.target.result;
                };
                reader.readAsDataURL(file);
            }
            </script>

            <button type="submit" class="w-full bg-violet-600 hover:bg-violet-700 text-white font-extrabold text-xs py-3.5 px-4 rounded-2xl transition-all shadow-lg shadow-violet-600/10 cursor-pointer focus:outline-none">
                <?php echo getTranslation('saveChanges', $lang); ?>
            </button>
        </form>
    </div>

    <!-- Multi Shop Management Card -->
    <div class="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm space-y-5 flex flex-col h-[520px]">
        <h4 class="font-extrabold text-slate-800 text-sm border-b border-slate-50 pb-2">
            <?php echo getTranslation('multiShopManagement', $lang); ?>
        </h4>

        <!-- Add Branch Form -->
        <form action="actions.php" method="POST" class="flex gap-2">
            <input type="hidden" name="action" value="add_shop">
            <input type="hidden" name="current_tab" value="settings">
            <input type="text" name="name" required placeholder="<?php echo getTranslation('addNewBranch', $lang); ?>" class="flex-1 bg-slate-50 border border-slate-100 rounded-xl px-4 py-3 text-xs focus:outline-none focus:ring-2 focus:ring-violet-500 font-semibold text-slate-700">
            <button type="submit" class="bg-violet-600 hover:bg-violet-700 text-white font-extrabold text-xs px-5 rounded-xl cursor-pointer focus:outline-none transition-all active:scale-95 shadow-md shadow-violet-600/10 whitespace-nowrap">
                Add
            </button>
        </form>

        <!-- Branches ledger list -->
        <div class="flex-1 overflow-y-auto space-y-3 pr-1">
            <?php foreach ($shopsList as $shop): ?>
                <?php $isCurrent = ($shop['id'] === $activeShopId); ?>
                <div class="bg-slate-50 border border-slate-100/50 p-4 rounded-2xl flex items-center justify-between gap-3.5 hover:shadow-sm transition-shadow">
                    <div class="min-w-0">
                        <div class="flex items-center gap-2">
                            <h5 class="font-bold text-slate-800 text-xs truncate"><?php echo htmlspecialchars($shop['name']); ?></h5>
                            <?php if ($isCurrent): ?>
                                <span class="bg-violet-50 text-violet-700 border border-violet-100 text-[9px] font-black px-2 py-0.5 rounded-full uppercase tracking-wider">
                                    <?php echo getTranslation('activeBranchBadge', $lang); ?>
                                </span>
                            <?php endif; ?>
                        </div>
                        <p class="text-[9px] text-slate-400 font-bold uppercase mt-0.5">ID: <?php echo htmlspecialchars($shop['id']); ?></p>
                    </div>

                    <div class="flex items-center gap-2">
                        <!-- Switch Shop -->
                        <?php if (!$isCurrent): ?>
                            <form action="actions.php" method="POST">
                                <input type="hidden" name="action" value="switch_shop">
                                <input type="hidden" name="current_tab" value="settings">
                                <input type="hidden" name="id" value="<?php echo $shop['id']; ?>">
                                <button type="submit" class="px-3 py-1.5 border border-slate-200 hover:bg-slate-100 font-bold text-[10px] text-slate-600 rounded-xl transition-all cursor-pointer focus:outline-none uppercase tracking-wider">
                                    Switch
                                </button>
                            </form>
                        <?php endif; ?>

                        <!-- Rename Button -->
                        <button onclick="promptRename('<?php echo $shop['id']; ?>', '<?php echo htmlspecialchars($shop['name'], ENT_QUOTES); ?>')" class="p-2 border border-slate-200 hover:bg-slate-100 rounded-xl text-slate-500 cursor-pointer focus:outline-none transition-colors">
                            <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z"></path></svg>
                        </button>

                        <!-- Delete button (unless it's the last remaining shop) -->
                        <?php if (count($shopsList) > 1): ?>
                            <form action="actions.php" method="POST">
                                <input type="hidden" name="action" value="delete_shop">
                                <input type="hidden" name="current_tab" value="settings">
                                <input type="hidden" name="id" value="<?php echo $shop['id']; ?>">
                                <button type="submit" onclick="return confirm('WARNING: Are you absolutely sure? Deleting this branch will delete all its staff, attendance, and leave records permanently!')" class="p-2 border border-rose-50 text-rose-500 hover:bg-rose-50 rounded-xl cursor-pointer focus:outline-none transition-colors">
                                    <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path></svg>
                                </button>
                            </form>
                        <?php endif; ?>
                    </div>
                </div>
            <?php endforeach; ?>
        </div>
    </div>
</div>

<!-- Simple Hidden Rename Shop Form to support javascript trigger prompt -->
<form id="rename-shop-form" action="actions.php" method="POST" style="display:none;">
    <input type="hidden" name="action" value="edit_shop">
    <input type="hidden" name="current_tab" value="settings">
    <input type="hidden" name="id" id="rename-shop-id">
    <input type="hidden" name="name" id="rename-shop-name">
</form>

<script>
function promptRename(id, oldName) {
    const newName = prompt("Enter new name for branch/shop:", oldName);
    if (newName !== null && newName.trim() !== "") {
        document.getElementById('rename-shop-id').value = id;
        document.getElementById('rename-shop-name').value = newName.trim();
        document.getElementById('rename-shop-form').submit();
    }
}
</script>
