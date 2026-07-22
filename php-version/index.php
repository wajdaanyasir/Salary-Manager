<?php
/**
 * InvertiSOL Salary Manager - Master Page Router
 */
if (session_status() === PHP_SESSION_NONE) {
    session_start();
}

require_once __DIR__ . '/database.php';
require_once __DIR__ . '/translations.php';

$pdo = getDbConnection();

// Load settings from database
$settingsStmt = $pdo->query("SELECT * FROM settings");
$settings = [];
while ($row = $settingsStmt->fetch()) {
    $settings[$row['key_name']] = $row['val_value'];
}

// Store language in session
if (isset($settings['language'])) {
    $_SESSION['language'] = $settings['language'];
}
$lang = isset($_SESSION['language']) ? $_SESSION['language'] : 'English';
$dir = $lang === 'Urdu' ? 'rtl' : 'ltr';

// Resolve branding and customizable brand parameters
$brandName = isset($settings['brandName']) && trim($settings['brandName']) !== '' ? $settings['brandName'] : getTranslation('invertiSol', $lang);
$brandSubtitle = isset($settings['brandSubtitle']) && trim($settings['brandSubtitle']) !== '' ? $settings['brandSubtitle'] : getTranslation('salaryManager', $lang);
$logoType = isset($settings['logoType']) ? $settings['logoType'] : 'emoji';
$logoValue = isset($settings['logoValue']) && trim($settings['logoValue']) !== '' ? $settings['logoValue'] : 'iS';

// Resolve active shop
if (!isset($_SESSION['active_shop_id'])) {
    // Get first available shop from database
    $firstShop = $pdo->query("SELECT id FROM shops LIMIT 1")->fetchColumn();
    $_SESSION['active_shop_id'] = $firstShop ? $firstShop : 'main';
}
$activeShopId = $_SESSION['active_shop_id'];

// Get name of active shop
$activeShopName = $pdo->query("SELECT name FROM shops WHERE id = '$activeShopId'")->fetchColumn();
if (!$activeShopName) {
    $activeShopName = 'Main Branch';
}

// Fetch all shops for quick switcher
$switcherShops = $pdo->query("SELECT * FROM shops ORDER BY name ASC")->fetchAll();

// Get active tab and date
$activeTab = isset($_GET['tab']) ? $_GET['tab'] : 'dashboard';
$date = isset($_GET['date']) ? $_GET['date'] : date('Y-m-d');

// If not logged in, render PIN page
if (!isset($_SESSION['is_logged_in']) || $_SESSION['is_logged_in'] !== true) {
    include __DIR__ . '/views/login.php';
    exit();
}
?>
<!DOCTYPE html>
<html lang="<?php echo $lang === 'English' ? 'en' : 'ur'; ?>" dir="<?php echo $dir; ?>" class="h-full bg-slate-50">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title><?php echo getTranslation('invertiSol', $lang); ?> - <?php echo getTranslation('salaryManager', $lang); ?></title>
    <!-- Tailwind CSS Play CDN -->
    <script src="https://cdn.tailwindcss.com"></script>
    <!-- Google Fonts: Plus Jakarta Sans for English, Noto Nastaliq Urdu/Noto Sans Arabic for Urdu -->
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@300;400;500;600;700;800&family=Noto+Sans+Arabic:wght@400;600;700;900&display=swap" rel="stylesheet">
    
    <style>
        body {
            font-family: <?php echo $lang === 'Urdu' ? "'Noto Sans Arabic', sans-serif" : "'Plus Jakarta Sans', sans-serif"; ?>;
        }
        /* Custom Animations */
        @keyframes scaleUp {
            from { transform: scale(0.95); opacity: 0; }
            to { transform: scale(1); opacity: 1; }
        }
        @keyframes shake {
            0%, 100% { transform: translateX(0); }
            25% { transform: translateX(-4px); }
            75% { transform: translateX(4px); }
        }
        .animate-scaleUp { animation: scaleUp 0.2s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
        .animate-shake { animation: shake 0.3s ease-in-out; }
    </style>
</head>
<body class="h-full text-slate-600 antialiased flex flex-col md:flex-row overflow-hidden">

    <!-- Active State Forms for Switcher -->
    <form id="switch-shop-header-form" action="actions.php" method="POST" style="display:none;">
        <input type="hidden" name="action" value="switch_shop">
        <input type="hidden" name="current_tab" value="<?php echo htmlspecialchars($activeTab); ?>">
        <input type="hidden" name="id" id="switch-shop-header-id">
    </form>

    <!-- Sidebar (Desktop Navigation) -->
    <aside class="hidden md:flex md:w-64 md:flex-col md:fixed md:inset-y-0 bg-white border-r border-slate-100 flex-shrink-0 z-30 <?php echo $dir === 'rtl' ? 'right-0' : 'left-0'; ?>">
        <!-- Sidebar Brand Header -->
        <div class="flex items-center gap-3 px-6 py-5 border-b border-slate-50">
            <?php if ($logoType === 'image_url'): ?>
                <img src="<?php echo htmlspecialchars($logoValue); ?>" class="w-10 h-10 rounded-2xl object-cover shadow-lg shadow-violet-600/10 shrink-0" alt="Logo" referrerPolicy="no-referrer">
            <?php else: ?>
                <div class="w-10 h-10 rounded-2xl bg-violet-600 text-white flex items-center justify-center font-extrabold text-base shadow-lg shadow-violet-600/10 shrink-0 select-none">
                    <?php echo htmlspecialchars($logoValue); ?>
                </div>
            <?php endif; ?>
            <div>
                <h1 class="font-extrabold text-slate-800 text-sm tracking-tight leading-none"><?php echo htmlspecialchars($brandName); ?></h1>
                <span class="text-[9px] font-bold text-violet-600 uppercase tracking-widest block mt-1"><?php echo htmlspecialchars($brandSubtitle); ?></span>
            </div>
        </div>

        <!-- Sidebar Navigation links -->
        <nav class="flex-1 px-4 py-6 space-y-1.5 overflow-y-auto">
            <!-- Dashboard -->
            <a href="index.php?tab=dashboard" class="flex items-center gap-3 px-4 py-3 text-xs font-bold rounded-2xl transition-all <?php echo $activeTab === 'dashboard' ? 'bg-violet-600 text-white shadow-lg shadow-violet-600/10' : 'hover:bg-slate-50 text-slate-500'; ?>">
                <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2.2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M4 6a2 2 0 012-2h2a2 2 0 012 2v4a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z"></path></svg>
                <?php echo getTranslation('dashboard', $lang); ?>
            </a>

            <!-- Employees -->
            <a href="index.php?tab=employees" class="flex items-center gap-3 px-4 py-3 text-xs font-bold rounded-2xl transition-all <?php echo $activeTab === 'employees' ? 'bg-violet-600 text-white shadow-lg shadow-violet-600/10' : 'hover:bg-slate-50 text-slate-500'; ?>">
                <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2.2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z"></path></svg>
                <?php echo getTranslation('employees', $lang); ?>
            </a>

            <!-- Attendance -->
            <a href="index.php?tab=attendance&date=<?php echo $date; ?>" class="flex items-center gap-3 px-4 py-3 text-xs font-bold rounded-2xl transition-all <?php echo $activeTab === 'attendance' ? 'bg-violet-600 text-white shadow-lg shadow-violet-600/10' : 'hover:bg-slate-50 text-slate-500'; ?>">
                <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2.2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4"></path></svg>
                <?php echo getTranslation('attendance', $lang); ?>
            </a>

            <!-- Leaves -->
            <a href="index.php?tab=leaves" class="flex items-center gap-3 px-4 py-3 text-xs font-bold rounded-2xl transition-all <?php echo $activeTab === 'leaves' ? 'bg-violet-600 text-white shadow-lg shadow-violet-600/10' : 'hover:bg-slate-50 text-slate-500'; ?>">
                <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2.2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"></path></svg>
                <?php echo getTranslation('leaves', $lang); ?>
            </a>

            <!-- Salary -->
            <a href="index.php?tab=salary" class="flex items-center gap-3 px-4 py-3 text-xs font-bold rounded-2xl transition-all <?php echo $activeTab === 'salary' ? 'bg-violet-600 text-white shadow-lg shadow-violet-600/10' : 'hover:bg-slate-50 text-slate-500'; ?>">
                <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2.2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
                <?php echo getTranslation('salary', $lang); ?>
            </a>

            <!-- Reports -->
            <a href="index.php?tab=reports" class="flex items-center gap-3 px-4 py-3 text-xs font-bold rounded-2xl transition-all <?php echo $activeTab === 'reports' ? 'bg-violet-600 text-white shadow-lg shadow-violet-600/10' : 'hover:bg-slate-50 text-slate-500'; ?>">
                <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2.2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"></path></svg>
                <?php echo getTranslation('reports', $lang); ?>
            </a>

            <!-- Settings -->
            <a href="index.php?tab=settings" class="flex items-center gap-3 px-4 py-3 text-xs font-bold rounded-2xl transition-all <?php echo $activeTab === 'settings' ? 'bg-violet-600 text-white shadow-lg shadow-violet-600/10' : 'hover:bg-slate-50 text-slate-500'; ?>">
                <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2.2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"></path><path stroke-linecap="round" stroke-linejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"></path></svg>
                <?php echo getTranslation('settings', $lang); ?>
            </a>
        </nav>

        <!-- Sidebar Footer & Logout -->
        <div class="p-4 border-t border-slate-50">
            <form action="actions.php" method="POST">
                <input type="hidden" name="action" value="logout">
                <button type="submit" class="w-full flex items-center gap-3 px-4 py-3 text-xs font-bold text-rose-500 hover:bg-rose-50 rounded-2xl transition-colors cursor-pointer focus:outline-none">
                    <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"></path></svg>
                    <?php echo getTranslation('logout', $lang); ?>
                </button>
            </form>
        </div>
    </aside>

    <!-- Main Outer Container -->
    <div class="flex-1 flex flex-col md:pl-64 h-full overflow-hidden">
        
        <!-- Header (Universal Navigation Controls) -->
        <header class="h-16 bg-white border-b border-slate-100 flex items-center justify-between px-6 z-20 flex-shrink-0">
            <div class="flex items-center gap-3">
                <!-- Mobile Navigation Trigger Burger Menu -->
                <button onclick="toggleMobileNav()" class="md:hidden p-2 rounded-xl text-slate-500 hover:bg-slate-50 cursor-pointer focus:outline-none">
                    <svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M4 6h16M4 12h16M4 18h16"></path></svg>
                </button>
                
                <!-- Display Page Title -->
                <h2 class="font-extrabold text-slate-800 text-sm tracking-tight capitalize">
                    <?php echo getTranslation($activeTab, $lang); ?>
                </h2>
            </div>

            <!-- Multi-Shop Branch Quick Switcher -->
            <div class="flex items-center gap-2">
                <span class="text-[9px] font-extrabold text-slate-400 tracking-wider uppercase hidden sm:inline">Branch:</span>
                <select onchange="switchShopHeader(this.value)" class="bg-slate-50 border border-slate-100 rounded-xl px-3.5 py-2 text-xs font-bold text-slate-700 focus:outline-none focus:ring-2 focus:ring-violet-500 cursor-pointer">
                    <?php foreach ($switcherShops as $sh): ?>
                        <option value="<?php echo $sh['id']; ?>" <?php echo $sh['id'] === $activeShopId ? 'selected' : ''; ?>>
                            <?php echo htmlspecialchars($sh['name']); ?>
                        </option>
                    <?php endforeach; ?>
                </select>
            </div>
        </header>

        <!-- Mobile Drawer Navigation -->
        <div id="mobile-drawer" class="hidden fixed inset-0 bg-slate-900/40 backdrop-blur-[2px] z-50">
            <div class="bg-white w-64 h-full shadow-2xl flex flex-col p-5 space-y-6 animate-scaleUp">
                <div class="flex items-center justify-between">
                    <div class="flex items-center gap-2.5">
                        <?php if ($logoType === 'image_url'): ?>
                            <img src="<?php echo htmlspecialchars($logoValue); ?>" class="w-8 h-8 rounded-xl object-cover shadow-md shrink-0" alt="Logo" referrerPolicy="no-referrer">
                        <?php else: ?>
                            <div class="w-8 h-8 rounded-xl bg-violet-600 text-white flex items-center justify-center font-black text-sm shrink-0 select-none">
                                <?php echo htmlspecialchars($logoValue); ?>
                            </div>
                        <?php endif; ?>
                        <span class="font-black text-slate-800 text-xs tracking-tight"><?php echo htmlspecialchars($brandName); ?></span>
                    </div>
                    <button onclick="toggleMobileNav()" class="p-1 rounded-lg text-slate-400 hover:text-slate-600 cursor-pointer focus:outline-none">
                        <svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12"></path></svg>
                    </button>
                </div>
                <nav class="flex-1 space-y-1.5 overflow-y-auto">
                    <a href="index.php?tab=dashboard" class="flex items-center gap-3 px-4 py-3 text-xs font-bold rounded-2xl <?php echo $activeTab === 'dashboard' ? 'bg-violet-600 text-white shadow-lg shadow-violet-600/10' : 'text-slate-500 hover:bg-slate-50'; ?>"><?php echo getTranslation('dashboard', $lang); ?></a>
                    <a href="index.php?tab=employees" class="flex items-center gap-3 px-4 py-3 text-xs font-bold rounded-2xl <?php echo $activeTab === 'employees' ? 'bg-violet-600 text-white shadow-lg shadow-violet-600/10' : 'text-slate-500 hover:bg-slate-50'; ?>"><?php echo getTranslation('employees', $lang); ?></a>
                    <a href="index.php?tab=attendance&date=<?php echo $date; ?>" class="flex items-center gap-3 px-4 py-3 text-xs font-bold rounded-2xl <?php echo $activeTab === 'attendance' ? 'bg-violet-600 text-white shadow-lg shadow-violet-600/10' : 'text-slate-500 hover:bg-slate-50'; ?>"><?php echo getTranslation('attendance', $lang); ?></a>
                    <a href="index.php?tab=leaves" class="flex items-center gap-3 px-4 py-3 text-xs font-bold rounded-2xl <?php echo $activeTab === 'leaves' ? 'bg-violet-600 text-white shadow-lg shadow-violet-600/10' : 'text-slate-500 hover:bg-slate-50'; ?>"><?php echo getTranslation('leaves', $lang); ?></a>
                    <a href="index.php?tab=salary" class="flex items-center gap-3 px-4 py-3 text-xs font-bold rounded-2xl <?php echo $activeTab === 'salary' ? 'bg-violet-600 text-white shadow-lg shadow-violet-600/10' : 'text-slate-500 hover:bg-slate-50'; ?>"><?php echo getTranslation('salary', $lang); ?></a>
                    <a href="index.php?tab=reports" class="flex items-center gap-3 px-4 py-3 text-xs font-bold rounded-2xl <?php echo $activeTab === 'reports' ? 'bg-violet-600 text-white shadow-lg shadow-violet-600/10' : 'text-slate-500 hover:bg-slate-50'; ?>"><?php echo getTranslation('reports', $lang); ?></a>
                    <a href="index.php?tab=settings" class="flex items-center gap-3 px-4 py-3 text-xs font-bold rounded-2xl <?php echo $activeTab === 'settings' ? 'bg-violet-600 text-white shadow-lg shadow-violet-600/10' : 'text-slate-500 hover:bg-slate-50'; ?>"><?php echo getTranslation('settings', $lang); ?></a>
                </nav>
                <div class="border-t border-slate-50 pt-4">
                    <form action="actions.php" method="POST">
                        <input type="hidden" name="action" value="logout">
                        <button type="submit" class="w-full flex items-center gap-3 px-4 py-3 text-xs font-bold text-rose-500 hover:bg-rose-50 rounded-2xl transition-colors cursor-pointer focus:outline-none">
                            <?php echo getTranslation('logout', $lang); ?>
                        </button>
                    </form>
                </div>
            </div>
        </div>

        <!-- Scrollable Content Canvas -->
        <main class="flex-1 overflow-y-auto p-6 space-y-6">

            <!-- Universal Success / Error Toast Alerts -->
            <?php if (isset($_SESSION['success_msg'])): ?>
                <div id="toast-success" class="p-4 bg-emerald-50 text-emerald-700 text-xs font-bold rounded-2xl border border-emerald-100 flex items-center justify-between shadow-sm animate-scaleUp">
                    <span class="flex items-center gap-2">
                        <svg class="w-4 h-4 text-emerald-500" fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
                        <?php echo htmlspecialchars($_SESSION['success_msg']); ?>
                    </span>
                    <button onclick="this.parentElement.remove()" class="text-emerald-400 hover:text-emerald-600 cursor-pointer focus:outline-none font-bold">×</button>
                </div>
                <?php unset($_SESSION['success_msg']); ?>
            <?php endif; ?>

            <?php if (isset($_SESSION['error_msg'])): ?>
                <div id="toast-error" class="p-4 bg-rose-50 text-rose-700 text-xs font-bold rounded-2xl border border-rose-100 flex items-center justify-between shadow-sm animate-scaleUp">
                    <span class="flex items-center gap-2">
                        <svg class="w-4 h-4 text-rose-500" fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"></path></svg>
                        <?php echo htmlspecialchars($_SESSION['error_msg']); ?>
                    </span>
                    <button onclick="this.parentElement.remove()" class="text-rose-400 hover:text-rose-600 cursor-pointer focus:outline-none font-bold">×</button>
                </div>
                <?php unset($_SESSION['error_msg']); ?>
            <?php endif; ?>

            <!-- View Inclusion Router -->
            <?php 
                $viewFile = __DIR__ . "/views/" . $activeTab . ".php";
                if (file_exists($viewFile)) {
                    include $viewFile;
                } else {
                    include __DIR__ . "/views/dashboard.php";
                }
            ?>
        </main>
    </div>

    <!-- Switch Tab helper inside javascript to trigger URL modifications -->
    <script>
    function switchTab(tab) {
        window.location.href = `index.php?tab=${tab}`;
    }

    function switchShopHeader(id) {
        document.getElementById('switch-shop-header-id').value = id;
        document.getElementById('switch-shop-header-form').submit();
    }

    function toggleMobileNav() {
        const drawer = document.getElementById('mobile-drawer');
        drawer.classList.toggle('hidden');
    }

    // Auto dismiss toast alerts after 4 seconds
    setTimeout(() => {
        const success = document.getElementById('toast-success');
        const error = document.getElementById('toast-error');
        if (success) success.style.display = 'none';
        if (error) error.style.display = 'none';
    }, 4000);
    </script>
</body>
</html>
