<?php
/**
 * InvertiSOL Salary Manager - Login Page View
 */
if (session_status() === PHP_SESSION_NONE) {
    session_start();
}
$lang = isset($_SESSION['language']) ? $_SESSION['language'] : 'English';
$dir = $lang === 'Urdu' ? 'rtl' : 'ltr';
?>
<div class="min-h-screen bg-slate-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8 font-sans" dir="<?php echo $dir; ?>">
    <div class="sm:mx-auto sm:w-full sm:max-w-md text-center">
        <!-- Logo and Slogan -->
        <div class="inline-flex items-center justify-center w-16 h-16 rounded-3xl bg-violet-600 text-white font-extrabold text-2xl shadow-xl shadow-violet-600/20 mb-6 animate-pulse">
            iS
        </div>
        <h2 class="text-3xl font-extrabold text-slate-800 tracking-tight">
            <?php echo getTranslation('invertiSol', $lang); ?>
        </h2>
        <p class="mt-2 text-sm font-semibold text-violet-600 uppercase tracking-widest">
            <?php echo getTranslation('salaryManager', $lang); ?>
        </p>
    </div>

    <div class="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div class="bg-white py-8 px-6 shadow-2xl rounded-3xl border border-slate-100 sm:px-10 space-y-6">
            <h3 class="text-center font-bold text-slate-600 text-xs tracking-wider uppercase">
                <?php echo getTranslation('enterPin', $lang); ?>
            </h3>

            <?php if (isset($_SESSION['error_msg'])): ?>
                <div class="p-4 bg-rose-50 text-rose-600 text-xs font-bold rounded-2xl border border-rose-100 text-center animate-shake">
                    <?php 
                        echo htmlspecialchars($_SESSION['error_msg']); 
                        unset($_SESSION['error_msg']);
                    ?>
                </div>
            <?php endif; ?>

            <form action="actions.php" method="POST" id="login-form">
                <input type="hidden" name="action" value="login">
                
                <!-- Hidden PIN Field -->
                <input type="password" name="pin" id="pin-input" readonly maxlength="4" class="w-full text-center text-3xl font-black tracking-[1.5em] py-4 bg-slate-50 border border-slate-100 rounded-2xl focus:outline-none focus:ring-2 focus:ring-violet-500 text-slate-800 pl-[1.5em]" required>

                <!-- Keypad Grid -->
                <div class="grid grid-cols-3 gap-3 mt-6">
                    <?php for($i = 1; $i <= 9; $i++): ?>
                        <button type="button" onclick="pressKey('<?php echo $i; ?>')" class="py-4 bg-slate-50 hover:bg-slate-100 active:scale-95 transition-all rounded-2xl font-extrabold text-lg text-slate-700 cursor-pointer focus:outline-none">
                            <?php echo $i; ?>
                        </button>
                    <?php endphp; ?>
                    <?php endfor; ?>
                    
                    <button type="button" onclick="clearPin()" class="py-4 bg-rose-50 hover:bg-rose-100 text-rose-500 rounded-2xl font-black text-xs uppercase tracking-wider cursor-pointer focus:outline-none active:scale-95 transition-all">
                        C
                    </button>
                    <button type="button" onclick="pressKey('0')" class="py-4 bg-slate-50 hover:bg-slate-100 active:scale-95 transition-all rounded-2xl font-extrabold text-lg text-slate-700 cursor-pointer focus:outline-none">
                        0
                    </button>
                    <button type="submit" class="py-4 bg-violet-600 hover:bg-violet-700 text-white rounded-2xl font-black text-xs uppercase tracking-wider cursor-pointer focus:outline-none active:scale-95 transition-all shadow-lg shadow-violet-600/10">
                        →
                    </button>
                </div>
            </form>
        </div>

        <div class="mt-8 text-center space-y-1">
            <p class="text-[10px] font-bold text-slate-400 tracking-wider uppercase">
                <?php echo getTranslation('poweredBy', $lang); ?>
            </p>
            <p class="text-xs font-extrabold text-slate-600">
                <?php echo getTranslation('invertiSolSolutions', $lang); ?>
            </p>
        </div>
    </div>
</div>

<script>
const pinInput = document.getElementById('pin-input');

function pressKey(num) {
    if (pinInput.value.length < 4) {
        pinInput.value += num;
    }
}

function clearPin() {
    pinInput.value = '';
}

// Allow physical keyboard entry
document.addEventListener('keydown', (e) => {
    if (e.key >= '0' && e.key <= '9') {
        pressKey(e.key);
    } else if (e.key === 'Backspace') {
        pinInput.value = pinInput.value.slice(0, -1);
    } else if (e.key === 'Escape' || e.key === 'c' || e.key === 'C') {
        clearPin();
    }
});
</script>
