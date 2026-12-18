<!-- Tổng quan - Quản lý tài chính cá nhân -->
<!DOCTYPE html>

<html lang="vi"><head><meta charset="utf-8"/><meta content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no, viewport-fit=cover" name="viewport"/><meta content="mobile_tab" name="shell-type"/><link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&amp;display=swap" rel="stylesheet"/><link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:opsz,wght,FILL,GRAD@20..48,100..700,0..1,-50..200" rel="stylesheet"/>
<link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&amp;display=swap" rel="stylesheet"/><script src="https://cdn.tailwindcss.com"></script><script id="tailwind-config">tailwind.config = { darkMode: "class", theme: { extend: { "colors": { "on-primary-container": "#a3faef", "background": "#f7f9fb", "on-secondary-container": "#5a6760", "tertiary": "#3b5560", "primary": "#005c55", "on-secondary-fixed": "#121e18", "inverse-on-surface": "#eff1f3", "surface-tint": "#006a63", "on-primary-fixed-variant": "#00504a", "surface-container-lowest": "#ffffff", "on-error-container": "#93000a", "on-tertiary-container": "#d2eefc", "inverse-surface": "#2d3133", "on-error": "#ffffff", "secondary-fixed": "#d8e6dc", "secondary-container": "#d8e6dc", "primary-fixed-dim": "#80d5cb", "on-surface": "#191c1e", "secondary-fixed-dim": "#bccac0", "error-container": "#ffdad6", "surface-container-highest": "#e0e3e5", "on-primary": "#ffffff", "on-surface-variant": "#3e4947", "primary-fixed": "#9cf2e8", "outline": "#6e7977", "surface-dim": "#d8dadc", "surface-bright": "#f7f9fb", "tertiary-fixed-dim": "#afcbd8", "surface-container": "#eceef0", "surface-container-low": "#f2f4f6", "on-secondary-fixed-variant": "#3d4a43", "on-secondary": "#ffffff", "tertiary-container": "#536d79", "outline-variant": "#bdc9c6", "on-tertiary-fixed": "#021f29", "error": "#ba1a1a", "surface-container-high": "#e6e8ea", "surface": "#f7f9fb", "secondary": "#54615a", "on-primary-fixed": "#00201d", "inverse-primary": "#80d5cb", "surface-variant": "#e0e3e5", "on-tertiary-fixed-variant": "#304a55", "tertiary-fixed": "#cbe7f5", "primary-container": "#0f766e", "on-tertiary": "#ffffff", "on-background": "#191c1e" }, "borderRadius": { "DEFAULT": "0.25rem", "lg": "0.5rem", "xl": "0.75rem", "full": "9999px" }, "spacing": { "gutter": "1rem", "space-lg": "1.5rem", "space-md": "1rem", "margin": "1rem", "space-xs": "0.25rem", "space-sm": "0.5rem", "space-xl": "2rem", "margin-tablet": "1.5rem" }, "fontFamily": { "label-sm": ["Inter"], "display-currency-mobile": ["Inter"], "label-lg": ["Inter"], "label-md": ["Inter"], "headline-md": ["Inter"], "body-lg": ["Inter"], "body-md": ["Inter"], "headline-lg": ["Inter"], "display-currency": ["Inter"], "headline-sm": ["Inter"] }, "fontSize": { "label-sm": ["11px", { "lineHeight": "14px", "letterSpacing": "0.04em", "fontWeight": "500" }], "display-currency-mobile": ["30px", { "lineHeight": "38px", "letterSpacing": "-0.01em", "fontWeight": "700" }], "label-lg": ["14px", { "lineHeight": "20px", "letterSpacing": "0.02em", "fontWeight": "600" }], "label-md": ["12px", { "lineHeight": "16px", "letterSpacing": "0.04em", "fontWeight": "600" }], "headline-md": ["22px", { "lineHeight": "28px", "letterSpacing": "0em", "fontWeight": "600" }], "body-lg": ["16px", { "lineHeight": "24px", "letterSpacing": "0.01em", "fontWeight": "400" }], "body-md": ["14px", { "lineHeight": "20px", "letterSpacing": "0.01em", "fontWeight": "400" }], "headline-lg": ["28px", { "lineHeight": "36px", "letterSpacing": "-0.01em", "fontWeight": "600" }], "display-currency": ["36px", { "lineHeight": "44px", "letterSpacing": "-0.02em", "fontWeight": "700" }], "headline-sm": ["18px", { "lineHeight": "24px", "letterSpacing": "0em", "fontWeight": "600" }] } } } }</script><style>@layer base { html, body { width: 100vw; margin: 0; padding: 0; min-height: 100vh; background-color: #f7f9fb; } .pb-safe { padding-bottom: env(safe-area-inset-bottom, 0px); } .pt-safe { padding-top: env(safe-area-inset-top, 0px); } main > :first-child { margin-top: 0 !important; } main > :last-child { margin-bottom: 0 !important; } } ::-webkit-scrollbar { display: none; }</style><style>
    body {
      min-height: max(884px, 100dvh);
    }
  </style>
  </head><body class="bg-surface text-on-surface antialiased flex flex-col min-h-screen"><header class="fixed top-0 w-full z-50 pt-safe bg-surface/85 backdrop-blur-xl shadow-[0_1px_8px_rgba(0,0,0,0.04)]"><div class="flex items-center justify-between px-space-md h-10 text-on-surface-variant font-label-sm text-label-sm select-none"><span>09:41</span><div class="flex items-center gap-space-xs"><span class="material-symbols-outlined text-[16px]">signal_cellular_alt</span><span class="material-symbols-outlined text-[16px]">wifi</span><span class="material-symbols-outlined text-[16px]">battery_full</span></div></div><div class="h-16 px-space-md flex items-center justify-between"><div class="flex flex-col"><span class="font-label-sm text-label-sm text-on-surface-variant leading-none mb-space-xs">Minh Bạch Finance</span><h1 class="font-headline-sm text-headline-sm text-on-surface tracking-tight leading-tight">Tong Quan</h1></div><div class="flex items-center gap-space-xs"><button aria-label="Thông báo" class="w-12 h-12 flex items-center justify-center rounded-full text-on-surface-variant hover:bg-surface-container transition-colors relative"><span class="material-symbols-outlined text-[24px]">notifications</span><span class="absolute top-2.5 right-2.5 w-2 h-2 rounded-full bg-error ring-2 ring-surface"></span></button><div class="w-12 h-12 flex items-center justify-center"><div class="w-8 h-8 rounded-full bg-primary flex items-center justify-center"><span class="material-symbols-outlined text-on-primary text-[18px]">person</span></div></div></div></div></header><main class="flex-1 w-full bg-surface pt-26 pb-28 px-space-md"><div class="flex flex-col w-full gap-space-lg">
<!-- 1. Card "Tổng số dư" -->
<div class="relative overflow-hidden rounded-2xl bg-surface-container-lowest p-space-md shadow-sm">
<div class="flex items-center justify-between">
<div class="flex items-center gap-space-xs text-on-surface-variant">
<span class="font-label-md text-label-md tracking-wider uppercase">Tổng số dư</span>
<button aria-label="Ẩn hoặc hiện số dư" class="w-12 h-12 -my-2 -mr-2 flex items-center justify-center rounded-full text-on-surface-variant hover:text-primary transition-colors" id="toggleBalanceBtn" type="button">
<span class="material-symbols-outlined text-[20px]" id="balanceEyeIcon">visibility</span>
</button>
</div>
<div class="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-secondary-container text-on-secondary-container">
<span class="material-symbols-outlined text-[14px]">account_balance_wallet</span>
<span class="font-label-sm text-label-sm font-semibold">3 ví</span>
</div>
</div>
<div class="mt-2 mb-3">
<span class="font-display-currency-mobile text-display-currency-mobile text-on-surface tracking-tight" id="balanceValue">33.600.000đ</span>
<span class="hidden font-display-currency-mobile text-display-currency-mobile text-on-surface tracking-widest" id="balanceHidden">••••••••••</span>
</div>
<div class="flex items-center gap-2 text-on-surface-variant font-label-sm text-label-sm flex-wrap">
<span class="flex items-center gap-1">
<span class="w-2 h-2 rounded-full bg-primary"></span>
        Vietcombank: 28.100.000đ
      </span>
<span class="text-outline-variant">•</span>
<span class="flex items-center gap-1">
<span class="w-2 h-2 rounded-full bg-tertiary"></span>
        MoMo: 4.500.000đ
      </span>
<span class="text-outline-variant">•</span>
<span class="flex items-center gap-1">
<span class="w-2 h-2 rounded-full bg-secondary"></span>
        Tiền mặt: 1.000.000đ
      </span>
</div>
</div>
<!-- 2. Card "Tháng 11/2026" -->
<div class="rounded-2xl bg-surface-container-lowest p-space-md shadow-sm">
<div class="flex items-center justify-between pb-3">
<div class="flex items-center gap-2 text-on-surface">
<span class="w-8 h-8 rounded-lg bg-surface-container flex items-center justify-center text-primary">
<span class="material-symbols-outlined text-[18px]">calendar_month</span>
</span>
<span class="font-label-lg text-label-lg font-bold">Tháng 11/2026</span>
</div>
<button aria-label="Chọn tháng" class="w-12 h-12 -my-2 -mr-2 flex items-center justify-center rounded-full text-on-surface-variant hover:text-primary transition-colors" type="button">
<span class="material-symbols-outlined text-[20px]">expand_more</span>
</button>
</div>
<div class="grid grid-cols-3 gap-2 pt-1 text-center">
<!-- Thu -->
<div class="flex flex-col items-center p-2 rounded-xl bg-surface-container-low">
<div class="flex items-center gap-1 text-primary mb-1">
<span class="material-symbols-outlined text-[16px]">arrow_upward</span>
<span class="font-label-sm text-label-sm font-semibold">Thu nhập</span>
</div>
<span class="font-label-lg text-label-lg text-primary tracking-tight">+17.000.000đ</span>
</div>
<!-- Chi -->
<div class="flex flex-col items-center p-2 rounded-xl bg-surface-container-low">
<div class="flex items-center gap-1 text-error mb-1">
<span class="material-symbols-outlined text-[16px]">arrow_downward</span>
<span class="font-label-sm text-label-sm font-semibold">Chi tiêu</span>
</div>
<span class="font-label-lg text-label-lg text-error tracking-tight">-3.900.000đ</span>
</div>
<!-- Còn lại -->
<div class="flex flex-col items-center p-2 rounded-xl bg-surface-container-low">
<div class="flex items-center gap-1 text-tertiary mb-1">
<span class="material-symbols-outlined text-[16px]">savings</span>
<span class="font-label-sm text-label-sm font-semibold">Còn lại</span>
</div>
<span class="font-label-lg text-label-lg text-tertiary tracking-tight">13.100.000đ</span>
</div>
</div>
</div>
<!-- 3. Two Quick Action Buttons -->
<div class="grid grid-cols-2 gap-space-md">
<button class="flex items-center justify-center gap-2 h-14 px-4 rounded-xl bg-error-container text-on-error-container active:scale-[0.98] transition-transform" type="button">
<span class="w-8 h-8 rounded-full bg-on-error-container/10 flex items-center justify-center">
<span class="material-symbols-outlined text-[20px] font-bold">remove</span>
</span>
<span class="font-label-lg text-label-lg font-bold">− Chi tiền</span>
</button>
<button class="flex items-center justify-center gap-2 h-14 px-4 rounded-xl bg-primary-container text-on-primary active:scale-[0.98] transition-transform shadow-sm" type="button">
<span class="w-8 h-8 rounded-full bg-on-primary/20 flex items-center justify-center">
<span class="material-symbols-outlined text-[20px] font-bold">add</span>
</span>
<span class="font-label-lg text-label-lg font-bold">+ Thu tiền</span>
</button>
</div>
<!-- 4. Section "Ngân sách cần chú ý" -->
<div class="flex flex-col gap-3">
<div class="flex items-center justify-between">
<div class="flex items-center gap-2">
<span class="material-symbols-outlined text-error text-[20px]">notifications_active</span>
<h2 class="font-headline-sm text-headline-sm text-on-surface">Ngân sách cần chú ý</h2>
</div>
<a class="flex items-center gap-0.5 text-primary font-label-md text-label-md font-semibold hover:underline" href="#">
<span>Xem tất cả</span>
<span class="material-symbols-outlined text-[16px]">chevron_right</span>
</a>
</div>
<!-- Budget Row 1 (Vượt mức) -->
<div class="flex flex-col p-4 rounded-2xl bg-surface-container-lowest shadow-sm gap-2.5">
<div class="flex items-start justify-between">
<div class="flex items-center gap-3">
<div class="w-10 h-10 rounded-full bg-error-container text-on-error-container flex items-center justify-center">
<span class="material-symbols-outlined text-[20px]">sports_esports</span>
</div>
<div>
<h3 class="font-body-md text-body-md font-semibold text-on-surface leading-snug">Giải trí</h3>
<span class="font-label-sm text-label-sm text-on-surface-variant">700.000đ / 500.000đ</span>
</div>
</div>
<div class="flex items-center gap-1 px-2.5 py-1 rounded-full bg-error-container text-on-error-container">
<span class="material-symbols-outlined text-[14px]">error</span>
<span class="font-label-sm text-label-sm font-bold">Vượt 140%</span>
</div>
</div>
<!-- Progress Bar 100% (exceeded) -->
<div class="w-full h-2 rounded-full bg-surface-container-highest overflow-hidden">
<div class="h-full bg-error rounded-full" style="width: 100%"></div>
</div>
</div>
<!-- Budget Row 2 (Cảnh báo 80%) -->
<div class="flex flex-col p-4 rounded-2xl bg-surface-container-lowest shadow-sm gap-2.5">
<div class="flex items-start justify-between">
<div class="flex items-center gap-3">
<div class="w-10 h-10 rounded-full bg-secondary-container text-on-secondary-container flex items-center justify-center">
<span class="material-symbols-outlined text-[20px]">restaurant</span>
</div>
<div>
<h3 class="font-body-md text-body-md font-semibold text-on-surface leading-snug">Ăn uống</h3>
<span class="font-label-sm text-label-sm text-on-surface-variant">2.400.000đ / 3.000.000đ</span>
</div>
</div>
<div class="flex items-center gap-1 px-2.5 py-1 rounded-full bg-surface-container-highest text-on-surface">
<span class="material-symbols-outlined text-error text-[14px]">warning</span>
<span class="font-label-sm text-label-sm font-bold">80% – Sắp hết</span>
</div>
</div>
<!-- Progress Bar 80% -->
<div class="w-full h-2 rounded-full bg-surface-container-highest overflow-hidden">
<div class="h-full bg-tertiary-container rounded-full" style="width: 80%"></div>
</div>
</div>
</div>
<!-- 5. Section "Hóa đơn sắp đến" -->
<div class="flex flex-col gap-3">
<div class="flex items-center justify-between">
<div class="flex items-center gap-2">
<h2 class="font-headline-sm text-headline-sm text-on-surface">Hóa đơn sắp đến</h2>
<span class="px-2 py-0.5 rounded-full bg-error-container text-on-error-container font-label-sm text-label-sm font-bold">2</span>
</div>
</div>
<div class="flex flex-col gap-2">
<!-- Hóa đơn 1 (Quá hạn) -->
<div class="flex items-center justify-between p-4 rounded-2xl bg-surface-container-lowest shadow-sm">
<div class="flex items-center gap-3">
<div class="w-10 h-10 rounded-full bg-error-container text-on-error-container flex items-center justify-center">
<span class="material-symbols-outlined text-[20px]">bolt</span>
</div>
<div>
<h3 class="font-body-md text-body-md font-semibold text-on-surface leading-tight">Tiền điện</h3>
<span class="font-label-lg text-label-lg font-bold text-on-surface tracking-tight">450.000đ</span>
</div>
</div>
<div class="flex items-center gap-1 px-2.5 py-1 rounded-full bg-error-container text-on-error-container">
<span class="material-symbols-outlined text-[14px]">alarm_off</span>
<span class="font-label-sm text-label-sm font-bold">Quá hạn 6 ngày</span>
</div>
</div>
<!-- Hóa đơn 2 (Sắp đến) -->
<div class="flex items-center justify-between p-4 rounded-2xl bg-surface-container-lowest shadow-sm">
<div class="flex items-center gap-3">
<div class="w-10 h-10 rounded-full bg-tertiary-fixed text-on-tertiary-fixed flex items-center justify-center">
<span class="material-symbols-outlined text-[20px]">home</span>
</div>
<div>
<h3 class="font-body-md text-body-md font-semibold text-on-surface leading-tight">Tiền nhà</h3>
<span class="font-label-lg text-label-lg font-bold text-on-surface tracking-tight">3.000.000đ</span>
</div>
</div>
<div class="flex items-center gap-1 px-2.5 py-1 rounded-full bg-surface-container-high text-on-surface-variant">
<span class="material-symbols-outlined text-[14px]">calendar_today</span>
<span class="font-label-sm text-label-sm font-semibold">Còn 2 ngày (28/11)</span>
</div>
</div>
</div>
</div>
<!-- 6. Section "Giao dịch gần đây" -->
<div class="flex flex-col gap-3">
<div class="flex items-center justify-between">
<h2 class="font-headline-sm text-headline-sm text-on-surface">Giao dịch gần đây</h2>
<a class="flex items-center gap-0.5 text-primary font-label-md text-label-md font-semibold hover:underline" href="#">
<span>Xem tất cả</span>
<span class="material-symbols-outlined text-[16px]">chevron_right</span>
</a>
</div>
<div class="flex flex-col divide-y-0 rounded-2xl bg-surface-container-lowest shadow-sm overflow-hidden">
<!-- Item 1 -->
<div class="flex items-center justify-between p-3.5 hover:bg-surface-container-low transition-colors">
<div class="flex items-center gap-3 min-w-0">
<div class="w-10 h-10 rounded-full bg-secondary-container text-on-secondary-container flex items-center justify-center shrink-0">
<span class="material-symbols-outlined text-[20px]">lunch_dining</span>
</div>
<div class="flex flex-col min-w-0">
<span class="font-body-md text-body-md font-semibold text-on-surface truncate">Liên hoan nhóm</span>
<span class="font-label-sm text-label-sm text-on-surface-variant truncate">Ăn uống • Vietcombank • Hôm nay</span>
</div>
</div>
<div class="flex items-center gap-1 shrink-0 ml-2">
<span class="font-label-lg text-label-lg font-bold text-error tracking-tight">−1.400.000đ</span>
</div>
</div>
<!-- Item 2 -->
<div class="flex items-center justify-between p-3.5 hover:bg-surface-container-low transition-colors">
<div class="flex items-center gap-3 min-w-0">
<div class="w-10 h-10 rounded-full bg-secondary-container text-on-secondary-container flex items-center justify-center shrink-0">
<span class="material-symbols-outlined text-[20px]">movie</span>
</div>
<div class="flex flex-col min-w-0">
<span class="font-body-md text-body-md font-semibold text-on-surface truncate">Xem phim và chơi game</span>
<span class="font-label-sm text-label-sm text-on-surface-variant truncate">Giải trí • Vietcombank • 21/11/2026</span>
</div>
</div>
<div class="flex items-center gap-1 shrink-0 ml-2">
<span class="font-label-lg text-label-lg font-bold text-error tracking-tight">−700.000đ</span>
</div>
</div>
<!-- Item 3 -->
<div class="flex items-center justify-between p-3.5 hover:bg-surface-container-low transition-colors">
<div class="flex items-center gap-3 min-w-0">
<div class="w-10 h-10 rounded-full bg-primary-fixed text-on-primary-fixed flex items-center justify-center shrink-0">
<span class="material-symbols-outlined text-[20px]">payments</span>
</div>
<div class="flex flex-col min-w-0">
<span class="font-body-md text-body-md font-semibold text-on-surface truncate">Lương làm thêm giờ</span>
<span class="font-label-sm text-label-sm text-on-surface-variant truncate">Lương • Vietcombank • 18/11/2026</span>
</div>
</div>
<div class="flex items-center gap-1 shrink-0 ml-2">
<span class="font-label-lg text-label-lg font-bold text-primary tracking-tight">+2.000.000đ</span>
</div>
</div>
<!-- Item 4 -->
<div class="flex items-center justify-between p-3.5 hover:bg-surface-container-low transition-colors">
<div class="flex items-center gap-3 min-w-0">
<div class="w-10 h-10 rounded-full bg-secondary-container text-on-secondary-container flex items-center justify-center shrink-0">
<span class="material-symbols-outlined text-[20px]">wifi</span>
</div>
<div class="flex flex-col min-w-0">
<span class="font-body-md text-body-md font-semibold text-on-surface truncate">Internet và điện thoại</span>
<span class="font-label-sm text-label-sm text-on-surface-variant truncate">Hóa đơn • Vietcombank • 12/11/2026</span>
</div>
</div>
<div class="flex items-center gap-1 shrink-0 ml-2">
<span class="font-label-lg text-label-lg font-bold text-error tracking-tight">−500.000đ</span>
</div>
</div>
<!-- Item 5 -->
<div class="flex items-center justify-between p-3.5 hover:bg-surface-container-low transition-colors">
<div class="flex items-center gap-3 min-w-0">
<div class="w-10 h-10 rounded-full bg-secondary-container text-on-secondary-container flex items-center justify-center shrink-0">
<span class="material-symbols-outlined text-[20px]">local_taxi</span>
</div>
<div class="flex flex-col min-w-0">
<span class="font-body-md text-body-md font-semibold text-on-surface truncate">Xe công nghệ</span>
<span class="font-label-sm text-label-sm text-on-surface-variant truncate">Di chuyển • MoMo • 10/11/2026</span>
</div>
</div>
<div class="flex items-center gap-1 shrink-0 ml-2">
<span class="font-label-lg text-label-lg font-bold text-error tracking-tight">−300.000đ</span>
</div>
</div>
</div>
</div>
</div>
<script>
  (function() {
    const toggleBtn = document.getElementById('toggleBalanceBtn');
    const balanceValue = document.getElementById('balanceValue');
    const balanceHidden = document.getElementById('balanceHidden');
    const eyeIcon = document.getElementById('balanceEyeIcon');

    if (toggleBtn && balanceValue && balanceHidden && eyeIcon) {
      let isHidden = false;
      toggleBtn.addEventListener('click', function() {
        isHidden = !isHidden;
        if (isHidden) {
          balanceValue.classList.add('hidden');
          balanceHidden.classList.remove('hidden');
          eyeIcon.textContent = 'visibility_off';
        } else {
          balanceValue.classList.remove('hidden');
          balanceHidden.classList.add('hidden');
          eyeIcon.textContent = 'visibility';
        }
      });
    }
  })();
</script></main><aside class="fixed right-margin bottom-24 z-40 pb-safe"><a class="flex items-center justify-center w-14 h-14 rounded-xl bg-primary-container text-on-primary shadow-[0_8px_24px_rgba(15,23,42,0.12)] hover:bg-primary transition-all active:scale-95" data-path="them-giao-dich" href="#"><span class="material-symbols-outlined text-[28px]">add</span></a></aside><nav class="fixed bottom-0 w-full z-50 pb-safe bg-surface-container-lowest/90 backdrop-blur-xl shadow-[0_-2px_12px_rgba(15,118,110,0.05)]" data-active-classes="[&amp;_[data-indicator]]:bg-secondary-container [&amp;_[data-indicator]]:text-on-secondary-container [&amp;_span.font-label-sm]:font-bold [&amp;_span.font-label-sm]:text-primary"><div class="flex items-center justify-around h-20 px-space-xs"><a aria-current="page" class="flex flex-col items-center justify-center min-w-[64px] min-h-[48px] py-1 text-on-surface-variant hover:text-on-surface transition-colors [&amp;_[data-indicator]]:bg-secondary-container [&amp;_[data-indicator]]:text-on-secondary-container [&amp;_span.font-label-sm]:font-bold [&amp;_span.font-label-sm]:text-primary" data-path="tong-quan" href="#"><div class="flex items-center justify-center w-16 h-8 rounded-full transition-colors" data-indicator=""><span class="material-symbols-outlined text-[24px]">dashboard</span></div><span class="font-label-sm text-label-sm mt-0.5">Tổng quan</span></a><a class="flex flex-col items-center justify-center min-w-[64px] min-h-[48px] py-1 text-on-surface-variant hover:text-on-surface transition-colors" data-path="giao-dich" href="#"><div class="flex items-center justify-center w-16 h-8 rounded-full transition-colors" data-indicator=""><span class="material-symbols-outlined text-[24px]">receipt_long</span></div><span class="font-label-sm text-label-sm mt-0.5">Giao dịch</span></a><a class="flex flex-col items-center justify-center min-w-[64px] min-h-[48px] py-1 text-on-surface-variant hover:text-on-surface transition-colors" data-path="bao-cao" href="#"><div class="flex items-center justify-center w-16 h-8 rounded-full transition-colors" data-indicator=""><span class="material-symbols-outlined text-[24px]">bar_chart</span></div><span class="font-label-sm text-label-sm mt-0.5">Báo cáo</span></a><a class="flex flex-col items-center justify-center min-w-[64px] min-h-[48px] py-1 text-on-surface-variant hover:text-on-surface transition-colors" data-path="ngan-sach" href="#"><div class="flex items-center justify-center w-16 h-8 rounded-full transition-colors" data-indicator=""><span class="material-symbols-outlined text-[24px]">account_balance_wallet</span></div><span class="font-label-sm text-label-sm mt-0.5">Ngân sách</span></a><a class="flex flex-col items-center justify-center min-w-[64px] min-h-[48px] py-1 text-on-surface-variant hover:text-on-surface transition-colors" data-path="them" href="#"><div class="flex items-center justify-center w-16 h-8 rounded-full transition-colors" data-indicator=""><span class="material-symbols-outlined text-[24px]">more_horiz</span></div><span class="font-label-sm text-label-sm mt-0.5">Thêm</span></a></div></nav></body></html>

<!-- Thêm chi tiêu -->
<!DOCTYPE html>

<html lang="vi"><head><meta charset="utf-8"/><meta content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no, viewport-fit=cover" name="viewport"/><meta content="mobile_stack" name="shell-type"/><link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:opsz,wght,FILL,GRAD@20..48,100..700,0..1,-50..200" rel="stylesheet"/><link href="https://fonts.googleapis.com" rel="preconnect"/><link crossorigin="" href="https://fonts.gstatic.com" rel="preconnect"/><link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&amp;display=swap" rel="stylesheet"/>
<link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&amp;display=swap" rel="stylesheet"/><script src="https://cdn.tailwindcss.com"></script><script id="tailwind-config">tailwind.config = { darkMode: "class", theme: { extend: { colors: { "on-background": "#191c1e", "primary-fixed-dim": "#80d5cb", "on-primary-container": "#a3faef", "background": "#f7f9fb", "surface": "#f7f9fb", "surface-bright": "#f7f9fb", "error-container": "#ffdad6", "primary-container": "#0f766e", "on-surface-variant": "#3e4947", "surface-container-lowest": "#ffffff", "secondary-fixed": "#d8e6dc", "on-error": "#ffffff", "on-tertiary-container": "#d2eefc", "on-primary": "#ffffff", "on-tertiary-fixed": "#021f29", "tertiary-fixed-dim": "#afcbd8", "primary": "#005c55", "surface-container": "#eceef0", "on-error-container": "#93000a", "on-secondary-fixed": "#121e18", "outline": "#6e7977", "primary-fixed": "#9cf2e8", "on-tertiary": "#ffffff", "surface-container-low": "#f2f4f6", "secondary-container": "#d8e6dc", "surface-container-highest": "#e0e3e5", "surface-variant": "#e0e3e5", "error": "#ba1a1a", "secondary": "#54615a", "tertiary-container": "#536d79", "surface-dim": "#d8dadc", "inverse-surface": "#2d3133", "on-secondary": "#ffffff", "on-primary-fixed": "#00201d", "on-primary-fixed-variant": "#00504a", "on-surface": "#191c1e", "tertiary-fixed": "#cbe7f5", "tertiary": "#3b5560", "inverse-primary": "#80d5cb", "surface-tint": "#006a63", "outline-variant": "#bdc9c6", "on-secondary-container": "#5a6760", "on-secondary-fixed-variant": "#3d4a43", "on-tertiary-fixed-variant": "#304a55", "inverse-on-surface": "#eff1f3", "secondary-fixed-dim": "#bccac0", "surface-container-high": "#e6e8ea" }, borderRadius: { "DEFAULT": "0.25rem", "lg": "0.5rem", "xl": "0.75rem", "full": "9999px" }, spacing: { "margin": "1rem", "space-xl": "2rem", "space-lg": "1.5rem", "space-sm": "0.5rem", "margin-tablet": "1.5rem", "space-xs": "0.25rem", "space-md": "1rem", "gutter": "1rem" }, fontFamily: { "label-md": ["Inter"], "display-currency-mobile": ["Inter"], "label-lg": ["Inter"], "body-lg": ["Inter"], "headline-md": ["Inter"], "headline-lg": ["Inter"], "body-md": ["Inter"], "display-currency": ["Inter"], "label-sm": ["Inter"], "headline-sm": ["Inter"] }, fontSize: { "label-md": ["12px", { lineHeight: "16px", letterSpacing: "0.04em", fontWeight: "600" }], "display-currency-mobile": ["30px", { lineHeight: "38px", letterSpacing: "-0.01em", fontWeight: "700" }], "label-lg": ["14px", { lineHeight: "20px", letterSpacing: "0.02em", fontWeight: "600" }], "body-lg": ["16px", { lineHeight: "24px", letterSpacing: "0.01em", fontWeight: "400" }], "headline-md": ["22px", { lineHeight: "28px", letterSpacing: "0em", fontWeight: "600" }], "headline-lg": ["28px", { lineHeight: "36px", letterSpacing: "-0.01em", fontWeight: "600" }], "body-md": ["14px", { lineHeight: "20px", letterSpacing: "0.01em", fontWeight: "400" }], "display-currency": ["36px", { lineHeight: "44px", letterSpacing: "-0.02em", fontWeight: "700" }], "label-sm": ["11px", { lineHeight: "14px", letterSpacing: "0.04em", fontWeight: "500" }], "headline-sm": ["18px", { lineHeight: "24px", letterSpacing: "0em", fontWeight: "600" }] } } } };</script><style>@layer base{html,body{width:100vw;margin:0;padding:0;min-height:100vh;}body{overscroll-behavior-y:none;}.pb-safe{padding-bottom:env(safe-area-inset-bottom,0px);}.pt-safe{padding-top:env(safe-area-inset-top,0px);}main>:first-child{margin-top:0!important;}main>:last-child{margin-bottom:0!important;}}::-webkit-scrollbar{display:none;}</style><style>
    body {
      min-height: max(884px, 100dvh);
    }
  </style>
  </head><body class="bg-surface font-body-md text-on-surface antialiased flex flex-col min-h-screen"><header class="fixed top-0 w-full z-50 bg-surface/80 backdrop-blur-xl pt-safe shadow-[0_1px_8px_rgba(0,0,0,0.04)]"><div class="h-16 px-margin flex items-center justify-between"><button aria-label="Đóng" class="w-12 h-12 -ml-2 rounded-full flex items-center justify-center text-on-surface-variant hover:text-on-surface active:bg-surface-container transition-colors" onclick="history.back()" type="button"><span class="material-symbols-outlined text-[24px]">close</span></button><h1 class="font-headline-sm text-headline-sm text-on-surface text-center flex-1 mx-2 truncate">Them Chi Tieu</h1><div class="flex items-center gap-1 -mr-2"><button aria-label="Trợ giúp" class="w-12 h-12 rounded-full flex items-center justify-center text-on-surface-variant hover:text-on-surface active:bg-surface-container transition-colors" type="button"><span class="material-symbols-outlined text-[24px]">help_outline</span></button><div class="w-8 h-8 rounded-full bg-primary flex items-center justify-center"><span class="material-symbols-outlined text-on-primary text-[18px]">person</span></div></div></div></header><main class="flex flex-col relative w-full px-margin pt-16 pb-24 bg-surface min-h-screen"><div class="flex flex-col w-full pb-6 space-y-5">
<!-- Segmented Control: Chi / Thu -->
<div class="w-full flex items-center justify-center pt-1">
<div class="inline-flex p-1 bg-surface-container rounded-full w-full max-w-xs shadow-inner">
<button class="flex-1 py-2 rounded-full bg-primary-container text-on-primary font-label-lg text-label-lg shadow-sm flex items-center justify-center gap-1.5 transition-all" type="button">
<span class="material-symbols-outlined text-[18px]">trending_down</span>
<span>Chi tiêu</span>
</button>
<button class="flex-1 py-2 rounded-full text-on-surface-variant font-label-lg text-label-lg hover:text-on-surface flex items-center justify-center gap-1.5 transition-all" type="button">
<span class="material-symbols-outlined text-[18px]">trending_up</span>
<span>Thu nhập</span>
</button>
</div>
</div>
<!-- Hero Amount Card & Tactile Numeric Keypad -->
<div class="w-full bg-surface-container-lowest rounded-xl p-4 shadow-sm flex flex-col items-center">
<span class="font-label-sm text-label-sm text-on-surface-variant tracking-wider uppercase mb-1">Số tiền chi ra</span>
<!-- Amount Display with Minus Indicator & Blinking Cursor -->
<div class="flex items-baseline justify-center text-error font-display-currency-mobile text-display-currency-mobile my-2 min-h-[44px]">
<span class="mr-1 select-none font-bold">−</span>
<span class="tracking-tight font-bold" id="display-amount">150.000</span>
<span class="text-error font-headline-sm text-headline-sm ml-0.5 font-bold">đ</span>
<span class="inline-block w-0.5 h-7 ml-1 bg-error animate-pulse rounded-full self-center"></span>
</div>
<!-- Quick micro feedback pill -->
<div class="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-error-container text-on-error-container font-label-sm text-label-sm mb-4">
<span class="material-symbols-outlined text-[14px]">remove_circle_outline</span>
<span>Ghi nợ từ tài khoản</span>
</div>
<!-- Tactile Numeric Keypad -->
<div class="w-full grid grid-cols-3 gap-2 pt-2 bg-surface-container-low p-2.5 rounded-xl">
<button class="h-12 bg-surface-container-lowest hover:bg-surface-container-high active:scale-95 text-on-surface font-headline-sm text-headline-sm rounded-lg shadow-sm flex items-center justify-center transition-all select-none" onclick="handleKey('1')" type="button">1</button>
<button class="h-12 bg-surface-container-lowest hover:bg-surface-container-high active:scale-95 text-on-surface font-headline-sm text-headline-sm rounded-lg shadow-sm flex items-center justify-center transition-all select-none" onclick="handleKey('2')" type="button">2</button>
<button class="h-12 bg-surface-container-lowest hover:bg-surface-container-high active:scale-95 text-on-surface font-headline-sm text-headline-sm rounded-lg shadow-sm flex items-center justify-center transition-all select-none" onclick="handleKey('3')" type="button">3</button>
<button class="h-12 bg-surface-container-lowest hover:bg-surface-container-high active:scale-95 text-on-surface font-headline-sm text-headline-sm rounded-lg shadow-sm flex items-center justify-center transition-all select-none" onclick="handleKey('4')" type="button">4</button>
<button class="h-12 bg-surface-container-lowest hover:bg-surface-container-high active:scale-95 text-on-surface font-headline-sm text-headline-sm rounded-lg shadow-sm flex items-center justify-center transition-all select-none" onclick="handleKey('5')" type="button">5</button>
<button class="h-12 bg-surface-container-lowest hover:bg-surface-container-high active:scale-95 text-on-surface font-headline-sm text-headline-sm rounded-lg shadow-sm flex items-center justify-center transition-all select-none" onclick="handleKey('6')" type="button">6</button>
<button class="h-12 bg-surface-container-lowest hover:bg-surface-container-high active:scale-95 text-on-surface font-headline-sm text-headline-sm rounded-lg shadow-sm flex items-center justify-center transition-all select-none" onclick="handleKey('7')" type="button">7</button>
<button class="h-12 bg-surface-container-lowest hover:bg-surface-container-high active:scale-95 text-on-surface font-headline-sm text-headline-sm rounded-lg shadow-sm flex items-center justify-center transition-all select-none" onclick="handleKey('8')" type="button">8</button>
<button class="h-12 bg-surface-container-lowest hover:bg-surface-container-high active:scale-95 text-on-surface font-headline-sm text-headline-sm rounded-lg shadow-sm flex items-center justify-center transition-all select-none" onclick="handleKey('9')" type="button">9</button>
<button class="h-12 bg-surface-container hover:bg-surface-container-high active:scale-95 text-on-surface-variant font-label-lg text-label-lg rounded-lg shadow-sm flex items-center justify-center transition-all select-none tracking-wide" onclick="handleKey('000')" type="button">.000</button>
<button class="h-12 bg-surface-container-lowest hover:bg-surface-container-high active:scale-95 text-on-surface font-headline-sm text-headline-sm rounded-lg shadow-sm flex items-center justify-center transition-all select-none" onclick="handleKey('0')" type="button">0</button>
<button class="h-12 bg-surface-container hover:bg-surface-container-high active:scale-95 text-on-surface-variant rounded-lg shadow-sm flex items-center justify-center transition-all select-none" onclick="handleKey('del')" type="button">
<span class="material-symbols-outlined text-[22px]">backspace</span>
</button>
</div>
</div>
<!-- Form inputs container -->
<form class="flex flex-col space-y-5" id="transaction-form" onsubmit="event.preventDefault();">
<!-- Section: Category Selection -->
<div class="flex flex-col space-y-2.5">
<div class="flex items-center justify-between px-1">
<div class="flex items-center gap-1.5">
<span class="font-label-lg text-label-lg text-on-surface font-semibold">Danh mục</span>
<span class="text-on-surface-variant font-label-sm text-label-sm">(Chọn 1)</span>
</div>
<button class="text-primary font-label-sm text-label-sm flex items-center gap-0.5 hover:underline" type="button">
<span>Tùy chỉnh</span>
<span class="material-symbols-outlined text-[14px]">tune</span>
</button>
</div>
<!-- Category Chips Wrapped Grid -->
<div class="grid grid-cols-3 gap-2">
<!-- Selected: An uong -->
<button class="flex flex-col items-center justify-center p-2.5 rounded-xl bg-primary-container text-on-primary shadow-sm active:scale-95 transition-all text-center relative overflow-hidden" type="button">
<div class="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center mb-1">
<span class="material-symbols-outlined text-[20px]" style="font-variation-settings: 'FILL' 1;">restaurant</span>
</div>
<span class="font-label-md text-label-md truncate w-full">Ăn uống</span>
<span class="material-symbols-outlined absolute top-1.5 right-1.5 text-[14px] text-on-primary">check_circle</span>
</button>
<!-- Di chuyen -->
<button class="flex flex-col items-center justify-center p-2.5 rounded-xl bg-surface-container-lowest hover:bg-surface-container-high text-on-surface shadow-sm active:scale-95 transition-all text-center" type="button">
<div class="w-8 h-8 rounded-full bg-secondary-container text-on-secondary-container flex items-center justify-center mb-1">
<span class="material-symbols-outlined text-[20px]">directions_car</span>
</div>
<span class="font-label-md text-label-md truncate w-full">Di chuyển</span>
</button>
<!-- Giai tri -->
<button class="flex flex-col items-center justify-center p-2.5 rounded-xl bg-surface-container-lowest hover:bg-surface-container-high text-on-surface shadow-sm active:scale-95 transition-all text-center" type="button">
<div class="w-8 h-8 rounded-full bg-tertiary-fixed text-on-tertiary-fixed flex items-center justify-center mb-1">
<span class="material-symbols-outlined text-[20px]">sports_esports</span>
</div>
<span class="font-label-md text-label-md truncate w-full">Giải trí</span>
</button>
<!-- Hoa don & tien ich -->
<button class="flex flex-col items-center justify-center p-2.5 rounded-xl bg-surface-container-lowest hover:bg-surface-container-high text-on-surface shadow-sm active:scale-95 transition-all text-center" type="button">
<div class="w-8 h-8 rounded-full bg-surface-container text-on-surface-variant flex items-center justify-center mb-1">
<span class="material-symbols-outlined text-[20px]">receipt_long</span>
</div>
<span class="font-label-md text-label-md truncate w-full">Hóa đơn</span>
</button>
<!-- Nha o -->
<button class="flex flex-col items-center justify-center p-2.5 rounded-xl bg-surface-container-lowest hover:bg-surface-container-high text-on-surface shadow-sm active:scale-95 transition-all text-center" type="button">
<div class="w-8 h-8 rounded-full bg-surface-container text-on-surface-variant flex items-center justify-center mb-1">
<span class="material-symbols-outlined text-[20px]">home</span>
</div>
<span class="font-label-md text-label-md truncate w-full">Nhà ở</span>
</button>
<!-- Mua sam -->
<button class="flex flex-col items-center justify-center p-2.5 rounded-xl bg-surface-container-lowest hover:bg-surface-container-high text-on-surface shadow-sm active:scale-95 transition-all text-center" type="button">
<div class="w-8 h-8 rounded-full bg-surface-container text-on-surface-variant flex items-center justify-center mb-1">
<span class="material-symbols-outlined text-[20px]">shopping_bag</span>
</div>
<span class="font-label-md text-label-md truncate w-full">Mua sắm</span>
</button>
</div>
<!-- More Categories Trigger -->
<button class="w-full h-10 py-2 rounded-lg bg-surface-container-low hover:bg-surface-container text-primary font-label-md text-label-md flex items-center justify-center gap-1.5 transition-colors" type="button">
<span class="material-symbols-outlined text-[18px]">grid_view</span>
<span>+ Xem tất cả danh mục (18)</span>
</button>
</div>
<!-- Section: Wallet / Source Account -->
<div class="flex flex-col space-y-2.5">
<div class="flex items-center justify-between px-1">
<span class="font-label-lg text-label-lg text-on-surface font-semibold">Tài khoản nguồn</span>
<span class="text-on-surface-variant font-label-sm text-label-sm">Khả dụng</span>
</div>
<div class="flex flex-col space-y-2">
<!-- Wallet 1: Vietcombank (Selected) -->
<div class="flex items-center justify-between p-3 rounded-xl bg-surface-container-lowest shadow-sm">
<div class="flex items-center gap-3 min-w-0">
<div class="w-10 h-10 rounded-full bg-secondary-container text-on-secondary-container flex items-center justify-center shrink-0">
<span class="material-symbols-outlined text-[22px]">account_balance</span>
</div>
<div class="flex flex-col min-w-0">
<div class="flex items-center gap-1.5">
<span class="font-label-lg text-label-lg text-on-surface truncate font-semibold">Vietcombank</span>
<span class="w-2 h-2 rounded-full bg-primary"></span>
</div>
<span class="font-body-md text-body-md text-on-surface-variant truncate">Số dư: 28.100.000đ</span>
</div>
</div>
<div class="w-6 h-6 rounded-full bg-primary flex items-center justify-center text-on-primary shadow-sm shrink-0">
<span class="material-symbols-outlined text-[16px]">check</span>
</div>
</div>
<!-- Horizontal Secondary Accounts Row -->
<div class="grid grid-cols-2 gap-2">
<!-- Tien mat -->
<button class="flex items-center gap-2 p-2.5 rounded-xl bg-surface-container-lowest text-left shadow-sm hover:bg-surface-container-high transition-colors active:scale-98" type="button">
<div class="w-8 h-8 rounded-full bg-surface-container text-on-surface-variant flex items-center justify-center shrink-0">
<span class="material-symbols-outlined text-[18px]">payments</span>
</div>
<div class="flex flex-col min-w-0">
<span class="font-label-md text-label-md text-on-surface truncate">Tiền mặt</span>
<span class="font-label-sm text-label-sm text-on-surface-variant truncate">1.000.000đ</span>
</div>
</button>
<!-- MoMo -->
<button class="flex items-center gap-2 p-2.5 rounded-xl bg-surface-container-lowest text-left shadow-sm hover:bg-surface-container-high transition-colors active:scale-98" type="button">
<div class="w-8 h-8 rounded-full bg-tertiary-fixed text-on-tertiary-fixed flex items-center justify-center shrink-0">
<span class="material-symbols-outlined text-[18px]">account_balance_wallet</span>
</div>
<div class="flex flex-col min-w-0">
<span class="font-label-md text-label-md text-on-surface truncate">Ví MoMo</span>
<span class="font-label-sm text-label-sm text-on-surface-variant truncate">4.500.000đ</span>
</div>
</button>
</div>
</div>
</div>
<!-- Section: Date Selection -->
<div class="flex flex-col space-y-2">
<span class="font-label-lg text-label-lg text-on-surface font-semibold px-1">Thời gian ghi nhận</span>
<div class="grid grid-cols-3 gap-2">
<!-- Selected: Today -->
<button class="h-11 rounded-lg bg-secondary-container text-on-secondary-container font-label-md text-label-md flex items-center justify-center gap-1 shadow-sm font-semibold" type="button">
<span class="material-symbols-outlined text-[16px]">today</span>
<span>Hôm nay (26/11)</span>
</button>
<!-- Yesterday -->
<button class="h-11 rounded-lg bg-surface-container-lowest text-on-surface hover:bg-surface-container-high font-label-md text-label-md flex items-center justify-center gap-1 shadow-sm transition-colors" type="button">
<span>Hôm qua (25/11)</span>
</button>
<!-- Date picker trigger -->
<button class="h-11 rounded-lg bg-surface-container-lowest text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high font-label-md text-label-md flex items-center justify-center gap-1 shadow-sm transition-colors" type="button">
<span class="material-symbols-outlined text-[16px]">calendar_month</span>
<span>Khác...</span>
</button>
</div>
</div>
<!-- Section: Note input -->
<div class="flex flex-col space-y-2">
<span class="font-label-lg text-label-lg text-on-surface font-semibold px-1">Ghi chú</span>
<div class="w-full relative flex items-center bg-surface-container-lowest rounded-xl shadow-sm p-3 min-h-[56px]">
<span class="material-symbols-outlined text-[20px] text-on-surface-variant mr-3 shrink-0">edit_note</span>
<input class="w-full bg-transparent font-body-md text-body-md text-on-surface placeholder:text-outline focus:outline-none" placeholder="Nhập ghi chú chi tiêu (vd: Ăn trưa với đồng nghiệp)..." type="text" value="Cơm trưa văn phòng &amp; cà phê"/>
<button class="w-8 h-8 rounded-full flex items-center justify-center text-on-surface-variant hover:text-on-surface" type="button">
<span class="material-symbols-outlined text-[18px]">mic</span>
</button>
</div>
</div>
<!-- Section: Tags & Suggestions -->
<div class="flex flex-col space-y-2">
<span class="font-label-lg text-label-lg text-on-surface font-semibold px-1">Thẻ / Nhãn phân loại</span>
<div class="w-full relative flex items-center bg-surface-container-lowest rounded-xl shadow-sm px-3 py-2 min-h-[48px]">
<span class="material-symbols-outlined text-[18px] text-on-surface-variant mr-2 shrink-0">label</span>
<input class="w-full bg-transparent font-body-md text-body-md text-on-surface placeholder:text-outline focus:outline-none" id="tag-input" placeholder="Thêm thẻ tag..." type="text"/>
</div>
<!-- Clickable Suggestion Pills -->
<div class="flex flex-wrap items-center gap-1.5 pt-1">
<span class="font-label-sm text-label-sm text-on-surface-variant mr-1">Gợi ý:</span>
<button class="px-2.5 py-1 rounded-full bg-surface-container text-on-surface-variant hover:bg-secondary-container hover:text-on-secondary-container font-label-sm text-label-sm transition-all active:scale-95" onclick="addTag('#đồng_nghiệp')" type="button">#đồng_nghiệp</button>
<button class="px-2.5 py-1 rounded-full bg-secondary-container text-on-secondary-container font-label-sm text-label-sm font-semibold shadow-sm transition-all active:scale-95" onclick="addTag('#ăn_trưa')" type="button">#ăn_trưa ✓</button>
<button class="px-2.5 py-1 rounded-full bg-surface-container text-on-surface-variant hover:bg-secondary-container hover:text-on-secondary-container font-label-sm text-label-sm transition-all active:scale-95" onclick="addTag('#đi_làm')" type="button">#đi_làm</button>
<button class="px-2.5 py-1 rounded-full bg-surface-container text-on-surface-variant hover:bg-secondary-container hover:text-on-secondary-container font-label-sm text-label-sm transition-all active:scale-95" onclick="addTag('#gia_đình')" type="button">#gia_đình</button>
<button class="px-2.5 py-1 rounded-full bg-surface-container text-on-surface-variant hover:bg-secondary-container hover:text-on-secondary-container font-label-sm text-label-sm transition-all active:scale-95" onclick="addTag('#du_lịch')" type="button">#du_lịch</button>
</div>
</div>
<!-- Mini Financial Wellness Reminder -->
<div class="w-full p-3 rounded-xl bg-surface-container-low flex items-center gap-3">
<div class="w-8 h-8 rounded-full bg-secondary-container text-on-secondary-container flex items-center justify-center shrink-0">
<span class="material-symbols-outlined text-[18px]">savings</span>
</div>
<p class="font-label-sm text-label-sm text-on-surface-variant leading-snug">
        Chi tiêu mục này còn <strong class="text-on-surface font-semibold">1.850.000đ</strong> trong hạn mức tuần của bạn.
      </p>
</div>
</form>
</div>
<script>
  let rawAmount = "150000";

  function formatVND(valueStr) {
    if (!valueStr || valueStr === "0") return "0";
    return Number(valueStr).toLocaleString('vi-VN');
  }

  function handleKey(key) {
    const displayEl = document.getElementById("display-amount");
    if (!displayEl) return;

    if (key === 'del') {
      if (rawAmount.length > 1) {
        rawAmount = rawAmount.slice(0, -1);
      } else {
        rawAmount = "0";
      }
    } else if (key === '000') {
      if (rawAmount !== "0" && rawAmount.length <= 8) {
        rawAmount += "000";
      }
    } else {
      if (rawAmount === "0") {
        rawAmount = key;
      } else if (rawAmount.length <= 10) {
        rawAmount += key;
      }
    }
    displayEl.innerText = formatVND(rawAmount);
  }

  function addTag(tagText) {
    const input = document.getElementById('tag-input');
    if (input) {
      input.value = tagText.replace(' ✓', '');
      input.focus();
    }
  }
</script></main><aside class="fixed bottom-0 w-full z-50 bg-surface/90 backdrop-blur-xl pb-safe shadow-[0_-2px_12px_rgba(15,23,42,0.06)]"><div class="px-margin py-3"><button class="w-full h-12 bg-primary hover:bg-primary-container active:scale-[0.99] text-on-primary font-label-lg text-label-lg rounded-lg shadow-sm flex items-center justify-center gap-2 transition-all" form="transaction-form" type="submit"><span class="material-symbols-outlined text-[20px]">check</span><span>Lưu giao dịch</span></button></div></aside></body></html>

<!-- Danh sách giao dịch (SCR-12) -->
<!DOCTYPE html>

<html lang="vi"><head><meta charset="utf-8"/><meta content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no, viewport-fit=cover" name="viewport"/><meta content="mobile_tab" name="shell-type"/><link href="https://fonts.googleapis.com" rel="preconnect"/><link crossorigin="" href="https://fonts.gstatic.com" rel="preconnect"/><link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&amp;display=swap" rel="stylesheet"/><link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:opsz,wght,FILL,GRAD@20..48,100..700,0..1,-50..200" rel="stylesheet"/>
<link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&amp;display=swap" rel="stylesheet"/><script src="https://cdn.tailwindcss.com"></script><script id="tailwind-config">tailwind.config = { darkMode: "class", theme: { extend: { colors: { "on-secondary-fixed": "#121e18", "surface-container": "#eceef0", "primary": "#005c55", "on-error": "#ffffff", "on-primary": "#ffffff", "surface-dim": "#d8dadc", "tertiary-fixed": "#cbe7f5", "on-surface": "#191c1e", "tertiary": "#3b5560", "on-error-container": "#93000a", "tertiary-fixed-dim": "#afcbd8", "primary-fixed-dim": "#80d5cb", "tertiary-container": "#536d79", "on-surface-variant": "#3e4947", "secondary-container": "#d8e6dc", "on-primary-container": "#a3faef", "surface-container-high": "#e6e8ea", "on-tertiary-fixed-variant": "#304a55", "outline-variant": "#bdc9c6", "on-primary-fixed-variant": "#00504a", "surface-tint": "#006a63", "secondary": "#54615a", "on-secondary-container": "#5a6760", "surface-container-low": "#f2f4f6", "background": "#f7f9fb", "secondary-fixed-dim": "#bccac0", "secondary-fixed": "#d8e6dc", "primary-container": "#0f766e", "surface-container-highest": "#e0e3e5", "on-primary-fixed": "#00201d", "on-tertiary-container": "#d2eefc", "surface": "#f7f9fb", "surface-bright": "#f7f9fb", "on-background": "#191c1e", "surface-variant": "#e0e3e5", "surface-container-lowest": "#ffffff", "inverse-primary": "#80d5cb", "primary-fixed": "#9cf2e8", "on-tertiary-fixed": "#021f29", "on-tertiary": "#ffffff", "error-container": "#ffdad6", "error": "#ba1a1a", "outline": "#6e7977", "on-secondary": "#ffffff", "on-secondary-fixed-variant": "#3d4a43", "inverse-on-surface": "#eff1f3", "inverse-surface": "#2d3133" }, borderRadius: { "DEFAULT": "0.25rem", "lg": "0.5rem", "xl": "0.75rem", "full": "9999px" }, spacing: { "margin-tablet": "1.5rem", "space-xl": "2rem", "space-sm": "0.5rem", "space-lg": "1.5rem", "space-md": "1rem", "space-xs": "0.25rem", "gutter": "1rem", "margin": "1rem" }, fontFamily: { "headline-md": ["Inter"], "label-sm": ["Inter"], "label-lg": ["Inter"], "headline-lg": ["Inter"], "display-currency": ["Inter"], "body-md": ["Inter"], "body-lg": ["Inter"], "headline-sm": ["Inter"], "display-currency-mobile": ["Inter"], "label-md": ["Inter"] }, fontSize: { "headline-md": ["22px", { "lineHeight": "28px", "letterSpacing": "0em", "fontWeight": "600" }], "label-sm": ["11px", { "lineHeight": "14px", "letterSpacing": "0.04em", "fontWeight": "500" }], "label-lg": ["14px", { "lineHeight": "20px", "letterSpacing": "0.02em", "fontWeight": "600" }], "headline-lg": ["28px", { "lineHeight": "36px", "letterSpacing": "-0.01em", "fontWeight": "600" }], "display-currency": ["36px", { "lineHeight": "44px", "letterSpacing": "-0.02em", "fontWeight": "700" }], "body-md": ["14px", { "lineHeight": "20px", "letterSpacing": "0.01em", "fontWeight": "400" }], "body-lg": ["16px", { "lineHeight": "24px", "letterSpacing": "0.01em", "fontWeight": "400" }], "headline-sm": ["18px", { "lineHeight": "24px", "letterSpacing": "0em", "fontWeight": "600" }], "display-currency-mobile": ["30px", { "lineHeight": "38px", "letterSpacing": "-0.01em", "fontWeight": "700" }], "label-md": ["12px", { "lineHeight": "16px", "letterSpacing": "0.04em", "fontWeight": "600" }] } } } };</script><style>@layer base{html,body{width:100%;margin:0;padding:0;min-height:100%;}body{overscroll-behavior-y:none;-webkit-tap-highlight-color:transparent;}.pb-safe{padding-bottom:env(safe-area-inset-bottom,0px);}.pt-safe{padding-top:env(safe-area-inset-top,0px);}}::-webkit-scrollbar{display:none;}</style><style>
    body {
      min-height: max(884px, 100dvh);
    }
  </style>
  </head><body class="bg-surface text-on-surface font-body-md text-body-md antialiased selection:bg-secondary-container"><header class="fixed top-0 w-full z-50 pt-safe bg-surface/80 backdrop-blur-xl shadow-[0_1px_8px_rgba(0,0,0,0.04)]"><div class="h-16 px-margin flex items-center justify-between"><div class="flex items-center gap-space-sm"><div class="w-9 h-9 rounded-xl bg-primary-container flex items-center justify-center"><span class="material-symbols-outlined text-on-primary text-[22px]">account_balance_wallet</span></div><h1 class="font-headline-sm text-headline-sm text-on-surface tracking-tight font-semibold">Giao Dịch</h1></div><div class="flex items-center gap-space-xs"><button aria-label="Thông báo" class="w-11 h-11 flex items-center justify-center rounded-full text-on-surface-variant hover:bg-surface-container active:bg-surface-container-high transition-colors"><span class="material-symbols-outlined text-[24px]">notifications</span></button><div class="w-8 h-8 rounded-full bg-primary flex items-center justify-center shadow-sm"><span class="material-symbols-outlined text-on-primary text-[18px]">person</span></div></div></div></header><main class="flex flex-col relative w-full pt-16 pb-24 bg-surface min-h-screen"><div class="flex flex-col w-full relative">
<!-- Top Control Bar: Search & Filter & Monthly Navigator -->
<div class="px-margin space-y-space-sm pt-space-xs pb-space-sm">
<!-- Search and Filter Bar -->
<div class="flex items-center gap-space-sm w-full">
<div class="relative flex-1 flex items-center bg-surface-container-lowest rounded-xl shadow-sm h-12 px-space-md focus-within:ring-2 focus-within:ring-primary">
<span class="material-symbols-outlined text-outline text-[20px] select-none mr-2">search</span>
<input class="w-full bg-transparent font-body-md text-body-md text-on-surface placeholder:text-outline focus:outline-none" placeholder="Tìm kiếm giao dịch, người nhận, ghi chú..." type="text"/>
<button aria-label="Xóa tìm kiếm" class="w-8 h-8 rounded-full flex items-center justify-center text-outline hover:text-on-surface transition-colors">
<span class="material-symbols-outlined text-[18px]">mic</span>
</button>
</div>
<button aria-label="Bộ lọc giao dịch" class="w-12 h-12 flex items-center justify-center rounded-xl bg-surface-container-lowest text-primary shadow-sm active:bg-surface-container hover:bg-surface-container-low transition-colors flex-shrink-0" onclick="toggleFilterSheet()">
<span class="material-symbols-outlined text-[22px]">tune</span>
</button>
</div>
<!-- Month Navigation and Mini Net Cashflow Capsule -->
<div class="bg-surface-container-lowest rounded-2xl p-space-md shadow-sm">
<div class="flex items-center justify-between">
<button aria-label="Tháng trước" class="w-10 h-10 rounded-full flex items-center justify-center text-on-surface-variant hover:bg-surface-container active:bg-surface-container-high transition-colors">
<span class="material-symbols-outlined text-[22px]">chevron_left</span>
</button>
<div class="flex flex-col items-center">
<button class="flex items-center gap-1 group py-0.5 px-2 rounded-lg hover:bg-surface-container transition-colors">
<span class="font-headline-sm text-headline-sm text-on-surface font-semibold tracking-tight">Tháng 11/2026</span>
<span class="material-symbols-outlined text-[18px] text-outline group-hover:text-primary transition-transform group-hover:translate-y-0.5">expand_more</span>
</button>
<span class="font-label-sm text-label-sm text-outline mt-0.5">Số dư ròng: <strong class="text-primary font-semibold">+18.520.000đ</strong></span>
</div>
<button aria-label="Tháng sau" class="w-10 h-10 rounded-full flex items-center justify-center text-on-surface-variant hover:bg-surface-container active:bg-surface-container-high transition-colors">
<span class="material-symbols-outlined text-[22px]">chevron_right</span>
</button>
</div>
<!-- Quick Income/Expense Summary Pills -->
<div class="grid grid-cols-2 gap-space-sm mt-3 pt-3 bg-surface-container-low rounded-xl p-2.5">
<div class="flex items-center gap-2 pl-1.5">
<div class="w-7 h-7 rounded-lg bg-secondary-container flex items-center justify-center text-primary">
<span class="material-symbols-outlined text-[16px]">arrow_downward</span>
</div>
<div class="flex flex-col min-w-0">
<span class="font-label-sm text-label-sm text-secondary truncate">Tổng thu</span>
<span class="font-label-lg text-label-lg font-bold text-primary truncate">+24.500.000đ</span>
</div>
</div>
<div class="flex items-center gap-2 pl-1.5">
<div class="w-7 h-7 rounded-lg bg-error-container flex items-center justify-center text-error">
<span class="material-symbols-outlined text-[16px]">arrow_upward</span>
</div>
<div class="flex flex-col min-w-0">
<span class="font-label-sm text-label-sm text-secondary truncate">Tổng chi</span>
<span class="font-label-lg text-label-lg font-bold text-error truncate">−5.980.000đ</span>
</div>
</div>
</div>
</div>
</div>
<!-- Quick Category/Wallet Pill Scroller -->
<div class="flex gap-2 overflow-x-auto px-margin pb-space-xs scrollbar-none">
<button class="h-9 px-4 rounded-full bg-primary text-on-primary font-label-md text-label-md flex items-center gap-1.5 shadow-sm flex-shrink-0">
<span class="material-symbols-outlined text-[16px]" style="font-variation-settings: 'FILL' 1;">check</span>
      Tất cả
    </button>
<button class="h-9 px-4 rounded-full bg-surface-container-lowest text-on-surface-variant font-label-md text-label-md flex items-center gap-1.5 shadow-sm active:bg-surface-container flex-shrink-0">
<span class="material-symbols-outlined text-[16px]">account_balance</span>
      Vietcombank
    </button>
<button class="h-9 px-4 rounded-full bg-surface-container-lowest text-on-surface-variant font-label-md text-label-md flex items-center gap-1.5 shadow-sm active:bg-surface-container flex-shrink-0">
<span class="material-symbols-outlined text-[16px]">wallet</span>
      Ví MoMo
    </button>
<button class="h-9 px-4 rounded-full bg-surface-container-lowest text-on-surface-variant font-label-md text-label-md flex items-center gap-1.5 shadow-sm active:bg-surface-container flex-shrink-0">
<span class="material-symbols-outlined text-[16px]">payments</span>
      Tiền mặt
    </button>
</div>
<!-- Transaction List Grouped by Day -->
<div class="flex flex-col w-full pb-16">
<!-- GROUP 1: Hôm nay -->
<div class="flex flex-col w-full">
<!-- Sticky Date Header -->
<div class="sticky top-16 z-20 backdrop-blur-md bg-surface/90 px-margin py-2 flex items-center justify-between">
<div class="flex items-center gap-2">
<span class="font-label-lg text-label-lg font-semibold text-on-surface">Hôm nay</span>
<span class="font-label-sm text-label-sm text-outline">26/11/2026</span>
</div>
<span class="font-label-md text-label-md text-error font-medium">−1.400.000đ</span>
</div>
<div class="px-margin space-y-2 mt-1">
<!-- Transaction Item: Lien hoan nhom -->
<div class="bg-surface-container-lowest rounded-2xl p-space-md shadow-sm flex items-center justify-between active:scale-[0.99] transition-transform">
<div class="flex items-center gap-3.5 min-w-0">
<div class="w-11 h-11 rounded-2xl bg-error-container/60 flex items-center justify-center flex-shrink-0">
<span class="material-symbols-outlined text-error text-[22px]">restaurant</span>
</div>
<div class="flex flex-col min-w-0">
<span class="font-body-lg text-body-lg font-semibold text-on-surface truncate">Liên hoan nhóm</span>
<div class="flex items-center gap-1.5 mt-0.5 text-secondary">
<span class="font-label-md text-label-md">Ăn uống</span>
<span class="w-1 h-1 rounded-full bg-outline-variant"></span>
<span class="font-label-md text-label-md truncate">Vietcombank</span>
</div>
</div>
</div>
<div class="text-right flex-shrink-0 ml-3">
<span class="font-headline-sm text-headline-sm font-semibold text-error tracking-tight">−1.400.000đ</span>
<span class="block font-label-sm text-label-sm text-outline mt-0.5">19:42</span>
</div>
</div>
<!-- Transaction Item: Rut tien mat (Transfer) -->
<div class="bg-surface-container-lowest rounded-2xl p-space-md shadow-sm flex items-center justify-between active:scale-[0.99] transition-transform">
<div class="flex items-center gap-3.5 min-w-0">
<div class="w-11 h-11 rounded-2xl bg-tertiary-fixed flex items-center justify-center flex-shrink-0">
<span class="material-symbols-outlined text-tertiary text-[22px]">swap_horiz</span>
</div>
<div class="flex flex-col min-w-0">
<span class="font-body-lg text-body-lg font-semibold text-on-surface truncate">Rút tiền mặt</span>
<div class="flex items-center gap-1.5 mt-0.5 text-secondary">
<span class="font-label-md text-label-md">Chuyển khoản</span>
<span class="w-1 h-1 rounded-full bg-outline-variant"></span>
<span class="font-label-md text-label-md truncate">Vietcombank → Tiền mặt</span>
</div>
</div>
</div>
<div class="text-right flex-shrink-0 ml-3">
<span class="font-headline-sm text-headline-sm font-semibold text-tertiary tracking-tight">1.000.000đ</span>
<span class="block font-label-sm text-label-sm text-outline mt-0.5">14:15</span>
</div>
</div>
</div>
</div>
<!-- GROUP 2: Hôm qua -->
<div class="flex flex-col w-full mt-4">
<div class="sticky top-16 z-20 backdrop-blur-md bg-surface/90 px-margin py-2 flex items-center justify-between">
<div class="flex items-center gap-2">
<span class="font-label-lg text-label-lg font-semibold text-on-surface">Hôm qua</span>
<span class="font-label-sm text-label-sm text-outline">25/11/2026</span>
</div>
<span class="font-label-md text-label-md text-error font-medium">−45.000đ</span>
</div>
<div class="px-margin space-y-2 mt-1">
<!-- Transaction Item: Ca phe sang -->
<div class="bg-surface-container-lowest rounded-2xl p-space-md shadow-sm flex items-center justify-between active:scale-[0.99] transition-transform">
<div class="flex items-center gap-3.5 min-w-0">
<div class="w-11 h-11 rounded-2xl bg-error-container/60 flex items-center justify-center flex-shrink-0">
<span class="material-symbols-outlined text-error text-[22px]">coffee</span>
</div>
<div class="flex flex-col min-w-0">
<span class="font-body-lg text-body-lg font-semibold text-on-surface truncate">Cà phê sáng</span>
<div class="flex items-center gap-1.5 mt-0.5 text-secondary">
<span class="font-label-md text-label-md">Ăn uống</span>
<span class="w-1 h-1 rounded-full bg-outline-variant"></span>
<span class="font-label-md text-label-md truncate">Ví MoMo</span>
</div>
</div>
</div>
<div class="text-right flex-shrink-0 ml-3">
<span class="font-headline-sm text-headline-sm font-semibold text-error tracking-tight">−45.000đ</span>
<span class="block font-label-sm text-label-sm text-outline mt-0.5">08:20</span>
</div>
</div>
</div>
</div>
<!-- GROUP 3: Thứ Sáu, 21/11/2026 -->
<div class="flex flex-col w-full mt-4">
<div class="sticky top-16 z-20 backdrop-blur-md bg-surface/90 px-margin py-2 flex items-center justify-between">
<div class="flex items-center gap-2">
<span class="font-label-lg text-label-lg font-semibold text-on-surface">Thứ Sáu, 21/11/2026</span>
</div>
<span class="font-label-md text-label-md text-error font-medium">−700.000đ</span>
</div>
<div class="px-margin space-y-2 mt-1">
<!-- Transaction Item: Xem phim va choi game -->
<div class="bg-surface-container-lowest rounded-2xl p-space-md shadow-sm flex items-center justify-between active:scale-[0.99] transition-transform">
<div class="flex items-center gap-3.5 min-w-0">
<div class="w-11 h-11 rounded-2xl bg-secondary-container flex items-center justify-center flex-shrink-0">
<span class="material-symbols-outlined text-secondary text-[22px]">sports_esports</span>
</div>
<div class="flex flex-col min-w-0">
<span class="font-body-lg text-body-lg font-semibold text-on-surface truncate">Xem phim và chơi game</span>
<div class="flex items-center gap-1.5 mt-0.5 text-secondary">
<span class="font-label-md text-label-md">Giải trí</span>
<span class="w-1 h-1 rounded-full bg-outline-variant"></span>
<span class="font-label-md text-label-md truncate">Vietcombank</span>
</div>
</div>
</div>
<div class="text-right flex-shrink-0 ml-3">
<span class="font-headline-sm text-headline-sm font-semibold text-error tracking-tight">−700.000đ</span>
<span class="block font-label-sm text-label-sm text-outline mt-0.5">21:10</span>
</div>
</div>
</div>
</div>
<!-- GROUP 4: Thứ Ba, 18/11/2026 -->
<div class="flex flex-col w-full mt-4">
<div class="sticky top-16 z-20 backdrop-blur-md bg-surface/90 px-margin py-2 flex items-center justify-between">
<div class="flex items-center gap-2">
<span class="font-label-lg text-label-lg font-semibold text-on-surface">Thứ Ba, 18/11/2026</span>
</div>
<span class="font-label-md text-label-md text-primary font-medium">+2.000.000đ</span>
</div>
<div class="px-margin space-y-2 mt-1">
<!-- Transaction Item: Luong lam them gio -->
<div class="bg-surface-container-lowest rounded-2xl p-space-md shadow-sm flex items-center justify-between active:scale-[0.99] transition-transform">
<div class="flex items-center gap-3.5 min-w-0">
<div class="w-11 h-11 rounded-2xl bg-primary-fixed flex items-center justify-center flex-shrink-0">
<span class="material-symbols-outlined text-primary text-[22px]" style="font-variation-settings: 'FILL' 1;">payments</span>
</div>
<div class="flex flex-col min-w-0">
<span class="font-body-lg text-body-lg font-semibold text-on-surface truncate">Lương làm thêm giờ</span>
<div class="flex items-center gap-1.5 mt-0.5 text-secondary">
<span class="font-label-md text-label-md">Lương</span>
<span class="w-1 h-1 rounded-full bg-outline-variant"></span>
<span class="font-label-md text-label-md truncate">Vietcombank</span>
</div>
</div>
</div>
<div class="text-right flex-shrink-0 ml-3">
<span class="font-headline-sm text-headline-sm font-semibold text-primary tracking-tight">+2.000.000đ</span>
<span class="block font-label-sm text-label-sm text-outline mt-0.5">17:00</span>
</div>
</div>
</div>
</div>
</div>
<!-- Material 3 Floating Action Button (FAB) -->
<div class="fixed right-4 bottom-20 z-40">
<button aria-label="Thêm giao dịch mới" class="w-14 h-14 rounded-2xl bg-primary-container text-on-primary flex items-center justify-center shadow-lg active:scale-95 hover:bg-primary transition-all duration-200" onclick="openAddTransactionModal()">
<span class="material-symbols-outlined text-[28px]">add</span>
</button>
</div>
<!-- Material 3 Snackbar: "Đã xóa giao dịch" + "Hoàn tác" -->
<aside aria-live="polite" class="fixed left-4 right-4 bottom-20 z-30 flex items-center justify-between bg-inverse-surface text-inverse-on-surface px-4 py-3 rounded-xl shadow-xl transition-all duration-300 transform translate-y-0" id="undoSnackbar" role="status">
<div class="flex items-center gap-2.5 min-w-0 pr-2">
<span class="material-symbols-outlined text-[20px] text-inverse-primary flex-shrink-0">check_circle</span>
<span class="font-body-md text-body-md truncate">Đã xóa giao dịch</span>
</div>
<div class="flex items-center gap-1 flex-shrink-0">
<button class="h-9 px-3 rounded-lg text-inverse-primary hover:bg-white/10 active:bg-white/20 font-label-lg text-label-lg transition-colors" onclick="undoDelete()">
        Hoàn tác
      </button>
<button aria-label="Đóng thông báo" class="w-8 h-8 rounded-full flex items-center justify-center text-outline hover:text-inverse-on-surface transition-colors ml-1" onclick="dismissSnackbar()">
<span class="material-symbols-outlined text-[18px]">close</span>
</button>
</div>
</aside>
</div>
<script>
  function dismissSnackbar() {
    const snackbar = document.getElementById('undoSnackbar');
    if (snackbar) {
      snackbar.classList.add('opacity-0', 'pointer-events-none', 'translate-y-4');
      setTimeout(() => snackbar.remove(), 300);
    }
  }

  function undoDelete() {
    const snackbar = document.getElementById('undoSnackbar');
    if (snackbar) {
      const textSpan = snackbar.querySelector('.font-body-md');
      if (textSpan) textSpan.textContent = 'Đã khôi phục thành công!';
      setTimeout(() => dismissSnackbar(), 1200);
    }
  }

  function toggleFilterSheet() {
    // Interactive trigger for filter options
    console.log('Filter dialog opened');
  }

  function openAddTransactionModal() {
    // Interactive trigger for FAB
    console.log('Open Add Transaction Modal');
  }
</script></main><nav class="fixed bottom-0 w-full z-50 pb-safe bg-surface/85 backdrop-blur-xl shadow-[0_-2px_12px_rgba(0,0,0,0.04)]" data-active-classes="text-primary font-semibold"><div class="h-16 px-space-xs flex items-center justify-around"><a class="flex flex-col items-center justify-center min-w-[56px] min-h-[48px] px-1 text-on-surface-variant hover:text-primary transition-colors" data-path="tong-quan" href="#"><span class="material-symbols-outlined text-[24px]">dashboard</span><span class="font-label-sm text-label-sm mt-0.5 tracking-tight">Tổng quan</span></a><a class="flex flex-col items-center justify-center min-w-[56px] min-h-[48px] px-1 text-on-surface-variant hover:text-primary transition-colors" data-path="giao-dich" href="#"><span class="material-symbols-outlined text-[24px]">receipt_long</span><span class="font-label-sm text-label-sm mt-0.5 tracking-tight">Giao dịch</span></a><a class="flex flex-col items-center justify-center min-w-[56px] min-h-[48px] px-1 text-on-surface-variant hover:text-primary transition-colors" data-path="bao-cao" href="#"><span class="material-symbols-outlined text-[24px]">insights</span><span class="font-label-sm text-label-sm mt-0.5 tracking-tight">Báo cáo</span></a><a class="flex flex-col items-center justify-center min-w-[56px] min-h-[48px] px-1 text-on-surface-variant hover:text-primary transition-colors" data-path="ngan-sach" href="#"><span class="material-symbols-outlined text-[24px]">account_balance</span><span class="font-label-sm text-label-sm mt-0.5 tracking-tight">Ngân sách</span></a><a class="flex flex-col items-center justify-center min-w-[56px] min-h-[48px] px-1 text-on-surface-variant hover:text-primary transition-colors" data-path="them" href="#"><span class="material-symbols-outlined text-[24px]">more_horiz</span><span class="font-label-sm text-label-sm mt-0.5 tracking-tight">Thêm</span></a></div></nav></body></html>

<!-- Ngân sách (SCR-40) -->
<!DOCTYPE html>

<html lang="vi"><head><meta charset="utf-8"/><meta content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no, viewport-fit=cover" name="viewport"/><meta content="mobile_tab" name="shell-type"/><link href="https://fonts.googleapis.com" rel="preconnect"/><link crossorigin="" href="https://fonts.gstatic.com" rel="preconnect"/><link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&amp;display=swap" rel="stylesheet"/><link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:opsz,wght,FILL,GRAD@20..48,100..700,0..1,-50..200" rel="stylesheet"/>
<link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&amp;display=swap" rel="stylesheet"/><script src="https://cdn.tailwindcss.com"></script><script id="tailwind-config">tailwind.config = { darkMode: "class", theme: { extend: { colors: { "on-secondary-fixed": "#121e18", "surface-container": "#eceef0", "primary": "#005c55", "on-error": "#ffffff", "on-primary": "#ffffff", "surface-dim": "#d8dadc", "tertiary-fixed": "#cbe7f5", "on-surface": "#191c1e", "tertiary": "#3b5560", "on-error-container": "#93000a", "tertiary-fixed-dim": "#afcbd8", "primary-fixed-dim": "#80d5cb", "tertiary-container": "#536d79", "on-surface-variant": "#3e4947", "secondary-container": "#d8e6dc", "on-primary-container": "#a3faef", "surface-container-high": "#e6e8ea", "on-tertiary-fixed-variant": "#304a55", "outline-variant": "#bdc9c6", "on-primary-fixed-variant": "#00504a", "surface-tint": "#006a63", "secondary": "#54615a", "on-secondary-container": "#5a6760", "surface-container-low": "#f2f4f6", "background": "#f7f9fb", "secondary-fixed-dim": "#bccac0", "secondary-fixed": "#d8e6dc", "primary-container": "#0f766e", "surface-container-highest": "#e0e3e5", "on-primary-fixed": "#00201d", "on-tertiary-container": "#d2eefc", "surface": "#f7f9fb", "surface-bright": "#f7f9fb", "on-background": "#191c1e", "surface-variant": "#e0e3e5", "surface-container-lowest": "#ffffff", "inverse-primary": "#80d5cb", "primary-fixed": "#9cf2e8", "on-tertiary-fixed": "#021f29", "on-tertiary": "#ffffff", "error-container": "#ffdad6", "error": "#ba1a1a", "outline": "#6e7977", "on-secondary": "#ffffff", "on-secondary-fixed-variant": "#3d4a43", "inverse-on-surface": "#eff1f3", "inverse-surface": "#2d3133" }, borderRadius: { "DEFAULT": "0.25rem", "lg": "0.5rem", "xl": "0.75rem", "full": "9999px" }, spacing: { "margin-tablet": "1.5rem", "space-xl": "2rem", "space-sm": "0.5rem", "space-lg": "1.5rem", "space-md": "1rem", "space-xs": "0.25rem", "gutter": "1rem", "margin": "1rem" }, fontFamily: { "headline-md": ["Inter"], "label-sm": ["Inter"], "label-lg": ["Inter"], "headline-lg": ["Inter"], "display-currency": ["Inter"], "body-md": ["Inter"], "body-lg": ["Inter"], "headline-sm": ["Inter"], "display-currency-mobile": ["Inter"], "label-md": ["Inter"] }, fontSize: { "headline-md": ["22px", { "lineHeight": "28px", "letterSpacing": "0em", "fontWeight": "600" }], "label-sm": ["11px", { "lineHeight": "14px", "letterSpacing": "0.04em", "fontWeight": "500" }], "label-lg": ["14px", { "lineHeight": "20px", "letterSpacing": "0.02em", "fontWeight": "600" }], "headline-lg": ["28px", { "lineHeight": "36px", "letterSpacing": "-0.01em", "fontWeight": "600" }], "display-currency": ["36px", { "lineHeight": "44px", "letterSpacing": "-0.02em", "fontWeight": "700" }], "body-md": ["14px", { "lineHeight": "20px", "letterSpacing": "0.01em", "fontWeight": "400" }], "body-lg": ["16px", { "lineHeight": "24px", "letterSpacing": "0.01em", "fontWeight": "400" }], "headline-sm": ["18px", { "lineHeight": "24px", "letterSpacing": "0em", "fontWeight": "600" }], "display-currency-mobile": ["30px", { "lineHeight": "38px", "letterSpacing": "-0.01em", "fontWeight": "700" }], "label-md": ["12px", { "lineHeight": "16px", "letterSpacing": "0.04em", "fontWeight": "600" }] } } } };</script><style>@layer base{html,body{width:100%;margin:0;padding:0;min-height:100%;}body{overscroll-behavior-y:none;-webkit-tap-highlight-color:transparent;}.pb-safe{padding-bottom:env(safe-area-inset-bottom,0px);}.pt-safe{padding-top:env(safe-area-inset-top,0px);}}::-webkit-scrollbar{display:none;}</style><style>
    body {
      min-height: max(884px, 100dvh);
    }
  </style>
  </head><body class="bg-surface text-on-surface font-body-md text-body-md antialiased selection:bg-secondary-container"><header class="fixed top-0 w-full z-50 pt-safe bg-surface/80 backdrop-blur-xl shadow-[0_1px_8px_rgba(0,0,0,0.04)]"><div class="h-16 px-margin flex items-center justify-between"><div class="flex items-center gap-space-sm"><div class="w-9 h-9 rounded-xl bg-primary-container flex items-center justify-center"><span class="material-symbols-outlined text-on-primary text-[22px]">account_balance_wallet</span></div><h1 class="font-headline-sm text-headline-sm text-on-surface tracking-tight font-semibold">Ngân Sách</h1></div><div class="flex items-center gap-space-xs"><button aria-label="Thông báo" class="w-11 h-11 flex items-center justify-center rounded-full text-on-surface-variant hover:bg-surface-container active:bg-surface-container-high transition-colors"><span class="material-symbols-outlined text-[24px]">notifications</span></button><div class="w-8 h-8 rounded-full bg-primary flex items-center justify-center shadow-sm"><span class="material-symbols-outlined text-on-primary text-[18px]">person</span></div></div></div></header><main class="flex flex-col relative w-full pt-16 pb-24 bg-surface min-h-screen"><div class="flex flex-col w-full px-margin pb-space-lg gap-space-lg">
<!-- Period Selector & Summary Header -->
<div class="flex flex-col gap-space-md pt-space-xs">
<!-- Segmented Control: Tuần | Tháng -->
<div class="flex items-center p-1 bg-surface-container rounded-xl w-full max-w-xs mx-auto shadow-sm" role="tablist">
<button aria-selected="false" class="flex-1 py-2 text-center rounded-lg font-label-lg text-label-lg text-on-surface-variant hover:text-on-surface transition-all duration-200" onclick="switchPeriod(this, 'week')" role="tab" type="button">
        Tuần
      </button>
<button aria-selected="true" class="flex-1 py-2 text-center rounded-lg font-label-lg text-label-lg bg-surface-container-lowest text-primary shadow-sm font-semibold transition-all duration-200" onclick="switchPeriod(this, 'month')" role="tab" type="button">
        Tháng này
      </button>
</div>
<!-- Monthly Snapshot Card -->
<div class="relative overflow-hidden rounded-[16px] bg-gradient-to-br from-primary-container via-primary to-primary text-on-primary p-space-md shadow-md">
<div class="absolute -right-6 -bottom-6 w-32 h-32 rounded-full bg-white/5 pointer-events-none blur-xl"></div>
<div class="flex items-center justify-between">
<div class="flex items-center gap-space-xs">
<span class="material-symbols-outlined text-[20px] text-on-primary-container" style="font-variation-settings: 'FILL' 1;">calendar_today</span>
<span class="font-label-md text-label-md text-on-primary-container tracking-wider uppercase">Tháng 10 / 2024</span>
</div>
<span class="font-label-sm text-label-sm bg-white/15 px-2.5 py-1 rounded-full text-white backdrop-blur-sm">Còn 5 ngày</span>
</div>
<div class="mt-space-md flex flex-col">
<span class="font-body-md text-body-md text-on-primary/80">Tổng ngân sách thiết lập</span>
<div class="flex items-baseline gap-space-xs mt-0.5">
<span class="font-display-currency-mobile text-display-currency-mobile tracking-tight font-bold">3.400.000</span>
<span class="font-headline-sm text-headline-sm text-on-primary/80 font-semibold">₫</span>
<span class="font-body-md text-body-md text-on-primary/60 ml-1">/ 4.100.000 ₫</span>
</div>
</div>
<!-- Overall mini progress track -->
<div class="mt-space-md">
<div class="w-full h-2 rounded-full bg-black/20 overflow-hidden">
<div class="h-full bg-on-primary-container rounded-full transition-all duration-500" style="width: 82.9%;"></div>
</div>
<div class="flex justify-between items-center mt-1.5 font-label-sm text-label-sm text-on-primary/90">
<span>Đã chi tiêu: 82.9%</span>
<span>Hạn mức còn lại: 700.000 ₫</span>
</div>
</div>
</div>
</div>
<!-- Budget List Section -->
<div class="flex flex-col gap-space-md">
<div class="flex items-center justify-between">
<h2 class="font-headline-sm text-headline-sm text-on-surface font-semibold tracking-tight">Hạng mục ngân sách</h2>
<span class="font-label-sm text-label-sm text-on-surface-variant font-medium">3 danh mục đang theo dõi</span>
</div>
<!-- 1. Card Ăn uống (80% Warning Amber) -->
<div class="flex flex-col p-space-md bg-surface-container-lowest rounded-[16px] shadow-sm transition-transform active:scale-[0.99] duration-150">
<!-- Top Row: Icon + Title + Status Chip -->
<div class="flex items-start justify-between gap-space-sm">
<div class="flex items-center gap-space-sm">
<div class="w-11 h-11 rounded-xl bg-amber-50 flex items-center justify-center text-amber-700">
<span class="material-symbols-outlined text-[24px]" style="font-variation-settings: 'FILL' 1;">restaurant</span>
</div>
<div class="flex flex-col">
<span class="font-headline-sm text-headline-sm text-on-surface font-semibold">Ăn uống</span>
<span class="font-label-sm text-label-sm text-on-surface-variant">Bữa chính, ăn vặt &amp; cà phê</span>
</div>
</div>
<!-- Amber Warning Badge -->
<div class="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-100/80 text-amber-900 font-label-sm text-label-sm font-semibold">
<span class="material-symbols-outlined text-[15px] text-amber-700" style="font-variation-settings: 'FILL' 1;">warning</span>
<span>Sắp hết (80%)</span>
</div>
</div>
<!-- Amounts Ledger -->
<div class="mt-space-md flex items-baseline justify-between">
<div class="flex items-baseline gap-1">
<span class="font-headline-md text-headline-md font-bold text-on-surface">2.400.000</span>
<span class="font-label-lg text-label-lg text-on-surface-variant font-medium">₫</span>
</div>
<div class="flex items-baseline gap-1 text-on-surface-variant">
<span class="font-label-md text-label-md">Hạn mức:</span>
<span class="font-label-lg text-label-lg font-semibold text-on-surface">3.000.000 ₫</span>
</div>
</div>
<!-- Linear Progress Bar (80% Amber) -->
<div class="mt-space-sm w-full h-2.5 bg-surface-container rounded-full overflow-hidden">
<div class="h-full bg-amber-500 rounded-full transition-all duration-500" style="width: 80%;"></div>
</div>
<!-- Explanatory Footer Note -->
<div class="mt-space-sm pt-space-xs flex items-center justify-between text-on-surface-variant font-label-md text-label-md">
<span class="flex items-center gap-1 font-medium text-amber-800">
<span class="material-symbols-outlined text-[16px]">hourglass_top</span>
          Còn 600.000 ₫ trong 5 ngày tới
        </span>
<span class="font-label-sm text-label-sm bg-surface-container px-2 py-0.5 rounded text-on-surface-variant">~120k/ngày</span>
</div>
</div>
<!-- 2. Card Giải trí (140% Exceeded Red) -->
<div class="flex flex-col p-space-md bg-surface-container-lowest rounded-[16px] shadow-sm relative overflow-hidden transition-transform active:scale-[0.99] duration-150">
<!-- Ambient red alert pulse on background corner -->
<div class="absolute -top-12 -right-12 w-28 h-28 bg-error/10 rounded-full blur-xl pointer-events-none"></div>
<!-- Top Row: Icon + Title + Status Chip -->
<div class="flex items-start justify-between gap-space-sm relative">
<div class="flex items-center gap-space-sm">
<div class="w-11 h-11 rounded-xl bg-error-container/40 flex items-center justify-center text-error">
<span class="material-symbols-outlined text-[24px]" style="font-variation-settings: 'FILL' 1;">sports_esports</span>
</div>
<div class="flex flex-col">
<span class="font-headline-sm text-headline-sm text-on-surface font-semibold">Giải trí</span>
<span class="font-label-sm text-label-sm text-on-surface-variant">Phim ảnh, game, dã ngoại</span>
</div>
</div>
<!-- Exceeded Warning Badge -->
<div class="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-error-container text-on-error-container font-label-sm text-label-sm font-semibold">
<span class="material-symbols-outlined text-[15px] text-error" style="font-variation-settings: 'FILL' 1;">error</span>
<span>Vượt 200.000đ (140%)</span>
</div>
</div>
<!-- Amounts Ledger -->
<div class="mt-space-md flex items-baseline justify-between relative">
<div class="flex items-baseline gap-1">
<span class="font-headline-md text-headline-md font-bold text-error">700.000</span>
<span class="font-label-lg text-label-lg text-error font-medium">₫</span>
</div>
<div class="flex items-baseline gap-1 text-on-surface-variant">
<span class="font-label-md text-label-md">Hạn mức:</span>
<span class="font-label-lg text-label-lg font-semibold text-on-surface">500.000 ₫</span>
</div>
</div>
<!-- Linear Progress Bar (100%+ Red) -->
<div class="mt-space-sm w-full h-2.5 bg-error-container/50 rounded-full overflow-hidden relative">
<div class="h-full bg-error rounded-full transition-all duration-500" style="width: 100%;"></div>
</div>
<!-- Alert Detail Banner -->
<div class="mt-space-sm p-2 rounded-lg bg-error-container/30 flex items-center gap-2">
<span class="material-symbols-outlined text-error text-[18px]">report_problem</span>
<span class="font-label-md text-label-md text-on-error-container font-medium">
          Đã vượt hạn mức 200.000 ₫. Cân nhắc điều chỉnh chi tiêu tuần này!
        </span>
</div>
</div>
<!-- 3. Card Di chuyển (50% Healthy Teal) -->
<div class="flex flex-col p-space-md bg-surface-container-lowest rounded-[16px] shadow-sm transition-transform active:scale-[0.99] duration-150">
<!-- Top Row: Icon + Title + Status Chip -->
<div class="flex items-start justify-between gap-space-sm">
<div class="flex items-center gap-space-sm">
<div class="w-11 h-11 rounded-xl bg-secondary-container flex items-center justify-center text-primary">
<span class="material-symbols-outlined text-[24px]" style="font-variation-settings: 'FILL' 1;">directions_car</span>
</div>
<div class="flex flex-col">
<span class="font-headline-sm text-headline-sm text-on-surface font-semibold">Di chuyển</span>
<span class="font-label-sm text-label-sm text-on-surface-variant">Xăng xe, gửi xe &amp; taxi</span>
</div>
</div>
<!-- Safe State Badge -->
<div class="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-secondary-container text-primary font-label-sm text-label-sm font-semibold">
<span class="material-symbols-outlined text-[15px] text-primary" style="font-variation-settings: 'FILL' 1;">check_circle</span>
<span>Bình thường</span>
</div>
</div>
<!-- Amounts Ledger -->
<div class="mt-space-md flex items-baseline justify-between">
<div class="flex items-baseline gap-1">
<span class="font-headline-md text-headline-md font-bold text-on-surface">300.000</span>
<span class="font-label-lg text-label-lg text-on-surface-variant font-medium">₫</span>
</div>
<div class="flex items-baseline gap-1 text-on-surface-variant">
<span class="font-label-md text-label-md">Hạn mức:</span>
<span class="font-label-lg text-label-lg font-semibold text-on-surface">600.000 ₫</span>
</div>
</div>
<!-- Linear Progress Bar (50% Teal Green) -->
<div class="mt-space-sm w-full h-2.5 bg-surface-container rounded-full overflow-hidden">
<div class="h-full bg-primary rounded-full transition-all duration-500" style="width: 50%;"></div>
</div>
<!-- Healthy State Footnote -->
<div class="mt-space-sm pt-space-xs flex items-center justify-between text-on-surface-variant font-label-md text-label-md">
<span class="flex items-center gap-1 font-medium text-primary">
<span class="material-symbols-outlined text-[16px]">eco</span>
          Còn 300.000 ₫ (50%)
        </span>
<span class="font-label-sm text-label-sm text-secondary">Chi tiêu hợp lý</span>
</div>
</div>
</div>
<!-- Smart Financial Tip Illustration Card -->
<div class="flex items-center gap-space-md p-space-md bg-secondary-container/50 rounded-[16px]">
<div class="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center shrink-0 text-primary">
<span class="material-symbols-outlined text-[24px]">tips_and_updates</span>
</div>
<div class="flex flex-col min-w-0">
<span class="font-label-lg text-label-lg text-on-surface font-semibold">Lời khuyên từ Minh Bạch</span>
<p class="font-body-md text-body-md text-on-surface-variant mt-0.5">
        Hạng mục <span class="font-semibold text-error">Giải trí</span> vượt ngưỡng. Bạn có thể tạm dùng khoản dư từ <span class="font-semibold text-primary">Di chuyển</span> để bù trừ an toàn.
      </p>
</div>
</div>
<!-- Primary Bottom Call To Action: Thêm ngân sách -->
<div class="pt-space-xs flex flex-col gap-space-sm">
<button class="w-full min-h-[52px] bg-primary text-on-primary hover:bg-primary-container active:scale-[0.98] rounded-xl flex items-center justify-center gap-space-xs shadow-md transition-all duration-150" onclick="openAddBudgetModal()" type="button">
<span class="material-symbols-outlined text-[22px]">add_circle</span>
<span class="font-label-lg text-label-lg font-semibold tracking-wide">+ Thêm ngân sách mới</span>
</button>
<p class="text-center font-label-sm text-label-sm text-on-surface-variant">
      Thiết lập ngân sách giúp bạn tiết kiệm trung bình 15% mỗi tháng
    </p>
</div>
</div>
<script>
  function switchPeriod(tabElement, period) {
    const parent = tabElement.parentElement;
    const buttons = parent.querySelectorAll('button');
    
    buttons.forEach(btn => {
      btn.setAttribute('aria-selected', 'false');
      btn.classList.remove('bg-surface-container-lowest', 'text-primary', 'shadow-sm', 'font-semibold');
      btn.classList.add('text-on-surface-variant');
    });

    tabElement.setAttribute('aria-selected', 'true');
    tabElement.classList.add('bg-surface-container-lowest', 'text-primary', 'shadow-sm', 'font-semibold');
    tabElement.classList.remove('text-on-surface-variant');
  }

  function openAddBudgetModal() {
    // Interactive feedback hook
    if (window.navigator && window.navigator.vibrate) {
      window.navigator.vibrate(25);
    }
  }
</script></main><nav class="fixed bottom-0 w-full z-50 pb-safe bg-surface/85 backdrop-blur-xl shadow-[0_-2px_12px_rgba(0,0,0,0.04)]" data-active-classes="text-primary font-semibold"><div class="h-16 px-space-xs flex items-center justify-around"><a class="flex flex-col items-center justify-center min-w-[56px] min-h-[48px] px-1 text-on-surface-variant hover:text-primary transition-colors" data-path="tong-quan" href="#"><span class="material-symbols-outlined text-[24px]">dashboard</span><span class="font-label-sm text-label-sm mt-0.5 tracking-tight">Tổng quan</span></a><a class="flex flex-col items-center justify-center min-w-[56px] min-h-[48px] px-1 text-on-surface-variant hover:text-primary transition-colors" data-path="giao-dich" href="#"><span class="material-symbols-outlined text-[24px]">receipt_long</span><span class="font-label-sm text-label-sm mt-0.5 tracking-tight">Giao dịch</span></a><a class="flex flex-col items-center justify-center min-w-[56px] min-h-[48px] px-1 text-on-surface-variant hover:text-primary transition-colors" data-path="bao-cao" href="#"><span class="material-symbols-outlined text-[24px]">insights</span><span class="font-label-sm text-label-sm mt-0.5 tracking-tight">Báo cáo</span></a><a class="flex flex-col items-center justify-center min-w-[56px] min-h-[48px] px-1 text-on-surface-variant hover:text-primary transition-colors" data-path="ngan-sach" href="#"><span class="material-symbols-outlined text-[24px]">account_balance</span><span class="font-label-sm text-label-sm mt-0.5 tracking-tight">Ngân sách</span></a><a class="flex flex-col items-center justify-center min-w-[56px] min-h-[48px] px-1 text-on-surface-variant hover:text-primary transition-colors" data-path="them" href="#"><span class="material-symbols-outlined text-[24px]">more_horiz</span><span class="font-label-sm text-label-sm mt-0.5 tracking-tight">Thêm</span></a></div></nav></body></html>

<!-- Menu Thêm (SCR-03) -->
<!DOCTYPE html>

<html lang="vi"><head><meta charset="utf-8"/><meta content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no, viewport-fit=cover" name="viewport"/><meta content="mobile_tab" name="shell-type"/><link href="https://fonts.googleapis.com" rel="preconnect"/><link crossorigin="" href="https://fonts.gstatic.com" rel="preconnect"/><link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&amp;display=swap" rel="stylesheet"/><link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:opsz,wght,FILL,GRAD@20..48,100..700,0..1,-50..200" rel="stylesheet"/>
<link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&amp;display=swap" rel="stylesheet"/><script src="https://cdn.tailwindcss.com"></script><script id="tailwind-config">tailwind.config = { darkMode: "class", theme: { extend: { colors: { "on-secondary-fixed": "#121e18", "surface-container": "#eceef0", "primary": "#005c55", "on-error": "#ffffff", "on-primary": "#ffffff", "surface-dim": "#d8dadc", "tertiary-fixed": "#cbe7f5", "on-surface": "#191c1e", "tertiary": "#3b5560", "on-error-container": "#93000a", "tertiary-fixed-dim": "#afcbd8", "primary-fixed-dim": "#80d5cb", "tertiary-container": "#536d79", "on-surface-variant": "#3e4947", "secondary-container": "#d8e6dc", "on-primary-container": "#a3faef", "surface-container-high": "#e6e8ea", "on-tertiary-fixed-variant": "#304a55", "outline-variant": "#bdc9c6", "on-primary-fixed-variant": "#00504a", "surface-tint": "#006a63", "secondary": "#54615a", "on-secondary-container": "#5a6760", "surface-container-low": "#f2f4f6", "background": "#f7f9fb", "secondary-fixed-dim": "#bccac0", "secondary-fixed": "#d8e6dc", "primary-container": "#0f766e", "surface-container-highest": "#e0e3e5", "on-primary-fixed": "#00201d", "on-tertiary-container": "#d2eefc", "surface": "#f7f9fb", "surface-bright": "#f7f9fb", "on-background": "#191c1e", "surface-variant": "#e0e3e5", "surface-container-lowest": "#ffffff", "inverse-primary": "#80d5cb", "primary-fixed": "#9cf2e8", "on-tertiary-fixed": "#021f29", "on-tertiary": "#ffffff", "error-container": "#ffdad6", "error": "#ba1a1a", "outline": "#6e7977", "on-secondary": "#ffffff", "on-secondary-fixed-variant": "#3d4a43", "inverse-on-surface": "#eff1f3", "inverse-surface": "#2d3133" }, borderRadius: { "DEFAULT": "0.25rem", "lg": "0.5rem", "xl": "0.75rem", "full": "9999px" }, spacing: { "margin-tablet": "1.5rem", "space-xl": "2rem", "space-sm": "0.5rem", "space-lg": "1.5rem", "space-md": "1rem", "space-xs": "0.25rem", "gutter": "1rem", "margin": "1rem" }, fontFamily: { "headline-md": ["Inter"], "label-sm": ["Inter"], "label-lg": ["Inter"], "headline-lg": ["Inter"], "display-currency": ["Inter"], "body-md": ["Inter"], "body-lg": ["Inter"], "headline-sm": ["Inter"], "display-currency-mobile": ["Inter"], "label-md": ["Inter"] }, fontSize: { "headline-md": ["22px", { "lineHeight": "28px", "letterSpacing": "0em", "fontWeight": "600" }], "label-sm": ["11px", { "lineHeight": "14px", "letterSpacing": "0.04em", "fontWeight": "500" }], "label-lg": ["14px", { "lineHeight": "20px", "letterSpacing": "0.02em", "fontWeight": "600" }], "headline-lg": ["28px", { "lineHeight": "36px", "letterSpacing": "-0.01em", "fontWeight": "600" }], "display-currency": ["36px", { "lineHeight": "44px", "letterSpacing": "-0.02em", "fontWeight": "700" }], "body-md": ["14px", { "lineHeight": "20px", "letterSpacing": "0.01em", "fontWeight": "400" }], "body-lg": ["16px", { "lineHeight": "24px", "letterSpacing": "0.01em", "fontWeight": "400" }], "headline-sm": ["18px", { "lineHeight": "24px", "letterSpacing": "0em", "fontWeight": "600" }], "display-currency-mobile": ["30px", { "lineHeight": "38px", "letterSpacing": "-0.01em", "fontWeight": "700" }], "label-md": ["12px", { "lineHeight": "16px", "letterSpacing": "0.04em", "fontWeight": "600" }] } } } };</script><style>@layer base{html,body{width:100%;margin:0;padding:0;min-height:100%;}body{overscroll-behavior-y:none;-webkit-tap-highlight-color:transparent;}.pb-safe{padding-bottom:env(safe-area-inset-bottom,0px);}.pt-safe{padding-top:env(safe-area-inset-top,0px);}}::-webkit-scrollbar{display:none;}</style><style>
    body {
      min-height: max(884px, 100dvh);
    }
  </style>
  </head><body class="bg-surface text-on-surface font-body-md text-body-md antialiased selection:bg-secondary-container"><header class="fixed top-0 w-full z-50 pt-safe bg-surface/80 backdrop-blur-xl shadow-[0_1px_8px_rgba(0,0,0,0.04)]"><div class="h-16 px-margin flex items-center justify-between"><div class="flex items-center gap-space-sm"><div class="w-9 h-9 rounded-xl bg-primary-container flex items-center justify-center"><span class="material-symbols-outlined text-on-primary text-[22px]">account_balance_wallet</span></div><h1 class="font-headline-sm text-headline-sm text-on-surface tracking-tight font-semibold">Thêm</h1></div><div class="flex items-center gap-space-xs"><button aria-label="Thông báo" class="w-11 h-11 flex items-center justify-center rounded-full text-on-surface-variant hover:bg-surface-container active:bg-surface-container-high transition-colors"><span class="material-symbols-outlined text-[24px]">notifications</span></button><div class="w-8 h-8 rounded-full bg-primary flex items-center justify-center shadow-sm"><span class="material-symbols-outlined text-on-primary text-[18px]">person</span></div></div></div></header><main class="flex flex-col relative w-full pt-16 pb-24 bg-surface min-h-screen"><div class="flex flex-col w-full px-margin pb-space-xl">
<!-- Profile Header Card (Level 1 elevation via surface tonal shift & soft ambient glow) -->
<section class="mt-space-md mb-space-lg">
<div class="relative overflow-hidden bg-surface-container-lowest rounded-xl p-space-md shadow-sm transition-transform active:scale-[0.99]">
<div class="flex items-center gap-space-md">
<!-- Avatar with delightful status ring -->
<div class="relative flex-shrink-0">
<div class="w-14 h-14 rounded-full bg-secondary-container flex items-center justify-center text-primary-container font-headline-sm text-headline-sm font-semibold shadow-inner">
            NA
          </div>
<div class="absolute -bottom-0.5 -right-0.5 w-4 h-4 bg-primary rounded-full flex items-center justify-center ring-2 ring-surface-container-lowest" title="Đã đồng bộ">
<span class="material-symbols-outlined text-[10px] text-on-primary">done</span>
</div>
</div>
<!-- User Info & Premium Badge -->
<div class="flex-1 min-w-0">
<div class="flex items-center gap-1.5 flex-wrap">
<h2 class="font-headline-sm text-headline-sm text-on-surface truncate">Nguyễn Văn A</h2>
</div>
<p class="font-body-md text-body-md text-on-surface-variant truncate mt-0.5">nguyenvana.finance@email.vn</p>
<div class="mt-2 inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-secondary-container text-on-secondary-fixed">
<span class="material-symbols-outlined text-[14px] text-primary" style="font-variation-settings: 'FILL' 1;">verified</span>
<span class="font-label-sm text-label-sm font-medium tracking-tight">Minh Bạch Finance Premium</span>
</div>
</div>
<!-- Quick Profile Settings Affordance -->
<button aria-label="Chỉnh sửa hồ sơ cá nhân" class="w-12 h-12 flex-shrink-0 rounded-full flex items-center justify-center text-on-surface-variant hover:bg-surface-container transition-colors">
<span class="material-symbols-outlined text-[20px]">manage_accounts</span>
</button>
</div>
<!-- Quick Financial Health Micro-Badge Bar -->
<div class="mt-space-md pt-3 bg-surface-container-low rounded-lg p-2.5 flex items-center justify-between">
<div class="flex items-center gap-2 min-w-0">
<div class="w-6 h-6 rounded-full bg-primary-fixed-dim/40 flex items-center justify-center text-primary">
<span class="material-symbols-outlined text-[15px]">format_image_left</span>
</div>
<span class="font-label-md text-label-md text-on-surface-variant truncate">Đã sao lưu tự động hôm nay 06:30</span>
</div>
<span class="font-label-sm text-label-sm text-primary font-medium flex-shrink-0 pl-1">An toàn</span>
</div>
</div>
</section>
<!-- Interactive Utility List Group -->
<section aria-label="Tiện ích &amp; Danh mục cài đặt" class="flex flex-col gap-space-xs">
<div class="px-1 mb-1">
<h3 class="font-label-md text-label-md text-on-surface-variant uppercase tracking-wider">Quản lý dòng tiền &amp; Tài chính</h3>
</div>
<!-- 1. Ví & Tài khoản -->
<a class="group relative flex items-center min-h-[64px] px-space-md py-3 rounded-xl bg-surface-container-lowest shadow-sm hover:bg-surface-container-low active:bg-surface-container transition-all" href="#">
<div class="w-11 h-11 rounded-xl bg-secondary-container flex items-center justify-center text-primary mr-space-md flex-shrink-0 group-hover:scale-105 transition-transform">
<span class="material-symbols-outlined text-[24px]" style="font-variation-settings: 'FILL' 1;">account_balance_wallet</span>
</div>
<div class="flex-1 min-w-0">
<span class="font-label-lg text-label-lg text-on-surface block truncate">Ví &amp; Tài khoản</span>
<span class="font-body-md text-body-md text-on-surface-variant block truncate">3 ví đang hoạt động • 1 sổ tiết kiệm</span>
</div>
<div class="flex items-center ml-2 flex-shrink-0">
<span class="material-symbols-outlined text-outline-variant text-[22px] group-hover:text-primary transition-colors">chevron_right</span>
</div>
</a>
<!-- 2. Chuyển tiền -->
<a class="group relative flex items-center min-h-[64px] px-space-md py-3 rounded-xl bg-surface-container-lowest shadow-sm hover:bg-surface-container-low active:bg-surface-container transition-all" href="#">
<div class="w-11 h-11 rounded-xl bg-tertiary-fixed flex items-center justify-center text-tertiary mr-space-md flex-shrink-0 group-hover:scale-105 transition-transform">
<span class="material-symbols-outlined text-[24px]">swap_horiz</span>
</div>
<div class="flex-1 min-w-0">
<span class="font-label-lg text-label-lg text-on-surface block truncate">Chuyển tiền</span>
<span class="font-body-md text-body-md text-on-surface-variant block truncate">Chuyển khoản nội bộ giữa các ví &amp; nguồn</span>
</div>
<div class="flex items-center ml-2 flex-shrink-0">
<span class="material-symbols-outlined text-outline-variant text-[22px] group-hover:text-primary transition-colors">chevron_right</span>
</div>
</a>
<!-- 3. Hạng mục thu & chi -->
<a class="group relative flex items-center min-h-[64px] px-space-md py-3 rounded-xl bg-surface-container-lowest shadow-sm hover:bg-surface-container-low active:bg-surface-container transition-all" href="#">
<div class="w-11 h-11 rounded-xl bg-surface-container-high flex items-center justify-center text-on-surface-variant mr-space-md flex-shrink-0 group-hover:scale-105 transition-transform">
<span class="material-symbols-outlined text-[24px]">category</span>
</div>
<div class="flex-1 min-w-0">
<span class="font-label-lg text-label-lg text-on-surface block truncate">Hạng mục thu &amp; chi</span>
<span class="font-body-md text-body-md text-on-surface-variant block truncate">Tùy chỉnh nhóm chi tiêu, biểu tượng &amp; mức trần</span>
</div>
<div class="flex items-center ml-2 flex-shrink-0">
<span class="material-symbols-outlined text-outline-variant text-[22px] group-hover:text-primary transition-colors">chevron_right</span>
</div>
</a>
<!-- 4. Thẻ phân loại (Tags) -->
<a class="group relative flex items-center min-h-[64px] px-space-md py-3 rounded-xl bg-surface-container-lowest shadow-sm hover:bg-surface-container-low active:bg-surface-container transition-all" href="#">
<div class="w-11 h-11 rounded-xl bg-secondary-container flex items-center justify-center text-secondary mr-space-md flex-shrink-0 group-hover:scale-105 transition-transform">
<span class="material-symbols-outlined text-[24px]">sell</span>
</div>
<div class="flex-1 min-w-0">
<span class="font-label-lg text-label-lg text-on-surface block truncate">Thẻ phân loại (Tags)</span>
<span class="font-body-md text-body-md text-on-surface-variant block truncate">Gắn nhãn chuyến đi, sự kiện, dự án độc lập</span>
</div>
<div class="flex items-center ml-2 flex-shrink-0">
<span class="material-symbols-outlined text-outline-variant text-[22px] group-hover:text-primary transition-colors">chevron_right</span>
</div>
</a>
<!-- Divider Group -->
<div class="px-1 mt-space-md mb-1">
<h3 class="font-label-md text-label-md text-on-surface-variant uppercase tracking-wider">Kế hoạch &amp; Tự động hoá</h3>
</div>
<!-- 5. Giao dịch định kỳ (With Badge count) -->
<a class="group relative flex items-center min-h-[64px] px-space-md py-3 rounded-xl bg-surface-container-lowest shadow-sm hover:bg-surface-container-low active:bg-surface-container transition-all" href="#">
<div class="w-11 h-11 rounded-xl bg-tertiary-container/20 flex items-center justify-center text-tertiary mr-space-md flex-shrink-0 group-hover:scale-105 transition-transform">
<span class="material-symbols-outlined text-[24px]">update</span>
</div>
<div class="flex-1 min-w-0">
<div class="flex items-center gap-2">
<span class="font-label-lg text-label-lg text-on-surface block truncate">Giao dịch định kỳ</span>
</div>
<span class="font-body-md text-body-md text-on-surface-variant block truncate">Tiền điện, internet, thuê nhà tự động nhắc</span>
</div>
<div class="flex items-center gap-1.5 ml-2 flex-shrink-0">
<!-- Joyful Badge for pending items -->
<span class="inline-flex items-center justify-center px-2 py-0.5 rounded-full bg-error-container text-on-error-container font-label-sm text-label-sm font-semibold animate-pulse">
          2 cần xử lý
        </span>
<span class="material-symbols-outlined text-outline-variant text-[22px] group-hover:text-primary transition-colors">chevron_right</span>
</div>
</a>
<!-- 6. Mục tiêu tiết kiệm -->
<a class="group relative flex items-center min-h-[64px] px-space-md py-3 rounded-xl bg-surface-container-lowest shadow-sm hover:bg-surface-container-low active:bg-surface-container transition-all" href="#">
<div class="w-11 h-11 rounded-xl bg-secondary-fixed flex items-center justify-center text-primary-container mr-space-md flex-shrink-0 group-hover:scale-105 transition-transform">
<span class="material-symbols-outlined text-[24px]" style="font-variation-settings: 'FILL' 1;">savings</span>
</div>
<div class="flex-1 min-w-0">
<span class="font-label-lg text-label-lg text-on-surface block truncate">Mục tiêu tiết kiệm</span>
<span class="font-body-md text-body-md text-on-surface-variant block truncate">Quỹ khẩn cấp, mua sắm lớn, chuyến du lịch hè</span>
</div>
<div class="flex items-center ml-2 flex-shrink-0">
<span class="material-symbols-outlined text-outline-variant text-[22px] group-hover:text-primary transition-colors">chevron_right</span>
</div>
</a>
<!-- Divider Group -->
<div class="px-1 mt-space-md mb-1">
<h3 class="font-label-md text-label-md text-on-surface-variant uppercase tracking-wider">Hệ thống</h3>
</div>
<!-- 7. Cài đặt & Sao lưu -->
<a class="group relative flex items-center min-h-[64px] px-space-md py-3 rounded-xl bg-surface-container-lowest shadow-sm hover:bg-surface-container-low active:bg-surface-container transition-all" href="#">
<div class="w-11 h-11 rounded-xl bg-surface-container-highest flex items-center justify-center text-on-surface-variant mr-space-md flex-shrink-0 group-hover:scale-105 transition-transform">
<span class="material-symbols-outlined text-[24px]">settings</span>
</div>
<div class="flex-1 min-w-0">
<span class="font-label-lg text-label-lg text-on-surface block truncate">Cài đặt &amp; Sao lưu</span>
<span class="font-body-md text-body-md text-on-surface-variant block truncate">Đồng bộ Google Drive, bảo mật sinh trắc học</span>
</div>
<div class="flex items-center gap-1.5 ml-2 flex-shrink-0">
<span class="font-label-sm text-label-sm text-on-surface-variant">v2.4.1</span>
<span class="material-symbols-outlined text-outline-variant text-[22px] group-hover:text-primary transition-colors">chevron_right</span>
</div>
</a>
</section>
<!-- Inspiring Stewardship Note Card -->
<section class="mt-space-lg">
<div class="bg-secondary-container/60 rounded-xl p-space-md flex items-start gap-space-md">
<div class="w-9 h-9 rounded-full bg-primary-container text-on-primary flex items-center justify-center flex-shrink-0 mt-0.5">
<span class="material-symbols-outlined text-[18px]">spa</span>
</div>
<div class="flex-1 min-w-0">
<h4 class="font-label-lg text-label-lg text-on-secondary-fixed font-semibold">Tâm an vững tài chính</h4>
<p class="font-body-md text-body-md text-on-surface-variant mt-1 leading-relaxed">
          Mỗi khoản thu chi ghi lại rõ ràng hôm nay là một bước tiến thảnh thơi cho những ước mơ ngày mai.
        </p>
</div>
</div>
</section>
<!-- Footer Meta -->
<div class="mt-space-lg text-center pb-2">
<p class="font-label-sm text-label-sm text-on-surface-variant">
      Minh Bạch Finance • Phiên bản 2.4.1 (Build 108)
    </p>
<p class="font-label-sm text-label-sm text-outline-variant mt-0.5">
      Bảo mật dữ liệu chuẩn mã hóa AES-256
    </p>
</div>
</div>
<script>
  // Micro-interaction delight: subtle haptic-like click feel
  document.querySelectorAll('a[href="#"]').forEach(link => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      link.classList.add('scale-[0.98]');
      setTimeout(() => {
        link.classList.remove('scale-[0.98]');
      }, 150);
    });
  });
</script></main><nav class="fixed bottom-0 w-full z-50 pb-safe bg-surface/85 backdrop-blur-xl shadow-[0_-2px_12px_rgba(0,0,0,0.04)]" data-active-classes="text-primary font-semibold"><div class="h-16 px-space-xs flex items-center justify-around"><a class="flex flex-col items-center justify-center min-w-[56px] min-h-[48px] px-1 text-on-surface-variant hover:text-primary transition-colors" data-path="tong-quan" href="#"><span class="material-symbols-outlined text-[24px]">dashboard</span><span class="font-label-sm text-label-sm mt-0.5 tracking-tight">Tổng quan</span></a><a class="flex flex-col items-center justify-center min-w-[56px] min-h-[48px] px-1 text-on-surface-variant hover:text-primary transition-colors" data-path="giao-dich" href="#"><span class="material-symbols-outlined text-[24px]">receipt_long</span><span class="font-label-sm text-label-sm mt-0.5 tracking-tight">Giao dịch</span></a><a class="flex flex-col items-center justify-center min-w-[56px] min-h-[48px] px-1 text-on-surface-variant hover:text-primary transition-colors" data-path="bao-cao" href="#"><span class="material-symbols-outlined text-[24px]">insights</span><span class="font-label-sm text-label-sm mt-0.5 tracking-tight">Báo cáo</span></a><a class="flex flex-col items-center justify-center min-w-[56px] min-h-[48px] px-1 text-on-surface-variant hover:text-primary transition-colors" data-path="ngan-sach" href="#"><span class="material-symbols-outlined text-[24px]">account_balance</span><span class="font-label-sm text-label-sm mt-0.5 tracking-tight">Ngân sách</span></a><a class="flex flex-col items-center justify-center min-w-[56px] min-h-[48px] px-1 text-on-surface-variant hover:text-primary transition-colors" data-path="them" href="#"><span class="material-symbols-outlined text-[24px]">more_horiz</span><span class="font-label-sm text-label-sm mt-0.5 tracking-tight">Thêm</span></a></div></nav></body></html>

<!-- Danh sách ví (SCR-30) -->
<!DOCTYPE html>

<html lang="vi"><head><meta charset="utf-8"/><meta content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no, viewport-fit=cover" name="viewport"/><meta content="mobile_stack" name="shell-type"/><link href="https://fonts.googleapis.com" rel="preconnect"/><link crossorigin="" href="https://fonts.gstatic.com" rel="preconnect"/><link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&amp;display=swap" rel="stylesheet"/><link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:opsz,wght,FILL,GRAD@20..48,100..700,0..1,-50..200" rel="stylesheet"/>
<link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&amp;display=swap" rel="stylesheet"/><script src="https://cdn.tailwindcss.com"></script><script id="tailwind-config">tailwind.config = { darkMode: "class", theme: { extend: { colors: { "on-secondary-fixed": "#121e18", "surface-container": "#eceef0", "primary": "#005c55", "on-error": "#ffffff", "on-primary": "#ffffff", "surface-dim": "#d8dadc", "tertiary-fixed": "#cbe7f5", "on-surface": "#191c1e", "tertiary": "#3b5560", "on-error-container": "#93000a", "tertiary-fixed-dim": "#afcbd8", "primary-fixed-dim": "#80d5cb", "tertiary-container": "#536d79", "on-surface-variant": "#3e4947", "secondary-container": "#d8e6dc", "on-primary-container": "#a3faef", "surface-container-high": "#e6e8ea", "on-tertiary-fixed-variant": "#304a55", "outline-variant": "#bdc9c6", "on-primary-fixed-variant": "#00504a", "surface-tint": "#006a63", "secondary": "#54615a", "on-secondary-container": "#5a6760", "surface-container-low": "#f2f4f6", "background": "#f7f9fb", "secondary-fixed-dim": "#bccac0", "secondary-fixed": "#d8e6dc", "primary-container": "#0f766e", "surface-container-highest": "#e0e3e5", "on-primary-fixed": "#00201d", "on-tertiary-container": "#d2eefc", "surface": "#f7f9fb", "surface-bright": "#f7f9fb", "on-background": "#191c1e", "surface-variant": "#e0e3e5", "surface-container-lowest": "#ffffff", "inverse-primary": "#80d5cb", "primary-fixed": "#9cf2e8", "on-tertiary-fixed": "#021f29", "on-tertiary": "#ffffff", "error-container": "#ffdad6", "error": "#ba1a1a", "outline": "#6e7977", "on-secondary": "#ffffff", "on-secondary-fixed-variant": "#3d4a43", "inverse-on-surface": "#eff1f3", "inverse-surface": "#2d3133" }, borderRadius: { "DEFAULT": "0.25rem", "lg": "0.5rem", "xl": "0.75rem", "full": "9999px" }, spacing: { "margin-tablet": "1.5rem", "space-xl": "2rem", "space-sm": "0.5rem", "space-lg": "1.5rem", "space-md": "1rem", "space-xs": "0.25rem", "gutter": "1rem", "margin": "1rem" }, fontFamily: { "headline-md": ["Inter"], "label-sm": ["Inter"], "label-lg": ["Inter"], "headline-lg": ["Inter"], "display-currency": ["Inter"], "body-md": ["Inter"], "body-lg": ["Inter"], "headline-sm": ["Inter"], "display-currency-mobile": ["Inter"], "label-md": ["Inter"] }, fontSize: { "headline-md": ["22px", { "lineHeight": "28px", "letterSpacing": "0em", "fontWeight": "600" }], "label-sm": ["11px", { "lineHeight": "14px", "letterSpacing": "0.04em", "fontWeight": "500" }], "label-lg": ["14px", { "lineHeight": "20px", "letterSpacing": "0.02em", "fontWeight": "600" }], "headline-lg": ["28px", { "lineHeight": "36px", "letterSpacing": "-0.01em", "fontWeight": "600" }], "display-currency": ["36px", { "lineHeight": "44px", "letterSpacing": "-0.02em", "fontWeight": "700" }], "body-md": ["14px", { "lineHeight": "20px", "letterSpacing": "0.01em", "fontWeight": "400" }], "body-lg": ["16px", { "lineHeight": "24px", "letterSpacing": "0.01em", "fontWeight": "400" }], "headline-sm": ["18px", { "lineHeight": "24px", "letterSpacing": "0em", "fontWeight": "600" }], "display-currency-mobile": ["30px", { "lineHeight": "38px", "letterSpacing": "-0.01em", "fontWeight": "700" }], "label-md": ["12px", { "lineHeight": "16px", "letterSpacing": "0.04em", "fontWeight": "600" }] } } } };</script><style>@layer base{html,body{width:100%;margin:0;padding:0;min-height:100%;}body{overscroll-behavior-y:none;-webkit-tap-highlight-color:transparent;}.pb-safe{padding-bottom:env(safe-area-inset-bottom,0px);}.pt-safe{padding-top:env(safe-area-inset-top,0px);}}::-webkit-scrollbar{display:none;}</style><style>
    body {
      min-height: max(884px, 100dvh);
    }
  </style>
  </head><body class="bg-surface text-on-surface font-body-md text-body-md antialiased selection:bg-secondary-container"><header class="fixed top-0 w-full z-50 pt-safe bg-surface/80 backdrop-blur-xl shadow-[0_1px_8px_rgba(0,0,0,0.04)]"><div class="h-16 px-space-xs flex items-center justify-between"><div class="flex items-center gap-space-xs"><button aria-label="Quay lại" class="w-12 h-12 flex items-center justify-center rounded-full text-on-surface hover:bg-surface-container active:bg-surface-container-high transition-colors" onclick="history.back()"><span class="material-symbols-outlined text-[24px]">arrow_back</span></button><h1 class="font-headline-sm text-headline-sm text-on-surface tracking-tight font-semibold line-clamp-1">Scr 30 Ví</h1></div><div class="flex items-center gap-space-xs pr-space-sm"><button aria-label="Trợ giúp" class="w-11 h-11 flex items-center justify-center rounded-full text-on-surface-variant hover:bg-surface-container active:bg-surface-container-high transition-colors"><span class="material-symbols-outlined text-[22px]">help_outline</span></button><div class="w-8 h-8 rounded-full bg-primary flex items-center justify-center shadow-sm"><span class="material-symbols-outlined text-on-primary text-[18px]">person</span></div></div></div></header><main class="flex flex-col relative w-full pt-16 pb-safe bg-surface min-h-screen"><div class="flex flex-col w-full pb-8">
<!-- Content Container with padding -->
<div class="px-margin flex flex-col gap-space-lg pt-space-sm">
<!-- Top Card: Tổng số dư & Thao tác nhanh -->
<div class="relative overflow-hidden rounded-xl bg-gradient-to-br from-primary via-primary-container to-teal-900 text-on-primary p-space-lg shadow-md">
<!-- Decorative Organic Radial Glow -->
<div class="absolute -right-10 -bottom-10 w-44 h-44 rounded-full bg-primary-fixed/15 blur-2xl pointer-events-none"></div>
<div class="absolute left-1/4 -top-8 w-28 h-28 rounded-full bg-secondary-container/20 blur-xl pointer-events-none"></div>
<div class="relative z-10 flex flex-col gap-space-md">
<div class="flex items-center justify-between">
<div class="flex items-center gap-space-xs">
<span class="font-label-md text-label-md tracking-wider uppercase text-on-primary-container font-medium">Tổng tài sản khả dụng</span>
<button aria-label="Ẩn hiện số dư" class="w-8 h-8 rounded-full flex items-center justify-center text-on-primary-container hover:bg-white/10 active:scale-95 transition-all" id="toggle-balance-btn">
<span class="material-symbols-outlined text-[18px]" id="eye-icon">visibility</span>
</button>
</div>
<span class="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/15 backdrop-blur-md text-on-primary font-label-sm text-label-sm">
<span class="w-1.5 h-1.5 rounded-full bg-primary-fixed-dim animate-pulse"></span>
            3 ví hoạt động
          </span>
</div>
<div>
<div class="flex items-baseline gap-1">
<h2 class="font-display-currency-mobile text-display-currency-mobile tracking-tight font-bold text-on-primary select-none" id="total-balance">
              33.600.000
            </h2>
<span class="font-headline-sm text-headline-sm text-primary-fixed font-semibold">₫</span>
</div>
<p class="font-label-sm text-label-sm text-on-primary-container/85 mt-0.5 flex items-center gap-1">
<span class="material-symbols-outlined text-[14px]">verified_user</span>
            Cập nhật tức thì theo biến động
          </p>
</div>
<!-- Quick actions inside hero card -->
<div class="grid grid-cols-2 gap-space-sm pt-space-xs">
<button class="h-12 px-space-md rounded-lg bg-white text-primary font-label-lg text-label-lg flex items-center justify-center gap-space-xs shadow-sm active:scale-[0.98] transition-transform font-semibold">
<span class="material-symbols-outlined text-[20px]">swap_horiz</span>
<span>Chuyển tiền</span>
</button>
<button class="h-12 px-space-md rounded-lg bg-white/15 hover:bg-white/20 active:scale-[0.98] backdrop-blur-md text-on-primary font-label-lg text-label-lg flex items-center justify-center gap-space-xs transition-all font-semibold">
<span class="material-symbols-outlined text-[20px]">add</span>
<span>Thêm ví mới</span>
</button>
</div>
</div>
</div>
<!-- Section Header & Filter/Stats -->
<div class="flex items-center justify-between">
<div class="flex items-center gap-space-xs">
<h3 class="font-headline-sm text-headline-sm text-on-surface font-semibold tracking-tight">Danh sách tài khoản</h3>
<span class="px-2 py-0.5 rounded-full bg-secondary-container text-on-secondary-container font-label-sm text-label-sm">3</span>
</div>
<button class="h-10 px-space-sm flex items-center gap-1 text-primary font-label-md text-label-md active:opacity-70 transition-opacity">
<span class="material-symbols-outlined text-[18px]">tune</span>
<span>Sắp xếp</span>
</button>
</div>
<!-- Wallet Cards List -->
<div class="flex flex-col gap-space-md">
<!-- 1. Tiền mặt (Default Wallet) -->
<div class="wallet-card group relative bg-surface-container-lowest rounded-xl p-space-md shadow-sm transition-all duration-200 active:scale-[0.99] cursor-pointer">
<div class="flex items-start justify-between gap-space-sm">
<div class="flex items-center gap-space-md">
<div class="w-12 h-12 rounded-full bg-secondary-container flex items-center justify-center text-on-secondary-fixed shrink-0 shadow-sm">
<span class="material-symbols-outlined text-[24px]">payments</span>
</div>
<div class="flex flex-col min-w-0">
<div class="flex items-center gap-1.5">
<span class="font-headline-sm text-headline-sm text-on-surface font-semibold truncate">Tiền mặt</span>
<!-- Star badge for default wallet -->
<span class="flex items-center justify-center text-amber-500" title="Ví mặc định">
<span class="material-symbols-outlined text-[18px]" style="font-variation-settings: 'FILL' 1;">star</span>
</span>
</div>
<div class="flex items-center gap-1 mt-0.5">
<span class="inline-flex items-center px-1.5 py-0.5 rounded bg-secondary-container text-on-secondary-container font-label-sm text-label-sm">
                  Ví mặc định
                </span>
<span class="text-on-surface-variant font-label-sm text-label-sm">• Chi tiêu hằng ngày</span>
</div>
</div>
</div>
<button aria-label="Tùy chọn ví Tiền mặt" class="w-10 h-10 -mr-1 flex items-center justify-center rounded-full text-on-surface-variant hover:bg-surface-container transition-colors">
<span class="material-symbols-outlined text-[20px]">more_vert</span>
</button>
</div>
<!-- Divider with subtle tint -->
<div class="my-space-md h-px bg-surface-container"></div>
<div class="flex items-center justify-between">
<span class="font-label-md text-label-md text-on-surface-variant">Số dư hiện có</span>
<div class="flex items-baseline gap-0.5">
<span class="font-headline-md text-headline-md font-bold text-on-surface tabular-nums">500.000</span>
<span class="font-label-lg text-label-lg font-semibold text-on-surface-variant">₫</span>
</div>
</div>
</div>
<!-- 2. Vietcombank -->
<div class="wallet-card group relative bg-surface-container-lowest rounded-xl p-space-md shadow-sm transition-all duration-200 active:scale-[0.99] cursor-pointer">
<div class="flex items-start justify-between gap-space-sm">
<div class="flex items-center gap-space-md">
<div class="w-12 h-12 rounded-full bg-primary-container/15 flex items-center justify-center text-primary-container shrink-0 shadow-sm">
<span class="material-symbols-outlined text-[24px]">account_balance</span>
</div>
<div class="flex flex-col min-w-0">
<div class="flex items-center gap-1.5">
<span class="font-headline-sm text-headline-sm text-on-surface font-semibold truncate">Vietcombank</span>
<span class="material-symbols-outlined text-[16px] text-primary" title="Đã xác thực">verified</span>
</div>
<div class="flex items-center gap-1.5 mt-0.5">
<span class="font-label-sm text-label-sm text-on-surface-variant tracking-wider font-mono">****89</span>
<span class="w-1 h-1 rounded-full bg-outline-variant"></span>
<span class="font-label-sm text-label-sm text-primary font-medium">Đang liên kết</span>
</div>
</div>
</div>
<button aria-label="Tùy chọn Vietcombank" class="w-10 h-10 -mr-1 flex items-center justify-center rounded-full text-on-surface-variant hover:bg-surface-container transition-colors">
<span class="material-symbols-outlined text-[20px]">more_vert</span>
</button>
</div>
<div class="my-space-md h-px bg-surface-container"></div>
<div class="flex items-center justify-between">
<span class="font-label-md text-label-md text-on-surface-variant">Số dư khả dụng</span>
<div class="flex items-baseline gap-0.5">
<span class="font-headline-md text-headline-md font-bold text-on-surface tabular-nums">32.800.000</span>
<span class="font-label-lg text-label-lg font-semibold text-on-surface-variant">₫</span>
</div>
</div>
</div>
<!-- 3. Ví MoMo -->
<div class="wallet-card group relative bg-surface-container-lowest rounded-xl p-space-md shadow-sm transition-all duration-200 active:scale-[0.99] cursor-pointer">
<div class="flex items-start justify-between gap-space-sm">
<div class="flex items-center gap-space-md">
<div class="w-12 h-12 rounded-full bg-pink-50 flex items-center justify-center text-pink-700 shrink-0 shadow-sm">
<span class="material-symbols-outlined text-[24px]">account_balance_wallet</span>
</div>
<div class="flex flex-col min-w-0">
<div class="flex items-center gap-1.5">
<span class="font-headline-sm text-headline-sm text-on-surface font-semibold truncate">Ví MoMo</span>
<span class="inline-flex items-center px-1.5 py-0.5 rounded bg-pink-100 text-pink-800 font-label-sm text-label-sm font-semibold">
                  E-Wallet
                </span>
</div>
<div class="flex items-center gap-1.5 mt-0.5">
<span class="font-label-sm text-label-sm text-on-surface-variant">SĐT: 098****234</span>
</div>
</div>
</div>
<button aria-label="Tùy chọn ví MoMo" class="w-10 h-10 -mr-1 flex items-center justify-center rounded-full text-on-surface-variant hover:bg-surface-container transition-colors">
<span class="material-symbols-outlined text-[20px]">more_vert</span>
</button>
</div>
<div class="my-space-md h-px bg-surface-container"></div>
<div class="flex items-center justify-between">
<span class="font-label-md text-label-md text-on-surface-variant">Số dư tài khoản</span>
<div class="flex items-baseline gap-0.5">
<span class="font-headline-md text-headline-md font-bold text-on-surface tabular-nums">300.000</span>
<span class="font-label-lg text-label-lg font-semibold text-on-surface-variant">₫</span>
</div>
</div>
</div>
</div>
<!-- Mini Banner / Educational Tip for Human Delight -->
<div class="rounded-xl bg-secondary-container/60 p-space-md flex items-center gap-space-md shadow-sm">
<div class="w-10 h-10 rounded-full bg-surface-container-lowest flex items-center justify-center text-primary shrink-0 shadow-sm">
<span class="material-symbols-outlined text-[20px]">tips_and_updates</span>
</div>
<div class="flex flex-col flex-1 min-w-0">
<h4 class="font-label-lg text-label-lg text-on-secondary-fixed font-semibold">Bảo toàn dòng tiền</h4>
<p class="font-body-md text-body-md text-on-secondary-container line-clamp-2">
          Đặt hạn mức chi cho từng ví để không vượt ngân sách tháng này bạn nhé!
        </p>
</div>
</div>
<!-- Floating / Secondary Action CTA Section -->
<div class="flex flex-col gap-space-xs pt-space-xs">
<button class="w-full h-12 rounded-lg bg-primary hover:bg-primary-container active:scale-[0.99] text-on-primary font-label-lg text-label-lg font-semibold flex items-center justify-center gap-space-xs shadow-md transition-all">
<span class="material-symbols-outlined text-[22px]">add_circle</span>
<span>+ Thêm ví mới</span>
</button>
<button class="w-full h-12 rounded-lg bg-surface-container-low hover:bg-surface-container active:scale-[0.99] text-primary font-label-lg text-label-lg font-semibold flex items-center justify-center gap-space-xs transition-all">
<span class="material-symbols-outlined text-[20px]">sync_alt</span>
<span>Chuyển tiền giữa các ví</span>
</button>
</div>
</div>
</div>
<script>
  (function() {
    const toggleBtn = document.getElementById('toggle-balance-btn');
    const eyeIcon = document.getElementById('eye-icon');
    const totalBalance = document.getElementById('total-balance');
    let isHidden = false;
    const originalText = '33.600.000';

    if (toggleBtn && eyeIcon && totalBalance) {
      toggleBtn.addEventListener('click', function() {
        isHidden = !isHidden;
        if (isHidden) {
          totalBalance.textContent = '••••••••';
          eyeIcon.textContent = 'visibility_off';
        } else {
          totalBalance.textContent = originalText;
          eyeIcon.textContent = 'visibility';
        }
      });
    }
  })();
</script></main></body></html>

<!-- Chuyển tiền (SCR-33) -->
<!DOCTYPE html>

<html lang="vi"><head><meta charset="utf-8"/><meta content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no, viewport-fit=cover" name="viewport"/><meta content="mobile_stack" name="shell-type"/><link href="https://fonts.googleapis.com" rel="preconnect"/><link crossorigin="" href="https://fonts.gstatic.com" rel="preconnect"/><link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&amp;display=swap" rel="stylesheet"/><link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:opsz,wght,FILL,GRAD@20..48,100..700,0..1,-50..200" rel="stylesheet"/>
<link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&amp;display=swap" rel="stylesheet"/><script src="https://cdn.tailwindcss.com"></script><script id="tailwind-config">tailwind.config = { darkMode: "class", theme: { extend: { colors: { "on-secondary-fixed": "#121e18", "surface-container": "#eceef0", "primary": "#005c55", "on-error": "#ffffff", "on-primary": "#ffffff", "surface-dim": "#d8dadc", "tertiary-fixed": "#cbe7f5", "on-surface": "#191c1e", "tertiary": "#3b5560", "on-error-container": "#93000a", "tertiary-fixed-dim": "#afcbd8", "primary-fixed-dim": "#80d5cb", "tertiary-container": "#536d79", "on-surface-variant": "#3e4947", "secondary-container": "#d8e6dc", "on-primary-container": "#a3faef", "surface-container-high": "#e6e8ea", "on-tertiary-fixed-variant": "#304a55", "outline-variant": "#bdc9c6", "on-primary-fixed-variant": "#00504a", "surface-tint": "#006a63", "secondary": "#54615a", "on-secondary-container": "#5a6760", "surface-container-low": "#f2f4f6", "background": "#f7f9fb", "secondary-fixed-dim": "#bccac0", "secondary-fixed": "#d8e6dc", "primary-container": "#0f766e", "surface-container-highest": "#e0e3e5", "on-primary-fixed": "#00201d", "on-tertiary-container": "#d2eefc", "surface": "#f7f9fb", "surface-bright": "#f7f9fb", "on-background": "#191c1e", "surface-variant": "#e0e3e5", "surface-container-lowest": "#ffffff", "inverse-primary": "#80d5cb", "primary-fixed": "#9cf2e8", "on-tertiary-fixed": "#021f29", "on-tertiary": "#ffffff", "error-container": "#ffdad6", "error": "#ba1a1a", "outline": "#6e7977", "on-secondary": "#ffffff", "on-secondary-fixed-variant": "#3d4a43", "inverse-on-surface": "#eff1f3", "inverse-surface": "#2d3133" }, borderRadius: { "DEFAULT": "0.25rem", "lg": "0.5rem", "xl": "0.75rem", "full": "9999px" }, spacing: { "margin-tablet": "1.5rem", "space-xl": "2rem", "space-sm": "0.5rem", "space-lg": "1.5rem", "space-md": "1rem", "space-xs": "0.25rem", "gutter": "1rem", "margin": "1rem" }, fontFamily: { "headline-md": ["Inter"], "label-sm": ["Inter"], "label-lg": ["Inter"], "headline-lg": ["Inter"], "display-currency": ["Inter"], "body-md": ["Inter"], "body-lg": ["Inter"], "headline-sm": ["Inter"], "display-currency-mobile": ["Inter"], "label-md": ["Inter"] }, fontSize: { "headline-md": ["22px", { "lineHeight": "28px", "letterSpacing": "0em", "fontWeight": "600" }], "label-sm": ["11px", { "lineHeight": "14px", "letterSpacing": "0.04em", "fontWeight": "500" }], "label-lg": ["14px", { "lineHeight": "20px", "letterSpacing": "0.02em", "fontWeight": "600" }], "headline-lg": ["28px", { "lineHeight": "36px", "letterSpacing": "-0.01em", "fontWeight": "600" }], "display-currency": ["36px", { "lineHeight": "44px", "letterSpacing": "-0.02em", "fontWeight": "700" }], "body-md": ["14px", { "lineHeight": "20px", "letterSpacing": "0.01em", "fontWeight": "400" }], "body-lg": ["16px", { "lineHeight": "24px", "letterSpacing": "0.01em", "fontWeight": "400" }], "headline-sm": ["18px", { "lineHeight": "24px", "letterSpacing": "0em", "fontWeight": "600" }], "display-currency-mobile": ["30px", { "lineHeight": "38px", "letterSpacing": "-0.01em", "fontWeight": "700" }], "label-md": ["12px", { "lineHeight": "16px", "letterSpacing": "0.04em", "fontWeight": "600" }] } } } };</script><style>@layer base{html,body{width:100%;margin:0;padding:0;min-height:100%;}body{overscroll-behavior-y:none;-webkit-tap-highlight-color:transparent;}.pb-safe{padding-bottom:env(safe-area-inset-bottom,0px);}.pt-safe{padding-top:env(safe-area-inset-top,0px);}}::-webkit-scrollbar{display:none;}</style><style>
    body {
      min-height: max(884px, 100dvh);
    }
  </style>
  </head><body class="bg-surface text-on-surface font-body-md text-body-md antialiased selection:bg-secondary-container"><header class="fixed top-0 w-full z-50 pt-safe bg-surface/80 backdrop-blur-xl shadow-[0_1px_8px_rgba(0,0,0,0.04)]"><div class="h-16 px-space-xs flex items-center justify-between"><div class="flex items-center gap-space-xs"><button aria-label="Quay lại" class="w-12 h-12 flex items-center justify-center rounded-full text-on-surface hover:bg-surface-container active:bg-surface-container-high transition-colors" onclick="history.back()"><span class="material-symbols-outlined text-[24px]">arrow_back</span></button><h1 class="font-headline-sm text-headline-sm text-on-surface tracking-tight font-semibold line-clamp-1">Scr 33 Chuyển Tiền</h1></div><div class="flex items-center gap-space-xs pr-space-sm"><button aria-label="Trợ giúp" class="w-11 h-11 flex items-center justify-center rounded-full text-on-surface-variant hover:bg-surface-container active:bg-surface-container-high transition-colors"><span class="material-symbols-outlined text-[22px]">help_outline</span></button><div class="w-8 h-8 rounded-full bg-primary flex items-center justify-center shadow-sm"><span class="material-symbols-outlined text-on-primary text-[18px]">person</span></div></div></div></header><main class="flex flex-col relative w-full pt-16 pb-safe bg-surface min-h-screen"><div class="flex flex-col w-full pb-8">
<div class="px-margin flex flex-col gap-space-md">
<!-- Information Toast/Pill -->
<div class="flex items-center gap-space-sm bg-tertiary-fixed text-on-tertiary-fixed-variant px-space-md py-space-sm rounded-xl mt-space-sm">
<span class="material-symbols-outlined text-[20px] text-tertiary" style="font-variation-settings: 'FILL' 1;">info</span>
<p class="font-label-md text-label-md leading-tight">
        Giao dịch điều chuyển nội bộ <span class="font-semibold text-tertiary">không tính vào tổng thu/chi</span> trong báo cáo tháng.
      </p>
</div>
<!-- Interactive Transfer Wallet Flow Bento Card -->
<div class="relative bg-surface-container-lowest rounded-xl shadow-sm p-space-md flex flex-col gap-space-md overflow-hidden">
<!-- Ambient decorative gradient mesh -->
<div class="absolute -top-12 -right-12 w-32 h-32 bg-tertiary-fixed/30 rounded-full blur-2xl pointer-events-none"></div>
<!-- Source Account (From) -->
<div class="relative flex items-center justify-between p-space-sm rounded-lg bg-surface-container-low hover:bg-surface-container transition-colors min-h-[56px] cursor-pointer" id="source-wallet-btn">
<div class="flex items-center gap-space-sm min-w-0">
<div class="w-11 h-11 rounded-full bg-primary-container text-on-primary-container flex items-center justify-center shrink-0 shadow-sm">
<span class="material-symbols-outlined text-[22px]">account_balance</span>
</div>
<div class="flex flex-col min-w-0">
<div class="flex items-center gap-1">
<span class="font-label-sm text-label-sm text-tertiary uppercase tracking-wider">Từ tài khoản</span>
<span class="material-symbols-outlined text-[14px] text-tertiary">expand_more</span>
</div>
<span class="font-body-md text-body-md font-semibold text-on-surface truncate" id="source-name">Vietcombank Visa</span>
<span class="font-label-md text-label-md text-on-surface-variant" id="source-balance">Khả dụng: 32.800.000 ₫</span>
</div>
</div>
<span class="material-symbols-outlined text-outline-variant text-[20px]">chevron_right</span>
</div>
<!-- Swap Button Overlap Connector -->
<div class="relative flex items-center justify-center -my-2.5 z-10">
<div class="w-full h-px bg-surface-container-high absolute"></div>
<button aria-label="Đổi chiều chuyển tiền" class="relative w-12 h-12 rounded-full bg-tertiary text-on-tertiary flex items-center justify-center shadow-md active:scale-90 hover:bg-on-tertiary-fixed-variant transition-all focus:outline-none focus:ring-2 focus:ring-tertiary" id="swap-accounts-btn" type="button">
<span class="material-symbols-outlined text-[22px] transition-transform duration-300" id="swap-icon">swap_vert</span>
</button>
</div>
<!-- Destination Account (To) -->
<div class="relative flex items-center justify-between p-space-sm rounded-lg bg-surface-container-low hover:bg-surface-container transition-colors min-h-[56px] cursor-pointer" id="dest-wallet-btn">
<div class="flex items-center gap-space-sm min-w-0">
<div class="w-11 h-11 rounded-full bg-secondary-container text-on-secondary-container flex items-center justify-center shrink-0 shadow-sm">
<span class="material-symbols-outlined text-[22px]">account_balance_wallet</span>
</div>
<div class="flex flex-col min-w-0">
<div class="flex items-center gap-1">
<span class="font-label-sm text-label-sm text-tertiary uppercase tracking-wider">Đến tài khoản</span>
<span class="material-symbols-outlined text-[14px] text-tertiary">expand_more</span>
</div>
<span class="font-body-md text-body-md font-semibold text-on-surface truncate" id="dest-name">Ví MoMo</span>
<span class="font-label-md text-label-md text-on-surface-variant" id="dest-balance">Hiện có: 300.000 ₫</span>
</div>
</div>
<span class="material-symbols-outlined text-outline-variant text-[20px]">chevron_right</span>
</div>
</div>
<!-- Amount Hero Input Container -->
<div class="bg-surface-container-lowest rounded-xl shadow-sm p-space-md flex flex-col items-center gap-space-xs">
<div class="flex items-center gap-space-xs text-on-surface-variant font-label-md text-label-md">
<span>Số tiền cần chuyển</span>
<span class="material-symbols-outlined text-[16px] text-tertiary">paid</span>
</div>
<!-- Live Editable Amount Display -->
<div class="w-full flex items-center justify-center relative py-space-xs">
<input aria-label="Nhập số tiền giao dịch" class="w-full text-center bg-transparent font-display-currency-mobile text-display-currency-mobile font-bold text-on-surface focus:outline-none tracking-tight selection:bg-secondary-container" id="amount-input" inputmode="numeric" placeholder="0" type="text" value="500.000"/>
<span class="font-headline-sm text-headline-sm text-on-surface-variant ml-1 font-semibold">₫</span>
</div>
<!-- Quick Preset Suggestions Chips -->
<div class="flex items-center gap-space-xs w-full overflow-x-auto pt-space-xs pb-1 scrollbar-none justify-center">
<button class="preset-chip px-space-sm py-1 rounded-full bg-surface-container font-label-md text-label-md text-on-surface hover:bg-secondary-container active:bg-secondary-container transition-colors min-h-[36px]" data-value="200.000" type="button">+200k</button>
<button class="preset-chip px-space-sm py-1 rounded-full bg-surface-container font-label-md text-label-md text-on-surface hover:bg-secondary-container active:bg-secondary-container transition-colors min-h-[36px]" data-value="500.000" type="button">+500k</button>
<button class="preset-chip px-space-sm py-1 rounded-full bg-surface-container font-label-md text-label-md text-on-surface hover:bg-secondary-container active:bg-secondary-container transition-colors min-h-[36px]" data-value="1.000.000" type="button">+1.000k</button>
<button class="preset-chip px-space-sm py-1 rounded-full bg-surface-container font-label-md text-label-md text-tertiary font-semibold hover:bg-secondary-container active:bg-secondary-container transition-colors min-h-[36px]" data-value="all" type="button">Toàn bộ</button>
</div>
</div>
<!-- Date Selection Pills -->
<div class="bg-surface-container-lowest rounded-xl shadow-sm p-space-md flex flex-col gap-space-sm">
<span class="font-label-md text-label-md font-semibold text-on-surface-variant flex items-center gap-1.5">
<span class="material-symbols-outlined text-[18px] text-tertiary">calendar_today</span>
        Ngày thực hiện
      </span>
<div class="grid grid-cols-3 gap-space-sm">
<button class="date-pill flex items-center justify-center gap-1 min-h-[48px] rounded-lg bg-primary-container text-on-primary font-label-lg text-label-lg font-semibold shadow-sm transition-all" data-date="today" type="button">
<span class="material-symbols-outlined text-[16px]">check</span>
          Hôm nay
        </button>
<button class="date-pill flex items-center justify-center min-h-[48px] rounded-lg bg-surface-container-low text-on-surface-variant font-label-lg text-label-lg font-medium hover:bg-surface-container active:scale-95 transition-all" data-date="yesterday" type="button">
          Hôm qua
        </button>
<button class="date-pill flex items-center justify-center gap-1 min-h-[48px] rounded-lg bg-surface-container-low text-on-surface-variant font-label-lg text-label-lg font-medium hover:bg-surface-container active:scale-95 transition-all" data-date="custom" type="button">
<span class="material-symbols-outlined text-[16px]">event</span>
          Chọn ngày
        </button>
</div>
</div>
<!-- Note & Meta Fields -->
<div class="bg-surface-container-lowest rounded-xl shadow-sm p-space-md flex flex-col gap-space-sm">
<div class="flex items-center justify-between">
<label class="font-label-md text-label-md font-semibold text-on-surface-variant flex items-center gap-1.5" for="note-input">
<span class="material-symbols-outlined text-[18px] text-tertiary">edit_note</span>
          Ghi chú
        </label>
<span class="font-label-sm text-label-sm text-outline" id="char-counter">37/100</span>
</div>
<div class="relative w-full">
<input class="w-full bg-surface-container-low text-on-surface font-body-md text-body-md rounded-lg px-space-md py-space-sm min-h-[52px] focus:outline-none focus:bg-surface-container transition-colors placeholder:text-outline" id="note-input" maxlength="100" placeholder="Nhập ghi chú giao dịch..." type="text" value="Nạp tiền vào ví MoMo mua vé xem phim"/>
</div>
<!-- Quick Note Tags -->
<div class="flex items-center gap-1.5 overflow-x-auto pt-1 scrollbar-none">
<button class="quick-note text-label-sm font-label-sm bg-surface-container-high text-on-surface-variant px-space-sm py-1 rounded-full whitespace-nowrap active:bg-secondary-container transition-colors" type="button">Tiết kiệm</button>
<button class="quick-note text-label-sm font-label-sm bg-surface-container-high text-on-surface-variant px-space-sm py-1 rounded-full whitespace-nowrap active:bg-secondary-container transition-colors" type="button">Nạp ví ăn trưa</button>
<button class="quick-note text-label-sm font-label-sm bg-surface-container-high text-on-surface-variant px-space-sm py-1 rounded-full whitespace-nowrap active:bg-secondary-container transition-colors" type="button">Thanh toán thẻ</button>
</div>
</div>
<!-- Fee / Transparency Summary Bento Item -->
<div class="bg-surface-container-low rounded-xl p-space-md flex items-center justify-between">
<div class="flex items-center gap-space-sm">
<div class="w-8 h-8 rounded-full bg-secondary-container text-on-secondary-container flex items-center justify-center">
<span class="material-symbols-outlined text-[18px]">verified</span>
</div>
<div class="flex flex-col">
<span class="font-label-md text-label-md font-medium text-on-surface">Phí giao dịch nội bộ</span>
<span class="font-label-sm text-label-sm text-on-surface-variant">Minh Bạch Finance hoàn toàn miễn phí</span>
</div>
</div>
<span class="font-label-lg text-label-lg font-bold text-primary">0 ₫</span>
</div>
<!-- Action Section with Big Transfer Button -->
<div class="flex flex-col gap-space-xs mt-space-sm">
<button class="w-full min-h-[56px] bg-primary text-on-primary font-headline-sm text-headline-sm font-semibold rounded-xl flex items-center justify-center gap-space-sm shadow-md active:scale-[0.98] transition-all hover:bg-primary-container focus:outline-none" id="submit-transfer-btn" type="button">
<span class="material-symbols-outlined text-[24px]">send</span>
<span>Chuyển tiền</span>
</button>
<p class="font-label-sm text-label-sm text-center text-outline mt-1">
        Bấm xác nhận để cập nhật đồng bộ các ví tài khoản.
      </p>
</div>
</div>
</div>
<script>
  (function () {
    const swapBtn = document.getElementById('swap-accounts-btn');
    const swapIcon = document.getElementById('swap-icon');
    const sourceName = document.getElementById('source-name');
    const sourceBalance = document.getElementById('source-balance');
    const destName = document.getElementById('dest-name');
    const destBalance = document.getElementById('dest-balance');
    const amountInput = document.getElementById('amount-input');
    const noteInput = document.getElementById('note-input');
    const charCounter = document.getElementById('char-counter');
    const presetChips = document.querySelectorAll('.preset-chip');
    const datePills = document.querySelectorAll('.date-pill');
    const quickNotes = document.querySelectorAll('.quick-note');
    const submitBtn = document.getElementById('submit-transfer-btn');

    let rotationAngle = 0;

    // Swap Accounts Interactive Logic
    if (swapBtn) {
      swapBtn.addEventListener('click', function () {
        rotationAngle += 180;
        swapIcon.style.transform = `rotate(${rotationAngle}deg)`;

        const tempName = sourceName.textContent;
        const tempBal = sourceBalance.textContent;

        sourceName.textContent = destName.textContent;
        sourceBalance.textContent = destBalance.textContent.replace('Hiện có', 'Khả dụng');

        destName.textContent = tempName;
        destBalance.textContent = tempBal.replace('Khả dụng', 'Hiện có');
      });
    }

    // Number Formatting for Vietnamese Đồng Input
    if (amountInput) {
      amountInput.addEventListener('input', function (e) {
        let rawVal = e.target.value.replace(/\D/g, '');
        if (!rawVal) {
          e.target.value = '';
          return;
        }
        e.target.value = new Intl.NumberFormat('vi-VN').format(parseInt(rawVal, 10));
      });
    }

    // Presets
    presetChips.forEach(chip => {
      chip.addEventListener('click', function () {
        const val = this.getAttribute('data-value');
        if (val === 'all') {
          amountInput.value = '32.800.000';
        } else {
          amountInput.value = val;
        }
      });
    });

    // Date Picker Selector
    datePills.forEach(pill => {
      pill.addEventListener('click', function () {
        datePills.forEach(p => {
          p.className = 'date-pill flex items-center justify-center min-h-[48px] rounded-lg bg-surface-container-low text-on-surface-variant font-label-lg text-label-lg font-medium hover:bg-surface-container active:scale-95 transition-all';
        });
        this.className = 'date-pill flex items-center justify-center gap-1 min-h-[48px] rounded-lg bg-primary-container text-on-primary font-label-lg text-label-lg font-semibold shadow-sm transition-all';
      });
    });

    // Note input character count & quick notes
    if (noteInput && charCounter) {
      noteInput.addEventListener('input', function () {
        charCounter.textContent = `${this.value.length}/100`;
      });
    }

    quickNotes.forEach(btn => {
      btn.addEventListener('click', function () {
        if (noteInput) {
          noteInput.value = this.textContent;
          charCounter.textContent = `${noteInput.value.length}/100`;
        }
      });
    });

    // Submit Animation Simulation
    if (submitBtn) {
      submitBtn.addEventListener('click', function () {
        const originalText = this.innerHTML;
        this.innerHTML = `
          <span class="material-symbols-outlined animate-spin text-[24px]">progress_activity</span>
          <span>Đang chuyển khoản...</span>
        `;
        this.disabled = true;
        this.classList.add('opacity-80');

        setTimeout(() => {
          this.innerHTML = `
            <span class="material-symbols-outlined text-[24px]">check_circle</span>
            <span>Chuyển thành công!</span>
          `;
          this.classList.remove('bg-primary');
          this.classList.add('bg-tertiary-container', 'text-on-tertiary-container');
        }, 800);
      });
    }
  })();
</script></main></body></html>

<!-- Giao dịch định kỳ (SCR-60) -->
<!DOCTYPE html>

<html lang="vi"><head><meta charset="utf-8"/><meta content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no, viewport-fit=cover" name="viewport"/><meta content="mobile_stack" name="shell-type"/><link href="https://fonts.googleapis.com" rel="preconnect"/><link crossorigin="" href="https://fonts.gstatic.com" rel="preconnect"/><link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&amp;display=swap" rel="stylesheet"/><link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:opsz,wght,FILL,GRAD@20..48,100..700,0..1,-50..200" rel="stylesheet"/>
<link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&amp;display=swap" rel="stylesheet"/><script src="https://cdn.tailwindcss.com"></script><script id="tailwind-config">tailwind.config = { darkMode: "class", theme: { extend: { colors: { "on-secondary-fixed": "#121e18", "surface-container": "#eceef0", "primary": "#005c55", "on-error": "#ffffff", "on-primary": "#ffffff", "surface-dim": "#d8dadc", "tertiary-fixed": "#cbe7f5", "on-surface": "#191c1e", "tertiary": "#3b5560", "on-error-container": "#93000a", "tertiary-fixed-dim": "#afcbd8", "primary-fixed-dim": "#80d5cb", "tertiary-container": "#536d79", "on-surface-variant": "#3e4947", "secondary-container": "#d8e6dc", "on-primary-container": "#a3faef", "surface-container-high": "#e6e8ea", "on-tertiary-fixed-variant": "#304a55", "outline-variant": "#bdc9c6", "on-primary-fixed-variant": "#00504a", "surface-tint": "#006a63", "secondary": "#54615a", "on-secondary-container": "#5a6760", "surface-container-low": "#f2f4f6", "background": "#f7f9fb", "secondary-fixed-dim": "#bccac0", "secondary-fixed": "#d8e6dc", "primary-container": "#0f766e", "surface-container-highest": "#e0e3e5", "on-primary-fixed": "#00201d", "on-tertiary-container": "#d2eefc", "surface": "#f7f9fb", "surface-bright": "#f7f9fb", "on-background": "#191c1e", "surface-variant": "#e0e3e5", "surface-container-lowest": "#ffffff", "inverse-primary": "#80d5cb", "primary-fixed": "#9cf2e8", "on-tertiary-fixed": "#021f29", "on-tertiary": "#ffffff", "error-container": "#ffdad6", "error": "#ba1a1a", "outline": "#6e7977", "on-secondary": "#ffffff", "on-secondary-fixed-variant": "#3d4a43", "inverse-on-surface": "#eff1f3", "inverse-surface": "#2d3133" }, borderRadius: { "DEFAULT": "0.25rem", "lg": "0.5rem", "xl": "0.75rem", "full": "9999px" }, spacing: { "margin-tablet": "1.5rem", "space-xl": "2rem", "space-sm": "0.5rem", "space-lg": "1.5rem", "space-md": "1rem", "space-xs": "0.25rem", "gutter": "1rem", "margin": "1rem" }, fontFamily: { "headline-md": ["Inter"], "label-sm": ["Inter"], "label-lg": ["Inter"], "headline-lg": ["Inter"], "display-currency": ["Inter"], "body-md": ["Inter"], "body-lg": ["Inter"], "headline-sm": ["Inter"], "display-currency-mobile": ["Inter"], "label-md": ["Inter"] }, fontSize: { "headline-md": ["22px", { "lineHeight": "28px", "letterSpacing": "0em", "fontWeight": "600" }], "label-sm": ["11px", { "lineHeight": "14px", "letterSpacing": "0.04em", "fontWeight": "500" }], "label-lg": ["14px", { "lineHeight": "20px", "letterSpacing": "0.02em", "fontWeight": "600" }], "headline-lg": ["28px", { "lineHeight": "36px", "letterSpacing": "-0.01em", "fontWeight": "600" }], "display-currency": ["36px", { "lineHeight": "44px", "letterSpacing": "-0.02em", "fontWeight": "700" }], "body-md": ["14px", { "lineHeight": "20px", "letterSpacing": "0.01em", "fontWeight": "400" }], "body-lg": ["16px", { "lineHeight": "24px", "letterSpacing": "0.01em", "fontWeight": "400" }], "headline-sm": ["18px", { "lineHeight": "24px", "letterSpacing": "0em", "fontWeight": "600" }], "display-currency-mobile": ["30px", { "lineHeight": "38px", "letterSpacing": "-0.01em", "fontWeight": "700" }], "label-md": ["12px", { "lineHeight": "16px", "letterSpacing": "0.04em", "fontWeight": "600" }] } } } };</script><style>@layer base{html,body{width:100%;margin:0;padding:0;min-height:100%;}body{overscroll-behavior-y:none;-webkit-tap-highlight-color:transparent;}.pb-safe{padding-bottom:env(safe-area-inset-bottom,0px);}.pt-safe{padding-top:env(safe-area-inset-top,0px);}}::-webkit-scrollbar{display:none;}</style><style>
    body {
      min-height: max(884px, 100dvh);
    }
  </style>
  </head><body class="bg-surface text-on-surface font-body-md text-body-md antialiased selection:bg-secondary-container"><header class="fixed top-0 w-full z-50 pt-safe bg-surface/80 backdrop-blur-xl shadow-[0_1px_8px_rgba(0,0,0,0.04)]"><div class="h-16 px-space-xs flex items-center justify-between"><div class="flex items-center gap-space-xs"><button aria-label="Quay lại" class="w-12 h-12 flex items-center justify-center rounded-full text-on-surface hover:bg-surface-container active:bg-surface-container-high transition-colors" onclick="history.back()"><span class="material-symbols-outlined text-[24px]">arrow_back</span></button><h1 class="font-headline-sm text-headline-sm text-on-surface tracking-tight font-semibold line-clamp-1">Scr 60 Định Kỳ</h1></div><div class="flex items-center gap-space-xs pr-space-sm"><button aria-label="Trợ giúp" class="w-11 h-11 flex items-center justify-center rounded-full text-on-surface-variant hover:bg-surface-container active:bg-surface-container-high transition-colors"><span class="material-symbols-outlined text-[22px]">help_outline</span></button><div class="w-8 h-8 rounded-full bg-primary flex items-center justify-center shadow-sm"><span class="material-symbols-outlined text-on-primary text-[18px]">person</span></div></div></div></header><main class="flex flex-col relative w-full pt-16 pb-safe bg-surface min-h-screen"><div class="flex flex-col w-full px-margin pb-space-xl space-y-space-lg">
<!-- Insight & Delight Banner -->
<section class="mt-space-sm bg-secondary-container text-on-secondary-container rounded-xl p-space-md shadow-sm relative overflow-hidden">
<div class="flex items-start justify-between relative z-10">
<div class="space-y-space-xs max-w-[80%]">
<div class="flex items-center gap-space-xs">
<span class="material-symbols-outlined text-[18px] text-primary" style="font-variation-settings: 'FILL' 1;">arrow_back_ios_new</span>
<span class="font-label-sm text-label-sm uppercase tracking-wider text-primary font-bold">Thảnh thơi chi tiêu</span>
</div>
<p class="font-headline-sm text-headline-sm text-on-secondary-fixed font-semibold tracking-tight">2 hóa đơn cần chú ý</p>
<p class="font-body-md text-body-md text-on-secondary-container">Tổng cộng <strong class="text-on-secondary-fixed font-semibold">3.450.000đ</strong> cần thanh toán tuần này để duy trì dòng tiền ổn định.</p>
</div>
<div class="w-12 h-12 rounded-full bg-surface-container-lowest flex items-center justify-center shadow-sm">
<span class="material-symbols-outlined text-primary text-[26px]">event_repeat</span>
</div>
</div>
<!-- Soft Decorative Shapes -->
<div class="absolute -right-6 -bottom-6 w-24 h-24 rounded-full bg-primary/10 pointer-events-none"></div>
</section>
<!-- Section 1: Cần xử lý (Pending / Due) -->
<section class="space-y-space-sm">
<div class="flex items-center justify-between px-space-xs">
<div class="flex items-center gap-space-xs">
<h2 class="font-headline-sm text-headline-sm text-on-surface font-semibold">Cần xử lý</h2>
<span class="px-2 py-0.5 rounded-full bg-error-container text-on-error-container font-label-sm text-label-sm font-semibold">2</span>
</div>
<span class="font-label-md text-label-md text-on-surface-variant">Tự động nhắc</span>
</div>
<div class="space-y-space-sm" id="pending-list">
<!-- Item 1: Tiền điện (Quá hạn) -->
<article class="bg-surface-container-lowest rounded-xl p-space-md shadow-sm space-y-space-sm transition-all duration-200" id="item-dien">
<div class="flex items-start justify-between gap-space-sm">
<div class="flex items-center gap-space-md min-w-0">
<div class="w-11 h-11 rounded-full bg-error-container flex items-center justify-center flex-shrink-0">
<span class="material-symbols-outlined text-error text-[22px]" style="font-variation-settings: 'FILL' 1;">bolt</span>
</div>
<div class="min-w-0">
<div class="flex items-center gap-space-xs flex-wrap">
<h3 class="font-headline-sm text-headline-sm text-on-surface font-semibold truncate">Tiền điện</h3>
<span class="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full bg-error text-on-error font-label-sm text-label-sm font-medium">
<span class="material-symbols-outlined text-[12px]">warning</span>
                  Quá hạn 6 ngày
                </span>
</div>
<p class="font-label-md text-label-md text-on-surface-variant truncate">EVN HCMC • Hạn chót 15/11</p>
</div>
</div>
<div class="text-right flex-shrink-0">
<span class="font-headline-sm text-headline-sm text-error font-bold tracking-tight">450.000đ</span>
</div>
</div>
<div class="flex items-center justify-between pt-space-xs">
<span class="font-label-sm text-label-sm text-error flex items-center gap-1 font-medium">
<span class="material-symbols-outlined text-[14px]">error</span>
            Cần đóng để tránh gián đoạn
          </span>
<button class="h-10 px-4 rounded-full bg-primary text-on-primary font-label-lg text-label-lg font-semibold flex items-center gap-1.5 shadow-sm active:scale-95 transition-all" onclick="markAsPaid('item-dien', 'Tiền điện', '450.000đ')">
<span class="material-symbols-outlined text-[18px]">check_circle</span>
            Đã trả
          </button>
</div>
</article>
<!-- Item 2: Tiền nhà (Đến hạn) -->
<article class="bg-surface-container-lowest rounded-xl p-space-md shadow-sm space-y-space-sm transition-all duration-200" id="item-nha">
<div class="flex items-start justify-between gap-space-sm">
<div class="flex items-center gap-space-md min-w-0">
<div class="w-11 h-11 rounded-full bg-secondary-container flex items-center justify-center flex-shrink-0">
<span class="material-symbols-outlined text-primary text-[22px]" style="font-variation-settings: 'FILL' 1;">home</span>
</div>
<div class="min-w-0">
<div class="flex items-center gap-space-xs flex-wrap">
<h3 class="font-headline-sm text-headline-sm text-on-surface font-semibold truncate">Tiền nhà</h3>
<span class="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full bg-surface-container-highest text-on-surface-variant font-label-sm text-label-sm font-medium">
<span class="material-symbols-outlined text-[12px]">schedule</span>
                  Đến hạn 28/11
                </span>
</div>
<p class="font-label-md text-label-md text-on-surface-variant truncate">Chuyển khoản chủ nhà • Còn 4 ngày</p>
</div>
</div>
<div class="text-right flex-shrink-0">
<span class="font-headline-sm text-headline-sm text-on-surface font-bold tracking-tight">3.000.000đ</span>
</div>
</div>
<div class="flex items-center justify-between pt-space-xs">
<span class="font-label-sm text-label-sm text-on-surface-variant flex items-center gap-1">
<span class="material-symbols-outlined text-[14px] text-primary">account_balance_wallet</span>
            Ví Chính (VND)
          </span>
<button class="h-10 px-4 rounded-full bg-primary text-on-primary font-label-lg text-label-lg font-semibold flex items-center gap-1.5 shadow-sm active:scale-95 transition-all" onclick="markAsPaid('item-nha', 'Tiền nhà', '3.000.000đ')">
<span class="material-symbols-outlined text-[18px]">check_circle</span>
            Đã trả
          </button>
</div>
</article>
</div>
</section>
<!-- Section 2: Đang chạy & Sắp đến (Active recurring & subscriptions) -->
<section class="space-y-space-sm">
<div class="flex items-center justify-between px-space-xs">
<div>
<h2 class="font-headline-sm text-headline-sm text-on-surface font-semibold">Đang duy trì</h2>
<p class="font-label-md text-label-md text-on-surface-variant">Gói dịch vụ &amp; đăng ký tự động</p>
</div>
<span class="px-2.5 py-1 rounded-full bg-surface-container-high text-on-surface-variant font-label-sm text-label-sm font-medium">2 dịch vụ</span>
</div>
<div class="space-y-space-sm">
<!-- Item 3: Netflix -->
<article class="bg-surface-container-lowest rounded-xl p-space-md shadow-sm space-y-space-sm">
<div class="flex items-center justify-between gap-space-sm">
<div class="flex items-center gap-space-md min-w-0">
<div class="w-11 h-11 rounded-full bg-surface-container flex items-center justify-center flex-shrink-0">
<span class="material-symbols-outlined text-primary text-[22px]">movie</span>
</div>
<div class="min-w-0">
<h3 class="font-headline-sm text-headline-sm text-on-surface font-semibold truncate">Netflix Standard</h3>
<p class="font-label-md text-label-md text-on-surface-variant">Hàng tháng • Kỳ tới: 05/12</p>
</div>
</div>
<div class="text-right flex-shrink-0">
<span class="font-headline-sm text-headline-sm text-on-surface font-bold tracking-tight">180.000đ</span>
</div>
</div>
<div class="flex items-center justify-between pt-space-xs bg-surface-container-low px-space-md py-space-xs rounded-lg">
<div class="flex items-center gap-space-xs">
<span class="material-symbols-outlined text-[18px] text-primary" style="font-variation-settings: 'FILL' 1;">autorenew</span>
<div class="flex flex-col">
<span class="font-label-md text-label-md text-on-surface font-semibold" id="label-netflix">Tự động ghi sổ</span>
<span class="font-label-sm text-label-sm text-on-surface-variant">Tự tạo giao dịch khi tới ngày</span>
</div>
</div>
<!-- Toggle switch -->
<button aria-checked="true" class="w-12 h-7 bg-primary rounded-full p-0.5 transition-colors duration-200 ease-in-out relative flex items-center focus:outline-none flex-shrink-0" onclick="toggleAuto(this, 'label-netflix')" role="switch" type="button">
<span class="translate-x-5 inline-block w-6 h-6 bg-on-primary rounded-full shadow-sm transform transition-transform duration-200 ease-in-out"></span>
</button>
</div>
</article>
<!-- Item 4: Spotify Family -->
<article class="bg-surface-container-lowest rounded-xl p-space-md shadow-sm space-y-space-sm">
<div class="flex items-center justify-between gap-space-sm">
<div class="flex items-center gap-space-md min-w-0">
<div class="w-11 h-11 rounded-full bg-surface-container flex items-center justify-center flex-shrink-0">
<span class="material-symbols-outlined text-primary text-[22px]">music_note</span>
</div>
<div class="min-w-0">
<h3 class="font-headline-sm text-headline-sm text-on-surface font-semibold truncate">Spotify Family</h3>
<p class="font-label-md text-label-md text-on-surface-variant">Hàng tháng • Kỳ tới: 12/12</p>
</div>
</div>
<div class="text-right flex-shrink-0">
<span class="font-headline-sm text-headline-sm text-on-surface font-bold tracking-tight">89.000đ</span>
</div>
</div>
<div class="flex items-center justify-between pt-space-xs bg-surface-container-low px-space-md py-space-xs rounded-lg">
<div class="flex items-center gap-space-xs">
<span class="material-symbols-outlined text-[18px] text-primary" style="font-variation-settings: 'FILL' 1;">autorenew</span>
<div class="flex flex-col">
<span class="font-label-md text-label-md text-on-surface font-semibold" id="label-spotify">Tự động ghi sổ</span>
<span class="font-label-sm text-label-sm text-on-surface-variant">Thẻ Visa •••• 8820</span>
</div>
</div>
<!-- Toggle switch -->
<button aria-checked="true" class="w-12 h-7 bg-primary rounded-full p-0.5 transition-colors duration-200 ease-in-out relative flex items-center focus:outline-none flex-shrink-0" onclick="toggleAuto(this, 'label-spotify')" role="switch" type="button">
<span class="translate-x-5 inline-block w-6 h-6 bg-on-primary rounded-full shadow-sm transform transition-transform duration-200 ease-in-out"></span>
</button>
</div>
</article>
</div>
</section>
<!-- Helpful Recurring Summary Card -->
<section class="bg-surface-container-low rounded-xl p-space-md space-y-space-sm">
<div class="flex items-center justify-between">
<span class="font-label-md text-label-md text-on-surface-variant">Định kỳ trung bình / tháng</span>
<span class="font-headline-sm text-headline-sm text-primary font-bold">3.719.000đ</span>
</div>
<div class="w-full bg-surface-container-highest h-2 rounded-full overflow-hidden flex">
<div class="bg-primary h-full rounded-full" style="width: 82%;"></div>
<div class="bg-tertiary-container h-full rounded-full" style="width: 18%;"></div>
</div>
<div class="flex justify-between font-label-sm text-label-sm text-on-surface-variant pt-0.5">
<span class="flex items-center gap-1">
<span class="w-2 h-2 rounded-full bg-primary inline-block"></span> Cố định thiết yếu (82%)
      </span>
<span class="flex items-center gap-1">
<span class="w-2 h-2 rounded-full bg-tertiary-container inline-block"></span> Giải trí &amp; số (18%)
      </span>
</div>
</section>
<!-- Toast Notification (Interactive Delight) -->
<div class="fixed bottom-24 left-1/2 -translate-x-1/2 bg-inverse-surface text-inverse-on-surface px-space-md py-space-xs rounded-full shadow-lg flex items-center gap-2 pointer-events-none opacity-0 transition-opacity duration-300 z-50" id="toast">
<span class="material-symbols-outlined text-primary-fixed text-[18px]">check_circle</span>
<span class="font-label-md text-label-md" id="toast-text">Đã ghi nhận thanh toán!</span>
</div>
<!-- Floating Action Button (FAB) -->
<div class="fixed bottom-6 right-6 z-40">
<button aria-label="Thêm giao dịch định kỳ" class="w-14 h-14 rounded-xl bg-primary text-on-primary flex items-center justify-center shadow-lg active:scale-90 hover:opacity-95 transition-all duration-150" onclick="triggerNewRecurring()">
<span class="material-symbols-outlined text-[28px]">add</span>
</button>
</div>
</div>
<script>
  function markAsPaid(elementId, title, amount) {
    const card = document.getElementById(elementId);
    if (!card) return;
    
    // Animation scale down & fade out
    card.classList.add('opacity-40', 'scale-95');
    
    showToast(`Đã thanh toán ${title} (${amount})! 🎉`);
    
    setTimeout(() => {
      card.style.display = 'none';
    }, 400);
  }

  function toggleAuto(button, labelId) {
    const isChecked = button.getAttribute('aria-checked') === 'true';
    const newState = !isChecked;
    button.setAttribute('aria-checked', newState.toString());
    
    const knob = button.querySelector('span');
    const label = document.getElementById(labelId);
    
    if (newState) {
      button.classList.remove('bg-surface-variant');
      button.classList.add('bg-primary');
      knob.classList.remove('translate-x-0');
      knob.classList.add('translate-x-5');
      if (label) label.textContent = 'Tự động ghi sổ';
      showToast('Đã bật tự động ghi sổ!');
    } else {
      button.classList.remove('bg-primary');
      button.classList.add('bg-surface-variant');
      knob.classList.remove('translate-x-5');
      knob.classList.add('translate-x-0');
      if (label) label.textContent = 'Đã tạm dừng';
      showToast('Đã tạm dừng tự động');
    }
  }

  function showToast(msg) {
    const toast = document.getElementById('toast');
    const toastText = document.getElementById('toast-text');
    if (!toast || !toastText) return;
    
    toastText.textContent = msg;
    toast.classList.remove('opacity-0');
    toast.classList.add('opacity-100');
    
    setTimeout(() => {
      toast.classList.remove('opacity-100');
      toast.classList.add('opacity-0');
    }, 2400);
  }

  function triggerNewRecurring() {
    showToast('Mở tạo định kỳ mới...');
  }
</script></main></body></html>

<!-- SCR-01 Chào mừng -->
<!DOCTYPE html>

<html lang="vi"><head><meta charset="utf-8"/><meta content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no, viewport-fit=cover" name="viewport"/><meta content="mobile_stack" name="shell-type"/><link href="https://fonts.googleapis.com" rel="preconnect"/><link crossorigin="" href="https://fonts.gstatic.com" rel="preconnect"/><link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&amp;display=swap" rel="stylesheet"/><link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:opsz,wght,FILL,GRAD@20..48,100..700,0..1,-50..200" rel="stylesheet"/>
<link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&amp;display=swap" rel="stylesheet"/><script src="https://cdn.tailwindcss.com"></script><script id="tailwind-config">tailwind.config = { darkMode: "class", theme: { extend: { colors: { "on-secondary-fixed": "#121e18", "surface-container": "#eceef0", "primary": "#005c55", "on-error": "#ffffff", "on-primary": "#ffffff", "surface-dim": "#d8dadc", "tertiary-fixed": "#cbe7f5", "on-surface": "#191c1e", "tertiary": "#3b5560", "on-error-container": "#93000a", "tertiary-fixed-dim": "#afcbd8", "primary-fixed-dim": "#80d5cb", "tertiary-container": "#536d79", "on-surface-variant": "#3e4947", "secondary-container": "#d8e6dc", "on-primary-container": "#a3faef", "surface-container-high": "#e6e8ea", "on-tertiary-fixed-variant": "#304a55", "outline-variant": "#bdc9c6", "on-primary-fixed-variant": "#00504a", "surface-tint": "#006a63", "secondary": "#54615a", "on-secondary-container": "#5a6760", "surface-container-low": "#f2f4f6", "background": "#f7f9fb", "secondary-fixed-dim": "#bccac0", "secondary-fixed": "#d8e6dc", "primary-container": "#0f766e", "surface-container-highest": "#e0e3e5", "on-primary-fixed": "#00201d", "on-tertiary-container": "#d2eefc", "surface": "#f7f9fb", "surface-bright": "#f7f9fb", "on-background": "#191c1e", "surface-variant": "#e0e3e5", "surface-container-lowest": "#ffffff", "inverse-primary": "#80d5cb", "primary-fixed": "#9cf2e8", "on-tertiary-fixed": "#021f29", "on-tertiary": "#ffffff", "error-container": "#ffdad6", "error": "#ba1a1a", "outline": "#6e7977", "on-secondary": "#ffffff", "on-secondary-fixed-variant": "#3d4a43", "inverse-on-surface": "#eff1f3", "inverse-surface": "#2d3133" }, borderRadius: { "DEFAULT": "0.25rem", "lg": "0.5rem", "xl": "0.75rem", "full": "9999px" }, spacing: { "margin-tablet": "1.5rem", "space-xl": "2rem", "space-sm": "0.5rem", "space-lg": "1.5rem", "space-md": "1rem", "space-xs": "0.25rem", "gutter": "1rem", "margin": "1rem" }, fontFamily: { "headline-md": ["Inter"], "label-sm": ["Inter"], "label-lg": ["Inter"], "headline-lg": ["Inter"], "display-currency": ["Inter"], "body-md": ["Inter"], "body-lg": ["Inter"], "headline-sm": ["Inter"], "display-currency-mobile": ["Inter"], "label-md": ["Inter"] }, fontSize: { "headline-md": ["22px", { "lineHeight": "28px", "letterSpacing": "0em", "fontWeight": "600" }], "label-sm": ["11px", { "lineHeight": "14px", "letterSpacing": "0.04em", "fontWeight": "500" }], "label-lg": ["14px", { "lineHeight": "20px", "letterSpacing": "0.02em", "fontWeight": "600" }], "headline-lg": ["28px", { "lineHeight": "36px", "letterSpacing": "-0.01em", "fontWeight": "600" }], "display-currency": ["36px", { "lineHeight": "44px", "letterSpacing": "-0.02em", "fontWeight": "700" }], "body-md": ["14px", { "lineHeight": "20px", "letterSpacing": "0.01em", "fontWeight": "400" }], "body-lg": ["16px", { "lineHeight": "24px", "letterSpacing": "0.01em", "fontWeight": "400" }], "headline-sm": ["18px", { "lineHeight": "24px", "letterSpacing": "0em", "fontWeight": "600" }], "display-currency-mobile": ["30px", { "lineHeight": "38px", "letterSpacing": "-0.01em", "fontWeight": "700" }], "label-md": ["12px", { "lineHeight": "16px", "letterSpacing": "0.04em", "fontWeight": "600" }] } } } };</script><style>@layer base{html,body{width:100%;margin:0;padding:0;min-height:100%;}body{overscroll-behavior-y:none;-webkit-tap-highlight-color:transparent;}.pb-safe{padding-bottom:env(safe-area-inset-bottom,0px);}.pt-safe{padding-top:env(safe-area-inset-top,0px);}}::-webkit-scrollbar{display:none;}</style><style>
    body {
      min-height: max(884px, 100dvh);
    }
  </style>
  </head><body class="bg-surface text-on-surface font-body-md text-body-md antialiased selection:bg-secondary-container"><header class="fixed top-0 w-full z-50 pt-safe bg-surface/80 backdrop-blur-xl shadow-[0_1px_8px_rgba(0,0,0,0.04)]"><div class="h-16 px-space-xs flex items-center justify-between"><div class="flex items-center gap-space-xs"><button aria-label="Quay lại" class="w-12 h-12 flex items-center justify-center rounded-full text-on-surface hover:bg-surface-container active:bg-surface-container-high transition-colors" onclick="history.back()"><span class="material-symbols-outlined text-[24px]">arrow_back</span></button><h1 class="font-headline-sm text-headline-sm text-on-surface tracking-tight font-semibold line-clamp-1">Scr 01 Chào Mừng</h1></div><div class="flex items-center gap-space-xs pr-space-sm"><button aria-label="Trợ giúp" class="w-11 h-11 flex items-center justify-center rounded-full text-on-surface-variant hover:bg-surface-container active:bg-surface-container-high transition-colors"><span class="material-symbols-outlined text-[22px]">help_outline</span></button><div class="w-8 h-8 rounded-full bg-primary flex items-center justify-center shadow-sm"><span class="material-symbols-outlined text-on-primary text-[18px]">person</span></div></div></div></header><main class="flex flex-col relative w-full pt-16 pb-safe bg-surface min-h-screen"><div class="flex flex-col w-full px-margin pb-space-xl">
<!-- Brand & Welcome Hero Block -->
<div class="flex flex-col items-center text-center mt-space-md mb-space-lg">
<!-- Emblem / Mascot Container with layered soft glow -->
<div class="relative flex items-center justify-center w-24 h-24 rounded-full bg-secondary-container text-primary mb-space-md shadow-sm">
<div class="absolute inset-0 rounded-full bg-primary/5 animate-pulse"></div>
<div class="w-16 h-16 rounded-full bg-primary flex items-center justify-center text-on-primary shadow-md">
<span class="material-symbols-outlined text-[36px]" style="font-variation-settings: 'FILL' 1;">account_balance_wallet</span>
</div>
<div class="absolute -bottom-1 -right-1 w-8 h-8 rounded-full bg-primary-fixed flex items-center justify-center text-on-primary-fixed shadow-sm">
<span class="material-symbols-outlined text-[18px]">verified</span>
</div>
</div>
<!-- Warm Heading & Supporting Text -->
<h2 class="font-headline-md text-headline-md text-on-surface tracking-tight mb-space-xs font-semibold">
      Minh Bạch Finance
    </h2>
<p class="font-body-md text-body-md text-on-surface-variant max-w-[280px]">
      An tâm quản lý dòng tiền cá nhân và gia đình mỗi ngày một cách rõ ràng.
    </p>
<!-- Micro Step Pill Badge -->
<div class="inline-flex items-center gap-space-xs px-3 py-1 mt-space-sm rounded-full bg-surface-container text-tertiary">
<span class="w-2 h-2 rounded-full bg-primary animate-ping"></span>
<span class="font-label-sm text-label-sm font-medium">Bước 1/1: Khởi tạo ví đầu tiên</span>
</div>
</div>
<!-- Interactive Setup Card -->
<div class="w-full bg-surface-container-lowest rounded-xl p-space-md shadow-sm flex flex-col gap-space-md">
<!-- Wallet Type Selector -->
<div class="flex flex-col gap-space-xs">
<label class="font-label-md text-label-md text-on-surface-variant flex items-center gap-1">
<span class="material-symbols-outlined text-[16px] text-primary">category</span>
        Chọn loại ví
      </label>
<div class="grid grid-cols-3 gap-space-xs pt-1" id="wallet-type-group">
<!-- Cash Option (Active by default) -->
<button class="wallet-type-pill active flex flex-col items-center justify-center py-space-sm px-1 rounded-lg bg-secondary-container text-primary transition-all duration-200" data-name="Tiền mặt" data-type="cash" type="button">
<span class="material-symbols-outlined text-[24px] mb-1" style="font-variation-settings: 'FILL' 1;">payments</span>
<span class="font-label-sm text-label-sm text-center leading-tight">Tiền mặt</span>
</button>
<!-- Bank Account Option -->
<button class="wallet-type-pill flex flex-col items-center justify-center py-space-sm px-1 rounded-lg bg-surface-container-low text-on-surface-variant hover:bg-surface-container transition-all duration-200" data-name="Tài khoản Ngân hàng" data-type="bank" type="button">
<span class="material-symbols-outlined text-[24px] mb-1">account_balance</span>
<span class="font-label-sm text-label-sm text-center leading-tight">Ngân hàng</span>
</button>
<!-- E-wallet Option -->
<button class="wallet-type-pill flex flex-col items-center justify-center py-space-sm px-1 rounded-lg bg-surface-container-low text-on-surface-variant hover:bg-surface-container transition-all duration-200" data-name="Ví điện tử" data-type="ewallet" type="button">
<span class="material-symbols-outlined text-[24px] mb-1">qr_code_scanner</span>
<span class="font-label-sm text-label-sm text-center leading-tight">Ví điện tử</span>
</button>
</div>
</div>
<!-- Wallet Name Input -->
<div class="flex flex-col gap-space-xs">
<label class="font-label-md text-label-md text-on-surface-variant flex items-center justify-between" for="wallet-name">
<span class="flex items-center gap-1">
<span class="material-symbols-outlined text-[16px] text-primary">label</span>
          Tên ví
        </span>
<span class="text-tertiary text-[11px]">Tùy chỉnh linh hoạt</span>
</label>
<div class="relative flex items-center">
<input class="w-full h-14 pl-space-md pr-11 bg-surface-container-low rounded-lg font-body-lg text-body-lg text-on-surface focus:bg-surface-container-lowest focus:outline-none transition-colors" id="wallet-name" placeholder="VD: Tiền mặt, Techcombank, MoMo..." type="text" value="Tiền mặt"/>
<button aria-label="Xoá tên" class="absolute right-2 w-8 h-8 flex items-center justify-center text-outline hover:text-on-surface rounded-full transition-colors" id="clear-name-btn" type="button">
<span class="material-symbols-outlined text-[18px]">cancel</span>
</button>
</div>
</div>
<!-- Initial Balance Input -->
<div class="flex flex-col gap-space-xs">
<label class="font-label-md text-label-md text-on-surface-variant flex items-center gap-1" for="initial-balance">
<span class="material-symbols-outlined text-[16px] text-primary">savings</span>
        Số dư ban đầu
      </label>
<div class="relative flex items-center bg-surface-container-low rounded-lg focus-within:bg-surface-container-lowest transition-colors px-space-md py-2">
<input class="w-full h-12 bg-transparent font-display-currency-mobile text-display-currency-mobile text-on-surface tracking-tight focus:outline-none" id="initial-balance" inputmode="numeric" placeholder="0" type="text" value="0"/>
<span class="font-headline-sm text-headline-sm font-semibold text-primary ml-space-xs select-none">₫</span>
</div>
<p class="font-label-sm text-label-sm text-secondary flex items-center gap-1 pt-1">
<span class="material-symbols-outlined text-[14px]">info</span>
        Nhập số tiền hiện có hoặc để 0₫ và cập nhật sau bất cứ lúc nào.
      </p>
</div>
<!-- Quick Presets for balance -->
<div class="flex items-center gap-space-xs overflow-x-auto pb-1">
<button class="whitespace-nowrap px-3 py-1.5 rounded-full bg-surface-container text-on-surface-variant hover:bg-surface-container-high font-label-md text-label-md transition-colors" onclick="setPreset(100000)" type="button">
        +100.000₫
      </button>
<button class="whitespace-nowrap px-3 py-1.5 rounded-full bg-surface-container text-on-surface-variant hover:bg-surface-container-high font-label-md text-label-md transition-colors" onclick="setPreset(500000)" type="button">
        +500.000₫
      </button>
<button class="whitespace-nowrap px-3 py-1.5 rounded-full bg-surface-container text-on-surface-variant hover:bg-surface-container-high font-label-md text-label-md transition-colors" onclick="setPreset(2000000)" type="button">
        +2.000.000₫
      </button>
<button class="whitespace-nowrap px-3 py-1.5 rounded-full bg-surface-container text-error hover:bg-error-container font-label-md text-label-md transition-colors" onclick="resetBalance()" type="button">
        Đặt lại
      </button>
</div>
</div>
<!-- Trust Banner / Privacy Assurance -->
<div class="flex items-center gap-space-sm p-space-md rounded-xl bg-surface-container-low mt-space-md">
<div class="w-10 h-10 rounded-full bg-secondary-container flex items-center justify-center shrink-0 text-primary">
<span class="material-symbols-outlined text-[20px]" style="font-variation-settings: 'FILL' 1;">shield</span>
</div>
<div class="flex flex-col">
<span class="font-label-md text-label-md text-on-surface font-semibold">Bảo mật &amp; Minh bạch tuyệt đối</span>
<span class="font-label-sm text-label-sm text-on-surface-variant leading-tight">Dữ liệu tài chính chỉ lưu trữ trên thiết bị của bạn, an toàn và riêng tư.</span>
</div>
</div>
<!-- Primary Bottom Action Button -->
<div class="mt-space-lg w-full flex flex-col items-center gap-space-xs">
<button class="w-full h-14 bg-primary text-on-primary rounded-lg font-label-lg text-label-lg font-semibold flex items-center justify-center gap-space-xs shadow-md active:scale-[0.99] hover:bg-primary-container transition-all" id="submit-btn" type="button">
<span>Bắt đầu trải nghiệm</span>
<span class="material-symbols-outlined text-[20px]">arrow_forward</span>
</button>
<span class="font-label-sm text-label-sm text-outline mt-1">
      Bằng việc tiếp tục, bạn đồng ý với Điều khoản Minh Bạch Finance
    </span>
</div>
</div>
<script>
  (function() {
    const balanceInput = document.getElementById('initial-balance');
    const nameInput = document.getElementById('wallet-name');
    const clearNameBtn = document.getElementById('clear-name-btn');
    const typeButtons = document.querySelectorAll('.wallet-type-pill');
    const submitBtn = document.getElementById('submit-btn');

    // Format number to VN thousands format
    function formatVND(value) {
      const cleanVal = value.replace(/\D/g, '');
      if (!cleanVal) return '0';
      return new Intl.NumberFormat('vi-VN').format(parseInt(cleanVal, 10));
    }

    // Parse back to raw numeric string
    function parseVND(value) {
      return value.replace(/\D/g, '') || '0';
    }

    // Input listeners for balance
    balanceInput.addEventListener('input', function(e) {
      const formatted = formatVND(e.target.value);
      e.target.value = formatted;
    });

    balanceInput.addEventListener('focus', function(e) {
      if (e.target.value === '0') {
        e.target.value = '';
      }
    });

    balanceInput.addEventListener('blur', function(e) {
      if (!e.target.value.trim()) {
        e.target.value = '0';
      }
    });

    // Clear wallet name helper
    clearNameBtn.addEventListener('click', function() {
      nameInput.value = '';
      nameInput.focus();
    });

    // Wallet Type Pill Switching
    typeButtons.forEach(button => {
      button.addEventListener('click', function() {
        typeButtons.forEach(b => {
          b.classList.remove('active', 'bg-secondary-container', 'text-primary');
          b.classList.add('bg-surface-container-low', 'text-on-surface-variant');
        });
        
        this.classList.remove('bg-surface-container-low', 'text-on-surface-variant');
        this.classList.add('active', 'bg-secondary-container', 'text-primary');

        const suggestedName = this.getAttribute('data-name');
        if (!nameInput.value.trim() || ['Tiền mặt', 'Tài khoản Ngân hàng', 'Ví điện tử'].includes(nameInput.value)) {
          nameInput.value = suggestedName;
        }
      });
    });

    // Global helper for balance presets
    window.setPreset = function(amount) {
      const current = parseInt(parseVND(balanceInput.value), 10);
      const next = current + amount;
      balanceInput.value = new Intl.NumberFormat('vi-VN').format(next);
      triggerSuccessPulse(balanceInput.parentElement);
    };

    window.resetBalance = function() {
      balanceInput.value = '0';
    };

    function triggerSuccessPulse(el) {
      el.classList.add('bg-secondary-container');
      setTimeout(() => {
        el.classList.remove('bg-secondary-container');
      }, 200);
    }

    // Final Setup confirmation button interaction
    submitBtn.addEventListener('click', function() {
      const finalName = nameInput.value.trim() || 'Ví chính';
      const finalBalance = balanceInput.value.trim() || '0';
      
      this.innerHTML = `
        <span class="material-symbols-outlined text-[20px] animate-spin">progress_activity</span>
        <span>Đang thiết lập...</span>
      `;
      this.classList.add('opacity-90', 'pointer-events-none');

      setTimeout(() => {
        this.innerHTML = `
          <span class="material-symbols-outlined text-[20px]">check_circle</span>
          <span>Đã tạo ${finalName}!</span>
        `;
        this.classList.remove('bg-primary');
        this.classList.add('bg-primary-container');
      }, 700);
    });
  })();
</script></main></body></html>

<!-- Mục tiêu tiết kiệm (SCR-70) -->
<!DOCTYPE html>

<html lang="vi"><head><meta charset="utf-8"/><meta content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no, viewport-fit=cover" name="viewport"/><meta content="mobile_stack" name="shell-type"/><link href="https://fonts.googleapis.com" rel="preconnect"/><link crossorigin="" href="https://fonts.gstatic.com" rel="preconnect"/><link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&amp;display=swap" rel="stylesheet"/><link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:opsz,wght,FILL,GRAD@20..48,100..700,0..1,-50..200" rel="stylesheet"/>
<link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&amp;display=swap" rel="stylesheet"/><script src="https://cdn.tailwindcss.com"></script><script id="tailwind-config">tailwind.config = { darkMode: "class", theme: { extend: { colors: { "on-secondary-fixed": "#121e18", "surface-container": "#eceef0", "primary": "#005c55", "on-error": "#ffffff", "on-primary": "#ffffff", "surface-dim": "#d8dadc", "tertiary-fixed": "#cbe7f5", "on-surface": "#191c1e", "tertiary": "#3b5560", "on-error-container": "#93000a", "tertiary-fixed-dim": "#afcbd8", "primary-fixed-dim": "#80d5cb", "tertiary-container": "#536d79", "on-surface-variant": "#3e4947", "secondary-container": "#d8e6dc", "on-primary-container": "#a3faef", "surface-container-high": "#e6e8ea", "on-tertiary-fixed-variant": "#304a55", "outline-variant": "#bdc9c6", "on-primary-fixed-variant": "#00504a", "surface-tint": "#006a63", "secondary": "#54615a", "on-secondary-container": "#5a6760", "surface-container-low": "#f2f4f6", "background": "#f7f9fb", "secondary-fixed-dim": "#bccac0", "secondary-fixed": "#d8e6dc", "primary-container": "#0f766e", "surface-container-highest": "#e0e3e5", "on-primary-fixed": "#00201d", "on-tertiary-container": "#d2eefc", "surface": "#f7f9fb", "surface-bright": "#f7f9fb", "on-background": "#191c1e", "surface-variant": "#e0e3e5", "surface-container-lowest": "#ffffff", "inverse-primary": "#80d5cb", "primary-fixed": "#9cf2e8", "on-tertiary-fixed": "#021f29", "on-tertiary": "#ffffff", "error-container": "#ffdad6", "error": "#ba1a1a", "outline": "#6e7977", "on-secondary": "#ffffff", "on-secondary-fixed-variant": "#3d4a43", "inverse-on-surface": "#eff1f3", "inverse-surface": "#2d3133" }, borderRadius: { "DEFAULT": "0.25rem", "lg": "0.5rem", "xl": "0.75rem", "full": "9999px" }, spacing: { "margin-tablet": "1.5rem", "space-xl": "2rem", "space-sm": "0.5rem", "space-lg": "1.5rem", "space-md": "1rem", "space-xs": "0.25rem", "gutter": "1rem", "margin": "1rem" }, fontFamily: { "headline-md": ["Inter"], "label-sm": ["Inter"], "label-lg": ["Inter"], "headline-lg": ["Inter"], "display-currency": ["Inter"], "body-md": ["Inter"], "body-lg": ["Inter"], "headline-sm": ["Inter"], "display-currency-mobile": ["Inter"], "label-md": ["Inter"] }, fontSize: { "headline-md": ["22px", { "lineHeight": "28px", "letterSpacing": "0em", "fontWeight": "600" }], "label-sm": ["11px", { "lineHeight": "14px", "letterSpacing": "0.04em", "fontWeight": "500" }], "label-lg": ["14px", { "lineHeight": "20px", "letterSpacing": "0.02em", "fontWeight": "600" }], "headline-lg": ["28px", { "lineHeight": "36px", "letterSpacing": "-0.01em", "fontWeight": "600" }], "display-currency": ["36px", { "lineHeight": "44px", "letterSpacing": "-0.02em", "fontWeight": "700" }], "body-md": ["14px", { "lineHeight": "20px", "letterSpacing": "0.01em", "fontWeight": "400" }], "body-lg": ["16px", { "lineHeight": "24px", "letterSpacing": "0.01em", "fontWeight": "400" }], "headline-sm": ["18px", { "lineHeight": "24px", "letterSpacing": "0em", "fontWeight": "600" }], "display-currency-mobile": ["30px", { "lineHeight": "38px", "letterSpacing": "-0.01em", "fontWeight": "700" }], "label-md": ["12px", { "lineHeight": "16px", "letterSpacing": "0.04em", "fontWeight": "600" }] } } } };</script><style>@layer base{html,body{width:100%;margin:0;padding:0;min-height:100%;}body{overscroll-behavior-y:none;-webkit-tap-highlight-color:transparent;}.pb-safe{padding-bottom:env(safe-area-inset-bottom,0px);}.pt-safe{padding-top:env(safe-area-inset-top,0px);}}::-webkit-scrollbar{display:none;}</style><style>
    body {
      min-height: max(884px, 100dvh);
    }
  </style>
  </head><body class="bg-surface text-on-surface font-body-md text-body-md antialiased selection:bg-secondary-container"><header class="fixed top-0 w-full z-50 pt-safe bg-surface/80 backdrop-blur-xl shadow-[0_1px_8px_rgba(0,0,0,0.04)]"><div class="h-16 px-space-xs flex items-center justify-between"><div class="flex items-center gap-space-xs"><button aria-label="Quay lại" class="w-12 h-12 flex items-center justify-center rounded-full text-on-surface hover:bg-surface-container active:bg-surface-container-high transition-colors" onclick="history.back()"><span class="material-symbols-outlined text-[24px]">arrow_back</span></button><h1 class="font-headline-sm text-headline-sm text-on-surface tracking-tight font-semibold line-clamp-1">Scr 70 Tiết Kiệm</h1></div><div class="flex items-center gap-space-xs pr-space-sm"><button aria-label="Trợ giúp" class="w-11 h-11 flex items-center justify-center rounded-full text-on-surface-variant hover:bg-surface-container active:bg-surface-container-high transition-colors"><span class="material-symbols-outlined text-[22px]">help_outline</span></button><div class="w-8 h-8 rounded-full bg-primary flex items-center justify-center shadow-sm"><span class="material-symbols-outlined text-on-primary text-[18px]">person</span></div></div></div></header><main class="flex flex-col relative w-full pt-16 pb-safe bg-surface min-h-screen"><div class="flex flex-col w-full pb-safe">
<!-- Header Overview Card -->
<div class="px-margin pt-space-sm pb-space-xs">
<div class="relative overflow-hidden rounded-[16px] bg-primary text-on-primary p-space-md shadow-md">
<!-- Decorative background blur circles -->
<div class="absolute -right-10 -bottom-10 w-36 h-36 rounded-full bg-primary-fixed-dim/20 blur-2xl pointer-events-none"></div>
<div class="absolute -left-6 -top-6 w-24 h-24 rounded-full bg-on-primary-container/10 blur-xl pointer-events-none"></div>
<div class="relative z-10 flex flex-col gap-space-xs">
<div class="flex items-center justify-between">
<span class="font-label-md text-label-md text-primary-fixed uppercase tracking-wider">Tổng tài sản tích lũy</span>
<div class="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-on-primary/15 text-primary-fixed text-label-sm font-label-sm">
<span class="material-symbols-outlined text-[14px]">trending_up</span>
<span>3 mục tiêu</span>
</div>
</div>
<div class="flex items-baseline gap-space-xs">
<span class="font-display-currency-mobile text-display-currency-mobile tracking-tight font-bold">9.500.000</span>
<span class="font-headline-sm text-headline-sm text-primary-fixed font-semibold">₫</span>
<span class="font-body-md text-body-md text-on-primary/80 ml-auto self-end">/ 37.000.000 ₫</span>
</div>
<!-- Global overall indicator -->
<div class="mt-space-xs flex flex-col gap-1.5">
<div class="w-full h-2 rounded-full bg-on-primary/20 overflow-hidden">
<div class="h-full rounded-full bg-primary-fixed transition-all duration-700 ease-out" style="width: 25.6%;"></div>
</div>
<div class="flex justify-between items-center text-label-sm font-label-sm text-on-primary/90">
<span>Tiến độ tổng thể</span>
<span class="font-semibold text-primary-fixed">26% hoàn thành</span>
</div>
</div>
</div>
</div>
</div>
<!-- Savings Goals List Container -->
<div class="px-margin flex flex-col gap-space-md mt-space-sm pb-space-lg">
<!-- Section Title & Filter Chips -->
<div class="flex items-center justify-between pt-space-xs">
<div class="flex items-center gap-2">
<span class="material-symbols-outlined text-primary text-[20px]">savings</span>
<h2 class="font-headline-sm text-headline-sm text-on-surface">Kế hoạch đang chạy</h2>
</div>
<span class="font-label-md text-label-md text-on-surface-variant bg-surface-container px-2.5 py-1 rounded-full">
        2 đang tích lũy · 1 xong
      </span>
</div>
<!-- Card 1: Mua laptop -->
<div class="group relative rounded-[16px] bg-surface-container-lowest p-space-md shadow-sm transition-all hover:shadow-md flex flex-col gap-space-sm">
<div class="flex items-start justify-between gap-space-sm">
<div class="flex items-center gap-space-sm min-w-0">
<div class="w-12 h-12 rounded-xl bg-secondary-container text-on-secondary-container flex items-center justify-center flex-shrink-0 shadow-sm">
<span class="material-symbols-outlined text-[26px]">laptop_mac</span>
</div>
<div class="flex flex-col min-w-0">
<div class="flex items-center gap-1.5">
<h3 class="font-headline-sm text-headline-sm text-on-surface truncate">Mua laptop</h3>
<span class="w-2 h-2 rounded-full bg-primary flex-shrink-0"></span>
</div>
<span class="font-label-sm text-label-sm text-on-surface-variant">Làm việc &amp; Thiết kế</span>
</div>
</div>
<button aria-label="Tùy chọn mục tiêu" class="w-10 h-10 flex items-center justify-center rounded-full text-on-surface-variant hover:bg-surface-container transition-colors">
<span class="material-symbols-outlined text-[20px]">more_vert</span>
</button>
</div>
<!-- Money Details -->
<div class="flex items-baseline justify-between pt-1">
<div class="flex items-baseline gap-1">
<span class="font-headline-md text-headline-md text-primary font-bold">6.000.000</span>
<span class="font-label-md text-label-md text-primary font-semibold">₫</span>
</div>
<div class="flex items-center gap-1 font-label-md text-label-md text-on-surface-variant">
<span>Mục tiêu:</span>
<span class="font-semibold text-on-surface">30.000.000 ₫</span>
</div>
</div>
<!-- Progress Bar (20%) -->
<div class="flex flex-col gap-1.5">
<div class="w-full h-2.5 rounded-full bg-surface-container-high overflow-hidden">
<div class="h-full rounded-full bg-primary transition-all duration-700 ease-out" style="width: 20%;"></div>
</div>
<div class="flex justify-between items-center text-label-sm font-label-sm">
<span class="text-on-surface-variant font-medium">Tiến độ 20%</span>
<span class="text-primary font-semibold">Còn thiếu 24.000.000 ₫</span>
</div>
</div>
<!-- Schedule Meta Box -->
<div class="rounded-lg bg-surface-container-low px-space-sm py-2 flex items-center gap-2 text-on-surface-variant text-label-md font-label-md">
<span class="material-symbols-outlined text-primary text-[18px]">calendar_clock</span>
<div class="flex items-center flex-wrap gap-x-1.5 gap-y-0.5 min-w-0">
<span class="text-on-surface">Hạn 26/05/2027</span>
<span class="text-outline-variant">·</span>
<span class="text-tertiary">Cần <strong class="text-on-surface font-semibold">4.000.000₫/tháng</strong></span>
</div>
</div>
<!-- Action Button -->
<div class="pt-1 flex items-center justify-end gap-space-xs">
<button class="h-12 px-space-lg rounded-lg bg-primary text-on-primary font-label-lg text-label-lg flex items-center justify-center gap-2 shadow-sm active:scale-[0.98] transition-transform w-full sm:w-auto">
<span class="material-symbols-outlined text-[20px]">add_circle</span>
<span>Nạp tiền</span>
</button>
</div>
</div>
<!-- Card 2: Du lịch Đà Lạt -->
<div class="group relative rounded-[16px] bg-surface-container-lowest p-space-md shadow-sm transition-all hover:shadow-md flex flex-col gap-space-sm">
<div class="flex items-start justify-between gap-space-sm">
<div class="flex items-center gap-space-sm min-w-0">
<div class="w-12 h-12 rounded-xl bg-tertiary-fixed text-on-tertiary-fixed flex items-center justify-center flex-shrink-0 shadow-sm">
<span class="material-symbols-outlined text-[26px]">landscape</span>
</div>
<div class="flex flex-col min-w-0">
<div class="flex items-center gap-1.5">
<h3 class="font-headline-sm text-headline-sm text-on-surface truncate">Du lịch Đà Lạt</h3>
<span class="w-2 h-2 rounded-full bg-tertiary-container flex-shrink-0"></span>
</div>
<span class="font-label-sm text-label-sm text-on-surface-variant">Nghỉ dưỡng cùng gia đình</span>
</div>
</div>
<button aria-label="Tùy chọn mục tiêu" class="w-10 h-10 flex items-center justify-center rounded-full text-on-surface-variant hover:bg-surface-container transition-colors">
<span class="material-symbols-outlined text-[20px]">more_vert</span>
</button>
</div>
<!-- Money Details -->
<div class="flex items-baseline justify-between pt-1">
<div class="flex items-baseline gap-1">
<span class="font-headline-md text-headline-md text-primary font-bold">1.500.000</span>
<span class="font-label-md text-label-md text-primary font-semibold">₫</span>
</div>
<div class="flex items-center gap-1 font-label-md text-label-md text-on-surface-variant">
<span>Mục tiêu:</span>
<span class="font-semibold text-on-surface">5.000.000 ₫</span>
</div>
</div>
<!-- Progress Bar (30%) -->
<div class="flex flex-col gap-1.5">
<div class="w-full h-2.5 rounded-full bg-surface-container-high overflow-hidden">
<div class="h-full rounded-full bg-primary transition-all duration-700 ease-out" style="width: 30%;"></div>
</div>
<div class="flex justify-between items-center text-label-sm font-label-sm">
<span class="text-on-surface-variant font-medium">Tiến độ 30%</span>
<span class="text-primary font-semibold">Còn thiếu 3.500.000 ₫</span>
</div>
</div>
<!-- Schedule Meta Box -->
<div class="rounded-lg bg-surface-container-low px-space-sm py-2 flex items-center gap-2 text-on-surface-variant text-label-md font-label-md">
<span class="material-symbols-outlined text-tertiary text-[18px]">calendar_clock</span>
<div class="flex items-center flex-wrap gap-x-1.5 gap-y-0.5 min-w-0">
<span class="text-on-surface">Hạn 31/01/2027</span>
<span class="text-outline-variant">·</span>
<span class="text-tertiary">Cần <strong class="text-on-surface font-semibold">1.166.667₫/tháng</strong></span>
</div>
</div>
<!-- Action Button -->
<div class="pt-1 flex items-center justify-end gap-space-xs">
<button class="h-12 px-space-lg rounded-lg bg-primary text-on-primary font-label-lg text-label-lg flex items-center justify-center gap-2 shadow-sm active:scale-[0.98] transition-transform w-full sm:w-auto">
<span class="material-symbols-outlined text-[20px]">add_circle</span>
<span>Nạp tiền</span>
</button>
</div>
</div>
<!-- Card 3: Mua xe đạp (Completed 100%) -->
<div class="group relative rounded-[16px] bg-surface-container-lowest p-space-md shadow-sm transition-all hover:shadow-md flex flex-col gap-space-sm overflow-hidden">
<!-- Subtle success top border decoration -->
<div class="absolute top-0 left-0 right-0 h-1.5 bg-primary"></div>
<div class="flex items-start justify-between gap-space-sm">
<div class="flex items-center gap-space-sm min-w-0">
<div class="w-12 h-12 rounded-xl bg-secondary-container text-primary flex items-center justify-center flex-shrink-0 shadow-sm">
<span class="material-symbols-outlined text-[26px]">directions_bike</span>
</div>
<div class="flex flex-col min-w-0">
<div class="flex items-center gap-2">
<h3 class="font-headline-sm text-headline-sm text-on-surface truncate">Mua xe đạp</h3>
<!-- Green Completed Badge -->
<span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-secondary-container text-primary font-label-sm text-label-sm font-semibold">
<span class="material-symbols-outlined text-[14px]" style="font-variation-settings: 'FILL' 1;">check_circle</span>
<span>Đã đạt</span>
</span>
</div>
<span class="font-label-sm text-label-sm text-on-surface-variant">Rèn luyện thể thao</span>
</div>
</div>
<button aria-label="Tùy chọn mục tiêu" class="w-10 h-10 flex items-center justify-center rounded-full text-on-surface-variant hover:bg-surface-container transition-colors">
<span class="material-symbols-outlined text-[20px]">more_vert</span>
</button>
</div>
<!-- Money Details -->
<div class="flex items-baseline justify-between pt-1">
<div class="flex items-baseline gap-1">
<span class="font-headline-md text-headline-md text-primary font-bold">2.000.000</span>
<span class="font-label-md text-label-md text-primary font-semibold">₫</span>
</div>
<div class="flex items-center gap-1 font-label-md text-label-md text-on-surface-variant">
<span>Mục tiêu:</span>
<span class="font-semibold text-on-surface">2.000.000 ₫</span>
</div>
</div>
<!-- Progress Bar (100%) -->
<div class="flex flex-col gap-1.5">
<div class="w-full h-2.5 rounded-full bg-secondary-container overflow-hidden">
<div class="h-full rounded-full bg-primary transition-all duration-700 ease-out" style="width: 100%;"></div>
</div>
<div class="flex justify-between items-center text-label-sm font-label-sm">
<span class="text-primary font-semibold flex items-center gap-1">
<span class="material-symbols-outlined text-[14px]">celebration</span>
            Hoàn thành 100%
          </span>
<span class="text-on-surface-variant">Sẵn sàng giải ngân</span>
</div>
</div>
<!-- Schedule Meta Box -->
<div class="rounded-lg bg-surface-container-low px-space-sm py-2 flex items-center gap-2 text-on-surface-variant text-label-md font-label-md">
<span class="material-symbols-outlined text-primary text-[18px]">verified</span>
<div class="flex items-center flex-wrap gap-x-1.5 gap-y-0.5 min-w-0">
<span class="text-on-surface font-medium">Đã hoàn thành sớm kế hoạch!</span>
<span class="text-outline-variant">·</span>
<span class="text-on-surface-variant">Chúc mừng bạn đã đạt chỉ tiêu</span>
</div>
</div>
<!-- Action Button (Tonal / Secondary Style or Active) -->
<div class="pt-1 flex items-center justify-end gap-space-xs">
<button class="h-12 px-space-lg rounded-lg bg-secondary-container text-primary hover:bg-primary-fixed-dim/40 font-label-lg text-label-lg flex items-center justify-center gap-2 active:scale-[0.98] transition-transform w-full sm:w-auto">
<span class="material-symbols-outlined text-[20px]">add_circle</span>
<span>Nạp tiền</span>
</button>
</div>
</div>
<!-- Motivational Tip Widget -->
<div class="rounded-[16px] bg-secondary-container/60 p-space-md flex items-center gap-space-md text-on-secondary-container">
<div class="w-10 h-10 rounded-full bg-surface-container-lowest text-primary flex items-center justify-center flex-shrink-0 shadow-sm">
<span class="material-symbols-outlined text-[22px]">lightbulb</span>
</div>
<div class="flex flex-col min-w-0">
<span class="font-label-lg text-label-lg text-on-surface font-semibold">Bật trích tiền tự động</span>
<p class="font-body-md text-body-md text-on-surface-variant leading-tight mt-0.5">
          Tự động trích lương mỗi đầu tháng giúp tỷ lệ đạt mục tiêu tiết kiệm tăng gấp 2.4 lần.
        </p>
</div>
</div>
<!-- Create New Goal Floating/Prominent Button -->
<div class="pt-space-xs pb-space-md">
<button class="w-full h-14 rounded-[16px] bg-primary text-on-primary font-headline-sm text-headline-sm flex items-center justify-center gap-2.5 shadow-md hover:bg-primary-container active:scale-[0.99] transition-all">
<span class="material-symbols-outlined text-[24px]">add</span>
<span>Tạo mục tiêu mới</span>
</button>
</div>
</div>
</div></main></body></html>

<!-- Báo cáo chi tiêu (SCR-50) -->
<!DOCTYPE html>

<html lang="vi"><head><meta charset="utf-8"/><meta content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no, viewport-fit=cover" name="viewport"/><meta content="mobile_tab" name="shell-type"/><link href="https://fonts.googleapis.com" rel="preconnect"/><link crossorigin="" href="https://fonts.gstatic.com" rel="preconnect"/><link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&amp;display=swap" rel="stylesheet"/><link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:opsz,wght,FILL,GRAD@20..48,100..700,0..1,-50..200" rel="stylesheet"/>
<link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&amp;display=swap" rel="stylesheet"/><script src="https://cdn.tailwindcss.com"></script><script id="tailwind-config">tailwind.config = { darkMode: "class", theme: { extend: { colors: { "on-secondary-fixed": "#121e18", "surface-container": "#eceef0", "primary": "#005c55", "on-error": "#ffffff", "on-primary": "#ffffff", "surface-dim": "#d8dadc", "tertiary-fixed": "#cbe7f5", "on-surface": "#191c1e", "tertiary": "#3b5560", "on-error-container": "#93000a", "tertiary-fixed-dim": "#afcbd8", "primary-fixed-dim": "#80d5cb", "tertiary-container": "#536d79", "on-surface-variant": "#3e4947", "secondary-container": "#d8e6dc", "on-primary-container": "#a3faef", "surface-container-high": "#e6e8ea", "on-tertiary-fixed-variant": "#304a55", "outline-variant": "#bdc9c6", "on-primary-fixed-variant": "#00504a", "surface-tint": "#006a63", "secondary": "#54615a", "on-secondary-container": "#5a6760", "surface-container-low": "#f2f4f6", "background": "#f7f9fb", "secondary-fixed-dim": "#bccac0", "secondary-fixed": "#d8e6dc", "primary-container": "#0f766e", "surface-container-highest": "#e0e3e5", "on-primary-fixed": "#00201d", "on-tertiary-container": "#d2eefc", "surface": "#f7f9fb", "surface-bright": "#f7f9fb", "on-background": "#191c1e", "surface-variant": "#e0e3e5", "surface-container-lowest": "#ffffff", "inverse-primary": "#80d5cb", "primary-fixed": "#9cf2e8", "on-tertiary-fixed": "#021f29", "on-tertiary": "#ffffff", "error-container": "#ffdad6", "error": "#ba1a1a", "outline": "#6e7977", "on-secondary": "#ffffff", "on-secondary-fixed-variant": "#3d4a43", "inverse-on-surface": "#eff1f3", "inverse-surface": "#2d3133" }, borderRadius: { "DEFAULT": "0.25rem", "lg": "0.5rem", "xl": "0.75rem", "full": "9999px" }, spacing: { "margin-tablet": "1.5rem", "space-xl": "2rem", "space-sm": "0.5rem", "space-lg": "1.5rem", "space-md": "1rem", "space-xs": "0.25rem", "gutter": "1rem", "margin": "1rem" }, fontFamily: { "headline-md": ["Inter"], "label-sm": ["Inter"], "label-lg": ["Inter"], "headline-lg": ["Inter"], "display-currency": ["Inter"], "body-md": ["Inter"], "body-lg": ["Inter"], "headline-sm": ["Inter"], "display-currency-mobile": ["Inter"], "label-md": ["Inter"] }, fontSize: { "headline-md": ["22px", { "lineHeight": "28px", "letterSpacing": "0em", "fontWeight": "600" }], "label-sm": ["11px", { "lineHeight": "14px", "letterSpacing": "0.04em", "fontWeight": "500" }], "label-lg": ["14px", { "lineHeight": "20px", "letterSpacing": "0.02em", "fontWeight": "600" }], "headline-lg": ["28px", { "lineHeight": "36px", "letterSpacing": "-0.01em", "fontWeight": "600" }], "display-currency": ["36px", { "lineHeight": "44px", "letterSpacing": "-0.02em", "fontWeight": "700" }], "body-md": ["14px", { "lineHeight": "20px", "letterSpacing": "0.01em", "fontWeight": "400" }], "body-lg": ["16px", { "lineHeight": "24px", "letterSpacing": "0.01em", "fontWeight": "400" }], "headline-sm": ["18px", { "lineHeight": "24px", "letterSpacing": "0em", "fontWeight": "600" }], "display-currency-mobile": ["30px", { "lineHeight": "38px", "letterSpacing": "-0.01em", "fontWeight": "700" }], "label-md": ["12px", { "lineHeight": "16px", "letterSpacing": "0.04em", "fontWeight": "600" }] } } } };</script><style>@layer base{html,body{width:100%;margin:0;padding:0;min-height:100%;}body{overscroll-behavior-y:none;-webkit-tap-highlight-color:transparent;}.pb-safe{padding-bottom:env(safe-area-inset-bottom,0px);}.pt-safe{padding-top:env(safe-area-inset-top,0px);}}::-webkit-scrollbar{display:none;}</style><style>
    body {
      min-height: max(884px, 100dvh);
    }
  </style>
  </head><body class="bg-surface text-on-surface font-body-md text-body-md antialiased selection:bg-secondary-container"><header class="fixed top-0 w-full z-50 pt-safe bg-surface/80 backdrop-blur-xl shadow-[0_1px_8px_rgba(0,0,0,0.04)]"><div class="h-16 px-margin flex items-center justify-between"><div class="flex items-center gap-space-sm"><div class="w-9 h-9 rounded-xl bg-primary-container flex items-center justify-center"><span class="material-symbols-outlined text-on-primary text-[22px]">account_balance_wallet</span></div><h1 class="font-headline-sm text-headline-sm text-on-surface tracking-tight font-semibold">Báo Cáo</h1></div><div class="flex items-center gap-space-xs"><button aria-label="Thông báo" class="w-11 h-11 flex items-center justify-center rounded-full text-on-surface-variant hover:bg-surface-container active:bg-surface-container-high transition-colors"><span class="material-symbols-outlined text-[24px]">notifications</span></button><div class="w-8 h-8 rounded-full bg-primary flex items-center justify-center shadow-sm"><span class="material-symbols-outlined text-on-primary text-[18px]">person</span></div></div></div></header><main class="flex flex-col relative w-full pt-16 pb-24 bg-surface min-h-screen"><div class="flex flex-col w-full pb-8 px-margin gap-space-md">
<!-- Period & Date Selector Header -->
<div class="flex flex-col gap-space-sm pt-space-xs">
<!-- Time Grain Segmented Buttons (Tuần | Tháng | Năm) -->
<div class="bg-surface-container-high p-1 rounded-full flex items-center justify-between shadow-sm">
<button class="flex-1 py-1.5 rounded-full font-label-md text-label-md text-on-surface-variant text-center transition-all hover:text-on-surface">
        Tuần
      </button>
<button class="flex-1 py-1.5 rounded-full font-label-md text-label-md bg-surface-container-lowest text-primary font-semibold shadow-sm text-center transition-all">
        Tháng
      </button>
<button class="flex-1 py-1.5 rounded-full font-label-md text-label-md text-on-surface-variant text-center transition-all hover:text-on-surface">
        Năm
      </button>
</div>
<!-- Date Navigation Toolbar -->
<div class="flex items-center justify-between bg-surface-container-lowest px-space-md py-2.5 rounded-xl shadow-sm">
<button aria-label="Tháng trước" class="w-10 h-10 flex items-center justify-center rounded-full text-on-surface-variant hover:bg-surface-container active:scale-95 transition-all">
<span class="material-symbols-outlined text-[20px]">chevron_left</span>
</button>
<div class="flex items-center gap-space-xs text-on-surface">
<span class="material-symbols-outlined text-primary text-[20px]">calendar_month</span>
<span class="font-headline-sm text-headline-sm font-semibold tracking-tight">Tháng 11/2026</span>
</div>
<button aria-label="Tháng sau" class="w-10 h-10 flex items-center justify-center rounded-full text-on-surface-variant hover:bg-surface-container active:scale-95 transition-all">
<span class="material-symbols-outlined text-[20px]">chevron_right</span>
</button>
</div>
<!-- Cashflow Mode Toggle (Chi | Thu) -->
<div class="grid grid-cols-2 p-1 bg-surface-container-high rounded-xl gap-1">
<button class="flex items-center justify-center gap-1.5 py-2.5 rounded-lg bg-surface-container-lowest text-primary font-label-lg text-label-lg shadow-sm font-semibold transition-all">
<span class="material-symbols-outlined text-[18px]">arrow_outward</span>
<span>Chi tiêu</span>
</button>
<button class="flex items-center justify-center gap-1.5 py-2.5 rounded-lg text-on-surface-variant font-label-lg text-label-lg transition-all hover:text-on-surface">
<span class="material-symbols-outlined text-[18px]">arrow_downward</span>
<span>Thu nhập</span>
</button>
</div>
</div>
<!-- Main Donut Analysis Card -->
<div class="bg-surface-container-lowest rounded-2xl p-space-lg shadow-sm flex flex-col items-center">
<div class="w-full flex items-center justify-between mb-space-sm">
<span class="font-label-lg text-label-lg text-on-surface-variant font-semibold">Cơ cấu chi tiêu</span>
<span class="inline-flex items-center px-2 py-0.5 rounded-full bg-secondary-container text-on-secondary-container font-label-sm text-label-sm font-semibold">
        4 danh mục
      </span>
</div>
<!-- Interactive / Tactile Donut Chart -->
<div class="relative w-56 h-56 my-2 flex items-center justify-center">
<svg class="w-full h-full -rotate-90" viewbox="0 0 160 160">
<!-- Circumference = 2 * PI * 62 ≈ 389.56 -->
<!-- Track Background -->
<circle cx="80" cy="80" fill="transparent" r="62" stroke="#eceef0" stroke-width="20"></circle>
<!-- Di chuyển: 7.7% -> stroke-dasharray="30 360", offset = -(239.6 + 69.7 + 49.9) = -359.2 -->
<circle class="transition-all duration-700 ease-out" cx="80" cy="80" fill="transparent" r="62" stroke="#38bdf8" stroke-dasharray="30 360" stroke-dashoffset="-359.5" stroke-width="20"></circle>
<!-- Hóa đơn: 12.8% -> stroke-dasharray="49.9 340", offset = -(239.6 + 69.7) = -309.3 -->
<circle class="transition-all duration-700 ease-out" cx="80" cy="80" fill="transparent" r="62" stroke="#f59e0b" stroke-dasharray="49.9 340" stroke-dashoffset="-309.3" stroke-width="20"></circle>
<!-- Giải trí: 17.9% -> stroke-dasharray="69.7 320", offset = -239.6 -->
<circle class="transition-all duration-700 ease-out" cx="80" cy="80" fill="transparent" r="62" stroke="#ea580c" stroke-dasharray="69.7 320" stroke-dashoffset="-239.6" stroke-width="20"></circle>
<!-- Ăn uống: 61.5% -> stroke-dasharray="239.6 150", offset = 0 -->
<circle class="transition-all duration-700 ease-out" cx="80" cy="80" fill="transparent" r="62" stroke="#005c55" stroke-dasharray="239.6 150" stroke-dashoffset="0" stroke-width="20"></circle>
</svg>
<!-- Donut Center Information -->
<div class="absolute inset-0 flex flex-col items-center justify-center pointer-events-none text-center px-4">
<span class="font-label-sm text-label-sm text-on-surface-variant font-medium uppercase tracking-wider">Tổng chi tháng</span>
<span class="font-headline-md text-headline-md font-bold text-on-surface mt-0.5 tracking-tight">3.900.000đ</span>
<span class="mt-1 flex items-center gap-0.5 text-error font-label-sm text-label-sm font-semibold">
<span class="material-symbols-outlined text-[13px]">arrow_upward</span> +30%
        </span>
</div>
</div>
<!-- Category Breakdown Ledger (Legend) -->
<div class="w-full flex flex-col gap-space-sm mt-space-md">
<!-- Item 1: Ăn uống -->
<div class="flex items-center justify-between p-2.5 rounded-xl hover:bg-surface-container-low transition-colors">
<div class="flex items-center gap-space-sm">
<div class="w-10 h-10 rounded-full flex items-center justify-center bg-primary text-on-primary shadow-sm">
<span class="material-symbols-outlined text-[20px]">restaurant</span>
</div>
<div class="flex flex-col">
<span class="font-body-md text-body-md font-semibold text-on-surface">Ăn uống</span>
<div class="flex items-center gap-1.5">
<span class="w-2 h-2 rounded-full bg-[#005c55]"></span>
<span class="font-label-md text-label-md text-on-surface-variant">61,5% chi tiêu</span>
</div>
</div>
</div>
<div class="text-right">
<span class="font-label-lg text-label-lg font-semibold text-on-surface tabular-nums">2.400.000đ</span>
<div class="font-label-sm text-label-sm text-on-surface-variant">18 giao dịch</div>
</div>
</div>
<!-- Item 2: Giải trí -->
<div class="flex items-center justify-between p-2.5 rounded-xl hover:bg-surface-container-low transition-colors">
<div class="flex items-center gap-space-sm">
<div class="w-10 h-10 rounded-full flex items-center justify-center bg-[#ea580c] text-on-primary shadow-sm">
<span class="material-symbols-outlined text-[20px]">sports_esports</span>
</div>
<div class="flex flex-col">
<span class="font-body-md text-body-md font-semibold text-on-surface">Giải trí</span>
<div class="flex items-center gap-1.5">
<span class="w-2 h-2 rounded-full bg-[#ea580c]"></span>
<span class="font-label-md text-label-md text-on-surface-variant">17,9% chi tiêu</span>
</div>
</div>
</div>
<div class="text-right">
<span class="font-label-lg text-label-lg font-semibold text-on-surface tabular-nums">700.000đ</span>
<div class="font-label-sm text-label-sm text-on-surface-variant">4 giao dịch</div>
</div>
</div>
<!-- Item 3: Hóa đơn & tiện ích -->
<div class="flex items-center justify-between p-2.5 rounded-xl hover:bg-surface-container-low transition-colors">
<div class="flex items-center gap-space-sm">
<div class="w-10 h-10 rounded-full flex items-center justify-center bg-[#f59e0b] text-on-primary shadow-sm">
<span class="material-symbols-outlined text-[20px]">receipt</span>
</div>
<div class="flex flex-col">
<span class="font-body-md text-body-md font-semibold text-on-surface">Hóa đơn &amp; tiện ích</span>
<div class="flex items-center gap-1.5">
<span class="w-2 h-2 rounded-full bg-[#f59e0b]"></span>
<span class="font-label-md text-label-md text-on-surface-variant">12,8% chi tiêu</span>
</div>
</div>
</div>
<div class="text-right">
<span class="font-label-lg text-label-lg font-semibold text-on-surface tabular-nums">500.000đ</span>
<div class="font-label-sm text-label-sm text-on-surface-variant">2 giao dịch</div>
</div>
</div>
<!-- Item 4: Di chuyển -->
<div class="flex items-center justify-between p-2.5 rounded-xl hover:bg-surface-container-low transition-colors">
<div class="flex items-center gap-space-sm">
<div class="w-10 h-10 rounded-full flex items-center justify-center bg-[#38bdf8] text-on-primary shadow-sm">
<span class="material-symbols-outlined text-[20px]">directions_car</span>
</div>
<div class="flex flex-col">
<span class="font-body-md text-body-md font-semibold text-on-surface">Di chuyển</span>
<div class="flex items-center gap-1.5">
<span class="w-2 h-2 rounded-full bg-[#38bdf8]"></span>
<span class="font-label-md text-label-md text-on-surface-variant">7,7% chi tiêu</span>
</div>
</div>
</div>
<div class="text-right">
<span class="font-label-lg text-label-lg font-semibold text-on-surface tabular-nums">300.000đ</span>
<div class="font-label-sm text-label-sm text-on-surface-variant">7 giao dịch</div>
</div>
</div>
</div>
</div>
<!-- Comparison Card -->
<div class="bg-surface-container-lowest rounded-2xl p-space-md shadow-sm flex flex-col gap-space-sm">
<div class="flex items-center justify-between">
<div class="flex items-center gap-space-xs">
<span class="material-symbols-outlined text-primary text-[20px]">compare_arrows</span>
<span class="font-headline-sm text-headline-sm font-semibold text-on-surface">So sánh với Tháng 10</span>
</div>
<span class="font-label-sm text-label-sm text-on-surface-variant font-medium">Tháng liền kề</span>
</div>
<div class="grid grid-cols-2 gap-space-sm mt-1">
<!-- Chi Comparison -->
<div class="bg-error-container/40 p-3 rounded-xl flex items-center gap- space-sm">
<div class="w-9 h-9 rounded-full bg-error flex items-center justify-center shrink-0 shadow-sm">
<span class="material-symbols-outlined text-on-error text-[18px]">trending_up</span>
</div>
<div class="flex flex-col min-w-0">
<span class="font-label-sm text-label-sm text-on-surface-variant font-medium">Tổng Chi</span>
<div class="flex items-baseline gap-1 mt-0.5">
<span class="font-headline-sm text-headline-sm font-bold text-error">+30%</span>
<span class="font-label-sm text-label-sm text-on-surface-variant truncate">(+900k)</span>
</div>
</div>
</div>
<!-- Thu Comparison -->
<div class="bg-secondary-container/60 p-3 rounded-xl flex items-center gap-space-sm">
<div class="w-9 h-9 rounded-full bg-primary-container flex items-center justify-center shrink-0 shadow-sm">
<span class="material-symbols-outlined text-on-primary text-[18px]">trending_up</span>
</div>
<div class="flex flex-col min-w-0">
<span class="font-label-sm text-label-sm text-on-surface-variant font-medium">Tổng Thu</span>
<div class="flex items-baseline gap-1 mt-0.5">
<span class="font-headline-sm text-headline-sm font-bold text-primary">+13%</span>
<span class="font-label-sm text-label-sm text-on-surface-variant truncate">(+1.2M)</span>
</div>
</div>
</div>
</div>
</div>
<!-- Weekly Bar Chart Breakdown -->
<div class="bg-surface-container-lowest rounded-2xl p-space-lg shadow-sm flex flex-col gap-space-md">
<div class="flex items-center justify-between">
<div class="flex flex-col">
<span class="font-headline-sm text-headline-sm font-semibold text-on-surface">Chi tiêu theo tuần</span>
<span class="font-label-sm text-label-sm text-on-surface-variant">Phân bổ 6 tuần trong Tháng 11</span>
</div>
<div class="flex items-center gap-1 bg-surface-container-high px-2 py-1 rounded-full text-on-surface-variant font-label-sm text-label-sm font-medium">
<span class="w-2 h-2 rounded-full bg-primary-container"></span>
<span>Mức chi</span>
</div>
</div>
<!-- Visual Bar Chart Container -->
<div class="w-full flex flex-col pt-4">
<!-- Chart Canvas Area -->
<div class="relative w-full h-44 flex items-end justify-between px-2 pb-2">
<!-- Horizontal Guideline 1.5M -->
<div class="absolute inset-x-0 top-3 flex items-center opacity-30 pointer-events-none">
<div class="w-full h-px bg-outline"></div>
</div>
<span class="absolute right-0 top-0 font-label-sm text-[10px] text-outline font-semibold">1.500k</span>
<!-- Horizontal Guideline 800k -->
<div class="absolute inset-x-0 top-20 flex items-center opacity-20 pointer-events-none">
<div class="w-full h-px bg-outline"></div>
</div>
<span class="absolute right-0 top-[72px] font-label-sm text-[10px] text-outline font-semibold">800k</span>
<!-- Horizontal Base Line -->
<div class="absolute inset-x-0 bottom-2 flex items-center opacity-40">
<div class="w-full h-px bg-outline"></div>
</div>
<!-- Bar 1: 500k (33% height) -->
<div class="flex flex-col items-center gap-1 z-10 w-9">
<span class="font-label-sm text-[10px] font-semibold text-on-surface-variant">500k</span>
<div class="w-7 bg-primary-fixed-dim hover:bg-primary-container transition-all rounded-t-lg shadow-sm flex items-end justify-center" style="height: 48px;"></div>
</div>
<!-- Bar 2: 800k (53% height) -->
<div class="flex flex-col items-center gap-1 z-10 w-9">
<span class="font-label-sm text-[10px] font-semibold text-on-surface-variant">800k</span>
<div class="w-7 bg-primary-fixed-dim hover:bg-primary-container transition-all rounded-t-lg shadow-sm flex items-end justify-center" style="height: 76px;"></div>
</div>
<!-- Bar 3: 1.100k (73% height) -->
<div class="flex flex-col items-center gap-1 z-10 w-9">
<span class="font-label-sm text-[10px] font-semibold text-on-surface-variant">1.100k</span>
<div class="w-7 bg-primary-container hover:bg-primary transition-all rounded-t-lg shadow-sm flex items-end justify-center" style="height: 104px;"></div>
</div>
<!-- Bar 4: 1.500k (100% height - Peak) -->
<div class="flex flex-col items-center gap-1 z-10 w-9">
<div class="px-1.5 py-0.5 rounded-full bg-error text-on-error font-label-sm text-[9px] font-bold shadow-xs">Đỉnh</div>
<div class="w-7 bg-primary hover:brightness-110 transition-all rounded-t-lg shadow-md flex items-end justify-center" style="height: 138px;"></div>
</div>
<!-- Bar 5: 0đ (Flat / zero state) -->
<div class="flex flex-col items-center gap-1 z-10 w-9">
<span class="font-label-sm text-[10px] font-semibold text-outline">0đ</span>
<div class="w-7 bg-surface-container-high rounded-full" style="height: 4px;"></div>
</div>
<!-- Bar 6: 0đ (Flat / zero state) -->
<div class="flex flex-col items-center gap-1 z-10 w-9">
<span class="font-label-sm text-[10px] font-semibold text-outline">0đ</span>
<div class="w-7 bg-surface-container-high rounded-full" style="height: 4px;"></div>
</div>
</div>
<!-- X-Axis Labels -->
<div class="flex justify-between px-2 pt-2">
<span class="w-9 text-center font-label-sm text-label-sm text-on-surface-variant font-medium">T1</span>
<span class="w-9 text-center font-label-sm text-label-sm text-on-surface-variant font-medium">T2</span>
<span class="w-9 text-center font-label-sm text-label-sm text-on-surface-variant font-medium">T3</span>
<span class="w-9 text-center font-label-sm text-label-sm text-primary font-bold">T4</span>
<span class="w-9 text-center font-label-sm text-label-sm text-outline font-medium">T5</span>
<span class="w-9 text-center font-label-sm text-label-sm text-outline font-medium">T6</span>
</div>
</div>
</div>
<!-- Footnote & Transparency Reassurance Banner -->
<div class="bg-surface-container-low rounded-xl p-space-md flex items-start gap-space-sm">
<span class="material-symbols-outlined text-primary text-[20px] shrink-0 mt-0.5">info</span>
<p class="font-body-md text-body-md text-on-surface-variant leading-relaxed">
<span class="font-semibold text-on-surface">Lưu ý:</span> Các giao dịch chuyển tiền giữa các ví không được tính vào báo cáo thu/chi để bảo đảm tính chuẩn xác của dòng tiền thực tế.
    </p>
</div>
</div></main><nav class="fixed bottom-0 w-full z-50 pb-safe bg-surface/85 backdrop-blur-xl shadow-[0_-2px_12px_rgba(0,0,0,0.04)]" data-active-classes="text-primary font-semibold"><div class="h-16 px-space-xs flex items-center justify-around"><a class="flex flex-col items-center justify-center min-w-[56px] min-h-[48px] px-1 text-on-surface-variant hover:text-primary transition-colors" data-path="tong-quan" href="#"><span class="material-symbols-outlined text-[24px]">dashboard</span><span class="font-label-sm text-label-sm mt-0.5 tracking-tight">Tổng quan</span></a><a class="flex flex-col items-center justify-center min-w-[56px] min-h-[48px] px-1 text-on-surface-variant hover:text-primary transition-colors" data-path="giao-dich" href="#"><span class="material-symbols-outlined text-[24px]">receipt_long</span><span class="font-label-sm text-label-sm mt-0.5 tracking-tight">Giao dịch</span></a><a class="flex flex-col items-center justify-center min-w-[56px] min-h-[48px] px-1 text-on-surface-variant hover:text-primary transition-colors" data-path="bao-cao" href="#"><span class="material-symbols-outlined text-[24px]">insights</span><span class="font-label-sm text-label-sm mt-0.5 tracking-tight">Báo cáo</span></a><a class="flex flex-col items-center justify-center min-w-[56px] min-h-[48px] px-1 text-on-surface-variant hover:text-primary transition-colors" data-path="ngan-sach" href="#"><span class="material-symbols-outlined text-[24px]">account_balance</span><span class="font-label-sm text-label-sm mt-0.5 tracking-tight">Ngân sách</span></a><a class="flex flex-col items-center justify-center min-w-[56px] min-h-[48px] px-1 text-on-surface-variant hover:text-primary transition-colors" data-path="them" href="#"><span class="material-symbols-outlined text-[24px]">more_horiz</span><span class="font-label-sm text-label-sm mt-0.5 tracking-tight">Thêm</span></a></div></nav></body></html>

<!-- Sửa giao dịch -->
<!DOCTYPE html>

<html lang="vi"><head><meta charset="utf-8"/><meta content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no, viewport-fit=cover" name="viewport"/><meta content="mobile_stack" name="shell-type"/><link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:opsz,wght,FILL,GRAD@20..48,100..700,0..1,-50..200" rel="stylesheet"/><link href="https://fonts.googleapis.com" rel="preconnect"/><link crossorigin="" href="https://fonts.gstatic.com" rel="preconnect"/><link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&amp;display=swap" rel="stylesheet"/>
<link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&amp;display=swap" rel="stylesheet"/>
<link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&amp;display=swap" rel="stylesheet"/><script src="https://cdn.tailwindcss.com"></script><script id="tailwind-config">tailwind.config = { darkMode: "class", theme: { extend: { colors: { "on-background": "#191c1e", "primary-fixed-dim": "#80d5cb", "on-primary-container": "#a3faef", "background": "#f7f9fb", "surface": "#f7f9fb", "surface-bright": "#f7f9fb", "error-container": "#ffdad6", "primary-container": "#0f766e", "on-surface-variant": "#3e4947", "surface-container-lowest": "#ffffff", "secondary-fixed": "#d8e6dc", "on-error": "#ffffff", "on-tertiary-container": "#d2eefc", "on-primary": "#ffffff", "on-tertiary-fixed": "#021f29", "tertiary-fixed-dim": "#afcbd8", "primary": "#005c55", "surface-container": "#eceef0", "on-error-container": "#93000a", "on-secondary-fixed": "#121e18", "outline": "#6e7977", "primary-fixed": "#9cf2e8", "on-tertiary": "#ffffff", "surface-container-low": "#f2f4f6", "secondary-container": "#d8e6dc", "surface-container-highest": "#e0e3e5", "surface-variant": "#e0e3e5", "error": "#ba1a1a", "secondary": "#54615a", "tertiary-container": "#536d79", "surface-dim": "#d8dadc", "inverse-surface": "#2d3133", "on-secondary": "#ffffff", "on-primary-fixed": "#00201d", "on-primary-fixed-variant": "#00504a", "on-surface": "#191c1e", "tertiary-fixed": "#cbe7f5", "tertiary": "#3b5560", "inverse-primary": "#80d5cb", "surface-tint": "#006a63", "outline-variant": "#bdc9c6", "on-secondary-container": "#5a6760", "on-secondary-fixed-variant": "#3d4a43", "on-tertiary-fixed-variant": "#304a55", "inverse-on-surface": "#eff1f3", "secondary-fixed-dim": "#bccac0", "surface-container-high": "#e6e8ea" }, borderRadius: { "DEFAULT": "0.25rem", "lg": "0.5rem", "xl": "0.75rem", "full": "9999px" }, spacing: { "margin": "1rem", "space-xl": "2rem", "space-lg": "1.5rem", "space-sm": "0.5rem", "margin-tablet": "1.5rem", "space-xs": "0.25rem", "space-md": "1rem", "gutter": "1rem" }, fontFamily: { "label-md": ["Inter"], "display-currency-mobile": ["Inter"], "label-lg": ["Inter"], "body-lg": ["Inter"], "headline-md": ["Inter"], "headline-lg": ["Inter"], "body-md": ["Inter"], "display-currency": ["Inter"], "label-sm": ["Inter"], "headline-sm": ["Inter"] }, fontSize: { "label-md": ["12px", { lineHeight: "16px", letterSpacing: "0.04em", fontWeight: "600" }], "display-currency-mobile": ["30px", { lineHeight: "38px", letterSpacing: "-0.01em", fontWeight: "700" }], "label-lg": ["14px", { lineHeight: "20px", letterSpacing: "0.02em", fontWeight: "600" }], "body-lg": ["16px", { lineHeight: "24px", letterSpacing: "0.01em", fontWeight: "400" }], "headline-md": ["22px", { lineHeight: "28px", letterSpacing: "0em", fontWeight: "600" }], "headline-lg": ["28px", { lineHeight: "36px", letterSpacing: "-0.01em", fontWeight: "600" }], "body-md": ["14px", { lineHeight: "20px", letterSpacing: "0.01em", fontWeight: "400" }], "display-currency": ["36px", { lineHeight: "44px", letterSpacing: "-0.02em", fontWeight: "700" }], "label-sm": ["11px", { lineHeight: "14px", letterSpacing: "0.04em", fontWeight: "500" }], "headline-sm": ["18px", { lineHeight: "24px", letterSpacing: "0em", fontWeight: "600" }] } } } };</script><style>@layer base{html,body{width:100vw;margin:0;padding:0;min-height:100vh;}body{overscroll-behavior-y:none;}.pb-safe{padding-bottom:env(safe-area-inset-bottom,0px);}.pt-safe{padding-top:env(safe-area-inset-top,0px);}main>:first-child{margin-top:0!important;}main>:last-child{margin-bottom:0!important;}}::-webkit-scrollbar{display:none;}</style><style>
    body {
      min-height: max(884px, 100dvh);
    }
  </style>
<style>
    body {
      min-height: max(884px, 100dvh);
    }
  </style>
  </head><body class="bg-surface font-body-md text-on-surface antialiased flex flex-col min-h-screen"><header class="fixed top-0 w-full z-50 bg-surface/80 backdrop-blur-xl pt-safe shadow-[0_1px_8px_rgba(0,0,0,0.04)]"><div class="h-16 px-margin flex items-center justify-between"><button aria-label="Đóng" class="w-12 h-12 -ml-2 rounded-full flex items-center justify-center text-on-surface-variant hover:text-on-surface active:bg-surface-container transition-colors" onclick="history.back()" type="button"><span class="material-symbols-outlined text-[24px]">close</span></button><h1 class="font-headline-sm text-headline-sm text-on-surface text-center flex-1 mx-2 truncate">Them Chi Tieu</h1><div class="flex items-center gap-1 -mr-2"><button aria-label="Trợ giúp" class="w-12 h-12 rounded-full flex items-center justify-center text-on-surface-variant hover:text-on-surface active:bg-surface-container transition-colors" type="button"><span class="material-symbols-outlined text-[24px]">help_outline</span></button><div class="w-8 h-8 rounded-full bg-primary flex items-center justify-center"><span class="material-symbols-outlined text-on-primary text-[18px]">person</span></div></div></div></header><main class="flex flex-col relative w-full px-margin pt-16 pb-24 bg-surface min-h-screen"><div class="flex flex-col w-full gap-4 pb-6">
<!-- Contextual Action Bar -->
<div class="flex items-center justify-between py-1">
<button aria-label="Quay lại" class="w-12 h-12 -ml-2 rounded-full flex items-center justify-center text-on-surface-variant hover:bg-surface-container active:scale-95 transition-all" onclick="history.back()" type="button">
<span class="material-symbols-outlined text-[24px]">arrow_back</span>
</button>
<span class="font-headline-sm text-headline-sm text-on-surface">Sửa giao dịch</span>
<button aria-label="Xóa giao dịch" class="h-12 px-3 -mr-2 rounded-full flex items-center gap-1.5 text-error hover:bg-error-container/40 active:scale-95 transition-all" id="delete-tx-btn" type="button">
<span class="material-symbols-outlined text-[20px]">delete</span>
<span class="font-label-lg text-label-lg">Xóa</span>
</button>
</div>
<!-- Locked Segmented Control: Chi | Thu -->
<div aria-label="Loại giao dịch (đã khóa)" class="bg-surface-container p-1 rounded-xl grid grid-cols-2 gap-1" role="group">
<button class="h-11 rounded-lg bg-error-container text-on-error-container font-label-lg text-label-lg flex items-center justify-center gap-1.5 shadow-sm cursor-default" disabled="" type="button">
<span class="material-symbols-outlined text-[16px]">lock</span>
<span>Chi</span>
</button>
<button aria-disabled="true" class="h-11 rounded-lg text-on-surface-variant/40 font-label-lg text-label-lg flex items-center justify-center gap-1.5 opacity-50 cursor-not-allowed" disabled="" type="button">
<span>Thu</span>
</button>
</div>
<!-- Prominent Amount Input -->
<div class="bg-surface-container-lowest rounded-xl p-4 shadow-sm flex flex-col gap-1">
<label class="font-label-md text-label-md text-on-surface-variant" for="amount-input">Số tiền</label>
<div class="flex items-baseline gap-1">
<span class="font-display-currency-mobile text-display-currency-mobile text-error select-none">−</span>
<input class="w-full bg-transparent font-display-currency-mobile text-display-currency-mobile text-error tabular-nums focus:outline-none" id="amount-input" inputmode="numeric" type="text" value="1.400.000đ"/>
</div>
</div>
<!-- Category Chips -->
<div class="flex flex-col gap-2">
<span class="font-label-md text-label-md text-on-surface-variant px-1">Danh mục</span>
<div class="flex flex-wrap gap-2" id="category-chips">
<button class="cat-chip h-11 px-3.5 rounded-full bg-primary text-on-primary font-label-lg text-label-lg flex items-center gap-2 shadow-sm transition-all active:scale-95" data-cat="food" type="button">
<span class="material-symbols-outlined text-[18px]" style="font-variation-settings: 'FILL' 1;">restaurant</span>
<span>Ăn uống</span>
</button>
<button class="cat-chip h-11 px-3.5 rounded-full bg-surface-container-lowest text-on-surface-variant font-label-lg text-label-lg flex items-center gap-2 shadow-sm transition-all active:scale-95" data-cat="transport" type="button">
<span class="material-symbols-outlined text-[18px]">directions_car</span>
<span>Di chuyển</span>
</button>
<button class="cat-chip h-11 px-3.5 rounded-full bg-surface-container-lowest text-on-surface-variant font-label-lg text-label-lg flex items-center gap-2 shadow-sm transition-all active:scale-95" data-cat="entertainment" type="button">
<span class="material-symbols-outlined text-[18px]">movie</span>
<span>Giải trí</span>
</button>
<button class="cat-chip h-11 px-3.5 rounded-full bg-surface-container-lowest text-on-surface-variant font-label-lg text-label-lg flex items-center gap-2 shadow-sm transition-all active:scale-95" data-cat="bills" type="button">
<span class="material-symbols-outlined text-[18px]">receipt_long</span>
<span>Hóa đơn &amp; tiện ích</span>
</button>
<button class="cat-chip h-11 px-3.5 rounded-full bg-surface-container-lowest text-on-surface-variant font-label-lg text-label-lg flex items-center gap-2 shadow-sm transition-all active:scale-95" data-cat="housing" type="button">
<span class="material-symbols-outlined text-[18px]">home</span>
<span>Nhà ở</span>
</button>
<button class="cat-chip h-11 px-3.5 rounded-full bg-surface-container-lowest text-on-surface-variant font-label-lg text-label-lg flex items-center gap-2 shadow-sm transition-all active:scale-95" data-cat="shopping" type="button">
<span class="material-symbols-outlined text-[18px]">shopping_bag</span>
<span>Mua sắm</span>
</button>
</div>
</div>
<!-- Wallet Chips -->
<div class="flex flex-col gap-2">
<span class="font-label-md text-label-md text-on-surface-variant px-1">Ví thanh toán</span>
<div class="flex gap-2 overflow-x-auto pb-1" id="wallet-chips">
<button class="wallet-chip shrink-0 h-14 px-3.5 rounded-xl bg-primary text-on-primary flex items-center gap-2.5 shadow-sm transition-all active:scale-95" type="button">
<span class="material-symbols-outlined text-[20px]">account_balance</span>
<div class="flex flex-col items-start">
<span class="font-label-lg text-label-lg leading-tight">Vietcombank</span>
<span class="font-label-sm text-label-sm opacity-90 tabular-nums">12.450.000đ</span>
</div>
</button>
<button class="wallet-chip shrink-0 h-14 px-3.5 rounded-xl bg-surface-container-lowest text-on-surface-variant flex items-center gap-2.5 shadow-sm transition-all active:scale-95" type="button">
<span class="material-symbols-outlined text-[20px]">payments</span>
<div class="flex flex-col items-start">
<span class="font-label-lg text-label-lg leading-tight">Tiền mặt</span>
<span class="font-label-sm text-label-sm text-outline tabular-nums">850.000đ</span>
</div>
</button>
<button class="wallet-chip shrink-0 h-14 px-3.5 rounded-xl bg-surface-container-lowest text-on-surface-variant flex items-center gap-2.5 shadow-sm transition-all active:scale-95" type="button">
<span class="material-symbols-outlined text-[20px]">account_balance_wallet</span>
<div class="flex flex-col items-start">
<span class="font-label-lg text-label-lg leading-tight">MoMo</span>
<span class="font-label-sm text-label-sm text-outline tabular-nums">2.100.000đ</span>
</div>
</button>
</div>
</div>
<!-- Date Chips -->
<div class="flex flex-col gap-2">
<div class="flex items-center justify-between px-1">
<span class="font-label-md text-label-md text-on-surface-variant">Ngày giao dịch</span>
<span class="font-label-md text-label-md text-primary" id="selected-date-text">26/11/2026</span>
</div>
<div class="flex gap-2" id="date-chips">
<button class="date-chip flex-1 h-11 rounded-xl bg-primary text-on-primary font-label-lg text-label-lg flex items-center justify-center shadow-sm transition-all active:scale-95" data-date="26/11/2026" type="button">Hôm nay</button>
<button class="date-chip flex-1 h-11 rounded-xl bg-surface-container-lowest text-on-surface-variant font-label-lg text-label-lg flex items-center justify-center shadow-sm transition-all active:scale-95" data-date="25/11/2026" type="button">Hôm qua</button>
<button class="date-chip flex-1 h-11 rounded-xl bg-surface-container-lowest text-on-surface-variant font-label-lg text-label-lg flex items-center justify-center gap-1 shadow-sm transition-all active:scale-95" data-date="26/11/2026" type="button">
<span class="material-symbols-outlined text-[18px]">calendar_today</span>
<span>Chọn ngày</span>
</button>
</div>
</div>
<!-- Note Field -->
<div class="bg-surface-container-lowest rounded-xl p-3.5 shadow-sm flex flex-col gap-1">
<label class="font-label-md text-label-md text-on-surface-variant" for="note-input">Ghi chú</label>
<input class="w-full bg-transparent font-body-lg text-body-lg text-on-surface focus:outline-none" id="note-input" placeholder="Nhập ghi chú..." type="text" value="Liên hoan nhóm"/>
</div>
<!-- Tags Section -->
<div class="bg-surface-container-lowest rounded-xl p-3.5 shadow-sm flex flex-col gap-2.5">
<span class="font-label-md text-label-md text-on-surface-variant">Thẻ</span>
<div class="flex flex-wrap items-center gap-2" id="tags-container">
<span class="tag-pill h-9 pl-3 pr-1.5 rounded-full bg-secondary-container text-on-secondary-container font-label-md text-label-md flex items-center gap-1">
<span>bạn bè</span>
<button aria-label="Xóa thẻ bạn bè" class="remove-tag-btn w-6 h-6 rounded-full flex items-center justify-center hover:bg-surface-container-high transition-colors" type="button">
<span class="material-symbols-outlined text-[16px]">close</span>
</button>
</span>
<input class="flex-1 min-w-[100px] h-9 bg-transparent font-body-md text-body-md text-on-surface placeholder:text-outline focus:outline-none" id="add-tag-input" placeholder="Thêm thẻ" type="text"/>
</div>
</div>
<!-- Read-only Timestamp -->
<p class="font-label-sm text-label-sm text-outline text-center py-1">Tạo lúc 26/11/2026</p>
<!-- Primary Save Button -->
<button class="w-full h-12 bg-primary hover:bg-primary-container active:scale-[0.99] text-on-primary font-label-lg text-label-lg rounded-lg shadow-sm flex items-center justify-center gap-2 transition-all" id="save-changes-btn" type="button">
<span class="material-symbols-outlined text-[20px]">check</span>
<span>Lưu thay đổi</span>
</button>
</div>
<script>
  (function () {
    const catChips = document.querySelectorAll('.cat-chip');
    catChips.forEach((chip) => {
      chip.addEventListener('click', () => {
        catChips.forEach((c) => {
          c.classList.remove('bg-primary', 'text-on-primary');
          c.classList.add('bg-surface-container-lowest', 'text-on-surface-variant');
        });
        chip.classList.remove('bg-surface-container-lowest', 'text-on-surface-variant');
        chip.classList.add('bg-primary', 'text-on-primary');
      });
    });

    const walletChips = document.querySelectorAll('.wallet-chip');
    walletChips.forEach((chip) => {
      chip.addEventListener('click', () => {
        walletChips.forEach((c) => {
          c.classList.remove('bg-primary', 'text-on-primary');
          c.classList.add('bg-surface-container-lowest', 'text-on-surface-variant');
        });
        chip.classList.remove('bg-surface-container-lowest', 'text-on-surface-variant');
        chip.classList.add('bg-primary', 'text-on-primary');
      });
    });

    const dateChips = document.querySelectorAll('.date-chip');
    const dateText = document.getElementById('selected-date-text');
    dateChips.forEach((chip) => {
      chip.addEventListener('click', () => {
        dateChips.forEach((c) => {
          c.classList.remove('bg-primary', 'text-on-primary');
          c.classList.add('bg-surface-container-lowest', 'text-on-surface-variant');
        });
        chip.classList.remove('bg-surface-container-lowest', 'text-on-surface-variant');
        chip.classList.add('bg-primary', 'text-on-primary');
        if (chip.dataset.date) {
          dateText.textContent = chip.dataset.date;
        }
      });
    });

    const tagsContainer = document.getElementById('tags-container');
    const addTagInput = document.getElementById('add-tag-input');

    tagsContainer.addEventListener('click', (e) => {
      const btn = e.target.closest('.remove-tag-btn');
      if (btn) {
        btn.closest('.tag-pill').remove();
      }
    });

    addTagInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && addTagInput.value.trim() !== '') {
        e.preventDefault();
        const val = addTagInput.value.trim();
        const pill = document.createElement('span');
        pill.className = 'tag-pill h-9 pl-3 pr-1.5 rounded-full bg-secondary-container text-on-secondary-container font-label-md text-label-md flex items-center gap-1';
        pill.innerHTML = `<span>${val}</span><button type="button" aria-label="Xóa thẻ ${val}" class="remove-tag-btn w-6 h-6 rounded-full flex items-center justify-center hover:bg-surface-container-high transition-colors"><span class="material-symbols-outlined text-[16px]">close</span></button>`;
        tagsContainer.insertBefore(pill, addTagInput);
        addTagInput.value = '';
      }
    });

    const saveBtn = document.getElementById('save-changes-btn');
    saveBtn.addEventListener('click', () => {
      saveBtn.innerHTML = '<span class="material-symbols-outlined text-[20px]">check_circle</span><span>Đã lưu thay đổi</span>';
      setTimeout(() => {
        saveBtn.innerHTML = '<span class="material-symbols-outlined text-[20px]">check</span><span>Lưu thay đổi</span>';
      }, 1500);
    });
  })();
</script></main><aside class="fixed bottom-0 w-full z-50 bg-surface/90 backdrop-blur-xl pb-safe shadow-[0_-2px_12px_rgba(15,23,42,0.06)]"><div class="px-margin py-3"><button class="w-full h-12 bg-primary hover:bg-primary-container active:scale-[0.99] text-on-primary font-label-lg text-label-lg rounded-lg shadow-sm flex items-center justify-center gap-2 transition-all" form="transaction-form" type="submit"><span class="material-symbols-outlined text-[20px]">check</span><span>Lưu giao dịch</span></button></div></aside></body></html>

<!-- Sửa giao dịch - Snackbar đã xóa -->
<!DOCTYPE html>

<html lang="vi"><head><meta charset="utf-8"/><meta content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no, viewport-fit=cover" name="viewport"/><meta content="mobile_stack" name="shell-type"/><link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:opsz,wght,FILL,GRAD@20..48,100..700,0..1,-50..200" rel="stylesheet"/><link href="https://fonts.googleapis.com" rel="preconnect"/><link crossorigin="" href="https://fonts.gstatic.com" rel="preconnect"/><link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&amp;display=swap" rel="stylesheet"/>
<link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&amp;display=swap" rel="stylesheet"/>
<link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&amp;display=swap" rel="stylesheet"/><script src="https://cdn.tailwindcss.com"></script><script id="tailwind-config">tailwind.config = { darkMode: "class", theme: { extend: { colors: { "on-background": "#191c1e", "primary-fixed-dim": "#80d5cb", "on-primary-container": "#a3faef", "background": "#f7f9fb", "surface": "#f7f9fb", "surface-bright": "#f7f9fb", "error-container": "#ffdad6", "primary-container": "#0f766e", "on-surface-variant": "#3e4947", "surface-container-lowest": "#ffffff", "secondary-fixed": "#d8e6dc", "on-error": "#ffffff", "on-tertiary-container": "#d2eefc", "on-primary": "#ffffff", "on-tertiary-fixed": "#021f29", "tertiary-fixed-dim": "#afcbd8", "primary": "#005c55", "surface-container": "#eceef0", "on-error-container": "#93000a", "on-secondary-fixed": "#121e18", "outline": "#6e7977", "primary-fixed": "#9cf2e8", "on-tertiary": "#ffffff", "surface-container-low": "#f2f4f6", "secondary-container": "#d8e6dc", "surface-container-highest": "#e0e3e5", "surface-variant": "#e0e3e5", "error": "#ba1a1a", "secondary": "#54615a", "tertiary-container": "#536d79", "surface-dim": "#d8dadc", "inverse-surface": "#2d3133", "on-secondary": "#ffffff", "on-primary-fixed": "#00201d", "on-primary-fixed-variant": "#00504a", "on-surface": "#191c1e", "tertiary-fixed": "#cbe7f5", "tertiary": "#3b5560", "inverse-primary": "#80d5cb", "surface-tint": "#006a63", "outline-variant": "#bdc9c6", "on-secondary-container": "#5a6760", "on-secondary-fixed-variant": "#3d4a43", "on-tertiary-fixed-variant": "#304a55", "inverse-on-surface": "#eff1f3", "secondary-fixed-dim": "#bccac0", "surface-container-high": "#e6e8ea" }, borderRadius: { "DEFAULT": "0.25rem", "lg": "0.5rem", "xl": "0.75rem", "full": "9999px" }, spacing: { "margin": "1rem", "space-xl": "2rem", "space-lg": "1.5rem", "space-sm": "0.5rem", "margin-tablet": "1.5rem", "space-xs": "0.25rem", "space-md": "1rem", "gutter": "1rem" }, fontFamily: { "label-md": ["Inter"], "display-currency-mobile": ["Inter"], "label-lg": ["Inter"], "body-lg": ["Inter"], "headline-md": ["Inter"], "headline-lg": ["Inter"], "body-md": ["Inter"], "display-currency": ["Inter"], "label-sm": ["Inter"], "headline-sm": ["Inter"] }, fontSize: { "label-md": ["12px", { lineHeight: "16px", letterSpacing: "0.04em", fontWeight: "600" }], "display-currency-mobile": ["30px", { lineHeight: "38px", letterSpacing: "-0.01em", fontWeight: "700" }], "label-lg": ["14px", { lineHeight: "20px", letterSpacing: "0.02em", fontWeight: "600" }], "body-lg": ["16px", { lineHeight: "24px", letterSpacing: "0.01em", fontWeight: "400" }], "headline-md": ["22px", { lineHeight: "28px", letterSpacing: "0em", fontWeight: "600" }], "headline-lg": ["28px", { lineHeight: "36px", letterSpacing: "-0.01em", fontWeight: "600" }], "body-md": ["14px", { lineHeight: "20px", letterSpacing: "0.01em", fontWeight: "400" }], "display-currency": ["36px", { lineHeight: "44px", letterSpacing: "-0.02em", fontWeight: "700" }], "label-sm": ["11px", { lineHeight: "14px", letterSpacing: "0.04em", fontWeight: "500" }], "headline-sm": ["18px", { lineHeight: "24px", letterSpacing: "0em", fontWeight: "600" }] } } } };</script><style>@layer base{html,body{width:100vw;margin:0;padding:0;min-height:100vh;}body{overscroll-behavior-y:none;}.pb-safe{padding-bottom:env(safe-area-inset-bottom,0px);}.pt-safe{padding-top:env(safe-area-inset-top,0px);}main>:first-child{margin-top:0!important;}main>:last-child{margin-bottom:0!important;}}::-webkit-scrollbar{display:none;}</style><style>
    body {
      min-height: max(884px, 100dvh);
    }
  </style>
<style>
    body {
      min-height: max(884px, 100dvh);
    }
  </style>
  </head><body class="bg-surface font-body-md text-on-surface antialiased flex flex-col min-h-screen"><header class="fixed top-0 w-full z-50 bg-surface/80 backdrop-blur-xl pt-safe shadow-[0_1px_8px_rgba(0,0,0,0.04)]"><div class="h-16 px-margin flex items-center justify-between"><button aria-label="Đóng" class="w-12 h-12 -ml-2 rounded-full flex items-center justify-center text-on-surface-variant hover:text-on-surface active:bg-surface-container transition-colors" onclick="history.back()" type="button"><span class="material-symbols-outlined text-[24px]">close</span></button><h1 class="font-headline-sm text-headline-sm text-on-surface text-center flex-1 mx-2 truncate">Them Chi Tieu</h1><div class="flex items-center gap-1 -mr-2"><button aria-label="Trợ giúp" class="w-12 h-12 rounded-full flex items-center justify-center text-on-surface-variant hover:text-on-surface active:bg-surface-container transition-colors" type="button"><span class="material-symbols-outlined text-[24px]">help_outline</span></button><div class="w-8 h-8 rounded-full bg-primary flex items-center justify-center"><span class="material-symbols-outlined text-on-primary text-[18px]">person</span></div></div></div></header><main class="flex flex-col relative w-full px-margin pt-16 pb-24 bg-surface min-h-screen"><div class="flex flex-col w-full gap-space-md pb-space-xl">
<!-- Segmented Control (Locked: Chi selected, Thu disabled) & Delete Action -->
<div class="flex items-center justify-between gap-space-sm pt-space-sm">
<div class="flex-1 bg-surface-container p-1 rounded-full grid grid-cols-2 gap-1">
<button aria-pressed="true" class="h-10 rounded-full bg-error-container text-on-error-container font-label-lg text-label-lg flex items-center justify-center gap-1.5 shadow-sm transition-all" type="button">
<span class="material-symbols-outlined text-[18px]" style="font-variation-settings: 'FILL' 1;">remove_circle</span>
<span>Chi</span>
</button>
<button aria-disabled="true" class="h-10 rounded-full text-on-surface-variant/40 font-label-lg text-label-lg flex items-center justify-center gap-1.5 cursor-not-allowed" disabled="" type="button">
<span class="material-symbols-outlined text-[18px]">add_circle</span>
<span>Thu</span>
</button>
</div>
<button aria-label="Xóa giao dịch" class="h-12 px-3 rounded-full bg-error-container/60 text-on-error-container font-label-md text-label-md flex items-center gap-1.5 active:scale-95 transition-transform" id="delete-trigger-btn" type="button">
<span class="material-symbols-outlined text-[20px]">delete</span>
<span>Xóa</span>
</button>
</div>
<!-- Amount Display Card -->
<div class="bg-surface-container-lowest rounded-xl p-space-md shadow-sm flex flex-col gap-1">
<div class="flex items-center justify-between">
<span class="font-label-md text-label-md text-on-surface-variant">Số tiền chi</span>
<span class="font-label-sm text-label-sm text-on-error-container bg-error-container px-2.5 py-0.5 rounded-full">− Chi phí</span>
</div>
<div class="flex items-baseline gap-1 mt-1">
<span class="font-display-currency-mobile text-display-currency-mobile text-error tabular-nums tracking-tight">- 1.400.000</span>
<span class="font-headline-sm text-headline-sm text-on-surface-variant">₫</span>
</div>
</div>
<!-- Category Selection -->
<div class="bg-surface-container-lowest rounded-xl p-space-md shadow-sm flex flex-col gap-space-sm">
<span class="font-label-md text-label-md text-on-surface-variant">Danh mục</span>
<div class="grid grid-cols-2 gap-space-sm">
<button class="h-12 px-3 rounded-xl bg-primary-fixed text-on-primary-fixed flex items-center gap-2.5 shadow-sm transition-all" type="button">
<span class="w-8 h-8 rounded-full bg-primary text-on-primary flex items-center justify-center shrink-0">
<span class="material-symbols-outlined text-[18px]" style="font-variation-settings: 'FILL' 1;">restaurant</span>
</span>
<span class="font-label-lg text-label-lg truncate">Ăn uống</span>
</button>
<button class="h-12 px-3 rounded-xl bg-surface-container-low text-on-surface-variant flex items-center gap-2.5 hover:bg-surface-container transition-colors" type="button">
<span class="w-8 h-8 rounded-full bg-surface-container-high text-on-surface-variant flex items-center justify-center shrink-0">
<span class="material-symbols-outlined text-[18px]">shopping_bag</span>
</span>
<span class="font-body-md text-body-md truncate">Mua sắm</span>
</button>
<button class="h-12 px-3 rounded-xl bg-surface-container-low text-on-surface-variant flex items-center gap-2.5 hover:bg-surface-container transition-colors" type="button">
<span class="w-8 h-8 rounded-full bg-surface-container-high text-on-surface-variant flex items-center justify-center shrink-0">
<span class="material-symbols-outlined text-[18px]">directions_car</span>
</span>
<span class="font-body-md text-body-md truncate">Di chuyển</span>
</button>
<button class="h-12 px-3 rounded-xl bg-surface-container-low text-on-surface-variant flex items-center gap-2.5 hover:bg-surface-container transition-colors" type="button">
<span class="w-8 h-8 rounded-full bg-surface-container-high text-on-surface-variant flex items-center justify-center shrink-0">
<span class="material-symbols-outlined text-[18px]">receipt_long</span>
</span>
<span class="font-body-md text-body-md truncate">Hóa đơn</span>
</button>
</div>
</div>
<!-- Wallet Selection -->
<div class="bg-surface-container-lowest rounded-xl p-space-md shadow-sm flex flex-col gap-space-sm">
<span class="font-label-md text-label-md text-on-surface-variant">Ví thanh toán</span>
<div class="grid grid-cols-2 gap-space-sm">
<button class="h-14 px-3 rounded-xl bg-secondary-container text-on-secondary-container flex items-center gap-2.5 shadow-sm transition-all" type="button">
<span class="w-9 h-9 rounded-full bg-primary text-on-primary flex items-center justify-center shrink-0">
<span class="material-symbols-outlined text-[18px]" style="font-variation-settings: 'FILL' 1;">account_balance</span>
</span>
<div class="flex flex-col items-start min-w-0">
<span class="font-label-lg text-label-lg truncate w-full text-left">Vietcombank</span>
<span class="font-label-sm text-label-sm text-on-secondary-container/80 truncate">Đang chọn</span>
</div>
</button>
<button class="h-14 px-3 rounded-xl bg-surface-container-low text-on-surface-variant flex items-center gap-2.5 hover:bg-surface-container transition-colors" type="button">
<span class="w-9 h-9 rounded-full bg-surface-container-high text-on-surface-variant flex items-center justify-center shrink-0">
<span class="material-symbols-outlined text-[18px]">payments</span>
</span>
<div class="flex flex-col items-start min-w-0">
<span class="font-body-md text-body-md truncate w-full text-left">Tiền mặt</span>
<span class="font-label-sm text-label-sm text-outline truncate">Ví chính</span>
</div>
</button>
</div>
</div>
<!-- Date, Note & Tags -->
<div class="bg-surface-container-lowest rounded-xl p-space-md shadow-sm flex flex-col gap-space-md">
<!-- Date -->
<div class="flex items-center justify-between min-h-[48px]">
<div class="flex items-center gap-3">
<span class="w-10 h-10 rounded-full bg-surface-container-low text-primary flex items-center justify-center shrink-0">
<span class="material-symbols-outlined text-[20px]">calendar_today</span>
</span>
<div class="flex flex-col">
<span class="font-label-md text-label-md text-on-surface-variant">Ngày giao dịch</span>
<span class="font-body-lg text-body-lg text-on-surface">Hôm nay (26/11/2026)</span>
</div>
</div>
<span class="material-symbols-outlined text-outline text-[20px]">chevron_right</span>
</div>
<!-- Note -->
<div class="flex items-center gap-3 min-h-[48px]">
<span class="w-10 h-10 rounded-full bg-surface-container-low text-primary flex items-center justify-center shrink-0">
<span class="material-symbols-outlined text-[20px]">edit_note</span>
</span>
<div class="flex flex-col flex-1 min-w-0">
<span class="font-label-md text-label-md text-on-surface-variant">Ghi chú</span>
<span class="font-body-lg text-body-lg text-on-surface truncate">Liên hoan nhóm</span>
</div>
</div>
<!-- Tags -->
<div class="flex flex-col gap-2">
<span class="font-label-md text-label-md text-on-surface-variant">Thẻ</span>
<div class="flex flex-wrap items-center gap-2">
<span class="h-9 px-3 rounded-full bg-tertiary-fixed text-on-tertiary-fixed font-label-md text-label-md flex items-center gap-1.5">
<span>bạn bè</span>
<button aria-label="Xóa thẻ bạn bè" class="w-5 h-5 rounded-full flex items-center justify-center hover:bg-on-tertiary-fixed/10" type="button">
<span class="material-symbols-outlined text-[14px]">close</span>
</button>
</span>
<button class="h-9 px-3 rounded-full bg-surface-container text-on-surface-variant font-label-md text-label-md flex items-center gap-1 hover:bg-surface-container-high transition-colors" type="button">
<span class="material-symbols-outlined text-[16px]">add</span>
<span>Thêm thẻ</span>
</button>
</div>
</div>
<!-- Timestamp Caption -->
<div class="pt-1 flex items-center gap-1.5 text-outline">
<span class="material-symbols-outlined text-[14px]">schedule</span>
<span class="font-label-sm text-label-sm">Tạo lúc 26/11/2026</span>
</div>
</div>
<!-- Save Changes Button -->
<button class="w-full h-12 rounded-lg bg-primary hover:bg-primary-container text-on-primary font-label-lg text-label-lg shadow-sm flex items-center justify-center gap-2 active:scale-[0.99] transition-all" type="button">
<span class="material-symbols-outlined text-[20px]">check</span>
<span>Lưu thay đổi</span>
</button>
<!-- Material 3 Dark Snackbar (Post-Delete State) -->
<div aria-live="polite" class="sticky bottom-20 z-40 w-full bg-inverse-surface text-inverse-on-surface rounded-xl px-4 py-3 shadow-xl flex items-center justify-between gap-3 transition-all duration-300" id="delete-snackbar" role="status">
<div class="flex items-center gap-2.5 min-w-0">
<span class="material-symbols-outlined text-[20px] text-inverse-primary shrink-0">delete_sweep</span>
<span class="font-body-md text-body-md truncate">Đã xóa giao dịch</span>
</div>
<button class="font-label-lg text-label-lg text-inverse-primary px-3 py-2 -mr-1 rounded-lg hover:bg-surface/10 active:bg-surface/20 transition-colors shrink-0" id="undo-delete-btn" type="button">
      Hoàn tác
    </button>
</div>
</div>
<script>
  (function () {
    const snackbar = document.getElementById('delete-snackbar');
    const undoBtn = document.getElementById('undo-delete-btn');
    const deleteTrigger = document.getElementById('delete-trigger-btn');

    if (undoBtn && snackbar) {
      undoBtn.addEventListener('click', function () {
        snackbar.classList.add('opacity-0', 'translate-y-2', 'pointer-events-none');
      });
    }

    if (deleteTrigger && snackbar) {
      deleteTrigger.addEventListener('click', function () {
        snackbar.classList.remove('opacity-0', 'translate-y-2', 'pointer-events-none');
      });
    }
  })();
</script></main><aside class="fixed bottom-0 w-full z-50 bg-surface/90 backdrop-blur-xl pb-safe shadow-[0_-2px_12px_rgba(15,23,42,0.06)]"><div class="px-margin py-3"><button class="w-full h-12 bg-primary hover:bg-primary-container active:scale-[0.99] text-on-primary font-label-lg text-label-lg rounded-lg shadow-sm flex items-center justify-center gap-2 transition-all" form="transaction-form" type="submit"><span class="material-symbols-outlined text-[20px]">check</span><span>Lưu giao dịch</span></button></div></aside></body></html>

<!-- SCR-13 Bộ lọc giao dịch -->
<!DOCTYPE html>

<html lang="vi"><head><meta charset="utf-8"/><meta content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no, viewport-fit=cover" name="viewport"/><meta content="mobile_blank" name="shell-type"/><link href="https://fonts.googleapis.com" rel="preconnect"/><link crossorigin="" href="https://fonts.gstatic.com" rel="preconnect"/><link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&amp;display=swap" rel="stylesheet"/><link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:opsz,wght,FILL,GRAD@20..48,100..700,0..1,-50..200" rel="stylesheet"/>
<link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&amp;display=swap" rel="stylesheet"/><script src="https://cdn.tailwindcss.com"></script><script id="tailwind-config">tailwind.config = { darkMode: "class", theme: { extend: { colors: { "on-secondary-fixed-variant": "#3d4a43", "on-primary": "#ffffff", "inverse-primary": "#80d5cb", "surface-dim": "#d8dadc", "outline-variant": "#bdc9c6", "tertiary-container": "#536d79", "on-surface": "#191c1e", "inverse-on-surface": "#eff1f3", "primary-fixed": "#9cf2e8", "inverse-surface": "#2d3133", "on-secondary": "#ffffff", "surface-container-low": "#f2f4f6", "on-tertiary": "#ffffff", "primary": "#005c55", "tertiary-fixed": "#cbe7f5", "surface-container-highest": "#e0e3e5", "error-container": "#ffdad6", "outline": "#6e7977", "on-error": "#ffffff", "on-surface-variant": "#3e4947", "on-tertiary-container": "#d2eefc", "surface-container-lowest": "#ffffff", "on-secondary-fixed": "#121e18", "on-tertiary-fixed": "#021f29", "on-error-container": "#93000a", "surface-variant": "#e0e3e5", "tertiary-fixed-dim": "#afcbd8", "secondary-container": "#d8e6dc", "on-primary-fixed-variant": "#00504a", "tertiary": "#3b5560", "primary-fixed-dim": "#80d5cb", "on-primary-container": "#a3faef", "on-background": "#191c1e", "surface-bright": "#f7f9fb", "primary-container": "#0f766e", "background": "#f7f9fb", "secondary": "#54615a", "error": "#ba1a1a", "surface-container-high": "#e6e8ea", "on-tertiary-fixed-variant": "#304a55", "on-primary-fixed": "#00201d", "surface-tint": "#006a63", "surface": "#f7f9fb", "surface-container": "#eceef0", "secondary-fixed": "#d8e6dc", "secondary-fixed-dim": "#bccac0", "on-secondary-container": "#5a6760" }, borderRadius: { "DEFAULT": "0.25rem", "lg": "0.5rem", "xl": "0.75rem", "full": "9999px" }, spacing: { "space-xs": "0.25rem", "space-md": "1rem", "space-lg": "1.5rem", "margin-tablet": "1.5rem", "margin": "1rem", "space-xl": "2rem", "gutter": "1rem", "space-sm": "0.5rem" }, fontFamily: { "label-lg": ["Inter"], "display-currency": ["Inter"], "body-lg": ["Inter"], "label-md": ["Inter"], "label-sm": ["Inter"], "headline-md": ["Inter"], "headline-sm": ["Inter"], "body-md": ["Inter"], "headline-lg": ["Inter"], "display-currency-mobile": ["Inter"] }, fontSize: { "label-lg": ["14px", { "lineHeight": "20px", "letterSpacing": "0.02em", "fontWeight": "600" }], "display-currency": ["36px", { "lineHeight": "44px", "letterSpacing": "-0.02em", "fontWeight": "700" }], "body-lg": ["16px", { "lineHeight": "24px", "letterSpacing": "0.01em", "fontWeight": "400" }], "label-md": ["12px", { "lineHeight": "16px", "letterSpacing": "0.04em", "fontWeight": "600" }], "label-sm": ["11px", { "lineHeight": "14px", "letterSpacing": "0.04em", "fontWeight": "500" }], "headline-md": ["22px", { "lineHeight": "28px", "letterSpacing": "0em", "fontWeight": "600" }], "headline-sm": ["18px", { "lineHeight": "24px", "letterSpacing": "0em", "fontWeight": "600" }], "body-md": ["14px", { "lineHeight": "20px", "letterSpacing": "0.01em", "fontWeight": "400" }], "headline-lg": ["28px", { "lineHeight": "36px", "letterSpacing": "-0.01em", "fontWeight": "600" }], "display-currency-mobile": ["30px", { "lineHeight": "38px", "letterSpacing": "-0.01em", "fontWeight": "700" }] } } } };</script><style>@layer base{html,body{width:100%;margin:0;padding:0;min-height:100%;}body{overscroll-behavior-y:none;-webkit-tap-highlight-color:transparent;}.pb-safe{padding-bottom:env(safe-area-inset-bottom,0px);}.pt-safe{padding-top:env(safe-area-inset-top,0px);}}::-webkit-scrollbar{display:none;}</style><style>body { min-height: max(884px, 100dvh); }</style><style>
    body {
      min-height: max(884px, 100dvh);
    }
  </style>
  </head><body class="bg-surface text-on-surface font-body-md text-body-md antialiased selection:bg-secondary-container"><main class="flex flex-col relative w-full min-h-screen bg-transparent"><div class="flex flex-col w-full relative min-h-full">
<!-- Dimmed & Frosted Backdrop overlay simulating transaction list underneath -->
<div class="absolute inset-0 bg-inverse-surface/40 backdrop-blur-sm z-0"></div>
<!-- Simulated Background Transactions Peek (gives sense of context & depth behind sheet) -->
<div class="relative z-0 px-margin pt-4 pb-20 opacity-40 select-none pointer-events-none space-y-3">
<div class="flex items-center justify-between p-3.5 bg-surface-container-lowest rounded-xl shadow-sm">
<div class="flex items-center gap-3">
<div class="w-10 h-10 rounded-full bg-secondary-container flex items-center justify-center text-primary">
<span class="material-symbols-outlined text-lg">restaurant</span>
</div>
<div>
<div class="font-label-lg text-label-lg text-on-surface">Cà phê sáng Highlands</div>
<div class="font-label-sm text-label-sm text-on-surface-variant">08:30 • Vietcombank</div>
</div>
</div>
<span class="font-label-lg text-label-lg text-error">− 45.000 ₫</span>
</div>
<div class="flex items-center justify-between p-3.5 bg-surface-container-lowest rounded-xl shadow-sm">
<div class="flex items-center gap-3">
<div class="w-10 h-10 rounded-full bg-secondary-container flex items-center justify-center text-primary">
<span class="material-symbols-outlined text-lg">local_taxi</span>
</div>
<div>
<div class="font-label-lg text-label-lg text-on-surface">GrabBike đi làm</div>
<div class="font-label-sm text-label-sm text-on-surface-variant">07:50 • MoMo</div>
</div>
</div>
<span class="font-label-lg text-label-lg text-error">− 32.000 ₫</span>
</div>
</div>
<!-- Bottom Sheet Container -->
<div class="relative z-10 mt-auto flex flex-col bg-surface-container-lowest rounded-t-[28px] shadow-2xl transition-all duration-300">
<!-- Drag Handle Bar -->
<div class="w-full flex items-center justify-center pt-3 pb-1.5 cursor-grab active:cursor-grabbing">
<div class="w-10 h-1 rounded-full bg-outline-variant"></div>
</div>
<!-- Sheet Header -->
<div class="flex items-center justify-between px-space-lg py-2.5">
<div class="flex items-center gap-2">
<div class="w-2.5 h-2.5 rounded-full bg-primary animate-pulse"></div>
<h2 class="font-headline-sm text-headline-sm text-on-surface">Lọc giao dịch</h2>
</div>
<button class="h-10 px-3 flex items-center gap-1 font-label-lg text-label-lg text-primary hover:bg-secondary-container/50 active:bg-secondary-container rounded-lg transition-colors" id="reset-filters">
<span class="material-symbols-outlined text-[18px]">restart_alt</span>
<span>Xóa hết</span>
</button>
</div>
<!-- Scrollable Filter Content -->
<div class="flex flex-col px-space-lg pt-1 pb-4 gap-y-5 max-h-[601px] overflow-y-auto overscroll-contain">
<!-- Mục 1: Loại giao dịch -->
<section class="flex flex-col gap-2.5">
<div class="flex items-center justify-between">
<label class="font-label-lg text-label-lg text-on-surface flex items-center gap-1.5">
<span class="material-symbols-outlined text-[18px] text-primary">swap_horiz</span>
<span>Loại giao dịch</span>
</label>
<span class="font-label-sm text-label-sm text-on-surface-variant">1 đã chọn</span>
</div>
<div class="flex flex-wrap gap-2">
<button class="filter-chip px-4 py-2 rounded-xl font-label-lg text-label-lg transition-all bg-surface-container-low text-on-surface-variant active:scale-95" type="button">
            Tất cả
          </button>
<button class="filter-chip px-4 py-2 rounded-xl font-label-lg text-label-lg transition-all bg-primary text-on-primary shadow-sm active:scale-95 flex items-center gap-1.5" type="button">
<span class="material-symbols-outlined text-[16px]">remove_circle</span>
<span>Chi</span>
</button>
<button class="filter-chip px-4 py-2 rounded-xl font-label-lg text-label-lg transition-all bg-surface-container-low text-on-surface-variant active:scale-95 flex items-center gap-1.5" type="button">
<span class="material-symbols-outlined text-[16px]">add_circle</span>
<span>Thu</span>
</button>
<button class="filter-chip px-4 py-2 rounded-xl font-label-lg text-label-lg transition-all bg-surface-container-low text-on-surface-variant active:scale-95 flex items-center gap-1.5" type="button">
<span class="material-symbols-outlined text-[16px]">sync_alt</span>
<span>Chuyển ví</span>
</button>
</div>
</section>
<!-- Mục 2: Khoảng ngày -->
<section class="flex flex-col gap-2.5">
<label class="font-label-lg text-label-lg text-on-surface flex items-center gap-1.5">
<span class="material-symbols-outlined text-[18px] text-primary">calendar_month</span>
<span>Khoảng ngày</span>
</label>
<div class="flex flex-wrap gap-2">
<button class="filter-chip px-3.5 py-1.5 rounded-xl font-label-lg text-label-lg transition-all bg-primary text-on-primary shadow-sm active:scale-95" type="button">
            Tháng này
          </button>
<button class="filter-chip px-3.5 py-1.5 rounded-xl font-label-lg text-label-lg transition-all bg-surface-container-low text-on-surface-variant active:scale-95" type="button">
            Tháng trước
          </button>
<button class="filter-chip px-3.5 py-1.5 rounded-xl font-label-lg text-label-lg transition-all bg-surface-container-low text-on-surface-variant active:scale-95" type="button">
            Tùy chọn
          </button>
</div>
<!-- 2 ô nhập ngày tùy biến -->
<div class="grid grid-cols-2 gap-2.5 mt-1">
<div class="flex items-center gap-2 p-2.5 bg-surface-container-low rounded-xl focus-within:bg-secondary-container/40 transition-colors">
<span class="material-symbols-outlined text-[20px] text-primary">event</span>
<div class="flex flex-col min-w-0">
<span class="font-label-sm text-label-sm text-on-surface-variant">Từ ngày</span>
<span class="font-label-lg text-label-lg text-on-surface truncate">01/11/2026</span>
</div>
</div>
<div class="flex items-center gap-2 p-2.5 bg-surface-container-low rounded-xl focus-within:bg-secondary-container/40 transition-colors">
<span class="material-symbols-outlined text-[20px] text-primary">event_available</span>
<div class="flex flex-col min-w-0">
<span class="font-label-sm text-label-sm text-on-surface-variant">Đến ngày</span>
<span class="font-label-lg text-label-lg text-on-surface truncate">30/11/2026</span>
</div>
</div>
</div>
</section>
<!-- Mục 3: Hạng mục (Multi-select chips) -->
<section class="flex flex-col gap-2.5">
<div class="flex items-center justify-between">
<label class="font-label-lg text-label-lg text-on-surface flex items-center gap-1.5">
<span class="material-symbols-outlined text-[18px] text-primary">category</span>
<span>Hạng mục chi tiêu</span>
</label>
<span class="font-label-sm text-label-sm text-primary font-semibold">2 mục chọn</span>
</div>
<div class="flex flex-wrap gap-2">
<!-- Ăn uống (Selected) -->
<button class="multi-chip inline-flex items-center gap-1.5 px-3 py-2 rounded-xl font-label-lg text-label-lg bg-primary text-on-primary shadow-sm active:scale-95 transition-all" type="button">
<span class="material-symbols-outlined text-[16px]">lunch_dining</span>
<span>Ăn uống</span>
<span class="material-symbols-outlined text-[14px]">check</span>
</button>
<!-- Di chuyển -->
<button class="multi-chip inline-flex items-center gap-1.5 px-3 py-2 rounded-xl font-label-lg text-label-lg bg-surface-container-low text-on-surface-variant active:scale-95 transition-all" type="button">
<span class="material-symbols-outlined text-[16px]">commute</span>
<span>Di chuyển</span>
</button>
<!-- Giải trí (Selected) -->
<button class="multi-chip inline-flex items-center gap-1.5 px-3 py-2 rounded-xl font-label-lg text-label-lg bg-primary text-on-primary shadow-sm active:scale-95 transition-all" type="button">
<span class="material-symbols-outlined text-[16px]">sports_esports</span>
<span>Giải trí</span>
<span class="material-symbols-outlined text-[14px]">check</span>
</button>
<!-- Hóa đơn & tiện ích -->
<button class="multi-chip inline-flex items-center gap-1.5 px-3 py-2 rounded-xl font-label-lg text-label-lg bg-surface-container-low text-on-surface-variant active:scale-95 transition-all" type="button">
<span class="material-symbols-outlined text-[16px]">receipt_long</span>
<span>Hóa đơn &amp; tiện ích</span>
</button>
<!-- Nhà ở -->
<button class="multi-chip inline-flex items-center gap-1.5 px-3 py-2 rounded-xl font-label-lg text-label-lg bg-surface-container-low text-on-surface-variant active:scale-95 transition-all" type="button">
<span class="material-symbols-outlined text-[16px]">home</span>
<span>Nhà ở</span>
</button>
<!-- Mua sắm -->
<button class="multi-chip inline-flex items-center gap-1.5 px-3 py-2 rounded-xl font-label-lg text-label-lg bg-surface-container-low text-on-surface-variant active:scale-95 transition-all" type="button">
<span class="material-symbols-outlined text-[16px]">shopping_bag</span>
<span>Mua sắm</span>
</button>
<!-- Thêm... -->
<button class="inline-flex items-center gap-1 px-3 py-2 rounded-xl font-label-lg text-label-lg bg-secondary-container/60 text-primary active:scale-95 transition-all" type="button">
<span class="material-symbols-outlined text-[16px]">add</span>
<span>Thêm...</span>
</button>
</div>
</section>
<!-- Mục 4: Ví tài khoản -->
<section class="flex flex-col gap-2.5">
<label class="font-label-lg text-label-lg text-on-surface flex items-center gap-1.5">
<span class="material-symbols-outlined text-[18px] text-primary">account_balance_wallet</span>
<span>Ví tài khoản</span>
</label>
<div class="flex flex-wrap gap-2">
<!-- Tiền mặt -->
<button class="filter-chip inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl font-label-lg text-label-lg bg-surface-container-low text-on-surface-variant active:scale-95 transition-all" type="button">
<span class="material-symbols-outlined text-[16px]">payments</span>
<span>Tiền mặt</span>
</button>
<!-- Vietcombank (Selected) -->
<button class="filter-chip inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl font-label-lg text-label-lg bg-primary text-on-primary shadow-sm active:scale-95 transition-all" type="button">
<span class="material-symbols-outlined text-[16px]">account_balance</span>
<span>Vietcombank</span>
</button>
<!-- Ví MoMo -->
<button class="filter-chip inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl font-label-lg text-label-lg bg-surface-container-low text-on-surface-variant active:scale-95 transition-all" type="button">
<span class="material-symbols-outlined text-[16px]">wallet</span>
<span>Ví MoMo</span>
</button>
</div>
</section>
<!-- Mục 5: Thẻ phân loại (Tags) -->
<section class="flex flex-col gap-2.5">
<label class="font-label-lg text-label-lg text-on-surface flex items-center gap-1.5">
<span class="material-symbols-outlined text-[18px] text-primary">sell</span>
<span>Thẻ phân loại (#tag)</span>
</label>
<div class="flex flex-wrap gap-2">
<!-- #bạn bè (Selected) -->
<button class="filter-chip px-3.5 py-2 rounded-xl font-label-lg text-label-lg bg-primary text-on-primary shadow-sm active:scale-95 transition-all" type="button">
            #bạn bè
          </button>
<!-- #đi làm -->
<button class="filter-chip px-3.5 py-2 rounded-xl font-label-lg text-label-lg bg-surface-container-low text-on-surface-variant active:scale-95 transition-all" type="button">
            #đi làm
          </button>
<!-- #du lịch -->
<button class="filter-chip px-3.5 py-2 rounded-xl font-label-lg text-label-lg bg-surface-container-low text-on-surface-variant active:scale-95 transition-all" type="button">
            #du lịch
          </button>
</div>
</section>
</div>
<!-- Fixed Bottom Sticky Action Container -->
<div class="px-space-lg pt-3 pb-safe pb-4 bg-surface-container-lowest/90 backdrop-blur-md">
<button class="w-full h-14 bg-primary hover:bg-primary-container text-on-primary font-label-lg text-label-lg rounded-2xl flex items-center justify-center gap-2 shadow-lg shadow-primary/20 active:scale-[0.98] transition-all" id="apply-filter-btn" type="button">
<span class="material-symbols-outlined text-[20px]">filter_alt</span>
<span>Áp dụng bộ lọc (3 tiêu chí)</span>
</button>
</div>
</div>
</div>
<script>
  // Simple micro-interaction for dynamic filter toggles
  document.addEventListener('DOMContentLoaded', () => {
    const multiChips = document.querySelectorAll('.multi-chip');
    multiChips.forEach(chip => {
      chip.addEventListener('click', () => {
        const isSelected = chip.classList.contains('bg-primary');
        if (isSelected) {
          chip.classList.remove('bg-primary', 'text-on-primary', 'shadow-sm');
          chip.classList.add('bg-surface-container-low', 'text-on-surface-variant');
          const checkIcon = chip.querySelector('.material-symbols-outlined:last-child');
          if (checkIcon && checkIcon.textContent === 'check') {
            checkIcon.remove();
          }
        } else {
          chip.classList.add('bg-primary', 'text-on-primary', 'shadow-sm');
          chip.classList.remove('bg-surface-container-low', 'text-on-surface-variant');
          const newCheck = document.createElement('span');
          newCheck.className = 'material-symbols-outlined text-[14px]';
          newCheck.textContent = 'check';
          chip.appendChild(newCheck);
        }
      });
    });

    const resetBtn = document.getElementById('reset-filters');
    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        multiChips.forEach(chip => {
          chip.classList.remove('bg-primary', 'text-on-primary', 'shadow-sm');
          chip.classList.add('bg-surface-container-low', 'text-on-surface-variant');
          const check = chip.querySelector('.material-symbols-outlined:last-child');
          if (check && check.textContent === 'check') check.remove();
        });
        const applyBtn = document.getElementById('apply-filter-btn');
        if (applyBtn) {
          applyBtn.innerHTML = '<span class="material-symbols-outlined text-[20px]">filter_alt</span><span>Áp dụng bộ lọc</span>';
        }
      });
    }
  });
</script></main></body></html>

<!-- SCR-41 Thêm/Sửa ngân sách -->
<!DOCTYPE html>

<html lang="vi"><head><meta charset="utf-8"/><meta content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no, viewport-fit=cover" name="viewport"/><meta content="mobile_stack" name="shell-type"/><link href="https://fonts.googleapis.com" rel="preconnect"/><link crossorigin="" href="https://fonts.gstatic.com" rel="preconnect"/><link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&amp;display=swap" rel="stylesheet"/><link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:opsz,wght,FILL,GRAD@20..48,100..700,0..1,-50..200" rel="stylesheet"/>
<link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&amp;display=swap" rel="stylesheet"/><script src="https://cdn.tailwindcss.com"></script><script id="tailwind-config">tailwind.config = { darkMode: "class", theme: { extend: { colors: { "on-secondary-fixed-variant": "#3d4a43", "on-primary": "#ffffff", "inverse-primary": "#80d5cb", "surface-dim": "#d8dadc", "outline-variant": "#bdc9c6", "tertiary-container": "#536d79", "on-surface": "#191c1e", "inverse-on-surface": "#eff1f3", "primary-fixed": "#9cf2e8", "inverse-surface": "#2d3133", "on-secondary": "#ffffff", "surface-container-low": "#f2f4f6", "on-tertiary": "#ffffff", "primary": "#005c55", "tertiary-fixed": "#cbe7f5", "surface-container-highest": "#e0e3e5", "error-container": "#ffdad6", "outline": "#6e7977", "on-error": "#ffffff", "on-surface-variant": "#3e4947", "on-tertiary-container": "#d2eefc", "surface-container-lowest": "#ffffff", "on-secondary-fixed": "#121e18", "on-tertiary-fixed": "#021f29", "on-error-container": "#93000a", "surface-variant": "#e0e3e5", "tertiary-fixed-dim": "#afcbd8", "secondary-container": "#d8e6dc", "on-primary-fixed-variant": "#00504a", "tertiary": "#3b5560", "primary-fixed-dim": "#80d5cb", "on-primary-container": "#a3faef", "on-background": "#191c1e", "surface-bright": "#f7f9fb", "primary-container": "#0f766e", "background": "#f7f9fb", "secondary": "#54615a", "error": "#ba1a1a", "surface-container-high": "#e6e8ea", "on-tertiary-fixed-variant": "#304a55", "on-primary-fixed": "#00201d", "surface-tint": "#006a63", "surface": "#f7f9fb", "surface-container": "#eceef0", "secondary-fixed": "#d8e6dc", "secondary-fixed-dim": "#bccac0", "on-secondary-container": "#5a6760" }, borderRadius: { "DEFAULT": "0.25rem", "lg": "0.5rem", "xl": "0.75rem", "full": "9999px" }, spacing: { "space-xs": "0.25rem", "space-md": "1rem", "space-lg": "1.5rem", "margin-tablet": "1.5rem", "margin": "1rem", "space-xl": "2rem", "gutter": "1rem", "space-sm": "0.5rem" }, fontFamily: { "label-lg": ["Inter"], "display-currency": ["Inter"], "body-lg": ["Inter"], "label-md": ["Inter"], "label-sm": ["Inter"], "headline-md": ["Inter"], "headline-sm": ["Inter"], "body-md": ["Inter"], "headline-lg": ["Inter"], "display-currency-mobile": ["Inter"] }, fontSize: { "label-lg": ["14px", { "lineHeight": "20px", "letterSpacing": "0.02em", "fontWeight": "600" }], "display-currency": ["36px", { "lineHeight": "44px", "letterSpacing": "-0.02em", "fontWeight": "700" }], "body-lg": ["16px", { "lineHeight": "24px", "letterSpacing": "0.01em", "fontWeight": "400" }], "label-md": ["12px", { "lineHeight": "16px", "letterSpacing": "0.04em", "fontWeight": "600" }], "label-sm": ["11px", { "lineHeight": "14px", "letterSpacing": "0.04em", "fontWeight": "500" }], "headline-md": ["22px", { "lineHeight": "28px", "letterSpacing": "0em", "fontWeight": "600" }], "headline-sm": ["18px", { "lineHeight": "24px", "letterSpacing": "0em", "fontWeight": "600" }], "body-md": ["14px", { "lineHeight": "20px", "letterSpacing": "0.01em", "fontWeight": "400" }], "headline-lg": ["28px", { "lineHeight": "36px", "letterSpacing": "-0.01em", "fontWeight": "600" }], "display-currency-mobile": ["30px", { "lineHeight": "38px", "letterSpacing": "-0.01em", "fontWeight": "700" }] } } } };</script><style>@layer base{html,body{width:100%;margin:0;padding:0;min-height:100%;}body{overscroll-behavior-y:none;-webkit-tap-highlight-color:transparent;}.pb-safe{padding-bottom:env(safe-area-inset-bottom,0px);}.pt-safe{padding-top:env(safe-area-inset-top,0px);}}::-webkit-scrollbar{display:none;}</style><style>body { min-height: max(884px, 100dvh); }</style><style>
    body {
      min-height: max(884px, 100dvh);
    }
  </style>
  </head><body class="bg-surface text-on-surface font-body-md text-body-md antialiased selection:bg-secondary-container"><header class="fixed top-0 w-full z-50 pt-safe bg-surface/85 backdrop-blur-xl shadow-[0_1px_8px_rgba(0,0,0,0.04)]"><div class="h-16 px-space-xs flex items-center justify-between"><div class="flex items-center gap-space-xs"><button aria-label="Quay lại" class="w-12 h-12 flex items-center justify-center rounded-full text-on-surface hover:bg-surface-container active:bg-surface-container-high transition-colors" onclick="history.back()"><span class="material-symbols-outlined text-[24px]">arrow_back</span></button><h1 class="font-headline-sm text-headline-sm text-on-surface tracking-tight font-semibold line-clamp-1">Scr 41 Thêm/Sửa Ngân Sách</h1></div><div class="flex items-center gap-space-xs pr-space-sm"><button aria-label="Trợ giúp" class="w-11 h-11 flex items-center justify-center rounded-full text-on-surface-variant hover:bg-surface-container active:bg-surface-container-high transition-colors"><span class="material-symbols-outlined text-[22px]">help_outline</span></button><div class="w-8 h-8 rounded-full bg-primary flex items-center justify-center shadow-sm"><span class="material-symbols-outlined text-on-primary text-[18px]">person</span></div></div></div></header><main class="flex flex-col relative w-full pt-16 pb-safe bg-surface min-h-screen"><div class="flex flex-col w-full pb-8">
<div class="px-margin flex flex-col gap-space-lg w-full max-w-lg mx-auto">
<!-- Chế độ chuyển đổi giao diện mô phỏng (Demo Tab: Thêm mới / Chỉnh sửa) -->
<div class="flex items-center justify-between bg-surface-container p-1 rounded-xl">
<button class="flex-1 py-2 px-3 rounded-lg font-label-md text-label-md flex items-center justify-center gap-1.5 transition-all bg-surface-container-lowest text-primary shadow-sm" id="mode-create-btn" onclick="switchMode('create')">
<span class="material-symbols-outlined text-[16px]">add_circle</span>
<span>Tạo mới</span>
</button>
<button class="flex-1 py-2 px-3 rounded-lg font-label-md text-label-md flex items-center justify-center gap-1.5 transition-all text-on-surface-variant hover:text-on-surface" id="mode-edit-btn" onclick="switchMode('edit')">
<span class="material-symbols-outlined text-[16px]">edit_note</span>
<span>Chế độ sửa</span>
</button>
</div>
<!-- Banner Trạng Thái Chế Độ Sửa (Chỉ hiện khi ở chế độ edit) -->
<div class="hidden flex items-start gap-space-sm bg-secondary-container text-on-secondary-container p-space-md rounded-xl shadow-sm" id="edit-notice-banner">
<span class="material-symbols-outlined text-[20px] text-primary shrink-0 mt-0.5">lock_clock</span>
<div class="flex flex-col">
<span class="font-label-lg text-label-lg font-semibold text-on-secondary-fixed">Ngân sách đang hoạt động</span>
<span class="font-body-md text-body-md text-on-secondary-fixed-variant">Hạng mục và kỳ chu kỳ đã khóa để đảm bảo số liệu báo cáo không bị sai lệch.</span>
</div>
</div>
<!-- 1. Mục Chọn Hạng Mục (Category Selector Card) -->
<div class="bg-surface-container-lowest rounded-xl p-space-md shadow-sm flex flex-col gap-space-sm">
<div class="flex items-center justify-between">
<span class="font-label-md text-label-md text-on-surface-variant uppercase tracking-wider">Hạng mục chi tiêu</span>
<span class="hidden font-label-sm text-label-sm text-on-surface-variant bg-surface-container px-2 py-0.5 rounded-full flex items-center gap-1" id="category-locked-badge">
<span class="material-symbols-outlined text-[12px]">lock</span> Cố định
        </span>
</div>
<div class="flex items-center justify-between pt-1">
<div class="flex items-center gap-space-md">
<div class="w-14 h-14 rounded-full bg-secondary-container text-primary flex items-center justify-center shadow-sm">
<span class="material-symbols-outlined text-[30px]" style="font-variation-settings: 'FILL' 1;">restaurant</span>
</div>
<div class="flex flex-col">
<h2 class="font-headline-sm text-headline-sm text-on-surface font-semibold">Ăn uống</h2>
<p class="font-body-md text-body-md text-on-surface-variant">Cơm trưa, cafe &amp; đi chợ</p>
</div>
</div>
<button class="px-space-md py-2.5 rounded-lg bg-surface-container hover:bg-surface-container-high text-primary font-label-md text-label-md transition-colors flex items-center gap-1 active:scale-95" id="category-change-btn" type="button">
<span>Đổi hạng mục</span>
<span class="material-symbols-outlined text-[16px]">chevron_right</span>
</button>
</div>
</div>
<!-- 2. Phân Đoạn Kỳ Ngân Sách (Segmented Control) -->
<div class="flex flex-col gap-2">
<label class="font-label-md text-label-md text-on-surface-variant uppercase tracking-wider">Kỳ áp dụng</label>
<div class="grid grid-cols-2 p-1 bg-surface-container rounded-xl" id="period-selector-container">
<button class="py-2.5 rounded-lg font-label-lg text-label-lg transition-all text-on-surface-variant hover:text-on-surface flex items-center justify-center gap-1.5" id="period-week-btn" onclick="setPeriod('week')" type="button">
<span>Tuần</span>
</button>
<button class="py-2.5 rounded-lg font-label-lg text-label-lg transition-all bg-surface-container-lowest text-primary shadow-sm flex items-center justify-center gap-1.5" id="period-month-btn" onclick="setPeriod('month')" type="button">
<span class="material-symbols-outlined text-[16px]">check_circle</span>
<span>Tháng</span>
</button>
</div>
<p class="hidden font-label-sm text-label-sm text-on-surface-variant px-1 flex items-center gap-1" id="period-lock-hint">
<span class="material-symbols-outlined text-[13px]">info</span> Áp dụng chu kỳ từ ngày 01 đến cuối tháng
      </p>
</div>
<!-- 3. Nhập Số Tiền Hạn Mức (Hero Amount Input & Quick Chips) -->
<div class="bg-surface-container-lowest rounded-xl p-space-lg shadow-sm flex flex-col items-center gap-space-md">
<div class="w-full flex items-center justify-between">
<span class="font-label-md text-label-md text-on-surface-variant uppercase tracking-wider">Hạn mức tối đa</span>
<span class="font-label-sm text-label-sm text-primary font-medium bg-secondary-container px-2 py-0.5 rounded-full">VNĐ</span>
</div>
<!-- Main Currency Display -->
<div class="w-full py-space-sm flex flex-col items-center justify-center">
<div class="flex items-baseline justify-center gap-1 text-primary">
<span class="font-display-currency-mobile text-display-currency-mobile tracking-tight font-bold" id="display-amount">3.000.000</span>
<span class="font-headline-sm text-headline-sm font-semibold">₫</span>
</div>
<span class="font-label-sm text-label-sm text-on-surface-variant mt-1" id="spelled-out-text">Ba triệu đồng chẵn</span>
</div>
<!-- Quick Add Keyboard Chips -->
<div class="w-full pt-space-xs flex flex-col gap-2">
<div class="flex items-center justify-between text-on-surface-variant">
<span class="font-label-sm text-label-sm">Cộng nhanh số dư</span>
<button class="font-label-sm text-label-sm text-error hover:underline flex items-center gap-0.5" onclick="resetAmount()" type="button">
<span class="material-symbols-outlined text-[13px]">restart_alt</span> Đặt lại
          </button>
</div>
<div class="grid grid-cols-3 gap-space-sm">
<button class="h-11 rounded-lg bg-surface-container hover:bg-surface-container-high active:bg-secondary-container active:text-primary transition-all text-on-surface font-label-md text-label-md flex items-center justify-center" onclick="addAmount(500000)" type="button">
            +500.000
          </button>
<button class="h-11 rounded-lg bg-surface-container hover:bg-surface-container-high active:bg-secondary-container active:text-primary transition-all text-on-surface font-label-md text-label-md flex items-center justify-center" onclick="addAmount(1000000)" type="button">
            +1.000.000
          </button>
<button class="h-11 rounded-lg bg-surface-container hover:bg-surface-container-high active:bg-secondary-container active:text-primary transition-all text-on-surface font-label-md text-label-md flex items-center justify-center" onclick="addAmount(2000000)" type="button">
            +2.000.000
          </button>
</div>
</div>
</div>
<!-- 4. Thẻ Ghi Chú & Cảnh Báo Ngưỡng Chi Tiêu (80% Alert Card) -->
<div class="bg-surface-container-lowest rounded-xl p-space-md shadow-sm flex flex-col gap-space-md">
<div class="flex items-start justify-between gap-space-md">
<div class="flex gap-space-sm">
<div class="w-10 h-10 rounded-full bg-secondary-container text-primary flex items-center justify-center shrink-0">
<span class="material-symbols-outlined text-[20px]">notifications_active</span>
</div>
<div class="flex flex-col">
<span class="font-label-lg text-label-lg text-on-surface font-semibold">Cảnh báo ngưỡng 80%</span>
<p class="font-body-md text-body-md text-on-surface-variant mt-0.5">
              Hệ thống sẽ gửi nhắc nhở khi đã chi <span class="font-semibold text-on-surface" id="threshold-amount">2.400.000 ₫</span> để tránh bội chi cuối tháng.
            </p>
</div>
</div>
<!-- Custom Material Toggle Switch -->
<label class="relative inline-flex items-center cursor-pointer shrink-0 mt-1">
<input checked="" class="sr-only peer" id="notification-toggle" type="checkbox"/>
<div class="w-12 h-7 bg-surface-container-highest peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-surface-container-lowest after:rounded-full after:h-6 after:w-6 after:transition-all peer-checked:bg-primary shadow-inner"></div>
</label>
</div>
<!-- Mini visual preview progress track -->
<div class="w-full flex flex-col gap-1.5 pt-1">
<div class="flex justify-between items-center text-label-sm font-label-sm">
<span class="text-on-surface-variant">Tiến trình kích hoạt chuông</span>
<span class="text-primary font-semibold">80% mức chi</span>
</div>
<div class="w-full h-2 rounded-full bg-surface-container overflow-hidden flex">
<div class="h-full bg-primary rounded-full transition-all duration-300" style="width: 80%"></div>
</div>
</div>
</div>
<!-- 5. Khung Hiển Thị Biến Thể Chế Độ Sửa (Edit Mode Dedicated Panel) -->
<div class="hidden flex-col gap-space-sm bg-surface-container-low p-space-md rounded-xl" id="edit-mode-section">
<div class="flex items-center justify-between">
<div class="flex items-center gap-1.5 text-on-surface-variant font-label-md text-label-md">
<span class="material-symbols-outlined text-[16px]">history_edu</span>
<span>Thông tin kỳ trước</span>
</div>
<span class="font-label-sm text-label-sm text-primary font-medium">Tháng 09/2024</span>
</div>
<div class="bg-surface-container-lowest rounded-lg p-space-sm flex items-center justify-between text-body-md font-body-md">
<span class="text-on-surface-variant">Đã chi thực tế:</span>
<span class="font-semibold text-on-surface">2.180.000 ₫ (72%)</span>
</div>
<div class="pt-2 flex justify-center">
<button class="w-full py-3 rounded-lg text-error hover:bg-error-container active:scale-98 transition-colors font-label-lg text-label-lg flex items-center justify-center gap-2" onclick="confirmDeleteBudget()" type="button">
<span class="material-symbols-outlined text-[20px]">delete</span>
<span>Xóa ngân sách này</span>
</button>
</div>
</div>
<!-- Visual spacer to ensure scrolling above sticky footer -->
<div class="h-16"></div>
</div>
<!-- 6. Sticky Action Footer (Lưu Ngân Sách Nút Rộng Chuẩn M3) -->
<div class="fixed bottom-0 left-0 right-0 p-margin bg-surface/90 backdrop-blur-md z-40 flex flex-col items-center">
<div class="w-full max-w-lg">
<button class="w-full h-12 bg-primary-container text-on-primary hover:opacity-95 active:scale-98 transition-all rounded-lg font-label-lg text-label-lg font-semibold flex items-center justify-center gap-2 shadow-sm" id="submit-btn" onclick="saveBudget()" type="button">
<span class="material-symbols-outlined text-[20px]">check</span>
<span id="submit-btn-label">Lưu ngân sách</span>
</button>
</div>
</div>
<!-- Notification Toast Modal (Ẩn mặc định) -->
<div class="fixed top-20 left-1/2 -translate-x-1/2 z-50 px-4 py-2.5 rounded-full bg-inverse-surface text-inverse-on-surface font-label-md text-label-md shadow-md flex items-center gap-2 transition-all duration-300 opacity-0 pointer-events-none translate-y-[-10px]" id="toast-message">
<span class="material-symbols-outlined text-[18px] text-inverse-primary" id="toast-icon">check_circle</span>
<span id="toast-text">Đã lưu thông tin ngân sách</span>
</div>
</div>
<script>
  let currentAmount = 3000000;
  let currentPeriod = 'month';
  let isEditMode = false;

  function formatVND(val) {
    return new Intl.NumberFormat('vi-VN').format(val);
  }

  function numberToWordsVietnamese(val) {
    if (val === 0) return 'Không đồng';
    const mil = val / 1000000;
    if (Number.isInteger(mil)) {
      return mil + ' triệu đồng chẵn';
    }
    return formatVND(val) + ' đồng';
  }

  function updateAmountUI() {
    document.getElementById('display-amount').textContent = formatVND(currentAmount);
    document.getElementById('threshold-amount').textContent = formatVND(Math.round(currentAmount * 0.8)) + ' ₫';
    document.getElementById('spelled-out-text').textContent = numberToWordsVietnamese(currentAmount);
  }

  function addAmount(val) {
    currentAmount += val;
    updateAmountUI();
    showToast('Đã thêm +' + formatVND(val) + ' ₫');
  }

  function resetAmount() {
    currentAmount = 1000000;
    updateAmountUI();
    showToast('Đã thiết lập mức chuẩn 1.000.000 ₫');
  }

  function setPeriod(type) {
    if (isEditMode) {
      showToast('Không thể đổi chu kỳ trong chế độ sửa');
      return;
    }
    currentPeriod = type;
    const weekBtn = document.getElementById('period-week-btn');
    const monthBtn = document.getElementById('period-month-btn');

    if (type === 'week') {
      weekBtn.className = 'py-2.5 rounded-lg font-label-lg text-label-lg transition-all bg-surface-container-lowest text-primary shadow-sm flex items-center justify-center gap-1.5';
      weekBtn.innerHTML = '<span class="material-symbols-outlined text-[16px]">check_circle</span><span>Tuần</span>';
      
      monthBtn.className = 'py-2.5 rounded-lg font-label-lg text-label-lg transition-all text-on-surface-variant hover:text-on-surface flex items-center justify-center gap-1.5';
      monthBtn.innerHTML = '<span>Tháng</span>';
    } else {
      monthBtn.className = 'py-2.5 rounded-lg font-label-lg text-label-lg transition-all bg-surface-container-lowest text-primary shadow-sm flex items-center justify-center gap-1.5';
      monthBtn.innerHTML = '<span class="material-symbols-outlined text-[16px]">check_circle</span><span>Tháng</span>';
      
      weekBtn.className = 'py-2.5 rounded-lg font-label-lg text-label-lg transition-all text-on-surface-variant hover:text-on-surface flex items-center justify-center gap-1.5';
      weekBtn.innerHTML = '<span>Tuần</span>';
    }
  }

  function switchMode(mode) {
    isEditMode = (mode === 'edit');
    const createBtn = document.getElementById('mode-create-btn');
    const editBtn = document.getElementById('mode-edit-btn');
    const editBanner = document.getElementById('edit-notice-banner');
    const categoryBtn = document.getElementById('category-change-btn');
    const categoryLock = document.getElementById('category-locked-badge');
    const editSection = document.getElementById('edit-mode-section');
    const submitBtnLabel = document.getElementById('submit-btn-label');
    const periodLockHint = document.getElementById('period-lock-hint');
    const periodContainer = document.getElementById('period-selector-container');

    if (isEditMode) {
      createBtn.className = 'flex-1 py-2 px-3 rounded-lg font-label-md text-label-md flex items-center justify-center gap-1.5 transition-all text-on-surface-variant hover:text-on-surface';
      editBtn.className = 'flex-1 py-2 px-3 rounded-lg font-label-md text-label-md flex items-center justify-center gap-1.5 transition-all bg-surface-container-lowest text-primary shadow-sm';
      
      editBanner.classList.remove('hidden');
      editSection.classList.remove('hidden');
      editSection.classList.add('flex');
      categoryLock.classList.remove('hidden');
      categoryLock.classList.add('flex');
      categoryBtn.classList.add('opacity-40', 'pointer-events-none');
      
      periodLockHint.classList.remove('hidden');
      periodLockHint.classList.add('flex');
      periodContainer.classList.add('opacity-70');

      submitBtnLabel.textContent = 'Cập nhật ngân sách';
      showToast('Đang xem ở Chế độ Sửa');
    } else {
      editBtn.className = 'flex-1 py-2 px-3 rounded-lg font-label-md text-label-md flex items-center justify-center gap-1.5 transition-all text-on-surface-variant hover:text-on-surface';
      createBtn.className = 'flex-1 py-2 px-3 rounded-lg font-label-md text-label-md flex items-center justify-center gap-1.5 transition-all bg-surface-container-lowest text-primary shadow-sm';
      
      editBanner.classList.add('hidden');
      editSection.classList.add('hidden');
      editSection.classList.remove('flex');
      categoryLock.classList.add('hidden');
      categoryLock.classList.remove('flex');
      categoryBtn.classList.remove('opacity-40', 'pointer-events-none');

      periodLockHint.classList.add('hidden');
      periodLockHint.classList.remove('flex');
      periodContainer.classList.remove('opacity-70');

      submitBtnLabel.textContent = 'Lưu ngân sách';
      showToast('Đang ở Chế độ Tạo mới');
    }
  }

  function confirmDeleteBudget() {
    if (confirm('Bạn có chắc chắn muốn xóa hạn mức ngân sách này? Lịch sử chi tiêu vẫn sẽ được lưu trữ.')) {
      showToast('Đã xóa ngân sách thành công');
      setTimeout(() => switchMode('create'), 600);
    }
  }

  function saveBudget() {
    const action = isEditMode ? 'Cập nhật' : 'Khởi tạo';
    showToast(`${action} ngân sách ${formatVND(currentAmount)} ₫ thành công!`);
  }

  function showToast(msg) {
    const toast = document.getElementById('toast-message');
    const toastText = document.getElementById('toast-text');
    toastText.textContent = msg;
    toast.classList.remove('opacity-0', 'translate-y-[-10px]', 'pointer-events-none');
    toast.classList.add('opacity-100', 'translate-y-0');
    setTimeout(() => {
      toast.classList.remove('opacity-100', 'translate-y-0');
      toast.classList.add('opacity-0', 'translate-y-[-10px]', 'pointer-events-none');
    }, 2400);
  }
</script></main></body></html>

<!-- SCR-62 Đã trả (hóa đơn đến hạn) -->
<!DOCTYPE html>

<html lang="vi"><head><meta charset="utf-8"/><meta content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no, viewport-fit=cover" name="viewport"/><meta content="mobile_blank" name="shell-type"/><link href="https://fonts.googleapis.com" rel="preconnect"/><link crossorigin="" href="https://fonts.gstatic.com" rel="preconnect"/><link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&amp;display=swap" rel="stylesheet"/><link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:opsz,wght,FILL,GRAD@20..48,100..700,0..1,-50..200" rel="stylesheet"/>
<link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&amp;display=swap" rel="stylesheet"/><script src="https://cdn.tailwindcss.com"></script><script id="tailwind-config">tailwind.config = { darkMode: "class", theme: { extend: { colors: { "on-secondary-fixed-variant": "#3d4a43", "on-primary": "#ffffff", "inverse-primary": "#80d5cb", "surface-dim": "#d8dadc", "outline-variant": "#bdc9c6", "tertiary-container": "#536d79", "on-surface": "#191c1e", "inverse-on-surface": "#eff1f3", "primary-fixed": "#9cf2e8", "inverse-surface": "#2d3133", "on-secondary": "#ffffff", "surface-container-low": "#f2f4f6", "on-tertiary": "#ffffff", "primary": "#005c55", "tertiary-fixed": "#cbe7f5", "surface-container-highest": "#e0e3e5", "error-container": "#ffdad6", "outline": "#6e7977", "on-error": "#ffffff", "on-surface-variant": "#3e4947", "on-tertiary-container": "#d2eefc", "surface-container-lowest": "#ffffff", "on-secondary-fixed": "#121e18", "on-tertiary-fixed": "#021f29", "on-error-container": "#93000a", "surface-variant": "#e0e3e5", "tertiary-fixed-dim": "#afcbd8", "secondary-container": "#d8e6dc", "on-primary-fixed-variant": "#00504a", "tertiary": "#3b5560", "primary-fixed-dim": "#80d5cb", "on-primary-container": "#a3faef", "on-background": "#191c1e", "surface-bright": "#f7f9fb", "primary-container": "#0f766e", "background": "#f7f9fb", "secondary": "#54615a", "error": "#ba1a1a", "surface-container-high": "#e6e8ea", "on-tertiary-fixed-variant": "#304a55", "on-primary-fixed": "#00201d", "surface-tint": "#006a63", "surface": "#f7f9fb", "surface-container": "#eceef0", "secondary-fixed": "#d8e6dc", "secondary-fixed-dim": "#bccac0", "on-secondary-container": "#5a6760" }, borderRadius: { "DEFAULT": "0.25rem", "lg": "0.5rem", "xl": "0.75rem", "full": "9999px" }, spacing: { "space-xs": "0.25rem", "space-md": "1rem", "space-lg": "1.5rem", "margin-tablet": "1.5rem", "margin": "1rem", "space-xl": "2rem", "gutter": "1rem", "space-sm": "0.5rem" }, fontFamily: { "label-lg": ["Inter"], "display-currency": ["Inter"], "body-lg": ["Inter"], "label-md": ["Inter"], "label-sm": ["Inter"], "headline-md": ["Inter"], "headline-sm": ["Inter"], "body-md": ["Inter"], "headline-lg": ["Inter"], "display-currency-mobile": ["Inter"] }, fontSize: { "label-lg": ["14px", { "lineHeight": "20px", "letterSpacing": "0.02em", "fontWeight": "600" }], "display-currency": ["36px", { "lineHeight": "44px", "letterSpacing": "-0.02em", "fontWeight": "700" }], "body-lg": ["16px", { "lineHeight": "24px", "letterSpacing": "0.01em", "fontWeight": "400" }], "label-md": ["12px", { "lineHeight": "16px", "letterSpacing": "0.04em", "fontWeight": "600" }], "label-sm": ["11px", { "lineHeight": "14px", "letterSpacing": "0.04em", "fontWeight": "500" }], "headline-md": ["22px", { "lineHeight": "28px", "letterSpacing": "0em", "fontWeight": "600" }], "headline-sm": ["18px", { "lineHeight": "24px", "letterSpacing": "0em", "fontWeight": "600" }], "body-md": ["14px", { "lineHeight": "20px", "letterSpacing": "0.01em", "fontWeight": "400" }], "headline-lg": ["28px", { "lineHeight": "36px", "letterSpacing": "-0.01em", "fontWeight": "600" }], "display-currency-mobile": ["30px", { "lineHeight": "38px", "letterSpacing": "-0.01em", "fontWeight": "700" }] } } } };</script><style>@layer base{html,body{width:100%;margin:0;padding:0;min-height:100%;}body{overscroll-behavior-y:none;-webkit-tap-highlight-color:transparent;}.pb-safe{padding-bottom:env(safe-area-inset-bottom,0px);}.pt-safe{padding-top:env(safe-area-inset-top,0px);}}::-webkit-scrollbar{display:none;}</style><style>body { min-height: max(884px, 100dvh); }</style><style>
    body {
      min-height: max(884px, 100dvh);
    }
  </style>
  </head><body class="bg-surface text-on-surface font-body-md text-body-md antialiased selection:bg-secondary-container"><main class="flex flex-col relative w-full min-h-screen bg-transparent"><div class="flex flex-col w-full relative min-h-full pb-safe">
<!-- Underlying Contextual Screen (Recurring Bills Dashboard) -->
<div class="px-margin space-y-space-md opacity-40 blur-[1.5px] pointer-events-none select-none transition-all duration-300">
<div class="flex items-center justify-between pt-space-xs">
<div>
<p class="font-label-sm text-label-sm text-secondary uppercase tracking-wider">Hóa đơn định kỳ</p>
<p class="font-headline-sm text-headline-sm text-on-surface">Tháng 11, 2026</p>
</div>
<div class="w-10 h-10 rounded-full bg-secondary-container flex items-center justify-center text-on-secondary-container">
<span class="material-symbols-outlined text-[20px]">calendar_month</span>
</div>
</div>
<!-- Summary Pill Card -->
<div class="p-space-md rounded-xl bg-surface-container flex items-center justify-between">
<div class="flex items-center space-x-space-sm">
<div class="w-8 h-8 rounded-full bg-primary-fixed flex items-center justify-center text-on-primary-fixed-variant">
<span class="material-symbols-outlined text-[18px]">payments</span>
</div>
<div>
<p class="font-label-sm text-label-sm text-secondary">Cần thanh toán tuần này</p>
<p class="font-label-lg text-label-lg text-on-surface">4.850.000 đ</p>
</div>
</div>
<span class="font-label-sm text-label-sm px-2.5 py-1 rounded-full bg-error-container text-on-error-container font-semibold">2 mục</span>
</div>
<!-- Dummy Items behind Sheet -->
<div class="space-y-space-xs">
<div class="p-space-md rounded-xl bg-surface-container-lowest shadow-sm flex items-center justify-between">
<div class="flex items-center space-x-space-sm">
<div class="w-10 h-10 rounded-full bg-surface-container flex items-center justify-center text-primary">
<span class="material-symbols-outlined">wifi</span>
</div>
<div>
<p class="font-label-lg text-label-lg text-on-surface">Internet cáp quang FPT</p>
<p class="font-label-sm text-label-sm text-secondary">Hạn 30/11/2026</p>
</div>
</div>
<p class="font-label-lg text-label-lg text-on-surface">330.000 đ</p>
</div>
<div class="p-space-md rounded-xl bg-surface-container-lowest shadow-sm flex items-center justify-between">
<div class="flex items-center space-x-space-sm">
<div class="w-10 h-10 rounded-full bg-surface-container flex items-center justify-center text-primary">
<span class="material-symbols-outlined">electric_bolt</span>
</div>
<div>
<p class="font-label-lg text-label-lg text-on-surface">Tiền điện EVN</p>
<p class="font-label-sm text-label-sm text-secondary">Hạn 05/12/2026</p>
</div>
</div>
<p class="font-label-lg text-label-lg text-on-surface">1.520.000 đ</p>
</div>
</div>
</div>
<!-- Bottom Sheet Overlay / Modal Backdrop -->
<div class="fixed inset-0 bg-inverse-surface/30 backdrop-blur-[2px] transition-opacity duration-300 z-40" id="sheet-backdrop"></div>
<!-- Active Bottom Sheet Container -->
<div class="fixed bottom-0 inset-x-0 bg-surface-container-lowest rounded-t-[28px] shadow-2xl z-50 flex flex-col max-h-[813px] overflow-y-auto pb-safe transition-transform duration-300" id="confirm-sheet">
<!-- Drag Handle -->
<div class="w-full flex items-center justify-center pt-3 pb-1 cursor-grab active:cursor-grabbing">
<div class="w-10 h-1 rounded-full bg-surface-container-highest"></div>
</div>
<!-- Sheet Content Body -->
<div class="px-margin pt-2 pb-6 space-y-5">
<!-- Sheet Header with Warm Tone & Due Tag -->
<div class="flex items-start justify-between">
<div class="flex items-start space-x-3">
<div class="w-12 h-12 rounded-2xl bg-secondary-container flex items-center justify-center text-primary shrink-0 shadow-sm">
<span class="material-symbols-outlined text-[26px]" style="font-variation-settings: 'FILL' 1;">notifications_active</span>
</div>
<div class="space-y-1">
<div class="flex items-center space-x-2">
<h2 class="font-headline-sm text-headline-sm text-on-surface">Tiền nhà đến hạn</h2>
</div>
<div class="flex items-center space-x-1.5">
<span class="inline-flex items-center px-2 py-0.5 rounded-full bg-error-container text-on-error-container font-label-sm text-label-sm font-semibold">
<span class="material-symbols-outlined text-[13px] mr-1" style="font-variation-settings: 'FILL' 1;">error</span>
                Hạn hôm nay
              </span>
<span class="font-label-sm text-label-sm text-secondary">Định kỳ mỗi tháng</span>
</div>
</div>
</div>
<button class="w-9 h-9 rounded-full bg-surface-container-low flex items-center justify-center text-secondary hover:text-on-surface active:scale-95 transition-all" id="close-sheet-btn" type="button">
<span class="material-symbols-outlined text-[20px]">close</span>
</button>
</div>
<!-- Payment Detail Card (Tonal Elevation) -->
<div class="p-space-md rounded-2xl bg-surface-container-low space-y-4">
<!-- Big Prominent Amount -->
<div class="text-center py-1">
<span class="font-label-sm text-label-sm text-secondary uppercase tracking-wider block mb-1">Số tiền thanh toán</span>
<div class="flex items-baseline justify-center space-x-1 text-primary-container">
<span class="font-display-currency-mobile text-display-currency-mobile tracking-tight">3.000.000</span>
<span class="font-headline-md text-headline-md font-bold">₫</span>
</div>
</div>
<!-- Meta Grid -->
<div class="space-y-2.5 pt-2">
<!-- Due Date Item -->
<div class="flex items-center justify-between p-2.5 rounded-xl bg-surface-container-lowest shadow-sm">
<div class="flex items-center space-x-2 text-secondary">
<span class="material-symbols-outlined text-[18px]">event</span>
<span class="font-body-md text-body-md text-on-surface-variant">Ngày đến hạn</span>
</div>
<span class="font-label-lg text-label-lg text-on-surface">28/11/2026</span>
</div>
<!-- Wallet Selector Chip & Balance -->
<div class="flex items-center justify-between p-2.5 rounded-xl bg-surface-container-lowest shadow-sm">
<div class="flex items-center space-x-2 text-secondary">
<span class="material-symbols-outlined text-[18px]">account_balance_wallet</span>
<span class="font-body-md text-body-md text-on-surface-variant">Ví trích tiền</span>
</div>
<div class="flex flex-col items-end">
<div class="inline-flex items-center px-2 py-0.5 rounded-lg bg-secondary-container text-on-secondary-fixed">
<span class="material-symbols-outlined text-[14px] mr-1 text-primary">account_balance</span>
<span class="font-label-sm text-label-sm font-semibold">Vietcombank</span>
</div>
<span class="font-label-sm text-label-sm text-secondary mt-0.5">Khả dụng: 32.800.000 ₫</span>
</div>
</div>
<!-- Category Chip -->
<div class="flex items-center justify-between p-2.5 rounded-xl bg-surface-container-lowest shadow-sm">
<div class="flex items-center space-x-2 text-secondary">
<span class="material-symbols-outlined text-[18px]">label</span>
<span class="font-body-md text-body-md text-on-surface-variant">Hạng mục chi tiêu</span>
</div>
<div class="inline-flex items-center px-2.5 py-1 rounded-full bg-surface-container text-on-surface-variant">
<span class="material-symbols-outlined text-[15px] mr-1.5 text-primary" style="font-variation-settings: 'FILL' 1;">cottage</span>
<span class="font-label-sm text-label-sm font-semibold">Nhà ở</span>
</div>
</div>
</div>
</div>
<!-- Contextual Reassuring Notice -->
<div class="flex items-start space-x-2.5 p-3 rounded-xl bg-secondary-container/40 text-on-secondary-fixed-variant">
<span class="material-symbols-outlined text-[18px] text-primary shrink-0 mt-0.5">info</span>
<p class="font-body-md text-body-md text-on-surface-variant text-[13px] leading-relaxed">
          Giao dịch sẽ được ghi nhận vào sổ thu chi ngày hôm nay (<span class="font-semibold text-on-surface">26/11/2026</span>) và cập nhật số dư ví Vietcombank.
        </p>
</div>
<!-- Action Button Group -->
<div class="space-y-2.5 pt-1">
<!-- Main Primary Confirm Action -->
<button class="w-full h-12 rounded-xl bg-primary-container text-on-primary font-label-lg text-label-lg flex items-center justify-center space-x-2 shadow-md hover:bg-primary active:scale-[0.99] transition-all" id="confirm-pay-btn" type="button">
<span class="material-symbols-outlined text-[20px]" style="font-variation-settings: 'FILL' 1;">check_circle</span>
<span>Xác nhận đã trả</span>
</button>
<!-- Secondary Actions Row -->
<div class="grid grid-cols-2 gap-2.5 pt-1">
<button class="h-11 px-3 rounded-xl bg-surface-container-low text-secondary hover:bg-surface-container hover:text-on-surface active:scale-[0.98] font-label-sm text-label-sm flex items-center justify-center space-x-1.5 transition-all" id="skip-period-btn" type="button">
<span class="material-symbols-outlined text-[16px]">next_plan</span>
<span>Bỏ qua kỳ này</span>
</button>
<button class="h-11 px-3 rounded-xl text-primary hover:bg-primary-fixed/20 active:scale-[0.98] font-label-sm text-label-sm flex items-center justify-center space-x-1.5 transition-all" id="remind-later-btn" type="button">
<span class="material-symbols-outlined text-[16px]">snooze</span>
<span>Nhắc lại ngày mai</span>
</button>
</div>
</div>
</div>
</div>
<!-- Micro-interaction Toast for Delight Confirmation -->
<div class="fixed top-6 inset-x-4 max-w-sm mx-auto p-3.5 rounded-xl bg-inverse-surface text-inverse-on-surface shadow-xl flex items-center space-x-3 transform -translate-y-20 opacity-0 pointer-events-none transition-all duration-300 z-50" id="status-toast">
<div class="w-7 h-7 rounded-full bg-primary-fixed flex items-center justify-center text-on-primary-fixed-variant shrink-0">
<span class="material-symbols-outlined text-[18px]" style="font-variation-settings: 'FILL' 1;">done_all</span>
</div>
<div class="flex-1 min-w-0">
<p class="font-label-sm text-label-sm font-semibold truncate" id="toast-title">Đã thanh toán thành công!</p>
<p class="font-body-md text-body-md text-[12px] opacity-80 truncate" id="toast-subtitle">Ví Vietcombank đã khấu trừ 3.000.000 ₫</p>
</div>
</div>
<script>
    (function initSCR62Interactions() {
      const sheet = document.getElementById('confirm-sheet');
      const backdrop = document.getElementById('sheet-backdrop');
      const closeBtn = document.getElementById('close-sheet-btn');
      const confirmBtn = document.getElementById('confirm-pay-btn');
      const skipBtn = document.getElementById('skip-period-btn');
      const remindBtn = document.getElementById('remind-later-btn');
      const toast = document.getElementById('status-toast');
      const toastTitle = document.getElementById('toast-title');
      const toastSubtitle = document.getElementById('toast-subtitle');

      function showToast(title, subtitle) {
        if (!toast) return;
        toastTitle.textContent = title;
        toastSubtitle.textContent = subtitle;
        toast.classList.remove('-translate-y-20', 'opacity-0');
        toast.classList.add('translate-y-0', 'opacity-100');
        setTimeout(() => {
          toast.classList.remove('translate-y-0', 'opacity-100');
          toast.classList.add('-translate-y-20', 'opacity-0');
        }, 3200);
      }

      function dismissSheet() {
        if (!sheet || !backdrop) return;
        sheet.classList.add('translate-y-full');
        backdrop.classList.add('opacity-0', 'pointer-events-none');
        setTimeout(() => {
          backdrop.style.display = 'none';
        }, 300);
      }

      if (closeBtn) closeBtn.addEventListener('click', dismissSheet);
      if (backdrop) backdrop.addEventListener('click', dismissSheet);

      if (confirmBtn) {
        confirmBtn.addEventListener('click', () => {
          dismissSheet();
          showToast('Đã lưu thanh toán!', 'Ví Vietcombank đã trừ 3.000.000 ₫');
        });
      }

      if (skipBtn) {
        skipBtn.addEventListener('click', () => {
          dismissSheet();
          showToast('Đã bỏ qua kỳ này', 'Hóa đơn sẽ chuyển sang chu kỳ kế tiếp');
        });
      }

      if (remindBtn) {
        remindBtn.addEventListener('click', () => {
          dismissSheet();
          showToast('Đã đặt nhắc nhở', 'Ứng dụng sẽ thông báo lại vào 09:00 sáng mai');
        });
      }
    })();
  </script>
</div></main></body></html>

<!-- SCR-72 Chi tiết mục tiêu tiết kiệm -->
<!DOCTYPE html>

<html lang="vi"><head><meta charset="utf-8"/><meta content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no, viewport-fit=cover" name="viewport"/><meta content="mobile_stack" name="shell-type"/><link href="https://fonts.googleapis.com" rel="preconnect"/><link crossorigin="" href="https://fonts.gstatic.com" rel="preconnect"/><link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&amp;display=swap" rel="stylesheet"/><link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:opsz,wght,FILL,GRAD@20..48,100..700,0..1,-50..200" rel="stylesheet"/>
<link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&amp;display=swap" rel="stylesheet"/><script src="https://cdn.tailwindcss.com"></script><script id="tailwind-config">tailwind.config = { darkMode: "class", theme: { extend: { colors: { "on-secondary-fixed-variant": "#3d4a43", "on-primary": "#ffffff", "inverse-primary": "#80d5cb", "surface-dim": "#d8dadc", "outline-variant": "#bdc9c6", "tertiary-container": "#536d79", "on-surface": "#191c1e", "inverse-on-surface": "#eff1f3", "primary-fixed": "#9cf2e8", "inverse-surface": "#2d3133", "on-secondary": "#ffffff", "surface-container-low": "#f2f4f6", "on-tertiary": "#ffffff", "primary": "#005c55", "tertiary-fixed": "#cbe7f5", "surface-container-highest": "#e0e3e5", "error-container": "#ffdad6", "outline": "#6e7977", "on-error": "#ffffff", "on-surface-variant": "#3e4947", "on-tertiary-container": "#d2eefc", "surface-container-lowest": "#ffffff", "on-secondary-fixed": "#121e18", "on-tertiary-fixed": "#021f29", "on-error-container": "#93000a", "surface-variant": "#e0e3e5", "tertiary-fixed-dim": "#afcbd8", "secondary-container": "#d8e6dc", "on-primary-fixed-variant": "#00504a", "tertiary": "#3b5560", "primary-fixed-dim": "#80d5cb", "on-primary-container": "#a3faef", "on-background": "#191c1e", "surface-bright": "#f7f9fb", "primary-container": "#0f766e", "background": "#f7f9fb", "secondary": "#54615a", "error": "#ba1a1a", "surface-container-high": "#e6e8ea", "on-tertiary-fixed-variant": "#304a55", "on-primary-fixed": "#00201d", "surface-tint": "#006a63", "surface": "#f7f9fb", "surface-container": "#eceef0", "secondary-fixed": "#d8e6dc", "secondary-fixed-dim": "#bccac0", "on-secondary-container": "#5a6760" }, borderRadius: { "DEFAULT": "0.25rem", "lg": "0.5rem", "xl": "0.75rem", "full": "9999px" }, spacing: { "space-xs": "0.25rem", "space-md": "1rem", "space-lg": "1.5rem", "margin-tablet": "1.5rem", "margin": "1rem", "space-xl": "2rem", "gutter": "1rem", "space-sm": "0.5rem" }, fontFamily: { "label-lg": ["Inter"], "display-currency": ["Inter"], "body-lg": ["Inter"], "label-md": ["Inter"], "label-sm": ["Inter"], "headline-md": ["Inter"], "headline-sm": ["Inter"], "body-md": ["Inter"], "headline-lg": ["Inter"], "display-currency-mobile": ["Inter"] }, fontSize: { "label-lg": ["14px", { "lineHeight": "20px", "letterSpacing": "0.02em", "fontWeight": "600" }], "display-currency": ["36px", { "lineHeight": "44px", "letterSpacing": "-0.02em", "fontWeight": "700" }], "body-lg": ["16px", { "lineHeight": "24px", "letterSpacing": "0.01em", "fontWeight": "400" }], "label-md": ["12px", { "lineHeight": "16px", "letterSpacing": "0.04em", "fontWeight": "600" }], "label-sm": ["11px", { "lineHeight": "14px", "letterSpacing": "0.04em", "fontWeight": "500" }], "headline-md": ["22px", { "lineHeight": "28px", "letterSpacing": "0em", "fontWeight": "600" }], "headline-sm": ["18px", { "lineHeight": "24px", "letterSpacing": "0em", "fontWeight": "600" }], "body-md": ["14px", { "lineHeight": "20px", "letterSpacing": "0.01em", "fontWeight": "400" }], "headline-lg": ["28px", { "lineHeight": "36px", "letterSpacing": "-0.01em", "fontWeight": "600" }], "display-currency-mobile": ["30px", { "lineHeight": "38px", "letterSpacing": "-0.01em", "fontWeight": "700" }] } } } };</script><style>@layer base{html,body{width:100%;margin:0;padding:0;min-height:100%;}body{overscroll-behavior-y:none;-webkit-tap-highlight-color:transparent;}.pb-safe{padding-bottom:env(safe-area-inset-bottom,0px);}.pt-safe{padding-top:env(safe-area-inset-top,0px);}}::-webkit-scrollbar{display:none;}</style><style>body { min-height: max(884px, 100dvh); }</style><style>
    body {
      min-height: max(884px, 100dvh);
    }
  </style>
  </head><body class="bg-surface text-on-surface font-body-md text-body-md antialiased selection:bg-secondary-container"><header class="fixed top-0 w-full z-50 pt-safe bg-surface/85 backdrop-blur-xl shadow-[0_1px_8px_rgba(0,0,0,0.04)]"><div class="h-16 px-space-xs flex items-center justify-between"><div class="flex items-center gap-space-xs"><button aria-label="Quay lại" class="w-12 h-12 flex items-center justify-center rounded-full text-on-surface hover:bg-surface-container active:bg-surface-container-high transition-colors" onclick="history.back()"><span class="material-symbols-outlined text-[24px]">arrow_back</span></button><h1 class="font-headline-sm text-headline-sm text-on-surface tracking-tight font-semibold line-clamp-1">Scr 72 Chi Tiết Mục Tiêu Tiết Kiệm</h1></div><div class="flex items-center gap-space-xs pr-space-sm"><button aria-label="Trợ giúp" class="w-11 h-11 flex items-center justify-center rounded-full text-on-surface-variant hover:bg-surface-container active:bg-surface-container-high transition-colors"><span class="material-symbols-outlined text-[22px]">help_outline</span></button><div class="w-8 h-8 rounded-full bg-primary flex items-center justify-center shadow-sm"><span class="material-symbols-outlined text-on-primary text-[18px]">person</span></div></div></div></header><main class="flex flex-col relative w-full pt-16 pb-safe bg-surface min-h-screen"><div class="flex flex-col w-full px-margin pb-space-xl">
<!-- Top Context & Quick Actions Sub-Bar (supplementing Shell header) -->
<div class="flex items-center justify-between py-space-sm">
<div class="flex items-center gap-space-xs bg-secondary-container/60 px-3 py-1 rounded-full text-on-secondary-fixed">
<span class="material-symbols-outlined text-[16px] text-primary" style="font-variation-settings: 'FILL' 1;">laptop_mac</span>
<span class="font-label-md text-label-md">Đồ công nghệ • Ưu tiên cao</span>
</div>
<div class="flex items-center gap-1">
<button aria-label="Chỉnh sửa mục tiêu" class="w-10 h-10 flex items-center justify-center rounded-full text-on-surface-variant hover:bg-surface-container active:bg-surface-container-high transition-colors">
<span class="material-symbols-outlined text-[20px]">edit</span>
</button>
<div class="relative">
<button aria-label="Tùy chọn khác" class="w-10 h-10 flex items-center justify-center rounded-full text-on-surface-variant hover:bg-surface-container active:bg-surface-container-high transition-colors" id="menu-btn">
<span class="material-symbols-outlined text-[20px]">more_vert</span>
</button>
<!-- Dropdown Menu -->
<div class="hidden absolute right-0 mt-1 w-44 bg-surface-container-lowest rounded-xl shadow-xl z-30 py-1.5 transform opacity-0 scale-95 transition-all duration-150 ease-out" id="dropdown-menu">
<button class="w-full px-space-md py-2.5 flex items-center gap-3 text-left text-on-surface hover:bg-surface-container text-body-md font-body-md">
<span class="material-symbols-outlined text-[18px] text-tertiary">inventory_2</span>
<span>Lưu trữ</span>
</button>
<button class="w-full px-space-md py-2.5 flex items-center gap-3 text-left text-error hover:bg-error-container/30 text-body-md font-body-md">
<span class="material-symbols-outlined text-[18px] text-error">delete</span>
<span>Xóa mục tiêu</span>
</button>
</div>
</div>
</div>
</div>
<!-- Hero Visual Progress Card (Bento Style) -->
<div class="relative overflow-hidden rounded-xl bg-gradient-to-b from-surface-container-lowest to-surface-container-low shadow-sm p-space-lg mt-space-xs flex flex-col items-center">
<!-- Ambient organic wave backdrop -->
<div class="absolute -top-12 -right-12 w-44 h-44 rounded-full bg-primary-fixed/20 blur-2xl pointer-events-none"></div>
<div class="absolute -bottom-10 -left-10 w-36 h-36 rounded-full bg-secondary-container/40 blur-xl pointer-events-none"></div>
<!-- Circular Progress Gauge with Center Display -->
<div class="relative w-48 h-48 my-space-xs flex items-center justify-center">
<svg class="w-full h-full transform -rotate-90" viewbox="0 0 160 160">
<!-- Subtle Track Ring -->
<circle class="text-surface-container-highest" cx="80" cy="80" fill="transparent" r="68" stroke="currentColor" stroke-linecap="round" stroke-width="12"></circle>
<!-- Animated Active Arc: 20% of 427.25 = ~85.45 dash -->
<circle class="text-primary-container transition-all duration-1000 ease-out" cx="80" cy="80" fill="transparent" id="progress-circle" r="68" stroke="currentColor" stroke-dasharray="427.25" stroke-dashoffset="341.8" stroke-linecap="round" stroke-width="12"></circle>
</svg>
<!-- Center Typography & Milestone Pulse -->
<div class="absolute inset-0 flex flex-col items-center justify-center text-center px-2">
<div class="inline-flex items-center gap-1 bg-primary-fixed/30 text-primary px-2 py-0.5 rounded-full mb-1">
<span class="material-symbols-outlined text-[14px]">trending_up</span>
<span class="font-label-sm text-label-sm font-semibold">20% Hoàn thành</span>
</div>
<span class="font-headline-md text-headline-md font-bold text-on-surface tracking-tight">6.000.000₫</span>
<span class="font-label-sm text-label-sm text-on-surface-variant font-medium mt-0.5">mục tiêu 30.000.000₫</span>
</div>
</div>
<!-- On-track Status Ribbon -->
<div class="mt-space-sm inline-flex items-center gap-2 bg-secondary-container/80 text-on-secondary-fixed px-3 py-1.5 rounded-full">
<span class="material-symbols-outlined text-primary text-[18px]" style="font-variation-settings: 'FILL' 1;">check_circle</span>
<span class="font-label-md text-label-md font-semibold">Đang đúng kế hoạch đề ra</span>
</div>
</div>
<!-- Primary Interactive Dual Action Group -->
<div class="grid grid-cols-2 gap-3 mt-space-md">
<button class="h-12 bg-primary-container text-on-primary hover:bg-primary active:scale-[0.98] transition-all rounded-lg font-label-lg text-label-lg flex items-center justify-center gap-2 shadow-sm">
<span class="material-symbols-outlined text-[20px]">add_circle</span>
<span>Nạp tiền</span>
</button>
<button class="h-12 bg-surface-container-lowest text-primary hover:bg-surface-container active:scale-[0.98] transition-all rounded-lg font-label-lg text-label-lg flex items-center justify-center gap-2 shadow-sm">
<span class="material-symbols-outlined text-[20px]">output</span>
<span>Rút ra</span>
</button>
</div>
<!-- Smart Planning Insights Container -->
<div class="mt-space-lg bg-surface-container-lowest rounded-xl p-space-md shadow-sm">
<div class="flex items-center justify-between pb-space-sm">
<div class="flex items-center gap-2">
<span class="material-symbols-outlined text-primary text-[20px]">insights</span>
<h2 class="font-headline-sm text-headline-sm font-semibold text-on-surface">Kế hoạch thông minh</h2>
</div>
<span class="font-label-sm text-label-sm bg-surface-container px-2 py-0.5 rounded text-on-surface-variant">Tự động tính toán</span>
</div>
<!-- Compact metrics grid -->
<div class="grid grid-cols-2 gap-space-xs mt-space-xs">
<div class="bg-surface-container-low p-3 rounded-lg flex flex-col justify-between">
<div class="flex items-center gap-1.5 text-on-surface-variant">
<span class="material-symbols-outlined text-[16px]">event</span>
<span class="font-label-sm text-label-sm">Hạn hoàn thành</span>
</div>
<p class="font-label-lg text-label-lg font-bold text-on-surface mt-1">26/05/2027</p>
</div>
<div class="bg-surface-container-low p-3 rounded-lg flex flex-col justify-between">
<div class="flex items-center gap-1.5 text-on-surface-variant">
<span class="material-symbols-outlined text-[16px]">hourglass_bottom</span>
<span class="font-label-sm text-label-sm">Thời gian còn lại</span>
</div>
<p class="font-label-lg text-label-lg font-bold text-on-surface mt-1">6 tháng</p>
</div>
</div>
<!-- Regular Contribution Requirement Tile -->
<div class="mt-2.5 bg-primary-fixed/20 p-3.5 rounded-lg flex items-center justify-between">
<div class="flex items-center gap-2.5 min-w-0">
<div class="w-8 h-8 rounded-full bg-primary-container text-on-primary flex items-center justify-center shrink-0">
<span class="material-symbols-outlined text-[18px]">savings</span>
</div>
<div class="flex flex-col min-w-0">
<span class="font-label-sm text-label-sm text-on-surface-variant">Cần tích lũy đều đặn</span>
<span class="font-label-lg text-label-lg font-bold text-primary truncate">4.000.000₫ / tháng</span>
</div>
</div>
<span class="material-symbols-outlined text-primary text-[20px] shrink-0">arrow_forward</span>
</div>
</div>
<!-- Financial Discipline Warm Delight Card -->
<div class="mt-space-md bg-secondary-container/40 rounded-xl p-space-md flex items-start gap-3 shadow-sm">
<div class="w-9 h-9 rounded-full bg-secondary-container text-on-secondary-fixed flex items-center justify-center shrink-0">
<span class="material-symbols-outlined text-[20px] text-primary" style="font-variation-settings: 'FILL' 1;">eco</span>
</div>
<div class="flex flex-col flex-1">
<h3 class="font-label-lg text-label-lg font-semibold text-on-secondary-fixed">Mẹo bảo toàn mục tiêu</h3>
<p class="font-body-md text-body-md text-on-secondary-fixed-variant mt-0.5 leading-snug">
        Giữ kỷ luật tài chính giúp bạn sớm sở hữu laptop mới! Chỉ cần duy trì 6 kỳ tích lũy đúng hẹn.
      </p>
</div>
</div>
<!-- Savings History Section -->
<div class="mt-space-lg">
<div class="flex items-center justify-between mb-space-sm">
<div class="flex items-center gap-2">
<h2 class="font-headline-sm text-headline-sm font-semibold text-on-surface">Lịch sử tích lũy</h2>
<span class="font-label-sm text-label-sm bg-surface-container-high text-on-surface px-2 py-0.5 rounded-full font-semibold">2</span>
</div>
<button class="font-label-md text-label-md text-primary font-semibold hover:opacity-80 active:scale-95 transition-all">
        Xem tất cả
      </button>
</div>
<!-- History Stream Entries -->
<div class="flex flex-col gap-2.5">
<!-- Item 1 -->
<div class="h-16 px-space-md bg-surface-container-lowest rounded-xl flex items-center justify-between shadow-sm active:bg-surface-container-low transition-colors">
<div class="flex items-center gap-3 min-w-0">
<div class="w-10 h-10 rounded-full bg-primary-fixed/40 text-primary flex items-center justify-center shrink-0">
<span class="material-symbols-outlined text-[20px]" style="font-variation-settings: 'FILL' 1;">south_west</span>
</div>
<div class="flex flex-col min-w-0">
<span class="font-label-lg text-label-lg font-semibold text-on-surface truncate">Tích lũy tháng 10</span>
<span class="font-label-md text-label-md text-on-surface-variant truncate">31/10/2026 • Từ Vietcombank</span>
</div>
</div>
<div class="text-right shrink-0">
<span class="font-label-lg text-label-lg font-bold text-primary tabular-nums">+3.000.000₫</span>
</div>
</div>
<!-- Item 2 -->
<div class="h-16 px-space-md bg-surface-container-lowest rounded-xl flex items-center justify-between shadow-sm active:bg-surface-container-low transition-colors">
<div class="flex items-center gap-3 min-w-0">
<div class="w-10 h-10 rounded-full bg-primary-fixed/40 text-primary flex items-center justify-center shrink-0">
<span class="material-symbols-outlined text-[20px]" style="font-variation-settings: 'FILL' 1;">south_west</span>
</div>
<div class="flex flex-col min-w-0">
<span class="font-label-lg text-label-lg font-semibold text-on-surface truncate">Tích lũy tháng 9</span>
<span class="font-label-md text-label-md text-on-surface-variant truncate">30/09/2026 • Từ Vietcombank</span>
</div>
</div>
<div class="text-right shrink-0">
<span class="font-label-lg text-label-lg font-bold text-primary tabular-nums">+3.000.000₫</span>
</div>
</div>
</div>
</div>
</div>
<script>
  (function() {
    const menuBtn = document.getElementById('menu-btn');
    const dropdown = document.getElementById('dropdown-menu');

    if (menuBtn && dropdown) {
      menuBtn.addEventListener('click', function(e) {
        e.stopPropagation();
        const isHidden = dropdown.classList.contains('hidden');
        if (isHidden) {
          dropdown.classList.remove('hidden');
          setTimeout(() => {
            dropdown.classList.remove('opacity-0', 'scale-95');
            dropdown.classList.add('opacity-100', 'scale-100');
          }, 10);
        } else {
          dropdown.classList.remove('opacity-100', 'scale-100');
          dropdown.classList.add('opacity-0', 'scale-95');
          setTimeout(() => dropdown.classList.add('hidden'), 150);
        }
      });

      document.addEventListener('click', function(e) {
        if (!dropdown.classList.contains('hidden') && !dropdown.contains(e.target)) {
          dropdown.classList.remove('opacity-100', 'scale-100');
          dropdown.classList.add('opacity-0', 'scale-95');
          setTimeout(() => dropdown.classList.add('hidden'), 150);
        }
      });
    }
  })();
</script></main></body></html>

<!-- SCR-73 Nạp/Rút mục tiêu -->
<!DOCTYPE html>

<html lang="vi"><head><meta charset="utf-8"/><meta content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no, viewport-fit=cover" name="viewport"/><meta content="mobile_blank" name="shell-type"/><link href="https://fonts.googleapis.com" rel="preconnect"/><link crossorigin="" href="https://fonts.gstatic.com" rel="preconnect"/><link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&amp;display=swap" rel="stylesheet"/><link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:opsz,wght,FILL,GRAD@20..48,100..700,0..1,-50..200" rel="stylesheet"/>
<link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&amp;display=swap" rel="stylesheet"/><script src="https://cdn.tailwindcss.com"></script><script id="tailwind-config">tailwind.config = { darkMode: "class", theme: { extend: { colors: { "on-secondary-fixed-variant": "#3d4a43", "on-primary": "#ffffff", "inverse-primary": "#80d5cb", "surface-dim": "#d8dadc", "outline-variant": "#bdc9c6", "tertiary-container": "#536d79", "on-surface": "#191c1e", "inverse-on-surface": "#eff1f3", "primary-fixed": "#9cf2e8", "inverse-surface": "#2d3133", "on-secondary": "#ffffff", "surface-container-low": "#f2f4f6", "on-tertiary": "#ffffff", "primary": "#005c55", "tertiary-fixed": "#cbe7f5", "surface-container-highest": "#e0e3e5", "error-container": "#ffdad6", "outline": "#6e7977", "on-error": "#ffffff", "on-surface-variant": "#3e4947", "on-tertiary-container": "#d2eefc", "surface-container-lowest": "#ffffff", "on-secondary-fixed": "#121e18", "on-tertiary-fixed": "#021f29", "on-error-container": "#93000a", "surface-variant": "#e0e3e5", "tertiary-fixed-dim": "#afcbd8", "secondary-container": "#d8e6dc", "on-primary-fixed-variant": "#00504a", "tertiary": "#3b5560", "primary-fixed-dim": "#80d5cb", "on-primary-container": "#a3faef", "on-background": "#191c1e", "surface-bright": "#f7f9fb", "primary-container": "#0f766e", "background": "#f7f9fb", "secondary": "#54615a", "error": "#ba1a1a", "surface-container-high": "#e6e8ea", "on-tertiary-fixed-variant": "#304a55", "on-primary-fixed": "#00201d", "surface-tint": "#006a63", "surface": "#f7f9fb", "surface-container": "#eceef0", "secondary-fixed": "#d8e6dc", "secondary-fixed-dim": "#bccac0", "on-secondary-container": "#5a6760" }, borderRadius: { "DEFAULT": "0.25rem", "lg": "0.5rem", "xl": "0.75rem", "full": "9999px" }, spacing: { "space-xs": "0.25rem", "space-md": "1rem", "space-lg": "1.5rem", "margin-tablet": "1.5rem", "margin": "1rem", "space-xl": "2rem", "gutter": "1rem", "space-sm": "0.5rem" }, fontFamily: { "label-lg": ["Inter"], "display-currency": ["Inter"], "body-lg": ["Inter"], "label-md": ["Inter"], "label-sm": ["Inter"], "headline-md": ["Inter"], "headline-sm": ["Inter"], "body-md": ["Inter"], "headline-lg": ["Inter"], "display-currency-mobile": ["Inter"] }, fontSize: { "label-lg": ["14px", { "lineHeight": "20px", "letterSpacing": "0.02em", "fontWeight": "600" }], "display-currency": ["36px", { "lineHeight": "44px", "letterSpacing": "-0.02em", "fontWeight": "700" }], "body-lg": ["16px", { "lineHeight": "24px", "letterSpacing": "0.01em", "fontWeight": "400" }], "label-md": ["12px", { "lineHeight": "16px", "letterSpacing": "0.04em", "fontWeight": "600" }], "label-sm": ["11px", { "lineHeight": "14px", "letterSpacing": "0.04em", "fontWeight": "500" }], "headline-md": ["22px", { "lineHeight": "28px", "letterSpacing": "0em", "fontWeight": "600" }], "headline-sm": ["18px", { "lineHeight": "24px", "letterSpacing": "0em", "fontWeight": "600" }], "body-md": ["14px", { "lineHeight": "20px", "letterSpacing": "0.01em", "fontWeight": "400" }], "headline-lg": ["28px", { "lineHeight": "36px", "letterSpacing": "-0.01em", "fontWeight": "600" }], "display-currency-mobile": ["30px", { "lineHeight": "38px", "letterSpacing": "-0.01em", "fontWeight": "700" }] } } } };</script><style>@layer base{html,body{width:100%;margin:0;padding:0;min-height:100%;}body{overscroll-behavior-y:none;-webkit-tap-highlight-color:transparent;}.pb-safe{padding-bottom:env(safe-area-inset-bottom,0px);}.pt-safe{padding-top:env(safe-area-inset-top,0px);}}::-webkit-scrollbar{display:none;}</style><style>body { min-height: max(884px, 100dvh); }</style><style>
    body {
      min-height: max(884px, 100dvh);
    }
  </style>
  </head><body class="bg-surface text-on-surface font-body-md text-body-md antialiased selection:bg-secondary-container"><main class="flex flex-col relative w-full min-h-screen bg-transparent"><div class="flex flex-col w-full relative">
<!-- Backdrop Simulated Layer (under bottom sheet to represent background context) -->
<div class="relative w-full px-margin pt-4 pb-12 flex flex-col gap-4 opacity-40 blur-[1px] select-none pointer-events-none">
<div class="flex items-center justify-between">
<div class="flex items-center gap-3">
<div class="w-10 h-10 rounded-full bg-surface-container-high flex items-center justify-center text-on-surface">
<span class="material-symbols-outlined text-[20px]">arrow_back</span>
</div>
<div class="h-6 w-32 bg-surface-container-high rounded"></div>
</div>
<div class="w-10 h-10 rounded-full bg-surface-container-high"></div>
</div>
<div class="p-space-lg rounded-xl bg-surface-container-lowest shadow-sm flex flex-col gap-3">
<div class="h-5 w-24 bg-surface-container-high rounded"></div>
<div class="h-8 w-48 bg-surface-container-high rounded"></div>
<div class="h-3 w-full bg-surface-container rounded-full mt-2"></div>
</div>
</div>
<!-- Bottom Sheet Overlay / Container -->
<div class="relative w-full -mt-24 z-10 flex flex-col bg-surface-container-lowest rounded-t-[28px] shadow-2xl transition-all duration-300">
<!-- Drag Handle -->
<div class="w-full flex justify-center pt-3 pb-2 cursor-grab active:cursor-grabbing">
<div class="w-12 h-1.5 rounded-full bg-outline-variant"></div>
</div>
<!-- Sheet Header -->
<div class="px-margin pt-2 pb-3 flex items-start justify-between">
<div class="flex flex-col">
<h2 class="font-headline-sm text-headline-sm text-on-surface font-semibold tracking-tight" id="sheet-title">Nạp tiền vào Mua laptop</h2>
<div class="flex items-center gap-1.5 mt-0.5">
<span class="font-label-md text-label-md text-secondary">Mục tiêu:</span>
<span class="font-label-md text-label-md text-primary font-bold">30.000.000 ₫</span>
</div>
</div>
<button aria-label="Đóng" class="w-9 h-9 rounded-full bg-surface-container-low hover:bg-surface-container-high text-on-surface flex items-center justify-center transition-colors" type="button">
<span class="material-symbols-outlined text-[20px]">close</span>
</button>
</div>
<!-- Segmented Control (Nạp tiền / Rút tiền) -->
<div class="px-margin mb-4">
<div class="p-1 rounded-xl bg-surface-container flex items-center relative">
<button class="flex-1 py-2 rounded-lg font-label-lg text-label-lg font-semibold text-center transition-all bg-surface-container-lowest text-primary shadow-sm flex items-center justify-center gap-1.5" id="tab-deposit" type="button">
<span class="material-symbols-outlined text-[18px]" style="font-variation-settings: 'FILL' 1;">add_circle</span>
          Nạp tiền
        </button>
<button class="flex-1 py-2 rounded-lg font-label-lg text-label-lg font-medium text-secondary text-center hover:text-on-surface transition-all flex items-center justify-center gap-1.5" id="tab-withdraw" type="button">
<span class="material-symbols-outlined text-[18px]">remove_circle_outline</span>
          Rút tiền
        </button>
</div>
</div>
<!-- Sheet Scrollable Form Content -->
<div class="px-margin flex flex-col gap-4 pb-6">
<!-- Big Amount Input Display -->
<div class="p-space-md rounded-2xl bg-surface-container-low flex flex-col items-center justify-center text-center relative overflow-hidden">
<div class="font-label-md text-label-md text-secondary uppercase tracking-wider mb-1">Số tiền giao dịch</div>
<div class="flex items-baseline justify-center gap-1.5 my-1">
<span class="font-display-currency-mobile text-display-currency-mobile text-primary tracking-tight font-bold" id="amount-display">4.000.000</span>
<span class="font-headline-sm text-headline-sm text-primary font-semibold">₫</span>
</div>
<span class="font-label-sm text-label-sm text-outline">Bằng chữ: Bốn triệu đồng</span>
<!-- Quick chips for quick amounts -->
<div class="flex flex-wrap items-center justify-center gap-2 mt-3 pt-3 w-full">
<button class="px-3 py-1.5 rounded-full bg-surface-container-lowest hover:bg-secondary-container text-on-secondary-container font-label-md text-label-md transition-all active:scale-95 shadow-sm" onclick="addAmount(500000)" type="button">
            +500k
          </button>
<button class="px-3 py-1.5 rounded-full bg-surface-container-lowest hover:bg-secondary-container text-on-secondary-container font-label-md text-label-md transition-all active:scale-95 shadow-sm" onclick="addAmount(1000000)" type="button">
            +1.000k
          </button>
<button class="px-3 py-1.5 rounded-full bg-primary-fixed text-on-primary-fixed-variant font-label-md text-label-md font-semibold transition-all active:scale-95 flex items-center gap-1 shadow-sm" onclick="setSuggestedAmount()" type="button">
<span class="material-symbols-outlined text-[14px]">auto_awesome</span>
            Gợi ý tháng: 2.500k
          </button>
</div>
</div>
<!-- Funding Source Selector -->
<div class="flex flex-col gap-1.5">
<label class="font-label-md text-label-md text-secondary font-medium">Nguồn tiền trích</label>
<div class="p-3 rounded-xl bg-surface-container-lowest shadow-sm flex items-center justify-between cursor-pointer hover:bg-surface-container-low transition-colors">
<div class="flex items-center gap-3">
<div class="w-10 h-10 rounded-full bg-secondary-container text-on-secondary-container flex items-center justify-center">
<span class="material-symbols-outlined text-[22px]">account_balance</span>
</div>
<div class="flex flex-col">
<span class="font-label-lg text-label-lg text-on-surface font-semibold">Vietcombank</span>
<span class="font-label-sm text-label-sm text-outline">Khả dụng: 32.800.000 ₫</span>
</div>
</div>
<div class="flex items-center gap-1 text-primary">
<span class="font-label-sm text-label-sm font-semibold">Đổi</span>
<span class="material-symbols-outlined text-[18px]">chevron_right</span>
</div>
</div>
</div>
<!-- Execution Date Selector Chips -->
<div class="flex flex-col gap-1.5">
<label class="font-label-md text-label-md text-secondary font-medium">Ngày thực hiện</label>
<div class="flex items-center gap-2">
<button class="px-3.5 py-2 rounded-xl bg-primary-fixed text-on-primary-fixed-variant font-label-md text-label-md font-semibold flex items-center gap-1.5 shadow-sm" type="button">
<span class="material-symbols-outlined text-[16px]" style="font-variation-settings: 'FILL' 1;">calendar_today</span>
            Hôm nay (26/11)
          </button>
<button class="px-3.5 py-2 rounded-xl bg-surface-container text-secondary hover:text-on-surface font-label-md text-label-md flex items-center gap-1.5 transition-colors" type="button">
<span class="material-symbols-outlined text-[16px]">edit_calendar</span>
            Chọn ngày
          </button>
</div>
</div>
<!-- Note Input with default preset value -->
<div class="flex flex-col gap-1.5">
<label class="font-label-md text-label-md text-secondary font-medium" for="transaction-note">Ghi chú</label>
<div class="relative flex items-center">
<span class="material-symbols-outlined absolute left-3 text-[18px] text-outline pointer-events-none">notes</span>
<input class="w-full h-12 pl-10 pr-3 rounded-xl bg-surface-container-low text-on-surface font-body-md text-body-md focus:bg-surface-container-lowest focus:outline-none transition-all placeholder:text-outline" id="transaction-note" placeholder="Nhập ghi chú cho khoản này..." type="text" value="Trích lương tháng 11"/>
</div>
</div>
<!-- Visual Forecast Helper Card -->
<div class="p- space-md p-4 rounded-2xl bg-secondary-container/40 flex flex-col gap-2.5 relative overflow-hidden">
<div class="flex items-start justify-between">
<div class="flex items-center gap-2">
<div class="w-7 h-7 rounded-full bg-primary-container text-on-primary flex items-center justify-center">
<span class="material-symbols-outlined text-[16px]">trending_up</span>
</div>
<div class="flex flex-col">
<span class="font-label-md text-label-md text-on-secondary-fixed font-semibold">Dự báo sau khi nạp</span>
<span class="font-label-sm text-label-sm text-secondary">Khoản tích lũy tăng trưởng</span>
</div>
</div>
<div class="text-right">
<span class="font-label-lg text-label-lg text-primary font-bold">10.000.000 ₫</span>
<div class="font-label-sm text-label-sm text-primary font-medium">Đạt 33% mục tiêu</div>
</div>
</div>
<!-- Comparative Multi-step Progress Bar -->
<div class="flex flex-col gap-1 mt-1">
<div class="w-full h-2.5 bg-surface-container-highest rounded-full overflow-hidden flex relative">
<!-- Current Base (20% = 6.000.000đ) -->
<div class="h-full bg-tertiary-container transition-all duration-500 rounded-l-full" style="width: 20%;"></div>
<!-- Delta Added (+13.3% = 4.000.000đ -> total 33.3%) -->
<div class="h-full bg-primary-container transition-all duration-500 rounded-r-full" id="progress-delta" style="width: 13.3%;"></div>
</div>
<!-- Legend indicators -->
<div class="flex items-center justify-between text-label-sm font-label-sm text-secondary pt-0.5">
<div class="flex items-center gap-1.5">
<span class="w-2 h-2 rounded-full bg-tertiary-container inline-block"></span>
<span>Hiện tại: 6tr (20%)</span>
</div>
<div class="flex items-center gap-1.5">
<span class="w-2 h-2 rounded-full bg-primary-container inline-block"></span>
<span class="text-primary font-medium">+ Thêm: 4tr (+13%)</span>
</div>
<span class="text-outline">Đích: 30tr</span>
</div>
</div>
</div>
<!-- Action Confirmation Button -->
<div class="pt-2">
<button class="w-full h-12 rounded-xl bg-primary text-on-primary font-label-lg text-label-lg font-semibold flex items-center justify-center gap-2 hover:bg-primary-container active:scale-[0.99] transition-all shadow-md" id="submit-btn" type="button">
<span class="material-symbols-outlined text-[20px]" style="font-variation-settings: 'FILL' 1;">check_circle</span>
          Lưu &amp; Xác nhận nạp
        </button>
</div>
<!-- Safe Area Spacer -->
<div class="h-2"></div>
</div>
</div>
</div>
<script>
  let currentAmount = 4000000;
  let isDeposit = true;

  function formatVND(val) {
    return val.toLocaleString('vi-VN');
  }

  function updateDisplay() {
    const disp = document.getElementById('amount-display');
    if (disp) {
      disp.innerText = formatVND(currentAmount);
    }
  }

  function addAmount(delta) {
    currentAmount += delta;
    updateDisplay();
  }

  function setSuggestedAmount() {
    currentAmount = 2500000;
    updateDisplay();
  }

  const tabDep = document.getElementById('tab-deposit');
  const tabWith = document.getElementById('tab-withdraw');
  const submitBtn = document.getElementById('submit-btn');
  const sheetTitle = document.getElementById('sheet-title');

  if (tabDep && tabWith) {
    tabDep.addEventListener('click', () => {
      isDeposit = true;
      tabDep.className = "flex-1 py-2 rounded-lg font-label-lg text-label-lg font-semibold text-center transition-all bg-surface-container-lowest text-primary shadow-sm flex items-center justify-center gap-1.5";
      tabWith.className = "flex-1 py-2 rounded-lg font-label-lg text-label-lg font-medium text-secondary text-center hover:text-on-surface transition-all flex items-center justify-center gap-1.5";
      if (submitBtn) submitBtn.innerHTML = '<span class="material-symbols-outlined text-[20px]" style="font-variation-settings: \'FILL\' 1;">check_circle</span> Lưu & Xác nhận nạp';
      if (sheetTitle) sheetTitle.innerText = "Nạp tiền vào Mua laptop";
    });

    tabWith.addEventListener('click', () => {
      isDeposit = false;
      tabWith.className = "flex-1 py-2 rounded-lg font-label-lg text-label-lg font-semibold text-center transition-all bg-surface-container-lowest text-primary shadow-sm flex items-center justify-center gap-1.5";
      tabDep.className = "flex-1 py-2 rounded-lg font-label-lg text-label-lg font-medium text-secondary text-center hover:text-on-surface transition-all flex items-center justify-center gap-1.5";
      if (submitBtn) submitBtn.innerHTML = '<span class="material-symbols-outlined text-[20px]">exit_to_app</span> Lưu & Xác nhận rút';
      if (sheetTitle) sheetTitle.innerText = "Rút tiền từ Mua laptop";
    });
  }
</script></main></body></html>

<!-- SCR-04 Cài đặt -->
<!DOCTYPE html>

<html lang="vi"><head><meta charset="utf-8"/><meta content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no, viewport-fit=cover" name="viewport"/><meta content="mobile_stack" name="shell-type"/><link href="https://fonts.googleapis.com" rel="preconnect"/><link crossorigin="" href="https://fonts.gstatic.com" rel="preconnect"/><link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&amp;display=swap" rel="stylesheet"/><link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:opsz,wght,FILL,GRAD@20..48,100..700,0..1,-50..200" rel="stylesheet"/>
<link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&amp;display=swap" rel="stylesheet"/><script src="https://cdn.tailwindcss.com"></script><script id="tailwind-config">tailwind.config = { darkMode: "class", theme: { extend: { colors: { "on-secondary-fixed-variant": "#3d4a43", "on-primary": "#ffffff", "inverse-primary": "#80d5cb", "surface-dim": "#d8dadc", "outline-variant": "#bdc9c6", "tertiary-container": "#536d79", "on-surface": "#191c1e", "inverse-on-surface": "#eff1f3", "primary-fixed": "#9cf2e8", "inverse-surface": "#2d3133", "on-secondary": "#ffffff", "surface-container-low": "#f2f4f6", "on-tertiary": "#ffffff", "primary": "#005c55", "tertiary-fixed": "#cbe7f5", "surface-container-highest": "#e0e3e5", "error-container": "#ffdad6", "outline": "#6e7977", "on-error": "#ffffff", "on-surface-variant": "#3e4947", "on-tertiary-container": "#d2eefc", "surface-container-lowest": "#ffffff", "on-secondary-fixed": "#121e18", "on-tertiary-fixed": "#021f29", "on-error-container": "#93000a", "surface-variant": "#e0e3e5", "tertiary-fixed-dim": "#afcbd8", "secondary-container": "#d8e6dc", "on-primary-fixed-variant": "#00504a", "tertiary": "#3b5560", "primary-fixed-dim": "#80d5cb", "on-primary-container": "#a3faef", "on-background": "#191c1e", "surface-bright": "#f7f9fb", "primary-container": "#0f766e", "background": "#f7f9fb", "secondary": "#54615a", "error": "#ba1a1a", "surface-container-high": "#e6e8ea", "on-tertiary-fixed-variant": "#304a55", "on-primary-fixed": "#00201d", "surface-tint": "#006a63", "surface": "#f7f9fb", "surface-container": "#eceef0", "secondary-fixed": "#d8e6dc", "secondary-fixed-dim": "#bccac0", "on-secondary-container": "#5a6760" }, borderRadius: { "DEFAULT": "0.25rem", "lg": "0.5rem", "xl": "0.75rem", "full": "9999px" }, spacing: { "space-xs": "0.25rem", "space-md": "1rem", "space-lg": "1.5rem", "margin-tablet": "1.5rem", "margin": "1rem", "space-xl": "2rem", "gutter": "1rem", "space-sm": "0.5rem" }, fontFamily: { "label-lg": ["Inter"], "display-currency": ["Inter"], "body-lg": ["Inter"], "label-md": ["Inter"], "label-sm": ["Inter"], "headline-md": ["Inter"], "headline-sm": ["Inter"], "body-md": ["Inter"], "headline-lg": ["Inter"], "display-currency-mobile": ["Inter"] }, fontSize: { "label-lg": ["14px", { "lineHeight": "20px", "letterSpacing": "0.02em", "fontWeight": "600" }], "display-currency": ["36px", { "lineHeight": "44px", "letterSpacing": "-0.02em", "fontWeight": "700" }], "body-lg": ["16px", { "lineHeight": "24px", "letterSpacing": "0.01em", "fontWeight": "400" }], "label-md": ["12px", { "lineHeight": "16px", "letterSpacing": "0.04em", "fontWeight": "600" }], "label-sm": ["11px", { "lineHeight": "14px", "letterSpacing": "0.04em", "fontWeight": "500" }], "headline-md": ["22px", { "lineHeight": "28px", "letterSpacing": "0em", "fontWeight": "600" }], "headline-sm": ["18px", { "lineHeight": "24px", "letterSpacing": "0em", "fontWeight": "600" }], "body-md": ["14px", { "lineHeight": "20px", "letterSpacing": "0.01em", "fontWeight": "400" }], "headline-lg": ["28px", { "lineHeight": "36px", "letterSpacing": "-0.01em", "fontWeight": "600" }], "display-currency-mobile": ["30px", { "lineHeight": "38px", "letterSpacing": "-0.01em", "fontWeight": "700" }] } } } };</script><style>@layer base{html,body{width:100%;margin:0;padding:0;min-height:100%;}body{overscroll-behavior-y:none;-webkit-tap-highlight-color:transparent;}.pb-safe{padding-bottom:env(safe-area-inset-bottom,0px);}.pt-safe{padding-top:env(safe-area-inset-top,0px);}}::-webkit-scrollbar{display:none;}</style><style>body { min-height: max(884px, 100dvh); }</style><style>
    body {
      min-height: max(884px, 100dvh);
    }
  </style>
  </head><body class="bg-surface text-on-surface font-body-md text-body-md antialiased selection:bg-secondary-container"><header class="fixed top-0 w-full z-50 pt-safe bg-surface/85 backdrop-blur-xl shadow-[0_1px_8px_rgba(0,0,0,0.04)]"><div class="h-16 px-space-xs flex items-center justify-between"><div class="flex items-center gap-space-xs"><button aria-label="Quay lại" class="w-12 h-12 flex items-center justify-center rounded-full text-on-surface hover:bg-surface-container active:bg-surface-container-high transition-colors" onclick="history.back()"><span class="material-symbols-outlined text-[24px]">arrow_back</span></button><h1 class="font-headline-sm text-headline-sm text-on-surface tracking-tight font-semibold line-clamp-1">Scr 04 Cài Đặt</h1></div><div class="flex items-center gap-space-xs pr-space-sm"><button aria-label="Trợ giúp" class="w-11 h-11 flex items-center justify-center rounded-full text-on-surface-variant hover:bg-surface-container active:bg-surface-container-high transition-colors"><span class="material-symbols-outlined text-[22px]">help_outline</span></button><div class="w-8 h-8 rounded-full bg-primary flex items-center justify-center shadow-sm"><span class="material-symbols-outlined text-on-primary text-[18px]">person</span></div></div></div></header><main class="flex flex-col relative w-full pt-16 pb-safe bg-surface min-h-screen"><div class="flex flex-col w-full pb-10">
<!-- System Alert Notice -->
<div class="px-margin pt-space-sm pb-space-xs">
<div class="bg-secondary-container text-on-secondary-container rounded-xl p-space-md shadow-sm relative overflow-hidden flex flex-col gap-space-sm">
<div class="flex items-start gap-space-sm">
<div class="w-10 h-10 rounded-full bg-error-container text-on-error-container flex items-center justify-center shrink-0">
<span class="material-symbols-outlined text-[22px]">notifications_off</span>
</div>
<div class="flex-1 min-w-0 pt-0.5">
<h2 class="font-headline-sm text-headline-sm font-semibold text-on-secondary-fixed leading-tight">
            Thông báo đang bị tắt
          </h2>
<p class="font-body-md text-body-md text-on-secondary-fixed-variant mt-1 leading-snug">
            Cài đặt hệ thống đang chặn thông báo. Bạn có thể bỏ lỡ cảnh báo chi tiêu vượt hạn mức và lịch thanh toán hóa đơn.
          </p>
</div>
</div>
<div class="flex items-center justify-end pt-1">
<button class="inline-flex items-center gap-1.5 h-10 px-space-md rounded-lg bg-primary text-on-primary font-label-lg text-label-lg shadow-sm active:scale-95 transition-transform" onclick="openSystemSettings()" type="button">
<span>Mở cài đặt hệ thống</span>
<span class="material-symbols-outlined text-[18px]">open_in_new</span>
</button>
</div>
</div>
</div>
<!-- Section 1: Thông báo & Nhắc nhở -->
<section class="mt-space-md px-margin">
<div class="flex items-center gap-2 mb-space-xs px-1">
<span class="material-symbols-outlined text-primary text-[20px]">notifications_active</span>
<h3 class="font-label-md text-label-md uppercase tracking-wider text-primary font-semibold">
        Thông báo &amp; Nhắc nhở
      </h3>
</div>
<div class="bg-surface-container-lowest rounded-xl shadow-sm overflow-hidden flex flex-col">
<!-- Switch 1: Budget Alert -->
<div class="flex items-center justify-between min-h-[64px] px-space-md py-space-sm hover:bg-surface-container-low transition-colors">
<div class="flex items-center gap-space-md min-w-0 pr-space-sm">
<div class="w-10 h-10 rounded-full bg-surface-container-high text-primary flex items-center justify-center shrink-0">
<span class="material-symbols-outlined text-[22px]" style="font-variation-settings: 'FILL' 1;">monitoring</span>
</div>
<div class="min-w-0">
<div class="font-label-lg text-label-lg text-on-surface truncate">Cảnh báo ngân sách</div>
<div class="font-body-md text-body-md text-on-surface-variant truncate">Tự động báo khi đạt 80% hạn mức</div>
</div>
</div>
<button aria-checked="true" class="w-12 h-7 rounded-full bg-primary relative p-0.5 shrink-0 transition-colors focus:outline-none" id="toggle-budget" onclick="toggleSwitch(this)" role="switch">
<div class="w-6 h-6 rounded-full bg-on-primary shadow-sm transform translate-x-5 transition-transform"></div>
</button>
</div>
<div class="h-[1px] bg-surface-container mx-space-md"></div>
<!-- Switch 2: Bill Reminder -->
<div class="flex items-center justify-between min-h-[64px] px-space-md py-space-sm hover:bg-surface-container-low transition-colors">
<div class="flex items-center gap-space-md min-w-0 pr-space-sm">
<div class="w-10 h-10 rounded-full bg-surface-container-high text-primary flex items-center justify-center shrink-0">
<span class="material-symbols-outlined text-[22px]" style="font-variation-settings: 'FILL' 1;">calendar_month</span>
</div>
<div class="min-w-0">
<div class="font-label-lg text-label-lg text-on-surface truncate">Nhắc nhở hóa đơn &amp; định kỳ</div>
<div class="font-body-md text-body-md text-on-surface-variant truncate">Nhắc trước ngày đến hạn chi tiêu</div>
</div>
</div>
<button aria-checked="true" class="w-12 h-7 rounded-full bg-primary relative p-0.5 shrink-0 transition-colors focus:outline-none" id="toggle-bill" onclick="toggleSwitch(this)" role="switch">
<div class="w-6 h-6 rounded-full bg-on-primary shadow-sm transform translate-x-5 transition-transform"></div>
</button>
</div>
<div class="h-[1px] bg-surface-container mx-space-md"></div>
<!-- Row: Reminder Time Selection -->
<button class="w-full flex items-center justify-between min-h-[64px] px-space-md py-space-sm text-left hover:bg-surface-container-low active:bg-surface-container transition-colors" onclick="openTimePicker()" type="button">
<div class="flex items-center gap-space-md min-w-0 pr-space-sm">
<div class="w-10 h-10 rounded-full bg-surface-container-high text-secondary flex items-center justify-center shrink-0">
<span class="material-symbols-outlined text-[22px]">schedule</span>
</div>
<div class="min-w-0">
<div class="font-label-lg text-label-lg text-on-surface truncate">Giờ gửi nhắc nhở</div>
<div class="font-body-md text-body-md text-on-surface-variant">Hằng ngày trong tuần</div>
</div>
</div>
<div class="flex items-center gap-1.5 shrink-0">
<span class="font-label-lg text-label-lg text-primary font-semibold px-2.5 py-1 bg-surface-container rounded-lg">09:00 sáng</span>
<span class="material-symbols-outlined text-outline text-[20px]">chevron_right</span>
</div>
</button>
</div>
</section>
<!-- Section 2: Quản lý dữ liệu -->
<section class="mt-space-lg px-margin">
<div class="flex items-center gap-2 mb-space-xs px-1">
<span class="material-symbols-outlined text-primary text-[20px]">dataset</span>
<h3 class="font-label-md text-label-md uppercase tracking-wider text-primary font-semibold">
        Quản lý dữ liệu
      </h3>
</div>
<div class="bg-surface-container-lowest rounded-xl shadow-sm overflow-hidden flex flex-col">
<!-- Item: Category Management -->
<button class="w-full flex items-center justify-between min-h-[64px] px-space-md py-space-sm text-left hover:bg-surface-container-low active:bg-surface-container transition-colors" type="button">
<div class="flex items-center gap-space-md min-w-0 pr-space-sm">
<div class="w-10 h-10 rounded-full bg-surface-container-high text-primary flex items-center justify-center shrink-0">
<span class="material-symbols-outlined text-[22px]">category</span>
</div>
<div class="min-w-0">
<div class="font-label-lg text-label-lg text-on-surface truncate">Quản lý hạng mục thu chi</div>
<div class="font-body-md text-body-md text-on-surface-variant truncate">8 hạng mục chi, 4 hạng mục thu</div>
</div>
</div>
<div class="flex items-center shrink-0 text-outline">
<span class="material-symbols-outlined text-[20px]">chevron_right</span>
</div>
</button>
<div class="h-[1px] bg-surface-container mx-space-md"></div>
<!-- Item: Tag Management -->
<button class="w-full flex items-center justify-between min-h-[64px] px-space-md py-space-sm text-left hover:bg-surface-container-low active:bg-surface-container transition-colors" type="button">
<div class="flex items-center gap-space-md min-w-0 pr-space-sm">
<div class="w-10 h-10 rounded-full bg-surface-container-high text-primary flex items-center justify-center shrink-0">
<span class="material-symbols-outlined text-[22px]">label</span>
</div>
<div class="min-w-0">
<div class="font-label-lg text-label-lg text-on-surface truncate">Quản lý thẻ phân loại (Tags)</div>
<div class="font-body-md text-body-md text-on-surface-variant truncate">2 thẻ đang dùng</div>
</div>
</div>
<div class="flex items-center shrink-0 text-outline">
<span class="material-symbols-outlined text-[20px]">chevron_right</span>
</div>
</button>
<div class="h-[1px] bg-surface-container mx-space-md"></div>
<!-- Item: Backup & Restore -->
<button class="w-full flex items-center justify-between min-h-[64px] px-space-md py-space-sm text-left hover:bg-surface-container-low active:bg-surface-container transition-colors" type="button">
<div class="flex items-center gap-space-md min-w-0 pr-space-sm">
<div class="w-10 h-10 rounded-full bg-surface-container-high text-primary flex items-center justify-center shrink-0">
<span class="material-symbols-outlined text-[22px]">cloud_sync</span>
</div>
<div class="min-w-0">
<div class="font-label-lg text-label-lg text-on-surface truncate">Sao lưu &amp; Khôi phục dữ liệu</div>
<div class="flex items-center gap-1.5 mt-0.5">
<span class="w-2 h-2 rounded-full bg-primary shrink-0"></span>
<span class="font-body-md text-body-md text-on-surface-variant truncate">Google Drive - Đã đồng bộ hôm nay</span>
</div>
</div>
</div>
<div class="flex items-center shrink-0 text-outline">
<span class="material-symbols-outlined text-[20px]">chevron_right</span>
</div>
</button>
</div>
</section>
<!-- Section 3: Giới thiệu ứng dụng -->
<section class="mt-space-lg px-margin">
<div class="flex items-center gap-2 mb-space-xs px-1">
<span class="material-symbols-outlined text-primary text-[20px]">info</span>
<h3 class="font-label-md text-label-md uppercase tracking-wider text-primary font-semibold">
        Giới thiệu ứng dụng
      </h3>
</div>
<div class="bg-surface-container-lowest rounded-xl shadow-sm overflow-hidden flex flex-col">
<!-- Item: Version -->
<div class="flex items-center justify-between min-h-[60px] px-space-md py-space-sm">
<div class="flex items-center gap-space-md min-w-0 pr-space-sm">
<div class="w-10 h-10 rounded-full bg-surface-container-high text-secondary flex items-center justify-center shrink-0">
<span class="material-symbols-outlined text-[22px]">verified</span>
</div>
<span class="font-label-lg text-label-lg text-on-surface">Phiên bản ứng dụng</span>
</div>
<span class="font-body-md text-body-md text-on-surface-variant font-medium shrink-0">
          v1.0.0 (Bản chính thức)
        </span>
</div>
<div class="h-[1px] bg-surface-container mx-space-md"></div>
<!-- Item: Privacy Policy -->
<button class="w-full flex items-center justify-between min-h-[60px] px-space-md py-space-sm text-left hover:bg-surface-container-low active:bg-surface-container transition-colors" type="button">
<div class="flex items-center gap-space-md min-w-0 pr-space-sm">
<div class="w-10 h-10 rounded-full bg-surface-container-high text-secondary flex items-center justify-center shrink-0">
<span class="material-symbols-outlined text-[22px]">lock</span>
</div>
<span class="font-label-lg text-label-lg text-on-surface">Chính sách quyền riêng tư &amp; Bảo mật</span>
</div>
<div class="flex items-center shrink-0 text-outline">
<span class="material-symbols-outlined text-[20px]">chevron_right</span>
</div>
</button>
</div>
</section>
<!-- Security Commitment & Trust Micro-copy -->
<div class="mt-space-lg px-margin text-center flex flex-col items-center justify-center gap-1.5 opacity-85">
<div class="flex items-center gap-1.5 text-primary">
<span class="material-symbols-outlined text-[16px]">shield_with_heart</span>
<span class="font-label-sm text-label-sm font-semibold tracking-wide uppercase">Bảo mật cao cấp</span>
</div>
<p class="font-label-sm text-label-sm text-on-surface-variant max-w-xs leading-normal">
      Minh Bạch Finance - Dữ liệu được mã hóa chuẩn an toàn AES-256.
    </p>
</div>
</div>
<script>
  function toggleSwitch(element) {
    const isChecked = element.getAttribute('aria-checked') === 'true';
    const newState = !isChecked;
    element.setAttribute('aria-checked', newState ? 'true' : 'false');
    const knob = element.querySelector('div');
    if (newState) {
      element.classList.remove('bg-surface-container-highest');
      element.classList.add('bg-primary');
      knob.classList.remove('translate-x-0');
      knob.classList.add('translate-x-5');
    } else {
      element.classList.remove('bg-primary');
      element.classList.add('bg-surface-container-highest');
      knob.classList.remove('translate-x-5');
      knob.classList.add('translate-x-0');
    }
  }

  function openSystemSettings() {
    alert('Đang mở cài đặt hệ thống để cấp quyền thông báo...');
  }

  function openTimePicker() {
    alert('Chọn khung giờ nhận thông báo: 09:00 sáng');
  }
</script></main></body></html>

<!-- SCR-31 Chi tiết ví -->
<!DOCTYPE html>

<html class="h-full" lang="vi"><head><meta charset="utf-8"/><meta content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no, viewport-fit=cover" name="viewport"/><meta content="mobile_stack" name="shell-type"/><link href="https://fonts.googleapis.com" rel="preconnect"/><link crossorigin="" href="https://fonts.gstatic.com" rel="preconnect"/><link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&amp;display=swap" rel="stylesheet"/><link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:opsz,wght,FILL,GRAD@20..48,100..700,0..1,-50..200" rel="stylesheet"/>
<link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&amp;display=swap" rel="stylesheet"/><script src="https://cdn.tailwindcss.com"></script><script id="tailwind-config">tailwind.config = { darkMode: "class", theme: { extend: { "colors": { "primary": "#005c55", "inverse-on-surface": "#eff1f3", "on-surface": "#191c1e", "on-surface-variant": "#3e4947", "secondary-container": "#d8e6dc", "surface-dim": "#d8dadc", "on-secondary-fixed": "#121e18", "tertiary": "#3b5560", "secondary-fixed": "#d8e6dc", "on-error": "#ffffff", "inverse-surface": "#2d3133", "surface": "#f7f9fb", "on-primary": "#ffffff", "primary-container": "#0f766e", "on-tertiary-container": "#d2eefc", "on-background": "#191c1e", "on-primary-fixed": "#00201d", "inverse-primary": "#80d5cb", "surface-container": "#eceef0", "on-tertiary-fixed-variant": "#304a55", "surface-container-low": "#f2f4f6", "on-secondary": "#ffffff", "on-secondary-fixed-variant": "#3d4a43", "tertiary-fixed-dim": "#afcbd8", "surface-tint": "#006a63", "on-primary-container": "#a3faef", "on-tertiary": "#ffffff", "surface-variant": "#e0e3e5", "surface-container-highest": "#e0e3e5", "surface-container-lowest": "#ffffff", "tertiary-container": "#536d79", "secondary": "#54615a", "outline-variant": "#bdc9c6", "on-secondary-container": "#5a6760", "outline": "#6e7977", "surface-container-high": "#e6e8ea", "background": "#f7f9fb", "primary-fixed": "#9cf2e8", "primary-fixed-dim": "#80d5cb", "on-tertiary-fixed": "#021f29", "secondary-fixed-dim": "#bccac0", "surface-bright": "#f7f9fb", "error": "#ba1a1a", "on-error-container": "#93000a", "on-primary-fixed-variant": "#00504a", "error-container": "#ffdad6", "tertiary-fixed": "#cbe7f5" }, "borderRadius": { "DEFAULT": "0.25rem", "lg": "0.5rem", "xl": "0.75rem", "full": "9999px" }, "spacing": { "gutter": "1rem", "space-xl": "2rem", "space-lg": "1.5rem", "margin-tablet": "1.5rem", "space-sm": "0.5rem", "space-xs": "0.25rem", "space-md": "1rem", "margin": "1rem" }, "fontFamily": { "headline-md": ["Inter"], "label-lg": ["Inter"], "body-md": ["Inter"], "headline-lg": ["Inter"], "display-currency-mobile": ["Inter"], "display-currency": ["Inter"], "label-md": ["Inter"], "headline-sm": ["Inter"], "body-lg": ["Inter"], "label-sm": ["Inter"] }, "fontSize": { "headline-md": ["22px", { "lineHeight": "28px", "letterSpacing": "0em", "fontWeight": "600" }], "label-lg": ["14px", { "lineHeight": "20px", "letterSpacing": "0.02em", "fontWeight": "600" }], "body-md": ["14px", { "lineHeight": "20px", "letterSpacing": "0.01em", "fontWeight": "400" }], "headline-lg": ["28px", { "lineHeight": "36px", "letterSpacing": "-0.01em", "fontWeight": "600" }], "display-currency-mobile": ["30px", { "lineHeight": "38px", "letterSpacing": "-0.01em", "fontWeight": "700" }], "display-currency": ["36px", { "lineHeight": "44px", "letterSpacing": "-0.02em", "fontWeight": "700" }], "label-md": ["12px", { "lineHeight": "16px", "letterSpacing": "0.04em", "fontWeight": "600" }], "headline-sm": ["18px", { "lineHeight": "24px", "letterSpacing": "0em", "fontWeight": "600" }], "body-lg": ["16px", { "lineHeight": "24px", "letterSpacing": "0.01em", "fontWeight": "400" }], "label-sm": ["11px", { "lineHeight": "14px", "letterSpacing": "0.04em", "fontWeight": "500" }] } } } };</script><style>@layer base{html,body{width:100%;margin:0;padding:0;}body{overscroll-behavior-y:none;-webkit-tap-highlight-color:transparent;}.pb-safe{padding-bottom:env(safe-area-inset-bottom,0px);}.pt-safe{padding-top:env(safe-area-inset-top,0px);}main>:first-child{margin-top:0!important;}main>:last-child{margin-bottom:0!important;}}::-webkit-scrollbar{display:none;}</style><style>
    body {
      min-height: max(884px, 100dvh);
    }
  </style>
  </head><body class="bg-background text-on-surface antialiased flex flex-col min-h-full"><header class="fixed top-0 w-full z-50 pt-safe bg-surface/80 backdrop-blur-xl shadow-[0_1px_8px_rgba(0,0,0,0.04)]"><div class="h-14 px-margin flex items-center justify-between gap-space-sm"><div class="flex items-center gap-space-sm min-w-0 flex-1"><button aria-label="Quay lại" class="w-11 h-11 -ml-space-xs flex items-center justify-center rounded-full text-on-surface hover:text-primary transition-colors" onclick="window.history.back()" type="button"><span class="material-symbols-outlined text-[24px]">arrow_back</span></button><h1 class="font-headline-sm text-headline-sm text-on-surface truncate">Quan Ly Vi</h1></div><div class="flex items-center gap-space-xs"><button aria-label="Tìm kiếm" class="w-11 h-11 flex items-center justify-center rounded-full text-on-surface-variant hover:text-on-surface transition-colors" type="button"><span class="material-symbols-outlined text-[22px]">search</span></button><button aria-label="Tùy chọn khác" class="w-11 h-11 flex items-center justify-center rounded-full text-on-surface-variant hover:text-on-surface transition-colors" type="button"><span class="material-symbols-outlined text-[22px]">more_vert</span></button><div class="w-8 h-8 rounded-full bg-primary flex items-center justify-center ml-space-xs flex-shrink-0"><span class="material-symbols-outlined text-on-primary text-[18px]">person</span></div></div></div></header><main class="flex-1 flex flex-col relative w-full pt-14 pb-safe bg-surface px-margin"><div class="flex flex-col w-full pb-10">
<!-- Thẻ thông tin ví chính (Hero Balance Card) -->
<div class="relative overflow-hidden rounded-xl bg-gradient-to-br from-primary via-primary-container to-primary text-on-primary p-space-md shadow-md">
<!-- Họa tiết decor nhẹ nhàng tạo cảm xúc thư thái -->
<div class="absolute -right-12 -top-12 w-44 h-44 rounded-full bg-on-primary/10 blur-2xl pointer-events-none"></div>
<div class="absolute right-4 bottom-2 opacity-10 pointer-events-none">
<span class="material-symbols-outlined text-[96px] text-on-primary">account_balance</span>
</div>
<!-- Tên ví & Chip mặc định -->
<div class="relative z-10 flex items-start justify-between gap-space-xs">
<div class="flex items-center gap-space-sm min-w-0">
<div class="w-10 h-10 rounded-full bg-on-primary/20 backdrop-blur-md flex items-center justify-center text-on-primary flex-shrink-0">
<span class="material-symbols-outlined text-[24px]">account_balance</span>
</div>
<div class="flex flex-col min-w-0">
<div class="flex items-center gap-space-xs">
<h2 class="font-headline-sm text-headline-sm text-on-primary truncate">Vietcombank</h2>
<span class="px-2 py-0.5 rounded-full bg-on-primary/20 text-on-primary font-label-sm text-label-sm">Ngân hàng</span>
</div>
<span class="font-body-md text-body-md text-on-primary/80">Số TK: ****89</span>
</div>
</div>
<!-- Chip Ví mặc định -->
<div class="flex items-center gap-1 bg-on-primary/20 backdrop-blur-md px-2.5 py-1 rounded-full text-on-primary font-label-md text-label-md flex-shrink-0 shadow-sm">
<span class="material-symbols-outlined text-[16px] text-amber-300" style="font-variation-settings: 'FILL' 1;">star</span>
<span>Ví mặc định</span>
</div>
</div>
<!-- Số dư hiện tại nổi bật -->
<div class="relative z-10 mt-space-lg mb-space-md">
<p class="font-label-md text-label-md text-on-primary/75 tracking-wider uppercase mb-0.5">Số dư khả dụng</p>
<div class="flex items-baseline gap-1">
<span class="font-display-currency-mobile text-display-currency-mobile text-on-primary tracking-tight">32.800.000</span>
<span class="font-headline-md text-headline-md text-on-primary/90">₫</span>
</div>
</div>
<!-- Thông tin phụ: Hạn mức chi tiêu tháng -->
<div class="relative z-10 pt-space-xs">
<div class="flex items-center justify-between font-label-sm text-label-sm text-on-primary/90 mb-1.5">
<span class="flex items-center gap-1">
<span class="material-symbols-outlined text-[14px]">eco</span>
          Hạn mức chi tháng (4.380.000 / 15.000.000 ₫)
        </span>
<span class="font-label-md text-label-md text-on-primary">29%</span>
</div>
<!-- Progress Bar hạn mức -->
<div class="w-full h-1.5 bg-on-primary/25 rounded-full overflow-hidden">
<div class="h-full bg-primary-fixed rounded-full w-[29%]"></div>
</div>
</div>
</div>
<!-- Hàng nút thao tác nhanh -->
<div class="grid grid-cols-2 gap-space-sm mt-space-md">
<!-- Nút Chuyển tiền (Primary) -->
<button class="h-12 px-space-md rounded-lg bg-primary text-on-primary font-label-lg text-label-lg flex items-center justify-center gap-2 active:scale-[0.98] transition-all shadow-sm" type="button">
<span class="material-symbols-outlined text-[20px]">swap_horiz</span>
<span>Chuyển tiền</span>
</button>
<!-- Nút Sửa ví (Surface Container High) -->
<button class="h-12 px-space-md rounded-lg bg-surface-container-high text-on-surface font-label-lg text-label-lg flex items-center justify-center gap-2 active:scale-[0.98] transition-all" type="button">
<span class="material-symbols-outlined text-[20px] text-on-surface-variant">edit</span>
<span>Sửa ví</span>
</button>
</div>
<!-- Thống kê tháng này của ví -->
<div class="mt-space-lg">
<div class="flex items-center justify-between mb-space-xs">
<h3 class="font-headline-sm text-headline-sm text-on-surface">Tháng này</h3>
<span class="font-label-md text-label-md text-on-surface-variant">11/2026</span>
</div>
<div class="grid grid-cols-2 gap-space-sm">
<!-- Tiền vào -->
<div class="p-space-md rounded-xl bg-surface-container-low shadow-sm flex flex-col justify-between">
<div class="flex items-center gap-2 mb-space-xs">
<div class="w-7 h-7 rounded-full bg-secondary-container text-primary flex items-center justify-center">
<span class="material-symbols-outlined text-[18px]">south_west</span>
</div>
<span class="font-label-md text-label-md text-on-surface-variant">Tổng tiền vào</span>
</div>
<div>
<span class="font-headline-sm text-headline-sm text-primary">+15.200.000</span>
<span class="font-label-md text-label-md text-primary ml-0.5">₫</span>
</div>
</div>
<!-- Tiền ra -->
<div class="p-space-md rounded-xl bg-surface-container-low shadow-sm flex flex-col justify-between">
<div class="flex items-center gap-2 mb-space-xs">
<div class="w-7 h-7 rounded-full bg-error-container text-error flex items-center justify-center">
<span class="material-symbols-outlined text-[18px]">north_east</span>
</div>
<span class="font-label-md text-label-md text-on-surface-variant">Tổng tiền ra</span>
</div>
<div>
<span class="font-headline-sm text-headline-sm text-error">−4.380.000</span>
<span class="font-label-md text-label-md text-error ml-0.5">₫</span>
</div>
</div>
</div>
</div>
<!-- Lịch sử giao dịch -->
<div class="mt-space-lg flex flex-col">
<div class="flex items-center justify-between mb-space-xs">
<h3 class="font-headline-sm text-headline-sm text-on-surface">Lịch sử giao dịch</h3>
<button class="font-label-md text-label-md text-primary flex items-center gap-0.5 py-1 px-1.5 rounded hover:bg-secondary-container transition-colors" type="button">
<span>Lọc</span>
<span class="material-symbols-outlined text-[18px]">filter_list</span>
</button>
</div>
<!-- Nhóm 1: Hôm nay, 26/11/2026 -->
<div class="mt-space-xs">
<div class="sticky top-14 z-20 py-1.5 bg-surface/95 backdrop-blur-md flex items-center justify-between">
<span class="font-label-md text-label-md text-on-surface-variant uppercase tracking-wide">Hôm nay · 26/11/2026</span>
<span class="font-label-sm text-label-sm text-on-surface-variant">−1.400.000 ₫</span>
</div>
<div class="flex flex-col gap-space-xs mt-1">
<!-- Item 1: Ăn uống chi tiêu -->
<div class="flex items-center justify-between p-space-sm bg-surface-container-lowest rounded-xl shadow-sm min-h-[64px]">
<div class="flex items-center gap-space-sm min-w-0">
<div class="w-10 h-10 rounded-full bg-orange-100 text-orange-700 flex items-center justify-center flex-shrink-0">
<span class="material-symbols-outlined text-[20px]">restaurant</span>
</div>
<div class="flex flex-col min-w-0">
<p class="font-body-md text-body-md text-on-surface font-semibold truncate">Liên hoan nhóm</p>
<div class="flex items-center gap-1.5 text-on-surface-variant font-label-md text-label-md">
<span>Ăn uống</span>
<span>•</span>
<span>12:45</span>
</div>
</div>
</div>
<div class="text-right flex-shrink-0 pl-2">
<span class="font-label-lg text-label-lg text-error tabular-nums">−1.400.000 ₫</span>
</div>
</div>
</div>
</div>
<!-- Nhóm 2: Thứ sáu, 21/11/2026 -->
<div class="mt-space-md">
<div class="sticky top-14 z-20 py-1.5 bg-surface/95 backdrop-blur-md flex items-center justify-between">
<span class="font-label-md text-label-md text-on-surface-variant uppercase tracking-wide">Thứ sáu · 21/11/2026</span>
<span class="font-label-sm text-label-sm text-tertiary">−1.000.000 ₫</span>
</div>
<div class="flex flex-col gap-space-xs mt-1">
<!-- Item 2: Chuyển khoản nội bộ (Quy ước Xanh xám / Blue-grey) -->
<div class="flex items-center justify-between p-space-sm bg-surface-container-lowest rounded-xl shadow-sm min-h-[64px]">
<div class="flex items-center gap-space-sm min-w-0">
<div class="w-10 h-10 rounded-full bg-tertiary-fixed text-tertiary flex items-center justify-center flex-shrink-0">
<span class="material-symbols-outlined text-[20px]">sync_alt</span>
</div>
<div class="flex flex-col min-w-0">
<div class="flex items-center gap-1.5">
<p class="font-body-md text-body-md text-on-surface font-semibold truncate">Rút tiền mặt</p>
<span class="px-1.5 py-0.2 rounded bg-tertiary-fixed text-on-tertiary-fixed-variant font-label-sm text-label-sm flex-shrink-0">Nội bộ</span>
</div>
<div class="flex items-center gap-1.5 text-tertiary font-label-md text-label-md">
<span>→ Ví Tiền mặt</span>
<span>•</span>
<span>09:15</span>
</div>
</div>
</div>
<div class="text-right flex-shrink-0 pl-2">
<span class="font-label-lg text-label-lg text-tertiary tabular-nums">−1.000.000 ₫</span>
</div>
</div>
</div>
</div>
<!-- Nhóm 3: Thứ tư, 12/11/2026 -->
<div class="mt-space-md">
<div class="sticky top-14 z-20 py-1.5 bg-surface/95 backdrop-blur-md flex items-center justify-between">
<span class="font-label-md text-label-md text-on-surface-variant uppercase tracking-wide">Thứ tư · 12/11/2026</span>
<span class="font-label-sm text-label-sm text-primary">+20.000.000 ₫</span>
</div>
<div class="flex flex-col gap-space-xs mt-1">
<!-- Item 3: Nhận lương (Thu nhập) -->
<div class="flex items-center justify-between p-space-sm bg-surface-container-lowest rounded-xl shadow-sm min-h-[64px]">
<div class="flex items-center gap-space-sm min-w-0">
<div class="w-10 h-10 rounded-full bg-secondary-container text-primary flex items-center justify-center flex-shrink-0">
<span class="material-symbols-outlined text-[20px]">payments</span>
</div>
<div class="flex flex-col min-w-0">
<p class="font-body-md text-body-md text-on-surface font-semibold truncate">Nhận lương Vietcombank</p>
<div class="flex items-center gap-1.5 text-on-surface-variant font-label-md text-label-md">
<span class="text-primary font-medium">Thu nhập</span>
<span>•</span>
<span>16:30</span>
</div>
</div>
</div>
<div class="text-right flex-shrink-0 pl-2">
<span class="font-label-lg text-label-lg text-primary tabular-nums">+20.000.000 ₫</span>
</div>
</div>
<!-- Item 4: Tiền cà phê sáng (Ví dụ chi tiêu nhỏ trong ngày) -->
<div class="flex items-center justify-between p-space-sm bg-surface-container-lowest rounded-xl shadow-sm min-h-[64px]">
<div class="flex items-center gap-space-sm min-w-0">
<div class="w-10 h-10 rounded-full bg-amber-100 text-amber-800 flex items-center justify-center flex-shrink-0">
<span class="material-symbols-outlined text-[20px]">local_cafe</span>
</div>
<div class="flex flex-col min-w-0">
<p class="font-body-md text-body-md text-on-surface font-semibold truncate">Cà phê gặp khách</p>
<div class="flex items-center gap-1.5 text-on-surface-variant font-label-md text-label-md">
<span>Ăn uống</span>
<span>•</span>
<span>08:20</span>
</div>
</div>
</div>
<div class="text-right flex-shrink-0 pl-2">
<span class="font-label-lg text-label-lg text-error tabular-nums">−65.000 ₫</span>
</div>
</div>
</div>
</div>
<!-- Thông báo cuối danh sách thân thiện -->
<div class="flex flex-col items-center justify-center py-space-lg text-center opacity-70">
<span class="material-symbols-outlined text-[28px] text-outline mb-1">verified_user</span>
<p class="font-label-sm text-label-sm text-on-surface-variant">Dữ liệu được đồng bộ an toàn từ Vietcombank SmartBanking</p>
</div>
</div>
</div></main></body></html>

<!-- SCR-20 Quản lý hạng mục -->
<!DOCTYPE html>

<html class="h-full" lang="vi"><head><meta charset="utf-8"/><meta content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no, viewport-fit=cover" name="viewport"/><meta content="mobile_stack" name="shell-type"/><link href="https://fonts.googleapis.com" rel="preconnect"/><link crossorigin="" href="https://fonts.gstatic.com" rel="preconnect"/><link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&amp;display=swap" rel="stylesheet"/><link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:opsz,wght,FILL,GRAD@20..48,100..700,0..1,-50..200" rel="stylesheet"/>
<link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&amp;display=swap" rel="stylesheet"/><script src="https://cdn.tailwindcss.com"></script><script id="tailwind-config">tailwind.config = { darkMode: "class", theme: { extend: { "colors": { "primary": "#005c55", "inverse-on-surface": "#eff1f3", "on-surface": "#191c1e", "on-surface-variant": "#3e4947", "secondary-container": "#d8e6dc", "surface-dim": "#d8dadc", "on-secondary-fixed": "#121e18", "tertiary": "#3b5560", "secondary-fixed": "#d8e6dc", "on-error": "#ffffff", "inverse-surface": "#2d3133", "surface": "#f7f9fb", "on-primary": "#ffffff", "primary-container": "#0f766e", "on-tertiary-container": "#d2eefc", "on-background": "#191c1e", "on-primary-fixed": "#00201d", "inverse-primary": "#80d5cb", "surface-container": "#eceef0", "on-tertiary-fixed-variant": "#304a55", "surface-container-low": "#f2f4f6", "on-secondary": "#ffffff", "on-secondary-fixed-variant": "#3d4a43", "tertiary-fixed-dim": "#afcbd8", "surface-tint": "#006a63", "on-primary-container": "#a3faef", "on-tertiary": "#ffffff", "surface-variant": "#e0e3e5", "surface-container-highest": "#e0e3e5", "surface-container-lowest": "#ffffff", "tertiary-container": "#536d79", "secondary": "#54615a", "outline-variant": "#bdc9c6", "on-secondary-container": "#5a6760", "outline": "#6e7977", "surface-container-high": "#e6e8ea", "background": "#f7f9fb", "primary-fixed": "#9cf2e8", "primary-fixed-dim": "#80d5cb", "on-tertiary-fixed": "#021f29", "secondary-fixed-dim": "#bccac0", "surface-bright": "#f7f9fb", "error": "#ba1a1a", "on-error-container": "#93000a", "on-primary-fixed-variant": "#00504a", "error-container": "#ffdad6", "tertiary-fixed": "#cbe7f5" }, "borderRadius": { "DEFAULT": "0.25rem", "lg": "0.5rem", "xl": "0.75rem", "full": "9999px" }, "spacing": { "gutter": "1rem", "space-xl": "2rem", "space-lg": "1.5rem", "margin-tablet": "1.5rem", "space-sm": "0.5rem", "space-xs": "0.25rem", "space-md": "1rem", "margin": "1rem" }, "fontFamily": { "headline-md": ["Inter"], "label-lg": ["Inter"], "body-md": ["Inter"], "headline-lg": ["Inter"], "display-currency-mobile": ["Inter"], "display-currency": ["Inter"], "label-md": ["Inter"], "headline-sm": ["Inter"], "body-lg": ["Inter"], "label-sm": ["Inter"] }, "fontSize": { "headline-md": ["22px", { "lineHeight": "28px", "letterSpacing": "0em", "fontWeight": "600" }], "label-lg": ["14px", { "lineHeight": "20px", "letterSpacing": "0.02em", "fontWeight": "600" }], "body-md": ["14px", { "lineHeight": "20px", "letterSpacing": "0.01em", "fontWeight": "400" }], "headline-lg": ["28px", { "lineHeight": "36px", "letterSpacing": "-0.01em", "fontWeight": "600" }], "display-currency-mobile": ["30px", { "lineHeight": "38px", "letterSpacing": "-0.01em", "fontWeight": "700" }], "display-currency": ["36px", { "lineHeight": "44px", "letterSpacing": "-0.02em", "fontWeight": "700" }], "label-md": ["12px", { "lineHeight": "16px", "letterSpacing": "0.04em", "fontWeight": "600" }], "headline-sm": ["18px", { "lineHeight": "24px", "letterSpacing": "0em", "fontWeight": "600" }], "body-lg": ["16px", { "lineHeight": "24px", "letterSpacing": "0.01em", "fontWeight": "400" }], "label-sm": ["11px", { "lineHeight": "14px", "letterSpacing": "0.04em", "fontWeight": "500" }] } } } };</script><style>@layer base{html,body{width:100%;margin:0;padding:0;}body{overscroll-behavior-y:none;-webkit-tap-highlight-color:transparent;}.pb-safe{padding-bottom:env(safe-area-inset-bottom,0px);}.pt-safe{padding-top:env(safe-area-inset-top,0px);}main>:first-child{margin-top:0!important;}main>:last-child{margin-bottom:0!important;}}::-webkit-scrollbar{display:none;}</style><style>
    body {
      min-height: max(884px, 100dvh);
    }
  </style>
  </head><body class="bg-background text-on-surface antialiased flex flex-col min-h-full"><header class="fixed top-0 w-full z-50 pt-safe bg-surface/80 backdrop-blur-xl shadow-[0_1px_8px_rgba(0,0,0,0.04)]"><div class="h-14 px-margin flex items-center justify-between gap-space-sm"><div class="flex items-center gap-space-sm min-w-0 flex-1"><button aria-label="Quay lại" class="w-11 h-11 -ml-space-xs flex items-center justify-center rounded-full text-on-surface hover:text-primary transition-colors" onclick="window.history.back()" type="button"><span class="material-symbols-outlined text-[24px]">arrow_back</span></button><h1 class="font-headline-sm text-headline-sm text-on-surface truncate">Chi Tiet Giao Dich</h1></div><div class="flex items-center gap-space-xs"><button aria-label="Tìm kiếm" class="w-11 h-11 flex items-center justify-center rounded-full text-on-surface-variant hover:text-on-surface transition-colors" type="button"><span class="material-symbols-outlined text-[22px]">search</span></button><button aria-label="Tùy chọn khác" class="w-11 h-11 flex items-center justify-center rounded-full text-on-surface-variant hover:text-on-surface transition-colors" type="button"><span class="material-symbols-outlined text-[22px]">more_vert</span></button><div class="w-8 h-8 rounded-full bg-primary flex items-center justify-center ml-space-xs flex-shrink-0"><span class="material-symbols-outlined text-on-primary text-[18px]">person</span></div></div></div></header><main class="flex-1 flex flex-col relative w-full pt-14 pb-safe bg-surface px-margin"><div class="flex flex-col w-full pb-24">
<!-- Segmented Tabs Filter -->
<div class="p-space-xs bg-surface-container rounded-full flex items-center justify-between shadow-sm my-space-sm">
<button aria-selected="true" class="flex-1 py-2.5 px-space-md rounded-full bg-surface-container-lowest text-primary shadow-sm flex items-center justify-center gap-space-xs transition-all duration-200" id="tab-expense" onclick="switchCategoryTab('expense')" type="button">
<span class="material-symbols-outlined text-[18px]">trending_down</span>
<span class="font-label-lg text-label-lg">Chi tiêu (8)</span>
</button>
<button aria-selected="false" class="flex-1 py-2.5 px-space-md rounded-full text-on-surface-variant hover:text-on-surface flex items-center justify-center gap-space-xs transition-all duration-200" id="tab-income" onclick="switchCategoryTab('income')" type="button">
<span class="material-symbols-outlined text-[18px]">trending_up</span>
<span class="font-label-lg text-label-lg">Thu nhập (4)</span>
</button>
</div>
<!-- Reorder Helper Hint -->
<div class="bg-secondary-container/40 rounded-xl p-space-sm flex items-center gap-space-sm my-space-xs">
<div class="w-8 h-8 rounded-full bg-secondary-container flex items-center justify-center flex-shrink-0 text-primary">
<span class="material-symbols-outlined text-[18px]">drag_indicator</span>
</div>
<p class="font-body-md text-body-md text-on-surface-variant flex-1 leading-snug">
      Giữ &amp; kéo biểu tượng <span class="font-semibold text-on-surface inline-flex items-center align-middle mx-0.5"><span class="material-symbols-outlined text-[15px]">reorder</span></span> để sắp xếp mức độ ưu tiên khi ghi chép ví
    </p>
</div>
<!-- Interactive Search / Filter Sub-bar -->
<div class="relative my-space-sm">
<div class="absolute inset-y-0 left-0 pl-space-md flex items-center pointer-events-none text-on-surface-variant">
<span class="material-symbols-outlined text-[20px]">filter_list</span>
</div>
<input class="w-full h-11 pl-11 pr-space-md bg-surface-container-low rounded-xl font-body-md text-body-md text-on-surface placeholder:text-outline focus:outline-none focus:bg-surface-container transition-colors" id="categorySearchInput" onkeyup="filterCategories()" placeholder="Lọc theo tên hạng mục..." type="text"/>
</div>
<!-- Section Title: Active Categories -->
<div class="flex items-center justify-between pt-space-xs pb-space-xs">
<span class="font-label-md text-label-md uppercase tracking-wider text-outline font-semibold">Đang hoạt động</span>
<span class="font-label-sm text-label-sm text-primary font-medium bg-primary-fixed/40 px-2 py-0.5 rounded-full">8 mục khả dụng</span>
</div>
<!-- Drag-and-Drop Active Categories List -->
<div class="flex flex-col gap-space-xs mt-space-xs" id="activeCategoriesList">
<!-- 1. Ăn uống -->
<div class="category-item group bg-surface-container-lowest active:scale-[0.99] rounded-xl p-space-sm flex items-center gap-space-sm shadow-sm transition-all duration-150" data-name="ăn uống food dining ẩm thực">
<button aria-label="Sắp xếp Ăn uống" class="w-10 h-10 flex items-center justify-center text-outline group-hover:text-primary cursor-grab active:cursor-grabbing rounded-lg touch-manipulation" type="button">
<span class="material-symbols-outlined text-[22px]">reorder</span>
</button>
<div class="w-12 h-12 rounded-full bg-orange-100 flex items-center justify-center flex-shrink-0 text-orange-600 shadow-sm">
<span class="material-symbols-outlined text-[22px]">restaurant</span>
</div>
<div class="flex-1 min-w-0 pr-space-xs">
<div class="flex items-center gap-1.5">
<p class="font-headline-sm text-headline-sm text-on-surface truncate">Ăn uống</p>
<span class="w-2 h-2 rounded-full bg-primary flex-shrink-0" title="Thường dùng"></span>
</div>
<p class="font-label-md text-label-md text-on-surface-variant truncate mt-0.5">38 giao dịch trong tháng</p>
</div>
<button aria-label="Chỉnh sửa Ăn uống" class="w-10 h-10 flex items-center justify-center rounded-full text-outline hover:text-primary transition-colors flex-shrink-0" type="button">
<span class="material-symbols-outlined text-[22px]">chevron_right</span>
</button>
</div>
<!-- 2. Di chuyển -->
<div class="category-item group bg-surface-container-lowest active:scale-[0.99] rounded-xl p-space-sm flex items-center gap-space-sm shadow-sm transition-all duration-150" data-name="di chuyển xăng xe grab taxi">
<button aria-label="Sắp xếp Di chuyển" class="w-10 h-10 flex items-center justify-center text-outline group-hover:text-primary cursor-grab active:cursor-grabbing rounded-lg touch-manipulation" type="button">
<span class="material-symbols-outlined text-[22px]">reorder</span>
</button>
<div class="w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0 text-blue-600 shadow-sm">
<span class="material-symbols-outlined text-[22px]">directions_car</span>
</div>
<div class="flex-1 min-w-0 pr-space-xs">
<p class="font-headline-sm text-headline-sm text-on-surface truncate">Di chuyển</p>
<p class="font-label-md text-label-md text-on-surface-variant truncate mt-0.5">19 giao dịch trong tháng</p>
</div>
<button aria-label="Chỉnh sửa Di chuyển" class="w-10 h-10 flex items-center justify-center rounded-full text-outline hover:text-primary transition-colors flex-shrink-0" type="button">
<span class="material-symbols-outlined text-[22px]">chevron_right</span>
</button>
</div>
<!-- 3. Giải trí -->
<div class="category-item group bg-surface-container-lowest active:scale-[0.99] rounded-xl p-space-sm flex items-center gap-space-sm shadow-sm transition-all duration-150" data-name="giải trí xem phim game du lịch ca nhạc">
<button aria-label="Sắp xếp Giải trí" class="w-10 h-10 flex items-center justify-center text-outline group-hover:text-primary cursor-grab active:cursor-grabbing rounded-lg touch-manipulation" type="button">
<span class="material-symbols-outlined text-[22px]">reorder</span>
</button>
<div class="w-12 h-12 rounded-full bg-fuchsia-100 flex items-center justify-center flex-shrink-0 text-fuchsia-700 shadow-sm">
<span class="material-symbols-outlined text-[22px]">sports_esports</span>
</div>
<div class="flex-1 min-w-0 pr-space-xs">
<p class="font-headline-sm text-headline-sm text-on-surface truncate">Giải trí</p>
<p class="font-label-md text-label-md text-on-surface-variant truncate mt-0.5">12 giao dịch trong tháng</p>
</div>
<button aria-label="Chỉnh sửa Giải trí" class="w-10 h-10 flex items-center justify-center rounded-full text-outline hover:text-primary transition-colors flex-shrink-0" type="button">
<span class="material-symbols-outlined text-[22px]">chevron_right</span>
</button>
</div>
<!-- 4. Hóa đơn & tiện ích -->
<div class="category-item group bg-surface-container-lowest active:scale-[0.99] rounded-xl p-space-sm flex items-center gap-space-sm shadow-sm transition-all duration-150" data-name="hóa đơn điện nước internet netflix cước">
<button aria-label="Sắp xếp Hóa đơn &amp; tiện ích" class="w-10 h-10 flex items-center justify-center text-outline group-hover:text-primary cursor-grab active:cursor-grabbing rounded-lg touch-manipulation" type="button">
<span class="material-symbols-outlined text-[22px]">reorder</span>
</button>
<div class="w-12 h-12 rounded-full bg-amber-100 flex items-center justify-center flex-shrink-0 text-amber-700 shadow-sm">
<span class="material-symbols-outlined text-[22px]">receipt_long</span>
</div>
<div class="flex-1 min-w-0 pr-space-xs">
<p class="font-headline-sm text-headline-sm text-on-surface truncate">Hóa đơn &amp; tiện ích</p>
<p class="font-label-md text-label-md text-on-surface-variant truncate mt-0.5">6 giao dịch trong tháng</p>
</div>
<button aria-label="Chỉnh sửa Hóa đơn &amp; tiện ích" class="w-10 h-10 flex items-center justify-center rounded-full text-outline hover:text-primary transition-colors flex-shrink-0" type="button">
<span class="material-symbols-outlined text-[22px]">chevron_right</span>
</button>
</div>
<!-- 5. Nhà ở -->
<div class="category-item group bg-surface-container-lowest active:scale-[0.99] rounded-xl p-space-sm flex items-center gap-space-sm shadow-sm transition-all duration-150" data-name="nhà ở thuê nhà sửa nhà nội thất">
<button aria-label="Sắp xếp Nhà ở" class="w-10 h-10 flex items-center justify-center text-outline group-hover:text-primary cursor-grab active:cursor-grabbing rounded-lg touch-manipulation" type="button">
<span class="material-symbols-outlined text-[22px]">reorder</span>
</button>
<div class="w-12 h-12 rounded-full bg-teal-100 flex items-center justify-center flex-shrink-0 text-primary shadow-sm">
<span class="material-symbols-outlined text-[22px]">home</span>
</div>
<div class="flex-1 min-w-0 pr-space-xs">
<p class="font-headline-sm text-headline-sm text-on-surface truncate">Nhà ở</p>
<p class="font-label-md text-label-md text-on-surface-variant truncate mt-0.5">4 giao dịch trong tháng</p>
</div>
<button aria-label="Chỉnh sửa Nhà ở" class="w-10 h-10 flex items-center justify-center rounded-full text-outline hover:text-primary transition-colors flex-shrink-0" type="button">
<span class="material-symbols-outlined text-[22px]">chevron_right</span>
</button>
</div>
<!-- 6. Mua sắm -->
<div class="category-item group bg-surface-container-lowest active:scale-[0.99] rounded-xl p-space-sm flex items-center gap-space-sm shadow-sm transition-all duration-150" data-name="mua sắm shopee quần áo mỹ phẩm đồ gia dụng">
<button aria-label="Sắp xếp Mua sắm" class="w-10 h-10 flex items-center justify-center text-outline group-hover:text-primary cursor-grab active:cursor-grabbing rounded-lg touch-manipulation" type="button">
<span class="material-symbols-outlined text-[22px]">reorder</span>
</button>
<div class="w-12 h-12 rounded-full bg-rose-100 flex items-center justify-center flex-shrink-0 text-rose-600 shadow-sm">
<span class="material-symbols-outlined text-[22px]">shopping_bag</span>
</div>
<div class="flex-1 min-w-0 pr-space-xs">
<p class="font-headline-sm text-headline-sm text-on-surface truncate">Mua sắm</p>
<p class="font-label-md text-label-md text-on-surface-variant truncate mt-0.5">15 giao dịch trong tháng</p>
</div>
<button aria-label="Chỉnh sửa Mua sắm" class="w-10 h-10 flex items-center justify-center rounded-full text-outline hover:text-primary transition-colors flex-shrink-0" type="button">
<span class="material-symbols-outlined text-[22px]">chevron_right</span>
</button>
</div>
<!-- 7. Sức khỏe -->
<div class="category-item group bg-surface-container-lowest active:scale-[0.99] rounded-xl p-space-sm flex items-center gap-space-sm shadow-sm transition-all duration-150" data-name="sức khỏe y tế thuốc men bệnh viện khám">
<button aria-label="Sắp xếp Sức khỏe" class="w-10 h-10 flex items-center justify-center text-outline group-hover:text-primary cursor-grab active:cursor-grabbing rounded-lg touch-manipulation" type="button">
<span class="material-symbols-outlined text-[22px]">reorder</span>
</button>
<div class="w-12 h-12 rounded-full bg-emerald-100 flex items-center justify-center flex-shrink-0 text-emerald-700 shadow-sm">
<span class="material-symbols-outlined text-[22px]">medical_services</span>
</div>
<div class="flex-1 min-w-0 pr-space-xs">
<p class="font-headline-sm text-headline-sm text-on-surface truncate">Sức khỏe</p>
<p class="font-label-md text-label-md text-on-surface-variant truncate mt-0.5">2 giao dịch trong tháng</p>
</div>
<button aria-label="Chỉnh sửa Sức khỏe" class="w-10 h-10 flex items-center justify-center rounded-full text-outline hover:text-primary transition-colors flex-shrink-0" type="button">
<span class="material-symbols-outlined text-[22px]">chevron_right</span>
</button>
</div>
<!-- 8. Giáo dục -->
<div class="category-item group bg-surface-container-lowest active:scale-[0.99] rounded-xl p-space-sm flex items-center gap-space-sm shadow-sm transition-all duration-150" data-name="giáo dục sách khóa học học phí">
<button aria-label="Sắp xếp Giáo dục" class="w-10 h-10 flex items-center justify-center text-outline group-hover:text-primary cursor-grab active:cursor-grabbing rounded-lg touch-manipulation" type="button">
<span class="material-symbols-outlined text-[22px]">reorder</span>
</button>
<div class="w-12 h-12 rounded-full bg-indigo-100 flex items-center justify-center flex-shrink-0 text-indigo-700 shadow-sm">
<span class="material-symbols-outlined text-[22px]">school</span>
</div>
<div class="flex-1 min-w-0 pr-space-xs">
<p class="font-headline-sm text-headline-sm text-on-surface truncate">Giáo dục</p>
<p class="font-label-md text-label-md text-on-surface-variant truncate mt-0.5">3 giao dịch trong tháng</p>
</div>
<button aria-label="Chỉnh sửa Giáo dục" class="w-10 h-10 flex items-center justify-center rounded-full text-outline hover:text-primary transition-colors flex-shrink-0" type="button">
<span class="material-symbols-outlined text-[22px]">chevron_right</span>
</button>
</div>
</div>
<!-- Collapsible Section: Archived Categories Accordion -->
<div class="mt-space-lg rounded-xl bg-surface-container-low overflow-hidden shadow-sm">
<!-- Accordion Trigger Button -->
<button aria-expanded="false" class="w-full p-space-md flex items-center justify-between text-left hover:bg-surface-container transition-colors touch-manipulation" id="archiveToggleBtn" onclick="toggleArchiveAccordion()" type="button">
<div class="flex items-center gap-space-sm">
<div class="w-7 h-7 rounded-lg bg-surface-container-high flex items-center justify-center text-secondary">
<span class="material-symbols-outlined text-[18px]">inventory_2</span>
</div>
<div>
<span class="font-headline-sm text-headline-sm text-on-surface">Đã lưu trữ</span>
<span class="font-label-sm text-label-sm text-outline ml-1.5">(2 hạng mục)</span>
</div>
</div>
<div class="flex items-center gap-space-xs text-on-surface-variant">
<span class="font-label-md text-label-md hidden sm:inline">Xem chi tiết</span>
<span class="material-symbols-outlined text-[22px] transition-transform duration-300" id="archiveChevron">expand_more</span>
</div>
</button>
<!-- Accordion Content Body -->
<div class="hidden px-space-md pb-space-md pt-space-xs flex-col gap-space-xs" id="archiveAccordionContent">
<p class="font-body-md text-body-md text-outline mb-space-xs">
        Hạng mục lưu trữ sẽ không xuất hiện khi thêm giao dịch mới, dữ liệu quá khứ vẫn được giữ nguyên vẹn.
      </p>
<!-- Archived Item 1 -->
<div class="bg-surface-container-lowest/80 rounded-xl p-space-sm flex items-center justify-between gap-space-sm opacity-80 hover:opacity-100 transition-opacity" id="archived-item-1">
<div class="flex items-center gap-space-sm min-w-0 flex-1">
<div class="w-11 h-11 rounded-full bg-slate-100 flex items-center justify-center flex-shrink-0 text-slate-500">
<span class="material-symbols-outlined text-[20px]">candlestick_chart</span>
</div>
<div class="min-w-0 flex-1">
<p class="font-headline-sm text-headline-sm text-on-surface truncate line-through decoration-outline">Đầu tư mạo hiểm</p>
<p class="font-label-sm text-label-sm text-outline truncate">Lưu trữ từ 14/01/2024</p>
</div>
</div>
<button aria-label="Khôi phục Đầu tư mạo hiểm" class="px-space-md py-2 rounded-lg bg-secondary-container hover:bg-secondary-container/80 text-on-secondary-fixed flex items-center gap-1 font-label-md text-label-md transition-colors flex-shrink-0 shadow-sm" onclick="restoreCategory('archived-item-1', 'Đầu tư mạo hiểm')" type="button">
<span class="material-symbols-outlined text-[16px]">unarchive</span>
<span>Khôi phục</span>
</button>
</div>
<!-- Archived Item 2 -->
<div class="bg-surface-container-lowest/80 rounded-xl p-space-sm flex items-center justify-between gap-space-sm opacity-80 hover:opacity-100 transition-opacity" id="archived-item-2">
<div class="flex items-center gap-space-sm min-w-0 flex-1">
<div class="w-11 h-11 rounded-full bg-pink-100/60 flex items-center justify-center flex-shrink-0 text-pink-400">
<span class="material-symbols-outlined text-[20px]">featured_seasonal_and_gifts</span>
</div>
<div class="min-w-0 flex-1">
<p class="font-headline-sm text-headline-sm text-on-surface truncate line-through decoration-outline">Quà tặng đặc biệt</p>
<p class="font-label-sm text-label-sm text-outline truncate">Lưu trữ từ 02/03/2024</p>
</div>
</div>
<button aria-label="Khôi phục Quà tặng đặc biệt" class="px-space-md py-2 rounded-lg bg-secondary-container hover:bg-secondary-container/80 text-on-secondary-fixed flex items-center gap-1 font-label-md text-label-md transition-colors flex-shrink-0 shadow-sm" onclick="restoreCategory('archived-item-2', 'Quà tặng đặc biệt')" type="button">
<span class="material-symbols-outlined text-[16px]">unarchive</span>
<span>Khôi phục</span>
</button>
</div>
</div>
</div>
<!-- Reassuring Micro-Note Footer -->
<div class="my-space-lg text-center px-space-md">
<div class="inline-flex items-center gap-1.5 text-outline">
<span class="material-symbols-outlined text-[16px]">format_image_left</span>
<span class="font-label-sm text-label-sm">Đồng bộ an toàn đa thiết bị với Minh Bạch Finance Cloud</span>
</div>
</div>
<!-- Toast Feedback Overlay Container -->
<div class="fixed bottom-24 left-1/2 -translate-x-1/2 bg-inverse-surface text-inverse-on-surface px-space-md py-2.5 rounded-full shadow-xl opacity-0 pointer-events-none transition-all duration-300 z-50 flex items-center gap-space-xs font-label-md text-label-md min-w-[240px] justify-center" id="toastNotification">
<span class="material-symbols-outlined text-[18px] text-inverse-primary" id="toastIcon">check_circle</span>
<span id="toastMessage">Đã lưu thứ tự hạng mục</span>
</div>
<!-- Floating Action Button (FAB) -->
<div class="fixed bottom-6 right-margin z-40">
<button aria-label="Thêm hạng mục mới" class="w-14 h-14 rounded-full bg-primary-container text-on-primary flex items-center justify-center shadow-lg active:scale-95 transition-transform hover:shadow-xl focus:outline-none" onclick="showAddCategoryPrompt()" type="button">
<span class="material-symbols-outlined text-[28px]">add</span>
</button>
</div>
</div>
<script>
  // Tab Switching Micro-interaction
  function switchCategoryTab(type) {
    const expenseBtn = document.getElementById('tab-expense');
    const incomeBtn = document.getElementById('tab-income');
    const toast = document.getElementById('toastNotification');
    const toastMsg = document.getElementById('toastMessage');

    if (type === 'expense') {
      expenseBtn.className = "flex-1 py-2.5 px-space-md rounded-full bg-surface-container-lowest text-primary shadow-sm flex items-center justify-center gap-space-xs transition-all duration-200";
      expenseBtn.setAttribute('aria-selected', 'true');
      incomeBtn.className = "flex-1 py-2.5 px-space-md rounded-full text-on-surface-variant hover:text-on-surface flex items-center justify-center gap-space-xs transition-all duration-200";
      incomeBtn.setAttribute('aria-selected', 'false');
      triggerToast('Đang hiển thị hạng mục Chi tiêu (8)', 'trending_down');
    } else {
      incomeBtn.className = "flex-1 py-2.5 px-space-md rounded-full bg-surface-container-lowest text-primary shadow-sm flex items-center justify-center gap-space-xs transition-all duration-200";
      incomeBtn.setAttribute('aria-selected', 'true');
      expenseBtn.className = "flex-1 py-2.5 px-space-md rounded-full text-on-surface-variant hover:text-on-surface flex items-center justify-center gap-space-xs transition-all duration-200";
      expenseBtn.setAttribute('aria-selected', 'false');
      triggerToast('Đang hiển thị hạng mục Thu nhập (4)', 'trending_up');
    }
  }

  // Collapsible Accordion Toggle
  function toggleArchiveAccordion() {
    const content = document.getElementById('archiveAccordionContent');
    const chevron = document.getElementById('archiveChevron');
    const trigger = document.getElementById('archiveToggleBtn');
    const isHidden = content.classList.contains('hidden');

    if (isHidden) {
      content.classList.remove('hidden');
      content.classList.add('flex');
      chevron.style.transform = 'rotate(180deg)';
      trigger.setAttribute('aria-expanded', 'true');
    } else {
      content.classList.add('hidden');
      content.classList.remove('flex');
      chevron.style.transform = 'rotate(0deg)';
      trigger.setAttribute('aria-expanded', 'false');
    }
  }

  // Restore category micro-action
  function restoreCategory(elementId, name) {
    const el = document.getElementById(elementId);
    if (el) {
      el.style.transition = 'all 0.3s ease-out';
      el.style.opacity = '0';
      el.style.transform = 'translateX(20px)';
      setTimeout(() => {
        el.remove();
        triggerToast('Đã khôi phục hạng mục: ' + name, 'unarchive');
      }, 300);
    }
  }

  // Search filter
  function filterCategories() {
    const query = document.getElementById('categorySearchInput').value.toLowerCase().trim();
    const items = document.querySelectorAll('.category-item');
    items.forEach(item => {
      const matchKey = item.getAttribute('data-name') || '';
      const text = item.innerText.toLowerCase();
      if (text.includes(query) || matchKey.includes(query)) {
        item.style.display = 'flex';
      } else {
        item.style.display = 'none';
      }
    });
  }

  // Toast notification helper
  function triggerToast(message, iconName = 'check_circle') {
    const toast = document.getElementById('toastNotification');
    const toastMsg = document.getElementById('toastMessage');
    const toastIcon = document.getElementById('toastIcon');
    if (!toast || !toastMsg) return;

    toastMsg.textContent = message;
    if (toastIcon) toastIcon.textContent = iconName;

    toast.classList.remove('opacity-0', 'pointer-events-none');
    toast.classList.add('opacity-100');

    clearTimeout(window.__toastTimer);
    window.__toastTimer = setTimeout(() => {
      toast.classList.add('opacity-0', 'pointer-events-none');
      toast.classList.remove('opacity-100');
    }, 2400);
  }

  // Add Category FAB Micro-action
  function showAddCategoryPrompt() {
    triggerToast('Mở trình tạo hạng mục mới...', 'add_circle');
  }
</script></main></body></html>

<!-- SCR-32 Thêm/Sửa ví -->
<!DOCTYPE html>

<html class="h-full" lang="vi"><head><meta charset="utf-8"/><meta content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no, viewport-fit=cover" name="viewport"/><meta content="mobile_stack" name="shell-type"/><link href="https://fonts.googleapis.com" rel="preconnect"/><link crossorigin="" href="https://fonts.gstatic.com" rel="preconnect"/><link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&amp;display=swap" rel="stylesheet"/><link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:opsz,wght,FILL,GRAD@20..48,100..700,0..1,-50..200" rel="stylesheet"/>
<link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&amp;display=swap" rel="stylesheet"/><script src="https://cdn.tailwindcss.com"></script><script id="tailwind-config">tailwind.config = { darkMode: "class", theme: { extend: { "colors": { "primary": "#005c55", "inverse-on-surface": "#eff1f3", "on-surface": "#191c1e", "on-surface-variant": "#3e4947", "secondary-container": "#d8e6dc", "surface-dim": "#d8dadc", "on-secondary-fixed": "#121e18", "tertiary": "#3b5560", "secondary-fixed": "#d8e6dc", "on-error": "#ffffff", "inverse-surface": "#2d3133", "surface": "#f7f9fb", "on-primary": "#ffffff", "primary-container": "#0f766e", "on-tertiary-container": "#d2eefc", "on-background": "#191c1e", "on-primary-fixed": "#00201d", "inverse-primary": "#80d5cb", "surface-container": "#eceef0", "on-tertiary-fixed-variant": "#304a55", "surface-container-low": "#f2f4f6", "on-secondary": "#ffffff", "on-secondary-fixed-variant": "#3d4a43", "tertiary-fixed-dim": "#afcbd8", "surface-tint": "#006a63", "on-primary-container": "#a3faef", "on-tertiary": "#ffffff", "surface-variant": "#e0e3e5", "surface-container-highest": "#e0e3e5", "surface-container-lowest": "#ffffff", "tertiary-container": "#536d79", "secondary": "#54615a", "outline-variant": "#bdc9c6", "on-secondary-container": "#5a6760", "outline": "#6e7977", "surface-container-high": "#e6e8ea", "background": "#f7f9fb", "primary-fixed": "#9cf2e8", "primary-fixed-dim": "#80d5cb", "on-tertiary-fixed": "#021f29", "secondary-fixed-dim": "#bccac0", "surface-bright": "#f7f9fb", "error": "#ba1a1a", "on-error-container": "#93000a", "on-primary-fixed-variant": "#00504a", "error-container": "#ffdad6", "tertiary-fixed": "#cbe7f5" }, "borderRadius": { "DEFAULT": "0.25rem", "lg": "0.5rem", "xl": "0.75rem", "full": "9999px" }, "spacing": { "gutter": "1rem", "space-xl": "2rem", "space-lg": "1.5rem", "margin-tablet": "1.5rem", "space-sm": "0.5rem", "space-xs": "0.25rem", "space-md": "1rem", "margin": "1rem" }, "fontFamily": { "headline-md": ["Inter"], "label-lg": ["Inter"], "body-md": ["Inter"], "headline-lg": ["Inter"], "display-currency-mobile": ["Inter"], "display-currency": ["Inter"], "label-md": ["Inter"], "headline-sm": ["Inter"], "body-lg": ["Inter"], "label-sm": ["Inter"] }, "fontSize": { "headline-md": ["22px", { "lineHeight": "28px", "letterSpacing": "0em", "fontWeight": "600" }], "label-lg": ["14px", { "lineHeight": "20px", "letterSpacing": "0.02em", "fontWeight": "600" }], "body-md": ["14px", { "lineHeight": "20px", "letterSpacing": "0.01em", "fontWeight": "400" }], "headline-lg": ["28px", { "lineHeight": "36px", "letterSpacing": "-0.01em", "fontWeight": "600" }], "display-currency-mobile": ["30px", { "lineHeight": "38px", "letterSpacing": "-0.01em", "fontWeight": "700" }], "display-currency": ["36px", { "lineHeight": "44px", "letterSpacing": "-0.02em", "fontWeight": "700" }], "label-md": ["12px", { "lineHeight": "16px", "letterSpacing": "0.04em", "fontWeight": "600" }], "headline-sm": ["18px", { "lineHeight": "24px", "letterSpacing": "0em", "fontWeight": "600" }], "body-lg": ["16px", { "lineHeight": "24px", "letterSpacing": "0.01em", "fontWeight": "400" }], "label-sm": ["11px", { "lineHeight": "14px", "letterSpacing": "0.04em", "fontWeight": "500" }] } } } };</script><style>@layer base{html,body{width:100%;margin:0;padding:0;}body{overscroll-behavior-y:none;-webkit-tap-highlight-color:transparent;}.pb-safe{padding-bottom:env(safe-area-inset-bottom,0px);}.pt-safe{padding-top:env(safe-area-inset-top,0px);}main>:first-child{margin-top:0!important;}main>:last-child{margin-bottom:0!important;}}::-webkit-scrollbar{display:none;}</style><style>
    body {
      min-height: max(884px, 100dvh);
    }
  </style>
  </head><body class="bg-background text-on-surface antialiased flex flex-col min-h-full"><header class="fixed top-0 w-full z-50 pt-safe bg-surface/80 backdrop-blur-xl shadow-[0_1px_8px_rgba(0,0,0,0.04)]"><div class="h-14 px-margin flex items-center justify-between gap-space-sm"><div class="flex items-center gap-space-sm min-w-0 flex-1"><button aria-label="Quay lại" class="w-11 h-11 -ml-space-xs flex items-center justify-center rounded-full text-on-surface hover:text-primary transition-colors" onclick="window.history.back()" type="button"><span class="material-symbols-outlined text-[24px]">arrow_back</span></button><h1 class="font-headline-sm text-headline-sm text-on-surface truncate">Them Giao Dich</h1></div><div class="flex items-center gap-space-xs"><button aria-label="Tìm kiếm" class="w-11 h-11 flex items-center justify-center rounded-full text-on-surface-variant hover:text-on-surface transition-colors" type="button"><span class="material-symbols-outlined text-[22px]">search</span></button><button aria-label="Tùy chọn khác" class="w-11 h-11 flex items-center justify-center rounded-full text-on-surface-variant hover:text-on-surface transition-colors" type="button"><span class="material-symbols-outlined text-[22px]">more_vert</span></button><div class="w-8 h-8 rounded-full bg-primary flex items-center justify-center ml-space-xs flex-shrink-0"><span class="material-symbols-outlined text-on-primary text-[18px]">person</span></div></div></div></header><main class="flex-1 flex flex-col relative w-full pt-14 pb-safe bg-surface px-margin"><div class="flex flex-col w-full pb-8">
<!-- Mode Switcher Pill Banner (Delightful toggle for Add vs Edit) -->
<div class="pt-2 pb-4">
<div class="bg-surface-container-high p-1 rounded-full flex items-center justify-between shadow-sm">
<button class="flex-1 py-2 px-4 rounded-full font-label-lg text-label-lg flex items-center justify-center gap-space-xs transition-all duration-200 bg-surface-container-lowest text-primary shadow-sm" id="btn-mode-add" onclick="switchMode('add')" type="button">
<span class="material-symbols-outlined text-[18px]">add_circle</span>
<span>Thêm ví mới</span>
</button>
<button class="flex-1 py-2 px-4 rounded-full font-label-lg text-label-lg flex items-center justify-center gap-space-xs transition-all duration-200 text-on-surface-variant hover:text-on-surface" id="btn-mode-edit" onclick="switchMode('edit')" type="button">
<span class="material-symbols-outlined text-[18px]">edit_note</span>
<span>Chế độ sửa ví</span>
</button>
</div>
</div>
<!-- Dynamic Live Wallet Card Preview (Moment of Delight) -->
<div class="mb-5">
<div class="relative overflow-hidden rounded-xl p-space-lg text-on-primary shadow-md transition-all duration-300 bg-primary-container min-h-[148px] flex flex-col justify-between" id="wallet-preview-card">
<!-- Decorative background accent glow -->
<div class="absolute -right-8 -bottom-8 w-36 h-36 rounded-full bg-white/10 blur-xl pointer-events-none"></div>
<div class="absolute -left-6 -top-6 w-28 h-28 rounded-full bg-white/10 blur-lg pointer-events-none"></div>
<div class="relative z-10 flex items-start justify-between">
<div class="flex items-center gap-space-sm">
<div class="w-10 h-10 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center text-on-primary" id="preview-icon-wrapper">
<span class="material-symbols-outlined text-[22px]" id="preview-icon">payments</span>
</div>
<div>
<span class="font-label-sm text-label-sm uppercase tracking-wider text-on-primary-container bg-primary/30 px-2 py-0.5 rounded-full inline-block" id="preview-type-badge">Tiền mặt</span>
<h2 class="font-headline-sm text-headline-sm text-on-primary truncate max-w-[190px]" id="preview-name">Ví tiền mặt</h2>
</div>
</div>
<div class="flex items-center gap-1 bg-white/20 backdrop-blur-sm px-2.5 py-1 rounded-full text-on-primary font-label-sm text-label-sm" id="preview-default-tag">
<span class="material-symbols-outlined text-[14px]" style="font-variation-settings: 'FILL' 1;">star</span>
<span>Mặc định</span>
</div>
</div>
<div class="relative z-10 mt-4 flex items-end justify-between">
<div>
<span class="font-label-sm text-label-sm text-on-primary-container block">Số dư hiện tại</span>
<p class="font-display-currency-mobile text-display-currency-mobile text-on-primary font-bold tracking-tight" id="preview-balance">0 ₫</p>
</div>
<span class="material-symbols-outlined text-white/40 text-[26px]">account_balance_wallet</span>
</div>
</div>
</div>
<!-- Main Form Content -->
<form class="flex flex-col gap-space-lg" id="wallet-form" onsubmit="event.preventDefault(); handleSaveWallet();">
<!-- Wallet Name Input Block -->
<div class="bg-surface-container-lowest p-space-md rounded-xl shadow-sm flex flex-col gap-space-xs">
<label class="font-label-md text-label-md text-on-surface-variant flex items-center gap-1.5" for="wallet-name">
<span class="material-symbols-outlined text-[16px] text-primary">label</span>
<span>Tên ví tài khoản</span>
<span class="text-error font-bold">*</span>
</label>
<div class="relative flex items-center">
<input class="w-full bg-surface-container-low rounded-lg px-space-md py-3.5 text-on-surface font-body-lg text-body-lg placeholder:text-outline focus:bg-surface-container-lowest focus:outline-none focus:ring-0 transition-colors" id="wallet-name" oninput="updateWalletName(this.value)" placeholder="Ví dụ: Vietcombank, Tiền tiết kiệm..." required="" type="text" value="Tiền sinh hoạt"/>
<button aria-label="Xoá tên ví" class="absolute right-2.5 w-8 h-8 flex items-center justify-center text-outline-variant hover:text-on-surface-variant" onclick="clearWalletName()" type="button">
<span class="material-symbols-outlined text-[18px]">cancel</span>
</button>
</div>
</div>
<!-- Segmented Wallet Type Selector -->
<div class="bg-surface-container-lowest p-space-md rounded-xl shadow-sm flex flex-col gap-space-sm">
<div class="flex items-center justify-between">
<label class="font-label-md text-label-md text-on-surface-variant flex items-center gap-1.5">
<span class="material-symbols-outlined text-[16px] text-primary">category</span>
<span>Loại ví lưu trữ</span>
</label>
<span class="font-label-sm text-label-sm text-primary font-semibold" id="selected-type-label">Tiền mặt</span>
</div>
<div class="grid grid-cols-3 gap-space-xs p-1 bg-surface-container-low rounded-xl">
<!-- Option 1: Cash -->
<button class="wallet-type-pill flex flex-col items-center justify-center py-2.5 px-2 rounded-lg gap-1 transition-all bg-surface-container-lowest text-primary shadow-sm" id="type-btn-cash" onclick="selectWalletType('cash', 'Tiền mặt', 'payments')" type="button">
<span class="material-symbols-outlined text-[22px]">payments</span>
<span class="font-label-md text-label-md text-center">Tiền mặt</span>
</button>
<!-- Option 2: Bank Account -->
<button class="wallet-type-pill flex flex-col items-center justify-center py-2.5 px-2 rounded-lg gap-1 transition-all text-on-surface-variant hover:text-on-surface" id="type-btn-bank" onclick="selectWalletType('bank', 'Ngân hàng', 'account_balance')" type="button">
<span class="material-symbols-outlined text-[22px]">account_balance</span>
<span class="font-label-md text-label-md text-center">Ngân hàng</span>
</button>
<!-- Option 3: E-Wallet -->
<button class="wallet-type-pill flex flex-col items-center justify-center py-2.5 px-2 rounded-lg gap-1 transition-all text-on-surface-variant hover:text-on-surface" id="type-btn-ewallet" onclick="selectWalletType('ewallet', 'Ví điện tử', 'qr_code_2')" type="button">
<span class="material-symbols-outlined text-[22px]">qr_code_2</span>
<span class="font-label-md text-label-md text-center">Ví điện tử</span>
</button>
</div>
</div>
<!-- Initial Balance Big Currency Input -->
<div class="bg-surface-container-lowest p-space-md rounded-xl shadow-sm flex flex-col gap-space-sm">
<label class="font-label-md text-label-md text-on-surface-variant flex items-center justify-between" for="wallet-balance-input">
<span class="flex items-center gap-1.5">
<span class="material-symbols-outlined text-[16px] text-primary">attach_money</span>
<span>Số dư ban đầu</span>
</span>
<span class="font-label-sm text-label-sm text-secondary">Đơn vị: VND (₫)</span>
</label>
<!-- Currency Display & Input -->
<div class="relative bg-surface-container-low rounded-xl px-space-md py-3 flex items-center justify-between">
<div class="flex items-baseline gap-1.5 w-full">
<input class="w-full bg-transparent font-display-currency-mobile text-display-currency-mobile text-primary font-bold focus:outline-none tracking-tight" id="wallet-balance-input" inputmode="numeric" oninput="formatCurrencyInput(this)" type="text" value="0"/>
<span class="font-display-currency-mobile text-display-currency-mobile text-primary font-bold">₫</span>
</div>
<button aria-label="Đặt lại về 0" class="w-8 h-8 rounded-full flex items-center justify-center text-outline-variant hover:text-on-surface-variant flex-shrink-0" onclick="resetBalance()" type="button">
<span class="material-symbols-outlined text-[18px]">replay</span>
</button>
</div>
<!-- Quick Add Pills -->
<div class="flex items-center gap-space-xs pt-1 overflow-x-auto">
<span class="font-label-sm text-label-sm text-outline flex-shrink-0">Cộng nhanh:</span>
<button class="px-3 py-1.5 bg-secondary-container text-on-secondary-fixed rounded-full font-label-md text-label-md hover:opacity-90 active:scale-95 transition-all flex-shrink-0" onclick="addQuickAmount(500000)" type="button">
          +500k
        </button>
<button class="px-3 py-1.5 bg-secondary-container text-on-secondary-fixed rounded-full font-label-md text-label-md hover:opacity-90 active:scale-95 transition-all flex-shrink-0" onclick="addQuickAmount(1000000)" type="button">
          +1.000k
        </button>
<button class="px-3 py-1.5 bg-secondary-container text-on-secondary-fixed rounded-full font-label-md text-label-md hover:opacity-90 active:scale-95 transition-all flex-shrink-0" onclick="addQuickAmount(5000000)" type="button">
          +5.000k
        </button>
</div>
</div>
<!-- Color Picker Row (6 distinctive tones) -->
<div class="bg-surface-container-lowest p-space-md rounded-xl shadow-sm flex flex-col gap-space-sm">
<div class="flex items-center justify-between">
<label class="font-label-md text-label-md text-on-surface-variant flex items-center gap-1.5">
<span class="material-symbols-outlined text-[16px] text-primary">palette</span>
<span>Màu sắc nhận diện</span>
</label>
<span class="font-label-sm text-label-sm text-on-surface-variant" id="color-name-indicator">Xanh cổ vịt (Mặc định)</span>
</div>
<div class="flex items-center justify-between pt-1">
<!-- Teal Primary #0f766e -->
<button aria-label="Chọn màu Xanh cổ vịt" class="color-dot relative w-11 h-11 rounded-full flex items-center justify-center shadow-sm transition-transform active:scale-90 bg-primary-container text-on-primary ring-2 ring-offset-2 ring-primary" onclick="selectWalletColor('teal', '#0f766e', 'Xanh cổ vịt')" type="button">
<span class="material-symbols-outlined text-[20px] check-icon">check</span>
</button>
<!-- Blue #3b5560 / Tertiary -->
<button aria-label="Chọn màu Xanh saphir" class="color-dot relative w-11 h-11 rounded-full flex items-center justify-center shadow-sm transition-transform active:scale-90 bg-tertiary text-on-tertiary" onclick="selectWalletColor('blue', '#3b5560', 'Xanh saphir')" type="button">
<span class="material-symbols-outlined text-[20px] check-icon hidden">check</span>
</button>
<!-- Orange / Warm Amber -->
<button aria-label="Chọn màu Cam ấm" class="color-dot relative w-11 h-11 rounded-full flex items-center justify-center shadow-sm transition-transform active:scale-90 bg-[#b45309] text-white" onclick="selectWalletColor('amber', '#b45309', 'Cam đất ấm')" type="button">
<span class="material-symbols-outlined text-[20px] check-icon hidden">check</span>
</button>
<!-- Purple / Plum -->
<button aria-label="Chọn màu Tím" class="color-dot relative w-11 h-11 rounded-full flex items-center justify-center shadow-sm transition-transform active:scale-90 bg-[#6b21a8] text-white" onclick="selectWalletColor('purple', '#6b21a8', 'Tím thạch anh')" type="button">
<span class="material-symbols-outlined text-[20px] check-icon hidden">check</span>
</button>
<!-- Brick Red / Error Container Tint -->
<button aria-label="Chọn màu Đỏ gạch" class="color-dot relative w-11 h-11 rounded-full flex items-center justify-center shadow-sm transition-transform active:scale-90 bg-error text-on-error" onclick="selectWalletColor('brick', '#ba1a1a', 'Đỏ gạch')" type="button">
<span class="material-symbols-outlined text-[20px] check-icon hidden">check</span>
</button>
<!-- Emerald / Mint Accent -->
<button aria-label="Chọn màu Xanh ngọc lục" class="color-dot relative w-11 h-11 rounded-full flex items-center justify-center shadow-sm transition-transform active:scale-90 bg-[#047857] text-white" onclick="selectWalletColor('emerald', '#047857', 'Xanh ngọc lục')" type="button">
<span class="material-symbols-outlined text-[20px] check-icon hidden">check</span>
</button>
</div>
</div>
<!-- Toggle Switch: Default Wallet -->
<div class="bg-surface-container-lowest p-space-md rounded-xl shadow-sm flex items-center justify-between gap-space-md">
<div class="flex items-start gap-space-sm min-w-0">
<div class="w-10 h-10 rounded-full bg-secondary-container flex items-center justify-center text-primary flex-shrink-0 mt-0.5">
<span class="material-symbols-outlined text-[20px]" style="font-variation-settings: 'FILL' 1;">star</span>
</div>
<div>
<h4 class="font-headline-sm text-headline-sm text-on-surface">Đặt làm ví mặc định</h4>
<p class="font-body-md text-body-md text-on-surface-variant">Dùng làm nguồn tiền ưu tiên tự động khi ghi chép khoản thu/chi</p>
</div>
</div>
<!-- Android M3-styled Switch -->
<button aria-checked="true" class="w-13 h-8 bg-primary rounded-full relative p-1 transition-colors flex items-center flex-shrink-0 focus:outline-none" id="toggle-default-switch" onclick="toggleDefaultWallet()" role="switch" type="button">
<span class="w-6 h-6 bg-on-primary rounded-full shadow-md transform translate-x-5 transition-transform flex items-center justify-center text-primary" id="toggle-knob">
<span class="material-symbols-outlined text-[14px] font-bold">check</span>
</span>
</button>
</div>
<!-- Edit Mode Advanced Management Block (Visible/Enhanced when Edit tab active) -->
<div class="bg-surface-container-lowest p-space-md rounded-xl shadow-sm flex flex-col gap-space-md transition-all" id="edit-advanced-block">
<div class="flex items-center justify-between">
<div class="flex items-center gap-1.5">
<span class="material-symbols-outlined text-[20px] text-tertiary">tune</span>
<h3 class="font-headline-sm text-headline-sm text-on-surface">Quản lý nâng cao</h3>
</div>
<span class="px-2.5 py-0.5 rounded-full font-label-sm text-label-sm bg-secondary-container text-on-secondary-fixed flex items-center gap-1">
<span class="w-1.5 h-1.5 rounded-full bg-primary animate-pulse"></span>
<span>Đang hoạt động</span>
</span>
</div>
<div class="bg-surface-container-low p-space-sm rounded-lg flex items-center gap-space-sm text-on-surface-variant font-body-md text-body-md">
<span class="material-symbols-outlined text-primary text-[20px]">info</span>
<span>Ví này đang liên kết với 34 giao dịch và 2 hạn mức ngân sách tháng này.</span>
</div>
<!-- Action Buttons Pair -->
<div class="grid grid-cols-2 gap-space-sm pt-1">
<!-- Archive Button -->
<button class="h-12 px-3 rounded-lg bg-surface-container-high hover:bg-surface-variant text-on-surface font-label-lg text-label-lg flex items-center justify-center gap-1.5 transition-colors active:scale-95" onclick="handleArchiveWallet()" type="button">
<span class="material-symbols-outlined text-[20px] text-outline">inventory_2</span>
<span>Lưu trữ ví</span>
</button>
<!-- Restore / Reset Button -->
<button class="h-12 px-3 rounded-lg bg-surface-container-high hover:bg-surface-variant text-primary font-label-lg text-label-lg flex items-center justify-center gap-1.5 transition-colors active:scale-95" onclick="handleRestoreWallet()" type="button">
<span class="material-symbols-outlined text-[20px]">settings_backup_restore</span>
<span>Khôi phục ví</span>
</button>
</div>
</div>
<!-- Primary Action Button -->
<div class="pt-2">
<button class="w-full h-14 bg-primary text-on-primary rounded-xl font-label-lg text-label-lg flex items-center justify-center gap-2 shadow-md hover:bg-primary-container active:scale-[0.99] transition-all cursor-pointer" id="save-wallet-btn" type="submit">
<span class="material-symbols-outlined text-[22px]">check_circle</span>
<span id="save-button-text">Lưu ví tài khoản</span>
</button>
</div>
</form>
<!-- Interactive Feedback Toast (Delight micro-interaction) -->
<div class="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 bg-inverse-surface text-inverse-on-surface px-5 py-3 rounded-full font-label-md text-label-md shadow-xl flex items-center gap-2 transition-all duration-300 opacity-0 pointer-events-none translate-y-4" id="toast-notification">
<span class="material-symbols-outlined text-[20px] text-inverse-primary" id="toast-icon">check</span>
<span id="toast-message">Đã cập nhật thông tin ví thành công!</span>
</div>
</div>
<script>
  // State tracking
  let isEditMode = false;
  let isDefaultWallet = true;
  let currentBalanceNumber = 0;
  let currentColorHex = '#0f766e';

  function switchMode(mode) {
    const btnAdd = document.getElementById('btn-mode-add');
    const btnEdit = document.getElementById('btn-mode-edit');
    const saveBtnText = document.getElementById('save-button-text');
    const editAdvancedBlock = document.getElementById('edit-advanced-block');
    const nameInput = document.getElementById('wallet-name');
    const balanceInput = document.getElementById('wallet-balance-input');

    if (mode === 'edit') {
      isEditMode = true;
      btnAdd.className = "flex-1 py-2 px-4 rounded-full font-label-lg text-label-lg flex items-center justify-center gap-space-xs transition-all duration-200 text-on-surface-variant hover:text-on-surface";
      btnEdit.className = "flex-1 py-2 px-4 rounded-full font-label-lg text-label-lg flex items-center justify-center gap-space-xs transition-all duration-200 bg-surface-container-lowest text-primary shadow-sm";
      saveBtnText.innerText = "Cập nhật thay đổi";
      
      // Seed sample existing wallet data
      nameInput.value = "Techcombank Lương";
      updateWalletName(nameInput.value);
      selectWalletType('bank', 'Ngân hàng', 'account_balance');
      currentBalanceNumber = 18450000;
      balanceInput.value = formatNumberVietnam(currentBalanceNumber);
      updatePreviewBalance();
      showToast("Đã nạp thông tin ví để chỉnh sửa", "edit_note");
    } else {
      isEditMode = false;
      btnEdit.className = "flex-1 py-2 px-4 rounded-full font-label-lg text-label-lg flex items-center justify-center gap-space-xs transition-all duration-200 text-on-surface-variant hover:text-on-surface";
      btnAdd.className = "flex-1 py-2 px-4 rounded-full font-label-lg text-label-lg flex items-center justify-center gap-space-xs transition-all duration-200 bg-surface-container-lowest text-primary shadow-sm";
      saveBtnText.innerText = "Lưu ví tài khoản";
      
      // Reset to default new state
      nameInput.value = "Tiền sinh hoạt";
      updateWalletName(nameInput.value);
      selectWalletType('cash', 'Tiền mặt', 'payments');
      currentBalanceNumber = 0;
      balanceInput.value = "0";
      updatePreviewBalance();
      showToast("Chuyển sang chế độ tạo ví mới", "add_circle");
    }
  }

  function updateWalletName(val) {
    const previewName = document.getElementById('preview-name');
    previewName.innerText = val.trim() ? val : "Ví không tên";
  }

  function clearWalletName() {
    const nameInput = document.getElementById('wallet-name');
    nameInput.value = '';
    updateWalletName('');
    nameInput.focus();
  }

  function selectWalletType(type, label, icon) {
    // Reset buttons styling
    const buttons = document.querySelectorAll('.wallet-type-pill');
    buttons.forEach(btn => {
      btn.className = "wallet-type-pill flex flex-col items-center justify-center py-2.5 px-2 rounded-lg gap-1 transition-all text-on-surface-variant hover:text-on-surface";
    });

    const activeBtn = document.getElementById(`type-btn-${type}`);
    if (activeBtn) {
      activeBtn.className = "wallet-type-pill flex flex-col items-center justify-center py-2.5 px-2 rounded-lg gap-1 transition-all bg-surface-container-lowest text-primary shadow-sm";
    }

    document.getElementById('selected-type-label').innerText = label;
    document.getElementById('preview-type-badge').innerText = label;
    document.getElementById('preview-icon').innerText = icon;
  }

  function formatNumberVietnam(num) {
    return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  }

  function parseVietnamNumber(str) {
    const clean = str.replace(/[^\d]/g, '');
    return clean ? parseInt(clean, 10) : 0;
  }

  function formatCurrencyInput(input) {
    const rawVal = parseVietnamNumber(input.value);
    currentBalanceNumber = rawVal;
    input.value = formatNumberVietnam(rawVal);
    updatePreviewBalance();
  }

  function resetBalance() {
    currentBalanceNumber = 0;
    document.getElementById('wallet-balance-input').value = '0';
    updatePreviewBalance();
  }

  function addQuickAmount(amt) {
    currentBalanceNumber += amt;
    document.getElementById('wallet-balance-input').value = formatNumberVietnam(currentBalanceNumber);
    updatePreviewBalance();
    
    // Quick micro-bounce animation on preview
    const previewBal = document.getElementById('preview-balance');
    previewBal.classList.add('scale-105');
    setTimeout(() => previewBal.classList.remove('scale-105'), 180);
  }

  function updatePreviewBalance() {
    const previewBal = document.getElementById('preview-balance');
    previewBal.innerText = `${formatNumberVietnam(currentBalanceNumber)} ₫`;
  }

  function selectWalletColor(name, hex, label) {
    currentColorHex = hex;
    document.getElementById('color-name-indicator').innerText = label;

    // Reset checkmarks & borders on dots
    const dots = document.querySelectorAll('.color-dot');
    dots.forEach(dot => {
      dot.classList.remove('ring-2', 'ring-offset-2', 'ring-primary');
      const chk = dot.querySelector('.check-icon');
      if (chk) chk.classList.add('hidden');
    });

    // Highlight current
    const clicked = window.event.currentTarget;
    clicked.classList.add('ring-2', 'ring-offset-2', 'ring-primary');
    const chk = clicked.querySelector('.check-icon');
    if (chk) chk.classList.remove('hidden');

    // Update live preview card background tone
    const card = document.getElementById('wallet-preview-card');
    card.style.backgroundColor = hex;
  }

  function toggleDefaultWallet() {
    isDefaultWallet = !isDefaultWallet;
    const switchBtn = document.getElementById('toggle-default-switch');
    const knob = document.getElementById('toggle-knob');
    const tag = document.getElementById('preview-default-tag');

    if (isDefaultWallet) {
      switchBtn.className = "w-13 h-8 bg-primary rounded-full relative p-1 transition-colors flex items-center flex-shrink-0 focus:outline-none";
      knob.className = "w-6 h-6 bg-on-primary rounded-full shadow-md transform translate-x-5 transition-transform flex items-center justify-center text-primary";
      knob.innerHTML = '<span class="material-symbols-outlined text-[14px] font-bold">check</span>';
      tag.classList.remove('hidden');
    } else {
      switchBtn.className = "w-13 h-8 bg-surface-container-highest rounded-full relative p-1 transition-colors flex items-center flex-shrink-0 focus:outline-none";
      knob.className = "w-6 h-6 bg-surface-dim rounded-full shadow-md transform translate-x-0 transition-transform flex items-center justify-center text-on-surface-variant";
      knob.innerHTML = '';
      tag.classList.add('hidden');
    }
  }

  function handleArchiveWallet() {
    showToast("Ví đã được lưu trữ an toàn (Ẩn khỏi trang chủ)", "inventory_2");
  }

  function handleRestoreWallet() {
    showToast("Đã khôi phục ví về trạng thái hoạt động", "settings_backup_restore");
  }

  function handleSaveWallet() {
    const name = document.getElementById('wallet-name').value;
    if (!name.trim()) return;
    
    const actionText = isEditMode ? "Cập nhật ví" : "Thêm ví";
    showToast(`${actionText} "${name}" thành công!`, "verified");
  }

  function showToast(message, iconName = 'check') {
    const toast = document.getElementById('toast-notification');
    const msg = document.getElementById('toast-message');
    const icon = document.getElementById('toast-icon');

    msg.innerText = message;
    icon.innerText = iconName;

    toast.classList.remove('opacity-0', 'pointer-events-none', 'translate-y-4');
    toast.classList.add('opacity-100', 'translate-y-0');

    setTimeout(() => {
      toast.classList.remove('opacity-100', 'translate-y-0');
      toast.classList.add('opacity-0', 'pointer-events-none', 'translate-y-4');
    }, 2800);
  }
</script></main></body></html>

<!-- SCR-21 Thêm/Sửa hạng mục -->
<!DOCTYPE html>

<html class="h-full" lang="vi"><head><meta charset="utf-8"/><meta content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no, viewport-fit=cover" name="viewport"/><meta content="mobile_stack" name="shell-type"/><link href="https://fonts.googleapis.com" rel="preconnect"/><link crossorigin="" href="https://fonts.gstatic.com" rel="preconnect"/><link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&amp;display=swap" rel="stylesheet"/><link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:opsz,wght,FILL,GRAD@20..48,100..700,0..1,-50..200" rel="stylesheet"/>
<link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&amp;display=swap" rel="stylesheet"/><script src="https://cdn.tailwindcss.com"></script><script id="tailwind-config">tailwind.config = { darkMode: "class", theme: { extend: { "colors": { "primary": "#005c55", "inverse-on-surface": "#eff1f3", "on-surface": "#191c1e", "on-surface-variant": "#3e4947", "secondary-container": "#d8e6dc", "surface-dim": "#d8dadc", "on-secondary-fixed": "#121e18", "tertiary": "#3b5560", "secondary-fixed": "#d8e6dc", "on-error": "#ffffff", "inverse-surface": "#2d3133", "surface": "#f7f9fb", "on-primary": "#ffffff", "primary-container": "#0f766e", "on-tertiary-container": "#d2eefc", "on-background": "#191c1e", "on-primary-fixed": "#00201d", "inverse-primary": "#80d5cb", "surface-container": "#eceef0", "on-tertiary-fixed-variant": "#304a55", "surface-container-low": "#f2f4f6", "on-secondary": "#ffffff", "on-secondary-fixed-variant": "#3d4a43", "tertiary-fixed-dim": "#afcbd8", "surface-tint": "#006a63", "on-primary-container": "#a3faef", "on-tertiary": "#ffffff", "surface-variant": "#e0e3e5", "surface-container-highest": "#e0e3e5", "surface-container-lowest": "#ffffff", "tertiary-container": "#536d79", "secondary": "#54615a", "outline-variant": "#bdc9c6", "on-secondary-container": "#5a6760", "outline": "#6e7977", "surface-container-high": "#e6e8ea", "background": "#f7f9fb", "primary-fixed": "#9cf2e8", "primary-fixed-dim": "#80d5cb", "on-tertiary-fixed": "#021f29", "secondary-fixed-dim": "#bccac0", "surface-bright": "#f7f9fb", "error": "#ba1a1a", "on-error-container": "#93000a", "on-primary-fixed-variant": "#00504a", "error-container": "#ffdad6", "tertiary-fixed": "#cbe7f5" }, "borderRadius": { "DEFAULT": "0.25rem", "lg": "0.5rem", "xl": "0.75rem", "full": "9999px" }, "spacing": { "gutter": "1rem", "space-xl": "2rem", "space-lg": "1.5rem", "margin-tablet": "1.5rem", "space-sm": "0.5rem", "space-xs": "0.25rem", "space-md": "1rem", "margin": "1rem" }, "fontFamily": { "headline-md": ["Inter"], "label-lg": ["Inter"], "body-md": ["Inter"], "headline-lg": ["Inter"], "display-currency-mobile": ["Inter"], "display-currency": ["Inter"], "label-md": ["Inter"], "headline-sm": ["Inter"], "body-lg": ["Inter"], "label-sm": ["Inter"] }, "fontSize": { "headline-md": ["22px", { "lineHeight": "28px", "letterSpacing": "0em", "fontWeight": "600" }], "label-lg": ["14px", { "lineHeight": "20px", "letterSpacing": "0.02em", "fontWeight": "600" }], "body-md": ["14px", { "lineHeight": "20px", "letterSpacing": "0.01em", "fontWeight": "400" }], "headline-lg": ["28px", { "lineHeight": "36px", "letterSpacing": "-0.01em", "fontWeight": "600" }], "display-currency-mobile": ["30px", { "lineHeight": "38px", "letterSpacing": "-0.01em", "fontWeight": "700" }], "display-currency": ["36px", { "lineHeight": "44px", "letterSpacing": "-0.02em", "fontWeight": "700" }], "label-md": ["12px", { "lineHeight": "16px", "letterSpacing": "0.04em", "fontWeight": "600" }], "headline-sm": ["18px", { "lineHeight": "24px", "letterSpacing": "0em", "fontWeight": "600" }], "body-lg": ["16px", { "lineHeight": "24px", "letterSpacing": "0.01em", "fontWeight": "400" }], "label-sm": ["11px", { "lineHeight": "14px", "letterSpacing": "0.04em", "fontWeight": "500" }] } } } };</script><style>@layer base{html,body{width:100%;margin:0;padding:0;}body{overscroll-behavior-y:none;-webkit-tap-highlight-color:transparent;}.pb-safe{padding-bottom:env(safe-area-inset-bottom,0px);}.pt-safe{padding-top:env(safe-area-inset-top,0px);}main>:first-child{margin-top:0!important;}main>:last-child{margin-bottom:0!important;}}::-webkit-scrollbar{display:none;}</style><style>
    body {
      min-height: max(884px, 100dvh);
    }
  </style>
  </head><body class="bg-background text-on-surface antialiased flex flex-col min-h-full"><header class="fixed top-0 w-full z-50 pt-safe bg-surface/80 backdrop-blur-xl shadow-[0_1px_8px_rgba(0,0,0,0.04)]"><div class="h-14 px-margin flex items-center justify-between gap-space-sm"><div class="flex items-center gap-space-sm min-w-0 flex-1"><button aria-label="Quay lại" class="w-11 h-11 -ml-space-xs flex items-center justify-center rounded-full text-on-surface hover:text-primary transition-colors" onclick="window.history.back()" type="button"><span class="material-symbols-outlined text-[24px]">arrow_back</span></button><h1 class="font-headline-sm text-headline-sm text-on-surface truncate">Chinh Sua Giao Dich</h1></div><div class="flex items-center gap-space-xs"><button aria-label="Tìm kiếm" class="w-11 h-11 flex items-center justify-center rounded-full text-on-surface-variant hover:text-on-surface transition-colors" type="button"><span class="material-symbols-outlined text-[22px]">search</span></button><button aria-label="Tùy chọn khác" class="w-11 h-11 flex items-center justify-center rounded-full text-on-surface-variant hover:text-on-surface transition-colors" type="button"><span class="material-symbols-outlined text-[22px]">more_vert</span></button><div class="w-8 h-8 rounded-full bg-primary flex items-center justify-center ml-space-xs flex-shrink-0"><span class="material-symbols-outlined text-on-primary text-[18px]">person</span></div></div></div></header><main class="flex-1 flex flex-col relative w-full pt-14 pb-safe bg-surface px-margin"><div class="flex flex-col w-full pb-8">
<!-- Card Preview Chip kết quả -->
<div class="mt-2 mb-4 bg-surface-container-lowest rounded-xl p-space-md shadow-sm flex flex-col items-center justify-center relative overflow-hidden">
<div class="absolute -right-6 -bottom-6 w-24 h-24 rounded-full bg-secondary-container/30 pointer-events-none"></div>
<span class="font-label-sm text-label-sm text-secondary tracking-wider uppercase mb-3">Xem trước hiển thị</span>
<!-- Chip tương tác sống động -->
<div class="flex items-center gap-space-sm px-4 py-2.5 rounded-full bg-surface-container shadow-sm transition-all duration-300" id="previewCard">
<div class="w-10 h-10 rounded-full flex items-center justify-center text-on-primary bg-[#e65100] shadow-sm transition-colors duration-300" id="previewIconWrap">
<span class="material-symbols-outlined text-[22px]" id="previewIcon" style="font-variation-settings: 'FILL' 1;">restaurant</span>
</div>
<div class="flex flex-col pr-2">
<span class="font-label-lg text-label-lg text-on-surface" id="previewLabel">Ăn uống</span>
<span class="font-label-sm text-label-sm text-error" id="previewTypeBadge">Chi tiêu</span>
</div>
</div>
</div>
<!-- Segmented Control: Chi tiêu | Thu nhập -->
<div class="mb-5 bg-surface-container-high p-1 rounded-xl flex items-center gap-1">
<button class="flex-1 py-2.5 rounded-lg flex items-center justify-center gap-1.5 bg-surface-container-lowest text-primary shadow-sm font-label-lg text-label-lg transition-all" id="tabExpense" onclick="setCategoryType('expense')" type="button">
<span class="material-symbols-outlined text-[18px]">trending_down</span>
<span>Chi tiêu</span>
</button>
<button class="flex-1 py-2.5 rounded-lg flex items-center justify-center gap-1.5 text-on-surface-variant font-label-lg text-label-lg hover:text-on-surface transition-all" id="tabIncome" onclick="setCategoryType('income')" type="button">
<span class="material-symbols-outlined text-[18px]">trending_up</span>
<span>Thu nhập</span>
</button>
</div>
<!-- Form Fields -->
<div class="flex flex-col gap-4 mb-5">
<!-- Tên hạng mục input -->
<div class="bg-surface-container-lowest p-space-md rounded-xl shadow-sm flex flex-col gap-1.5">
<label class="font-label-md text-label-md text-primary font-semibold flex items-center gap-1" for="categoryNameInput">
<span>Tên hạng mục</span>
<span class="text-error">*</span>
</label>
<div class="flex items-center gap-2 bg-surface-container-low px-3.5 py-3 rounded-lg focus-within:bg-surface-container-lowest focus-within:shadow-[inset_0_0_0_2px_#0f766e] transition-all">
<span class="material-symbols-outlined text-outline text-[20px]">edit_note</span>
<input class="bg-transparent border-none outline-none w-full font-body-lg text-body-lg text-on-surface placeholder:text-outline/70" id="categoryNameInput" oninput="updateCategoryName(this.value)" placeholder="Ví dụ: Cà phê, Xăng xe, Du lịch..." type="text" value="Ăn uống"/>
<button class="text-outline hover:text-on-surface p-1" onclick="clearInput()" type="button">
<span class="material-symbols-outlined text-[18px]">cancel</span>
</button>
</div>
</div>
<!-- Hàng chọn màu sắc (Color row) -->
<div class="bg-surface-container-lowest p-space-md rounded-xl shadow-sm flex flex-col gap-3">
<div class="flex items-center justify-between">
<span class="font-label-lg text-label-lg text-on-surface">Mã màu biểu trưng</span>
<span class="font-label-sm text-label-sm text-secondary" id="selectedColorName">Cam tươi</span>
</div>
<div class="flex items-center justify-between gap-2 overflow-x-auto py-1">
<!-- 8 Material Colors -->
<button aria-label="Teal" class="color-btn relative w-9 h-9 rounded-full flex items-center justify-center transition-transform active:scale-90" data-color="#0f766e" onclick="selectColor('#0f766e', 'Teal')" style="background-color: #0f766e;" type="button">
</button>
<button aria-label="Cam tươi" class="color-btn relative w-9 h-9 rounded-full flex items-center justify-center transition-transform active:scale-90" data-color="#e65100" onclick="selectColor('#e65100', 'Cam tươi')" style="background-color: #e65100;" type="button">
<span class="material-symbols-outlined text-on-primary text-[18px]">check</span>
</button>
<button aria-label="Xanh lá" class="color-btn relative w-9 h-9 rounded-full flex items-center justify-center transition-transform active:scale-90" data-color="#2e7d32" onclick="selectColor('#2e7d32', 'Xanh lá')" style="background-color: #2e7d32;" type="button">
</button>
<button aria-label="Đỏ thẫm" class="color-btn relative w-9 h-9 rounded-full flex items-center justify-center transition-transform active:scale-90" data-color="#c62828" onclick="selectColor('#c62828', 'Đỏ thẫm')" style="background-color: #c62828;" type="button">
</button>
<button aria-label="Tím lavender" class="color-btn relative w-9 h-9 rounded-full flex items-center justify-center transition-transform active:scale-90" data-color="#673ab7" onclick="selectColor('#673ab7', 'Tím lavender')" style="background-color: #673ab7;" type="button">
</button>
<button aria-label="Xanh da trời" class="color-btn relative w-9 h-9 rounded-full flex items-center justify-center transition-transform active:scale-90" data-color="#0288d1" onclick="selectColor('#0288d1', 'Xanh da trời')" style="background-color: #0288d1;" type="button">
</button>
<button aria-label="Vàng hổ phách" class="color-btn relative w-9 h-9 rounded-full flex items-center justify-center transition-transform active:scale-90" data-color="#f57f17" onclick="selectColor('#f57f17', 'Vàng hổ phách')" style="background-color: #f57f17;" type="button">
</button>
<button aria-label="Xám đen" class="color-btn relative w-9 h-9 rounded-full flex items-center justify-center transition-transform active:scale-90" data-color="#37474f" onclick="selectColor('#37474f', 'Xám đen')" style="background-color: #37474f;" type="button">
</button>
</div>
</div>
<!-- Bảng chọn biểu tượng (Icon grid picker: 4 cột x 6 hàng = 24 icons) -->
<div class="bg-surface-container-lowest p-space-md rounded-xl shadow-sm flex flex-col gap-3">
<div class="flex items-center justify-between">
<span class="font-label-lg text-label-lg text-on-surface">Biểu tượng hiển thị</span>
<span class="font-label-sm text-label-sm text-secondary">24 biểu tượng cơ bản</span>
</div>
<div class="grid grid-cols-4 gap-2.5" id="iconGrid">
<!-- 1: Ăn uống (Mặc định chọn) -->
<button aria-label="Ăn uống" class="icon-choice aspect-square rounded-xl bg-secondary-container text-primary flex flex-col items-center justify-center gap-1 shadow-sm transition-all" onclick="selectIcon('restaurant', this)" type="button">
<span class="material-symbols-outlined text-[24px]" style="font-variation-settings: 'FILL' 1;">restaurant</span>
<span class="font-label-sm text-[10px] truncate max-w-full px-1">Ăn uống</span>
</button>
<!-- 2: Cà phê -->
<button aria-label="Cà phê" class="icon-choice aspect-square rounded-xl bg-surface-container-low text-on-surface-variant hover:bg-surface-container hover:text-on-surface flex flex-col items-center justify-center gap-1 transition-all" onclick="selectIcon('local_cafe', this)" type="button">
<span class="material-symbols-outlined text-[24px]">local_cafe</span>
<span class="font-label-sm text-[10px] truncate max-w-full px-1">Cà phê</span>
</button>
<!-- 3: Xe hơi -->
<button aria-label="Xe hơi" class="icon-choice aspect-square rounded-xl bg-surface-container-low text-on-surface-variant hover:bg-surface-container hover:text-on-surface flex flex-col items-center justify-center gap-1 transition-all" onclick="selectIcon('directions_car', this)" type="button">
<span class="material-symbols-outlined text-[24px]">directions_car</span>
<span class="font-label-sm text-[10px] truncate max-w-full px-1">Xe hơi</span>
</button>
<!-- 4: Xe máy -->
<button aria-label="Xe máy" class="icon-choice aspect-square rounded-xl bg-surface-container-low text-on-surface-variant hover:bg-surface-container hover:text-on-surface flex flex-col items-center justify-center gap-1 transition-all" onclick="selectIcon('two_wheeler', this)" type="button">
<span class="material-symbols-outlined text-[24px]">two_wheeler</span>
<span class="font-label-sm text-[10px] truncate max-w-full px-1">Xe máy</span>
</button>
<!-- 5: Xăng -->
<button aria-label="Xăng xe" class="icon-choice aspect-square rounded-xl bg-surface-container-low text-on-surface-variant hover:bg-surface-container hover:text-on-surface flex flex-col items-center justify-center gap-1 transition-all" onclick="selectIcon('local_gas_station', this)" type="button">
<span class="material-symbols-outlined text-[24px]">local_gas_station</span>
<span class="font-label-sm text-[10px] truncate max-w-full px-1">Xăng</span>
</button>
<!-- 6: Tàu điện -->
<button aria-label="Tàu điện" class="icon-choice aspect-square rounded-xl bg-surface-container-low text-on-surface-variant hover:bg-surface-container hover:text-on-surface flex flex-col items-center justify-center gap-1 transition-all" onclick="selectIcon('subway', this)" type="button">
<span class="material-symbols-outlined text-[24px]">subway</span>
<span class="font-label-sm text-[10px] truncate max-w-full px-1">Tàu điện</span>
</button>
<!-- 7: Vé xem phim -->
<button aria-label="Xem phim" class="icon-choice aspect-square rounded-xl bg-surface-container-low text-on-surface-variant hover:bg-surface-container hover:text-on-surface flex flex-col items-center justify-center gap-1 transition-all" onclick="selectIcon('movie', this)" type="button">
<span class="material-symbols-outlined text-[24px]">movie</span>
<span class="font-label-sm text-[10px] truncate max-w-full px-1">Xem phim</span>
</button>
<!-- 8: Mua sắm -->
<button aria-label="Mua sắm" class="icon-choice aspect-square rounded-xl bg-surface-container-low text-on-surface-variant hover:bg-surface-container hover:text-on-surface flex flex-col items-center justify-center gap-1 transition-all" onclick="selectIcon('shopping_bag', this)" type="button">
<span class="material-symbols-outlined text-[24px]">shopping_bag</span>
<span class="font-label-sm text-[10px] truncate max-w-full px-1">Mua sắm</span>
</button>
<!-- 9: Điện thoại -->
<button aria-label="Điện thoại" class="icon-choice aspect-square rounded-xl bg-surface-container-low text-on-surface-variant hover:bg-surface-container hover:text-on-surface flex flex-col items-center justify-center gap-1 transition-all" onclick="selectIcon('smartphone', this)" type="button">
<span class="material-symbols-outlined text-[24px]">smartphone</span>
<span class="font-label-sm text-[10px] truncate max-w-full px-1">Điện thoại</span>
</button>
<!-- 10: Điện nước -->
<button aria-label="Điện nước" class="icon-choice aspect-square rounded-xl bg-surface-container-low text-on-surface-variant hover:bg-surface-container hover:text-on-surface flex flex-col items-center justify-center gap-1 transition-all" onclick="selectIcon('bolt', this)" type="button">
<span class="material-symbols-outlined text-[24px]">bolt</span>
<span class="font-label-sm text-[10px] truncate max-w-full px-1">Điện nước</span>
</button>
<!-- 11: Nhà cửa -->
<button aria-label="Nhà cửa" class="icon-choice aspect-square rounded-xl bg-surface-container-low text-on-surface-variant hover:bg-surface-container hover:text-on-surface flex flex-col items-center justify-center gap-1 transition-all" onclick="selectIcon('home', this)" type="button">
<span class="material-symbols-outlined text-[24px]">home</span>
<span class="font-label-sm text-[10px] truncate max-w-full px-1">Nhà cửa</span>
</button>
<!-- 12: Sửa chữa -->
<button aria-label="Sửa chữa" class="icon-choice aspect-square rounded-xl bg-surface-container-low text-on-surface-variant hover:bg-surface-container hover:text-on-surface flex flex-col items-center justify-center gap-1 transition-all" onclick="selectIcon('build', this)" type="button">
<span class="material-symbols-outlined text-[24px]">build</span>
<span class="font-label-sm text-[10px] truncate max-w-full px-1">Sửa chữa</span>
</button>
<!-- 13: Gym -->
<button aria-label="Tập gym" class="icon-choice aspect-square rounded-xl bg-surface-container-low text-on-surface-variant hover:bg-surface-container hover:text-on-surface flex flex-col items-center justify-center gap-1 transition-all" onclick="selectIcon('fitness_center', this)" type="button">
<span class="material-symbols-outlined text-[24px]">fitness_center</span>
<span class="font-label-sm text-[10px] truncate max-w-full px-1">Gym</span>
</button>
<!-- 14: Y tế -->
<button aria-label="Y tế" class="icon-choice aspect-square rounded-xl bg-surface-container-low text-on-surface-variant hover:bg-surface-container hover:text-on-surface flex flex-col items-center justify-center gap-1 transition-all" onclick="selectIcon('local_hospital', this)" type="button">
<span class="material-symbols-outlined text-[24px]">local_hospital</span>
<span class="font-label-sm text-[10px] truncate max-w-full px-1">Y tế</span>
</button>
<!-- 15: Học tập -->
<button aria-label="Học tập" class="icon-choice aspect-square rounded-xl bg-surface-container-low text-on-surface-variant hover:bg-surface-container hover:text-on-surface flex flex-col items-center justify-center gap-1 transition-all" onclick="selectIcon('school', this)" type="button">
<span class="material-symbols-outlined text-[24px]">school</span>
<span class="font-label-sm text-[10px] truncate max-w-full px-1">Học tập</span>
</button>
<!-- 16: Sách -->
<button aria-label="Sách truyện" class="icon-choice aspect-square rounded-xl bg-surface-container-low text-on-surface-variant hover:bg-surface-container hover:text-on-surface flex flex-col items-center justify-center gap-1 transition-all" onclick="selectIcon('menu_book', this)" type="button">
<span class="material-symbols-outlined text-[24px]">menu_book</span>
<span class="font-label-sm text-[10px] truncate max-w-full px-1">Sách</span>
</button>
<!-- 17: Quà tặng -->
<button aria-label="Quà tặng" class="icon-choice aspect-square rounded-xl bg-surface-container-low text-on-surface-variant hover:bg-surface-container hover:text-on-surface flex flex-col items-center justify-center gap-1 transition-all" onclick="selectIcon('featured_seasonal_and_gifts', this)" type="button">
<span class="material-symbols-outlined text-[24px]">featured_seasonal_and_gifts</span>
<span class="font-label-sm text-[10px] truncate max-w-full px-1">Quà tặng</span>
</button>
<!-- 18: Thú cưng -->
<button aria-label="Thú cưng" class="icon-choice aspect-square rounded-xl bg-surface-container-low text-on-surface-variant hover:bg-surface-container hover:text-on-surface flex flex-col items-center justify-center gap-1 transition-all" onclick="selectIcon('pets', this)" type="button">
<span class="material-symbols-outlined text-[24px]">pets</span>
<span class="font-label-sm text-[10px] truncate max-w-full px-1">Thú cưng</span>
</button>
<!-- 19: Làm đẹp -->
<button aria-label="Làm đẹp" class="icon-choice aspect-square rounded-xl bg-surface-container-low text-on-surface-variant hover:bg-surface-container hover:text-on-surface flex flex-col items-center justify-center gap-1 transition-all" onclick="selectIcon('spa', this)" type="button">
<span class="material-symbols-outlined text-[24px]">spa</span>
<span class="font-label-sm text-[10px] truncate max-w-full px-1">Làm đẹp</span>
</button>
<!-- 20: Công nghệ -->
<button aria-label="Đồ công nghệ" class="icon-choice aspect-square rounded-xl bg-surface-container-low text-on-surface-variant hover:bg-surface-container hover:text-on-surface flex flex-col items-center justify-center gap-1 transition-all" onclick="selectIcon('devices', this)" type="button">
<span class="material-symbols-outlined text-[24px]">devices</span>
<span class="font-label-sm text-[10px] truncate max-w-full px-1">Công nghệ</span>
</button>
<!-- 21: Du lịch -->
<button aria-label="Du lịch" class="icon-choice aspect-square rounded-xl bg-surface-container-low text-on-surface-variant hover:bg-surface-container hover:text-on-surface flex flex-col items-center justify-center gap-1 transition-all" onclick="selectIcon('flight', this)" type="button">
<span class="material-symbols-outlined text-[24px]">flight</span>
<span class="font-label-sm text-[10px] truncate max-w-full px-1">Du lịch</span>
</button>
<!-- 22: Thể thao -->
<button aria-label="Thể thao" class="icon-choice aspect-square rounded-xl bg-surface-container-low text-on-surface-variant hover:bg-surface-container hover:text-on-surface flex flex-col items-center justify-center gap-1 transition-all" onclick="selectIcon('sports_soccer', this)" type="button">
<span class="material-symbols-outlined text-[24px]">sports_soccer</span>
<span class="font-label-sm text-[10px] truncate max-w-full px-1">Thể thao</span>
</button>
<!-- 23: Bảo hiểm -->
<button aria-label="Bảo hiểm" class="icon-choice aspect-square rounded-xl bg-surface-container-low text-on-surface-variant hover:bg-surface-container hover:text-on-surface flex flex-col items-center justify-center gap-1 transition-all" onclick="selectIcon('health_and_safety', this)" type="button">
<span class="material-symbols-outlined text-[24px]">health_and_safety</span>
<span class="font-label-sm text-[10px] truncate max-w-full px-1">Bảo hiểm</span>
</button>
<!-- 24: Gia đình -->
<button aria-label="Gia đình" class="icon-choice aspect-square rounded-xl bg-surface-container-low text-on-surface-variant hover:bg-surface-container hover:text-on-surface flex flex-col items-center justify-center gap-1 transition-all" onclick="selectIcon('diversity_1', this)" type="button">
<span class="material-symbols-outlined text-[24px]">diversity_1</span>
<span class="font-label-sm text-[10px] truncate max-w-full px-1">Gia đình</span>
</button>
</div>
</div>
<!-- Khối thông tin chế độ Sửa (Edit variant note & action) -->
<div class="bg-surface-container-low rounded-xl p-space-md flex flex-col gap-3">
<div class="flex items-start gap-2.5">
<span class="material-symbols-outlined text-tertiary text-[20px] shrink-0 mt-0.5">info</span>
<p class="font-body-md text-body-md text-on-surface-variant leading-relaxed">
          Hạng mục mặc định không xóa được, bạn có thể chọn ẩn (Lưu trữ) để không hiển thị trong danh sách chọn khi tạo giao dịch mới.
        </p>
</div>
<button class="w-full py-2.5 px-4 rounded-lg bg-surface-container-lowest text-tertiary hover:bg-surface-container-high active:bg-surface-dim font-label-lg text-label-lg flex items-center justify-center gap-2 shadow-sm transition-colors" id="archiveBtn" onclick="toggleArchive()" type="button">
<span class="material-symbols-outlined text-[18px]">archive</span>
<span id="archiveBtnLabel">Lưu trữ hạng mục</span>
</button>
</div>
</div>
<!-- Primary Button Full Width -->
<div class="mt-2 sticky bottom-4 z-10">
<button class="w-full h-12 bg-primary hover:bg-primary-container text-on-primary rounded-lg font-label-lg text-label-lg flex items-center justify-center gap-2 shadow-md hover:shadow-lg active:scale-[0.99] transition-all" onclick="handleSaveCategory()" type="button">
<span class="material-symbols-outlined text-[20px]">check</span>
<span>Lưu hạng mục</span>
</button>
</div>
</div>
<script>
  let currentCategory = {
    name: 'Ăn uống',
    type: 'expense',
    color: '#e65100',
    colorName: 'Cam tươi',
    icon: 'restaurant',
    isArchived: false
  };

  function updateCategoryName(val) {
    const preview = document.getElementById('previewLabel');
    if (!val || val.trim() === '') {
      preview.textContent = 'Chưa đặt tên';
      preview.classList.add('italic', 'text-outline');
    } else {
      preview.textContent = val;
      preview.classList.remove('italic', 'text-outline');
    }
  }

  function clearInput() {
    const input = document.getElementById('categoryNameInput');
    input.value = '';
    input.focus();
    updateCategoryName('');
  }

  function setCategoryType(type) {
    currentCategory.type = type;
    const btnExp = document.getElementById('tabExpense');
    const btnInc = document.getElementById('tabIncome');
    const badge = document.getElementById('previewTypeBadge');

    if (type === 'expense') {
      btnExp.className = 'flex-1 py-2.5 rounded-lg flex items-center justify-center gap-1.5 bg-surface-container-lowest text-primary shadow-sm font-label-lg text-label-lg transition-all';
      btnInc.className = 'flex-1 py-2.5 rounded-lg flex items-center justify-center gap-1.5 text-on-surface-variant font-label-lg text-label-lg hover:text-on-surface transition-all';
      badge.textContent = 'Chi tiêu';
      badge.className = 'font-label-sm text-label-sm text-error';
    } else {
      btnInc.className = 'flex-1 py-2.5 rounded-lg flex items-center justify-center gap-1.5 bg-surface-container-lowest text-primary shadow-sm font-label-lg text-label-lg transition-all';
      btnExp.className = 'flex-1 py-2.5 rounded-lg flex items-center justify-center gap-1.5 text-on-surface-variant font-label-lg text-label-lg hover:text-on-surface transition-all';
      badge.textContent = 'Thu nhập';
      badge.className = 'font-label-sm text-label-sm text-primary';
    }
  }

  function selectColor(hex, name) {
    currentCategory.color = hex;
    currentCategory.colorName = name;
    
    // Update preview color
    const previewWrap = document.getElementById('previewIconWrap');
    previewWrap.style.backgroundColor = hex;
    
    // Update color indicator text
    document.getElementById('selectedColorName').textContent = name;

    // Update checkmark state on color buttons
    document.querySelectorAll('.color-btn').forEach(btn => {
      btn.innerHTML = '';
      if (btn.getAttribute('data-color') === hex) {
        btn.innerHTML = '<span class="material-symbols-outlined text-on-primary text-[18px]">check</span>';
      }
    });
  }

  function selectIcon(iconName, element) {
    currentCategory.icon = iconName;
    
    // Update preview icon
    const previewIconEl = document.getElementById('previewIcon');
    previewIconEl.textContent = iconName;

    // Reset all icon buttons styling
    document.querySelectorAll('.icon-choice').forEach(btn => {
      btn.className = 'icon-choice aspect-square rounded-xl bg-surface-container-low text-on-surface-variant hover:bg-surface-container hover:text-on-surface flex flex-col items-center justify-center gap-1 transition-all';
      const iconSpan = btn.querySelector('.material-symbols-outlined');
      if (iconSpan) iconSpan.style.fontVariationSettings = "'FILL' 0";
    });

    // Set active state on clicked icon
    element.className = 'icon-choice aspect-square rounded-xl bg-secondary-container text-primary flex flex-col items-center justify-center gap-1 shadow-sm transition-all';
    const activeSpan = element.querySelector('.material-symbols-outlined');
    if (activeSpan) activeSpan.style.fontVariationSettings = "'FILL' 1";
  }

  function toggleArchive() {
    currentCategory.isArchived = !currentCategory.isArchived;
    const btn = document.getElementById('archiveBtn');
    const label = document.getElementById('archiveBtnLabel');
    const icon = btn.querySelector('.material-symbols-outlined');
    const previewCard = document.getElementById('previewCard');

    if (currentCategory.isArchived) {
      label.textContent = 'Bỏ lưu trữ (Khôi phục hiển thị)';
      icon.textContent = 'unarchive';
      btn.classList.add('text-primary');
      btn.classList.remove('text-tertiary');
      previewCard.classList.add('opacity-40');
    } else {
      label.textContent = 'Lưu trữ hạng mục';
      icon.textContent = 'archive';
      btn.classList.remove('text-primary');
      btn.classList.add('text-tertiary');
      previewCard.classList.remove('opacity-40');
    }
  }

  function handleSaveCategory() {
    const input = document.getElementById('categoryNameInput');
    const name = input.value.trim();
    if (!name) {
      input.focus();
      input.parentElement.classList.add('bg-error-container/40');
      setTimeout(() => {
        input.parentElement.classList.remove('bg-error-container/40');
      }, 1000);
      return;
    }
    // Chuyển hướng hoặc lưu thành công
    window.history.back();
  }
</script></main></body></html>

<!-- SCR-22 Quản lý thẻ -->
<!DOCTYPE html>

<html class="h-full" lang="vi"><head><meta charset="utf-8"/><meta content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no, viewport-fit=cover" name="viewport"/><meta content="mobile_stack" name="shell-type"/><link href="https://fonts.googleapis.com" rel="preconnect"/><link crossorigin="" href="https://fonts.gstatic.com" rel="preconnect"/><link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&amp;display=swap" rel="stylesheet"/><link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:opsz,wght,FILL,GRAD@20..48,100..700,0..1,-50..200" rel="stylesheet"/>
<link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&amp;display=swap" rel="stylesheet"/><script src="https://cdn.tailwindcss.com"></script><script id="tailwind-config">tailwind.config = { darkMode: "class", theme: { extend: { "colors": { "primary": "#005c55", "inverse-on-surface": "#eff1f3", "on-surface": "#191c1e", "on-surface-variant": "#3e4947", "secondary-container": "#d8e6dc", "surface-dim": "#d8dadc", "on-secondary-fixed": "#121e18", "tertiary": "#3b5560", "secondary-fixed": "#d8e6dc", "on-error": "#ffffff", "inverse-surface": "#2d3133", "surface": "#f7f9fb", "on-primary": "#ffffff", "primary-container": "#0f766e", "on-tertiary-container": "#d2eefc", "on-background": "#191c1e", "on-primary-fixed": "#00201d", "inverse-primary": "#80d5cb", "surface-container": "#eceef0", "on-tertiary-fixed-variant": "#304a55", "surface-container-low": "#f2f4f6", "on-secondary": "#ffffff", "on-secondary-fixed-variant": "#3d4a43", "tertiary-fixed-dim": "#afcbd8", "surface-tint": "#006a63", "on-primary-container": "#a3faef", "on-tertiary": "#ffffff", "surface-variant": "#e0e3e5", "surface-container-highest": "#e0e3e5", "surface-container-lowest": "#ffffff", "tertiary-container": "#536d79", "secondary": "#54615a", "outline-variant": "#bdc9c6", "on-secondary-container": "#5a6760", "outline": "#6e7977", "surface-container-high": "#e6e8ea", "background": "#f7f9fb", "primary-fixed": "#9cf2e8", "primary-fixed-dim": "#80d5cb", "on-tertiary-fixed": "#021f29", "secondary-fixed-dim": "#bccac0", "surface-bright": "#f7f9fb", "error": "#ba1a1a", "on-error-container": "#93000a", "on-primary-fixed-variant": "#00504a", "error-container": "#ffdad6", "tertiary-fixed": "#cbe7f5" }, "borderRadius": { "DEFAULT": "0.25rem", "lg": "0.5rem", "xl": "0.75rem", "full": "9999px" }, "spacing": { "gutter": "1rem", "space-xl": "2rem", "space-lg": "1.5rem", "margin-tablet": "1.5rem", "space-sm": "0.5rem", "space-xs": "0.25rem", "space-md": "1rem", "margin": "1rem" }, "fontFamily": { "headline-md": ["Inter"], "label-lg": ["Inter"], "body-md": ["Inter"], "headline-lg": ["Inter"], "display-currency-mobile": ["Inter"], "display-currency": ["Inter"], "label-md": ["Inter"], "headline-sm": ["Inter"], "body-lg": ["Inter"], "label-sm": ["Inter"] }, "fontSize": { "headline-md": ["22px", { "lineHeight": "28px", "letterSpacing": "0em", "fontWeight": "600" }], "label-lg": ["14px", { "lineHeight": "20px", "letterSpacing": "0.02em", "fontWeight": "600" }], "body-md": ["14px", { "lineHeight": "20px", "letterSpacing": "0.01em", "fontWeight": "400" }], "headline-lg": ["28px", { "lineHeight": "36px", "letterSpacing": "-0.01em", "fontWeight": "600" }], "display-currency-mobile": ["30px", { "lineHeight": "38px", "letterSpacing": "-0.01em", "fontWeight": "700" }], "display-currency": ["36px", { "lineHeight": "44px", "letterSpacing": "-0.02em", "fontWeight": "700" }], "label-md": ["12px", { "lineHeight": "16px", "letterSpacing": "0.04em", "fontWeight": "600" }], "headline-sm": ["18px", { "lineHeight": "24px", "letterSpacing": "0em", "fontWeight": "600" }], "body-lg": ["16px", { "lineHeight": "24px", "letterSpacing": "0.01em", "fontWeight": "400" }], "label-sm": ["11px", { "lineHeight": "14px", "letterSpacing": "0.04em", "fontWeight": "500" }] } } } };</script><style>@layer base{html,body{width:100%;margin:0;padding:0;}body{overscroll-behavior-y:none;-webkit-tap-highlight-color:transparent;}.pb-safe{padding-bottom:env(safe-area-inset-bottom,0px);}.pt-safe{padding-top:env(safe-area-inset-top,0px);}main>:first-child{margin-top:0!important;}main>:last-child{margin-bottom:0!important;}}::-webkit-scrollbar{display:none;}</style><style>
    body {
      min-height: max(884px, 100dvh);
    }
  </style>
  </head><body class="bg-background text-on-surface antialiased flex flex-col min-h-full"><header class="fixed top-0 w-full z-50 pt-safe bg-surface/80 backdrop-blur-xl shadow-[0_1px_8px_rgba(0,0,0,0.04)]"><div class="h-14 px-margin flex items-center justify-between gap-space-sm"><div class="flex items-center gap-space-sm min-w-0 flex-1"><button aria-label="Quay lại" class="w-11 h-11 -ml-space-xs flex items-center justify-center rounded-full text-on-surface hover:text-primary transition-colors" onclick="window.history.back()" type="button"><span class="material-symbols-outlined text-[24px]">arrow_back</span></button><h1 class="font-headline-sm text-headline-sm text-on-surface truncate">Chi Tiet Ngan Sach</h1></div><div class="flex items-center gap-space-xs"><button aria-label="Tìm kiếm" class="w-11 h-11 flex items-center justify-center rounded-full text-on-surface-variant hover:text-on-surface transition-colors" type="button"><span class="material-symbols-outlined text-[22px]">search</span></button><button aria-label="Tùy chọn khác" class="w-11 h-11 flex items-center justify-center rounded-full text-on-surface-variant hover:text-on-surface transition-colors" type="button"><span class="material-symbols-outlined text-[22px]">more_vert</span></button><div class="w-8 h-8 rounded-full bg-primary flex items-center justify-center ml-space-xs flex-shrink-0"><span class="material-symbols-outlined text-on-primary text-[18px]">person</span></div></div></div></header><main class="flex-1 flex flex-col relative w-full pt-14 pb-safe bg-surface px-margin"><div class="flex flex-col w-full pb-24">
<!-- Search Field Container -->
<div class="pt-space-sm pb-space-md">
<div class="relative flex items-center w-full bg-surface-container-low rounded-full px-space-md py-space-xs shadow-sm">
<span class="material-symbols-outlined text-outline text-[22px] select-none mr-space-xs">search</span>
<input class="w-full bg-transparent border-0 outline-none text-on-surface placeholder:text-outline font-body-md text-body-md py-space-xs" id="tag-search-input" placeholder="Tìm kiếm thẻ phân loại..." type="text"/>
<button aria-label="Xóa tìm kiếm" class="w-9 h-9 flex items-center justify-center rounded-full text-outline-variant hover:text-on-surface opacity-0 transition-opacity" id="clear-search-btn" type="button">
<span class="material-symbols-outlined text-[18px]">cancel</span>
</button>
</div>
</div>
<!-- Quick Stat Overview Card -->
<div class="mb-space-md bg-secondary-container text-on-secondary-container rounded-xl p-space-md shadow-sm relative overflow-hidden">
<div class="flex items-center gap-space-sm relative z-10">
<div class="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary flex-shrink-0">
<span class="material-symbols-outlined text-[22px]">sell</span>
</div>
<div class="flex flex-col min-w-0">
<span class="font-label-md text-label-md uppercase tracking-wider text-secondary">Tổng quan gắn nhãn</span>
<p class="font-headline-sm text-headline-sm text-on-secondary-container mt-0.5 truncate">
          2 thẻ đang gắn cho <span class="text-primary font-bold">3 giao dịch</span>
</p>
</div>
</div>
<!-- Subtle Background Organic Geometry -->
<svg class="absolute -right-3 -bottom-5 w-24 h-24 text-primary/5 pointer-events-none" fill="currentColor" viewbox="0 0 100 100">
<circle cx="50" cy="50" r="45"></circle>
</svg>
</div>
<!-- Section Header -->
<div class="flex items-center justify-between px-space-xs mb-space-sm">
<span class="font-label-lg text-label-lg text-on-surface-variant uppercase tracking-wider">Danh sách thẻ</span>
<span class="font-label-sm text-label-sm text-secondary bg-surface-container px-2 py-0.5 rounded-full">3 thẻ khả dụng</span>
</div>
<!-- Tag List -->
<div class="flex flex-col gap-space-sm mb-space-lg" id="tag-items-list">
<!-- Tag 1 -->
<div class="tag-card group flex items-center justify-between p-space-md bg-surface-container-lowest rounded-xl shadow-sm active:scale-[0.99] transition-transform">
<div class="flex items-center gap-space-md min-w-0">
<div class="w-10 h-10 rounded-full bg-primary-fixed flex items-center justify-center text-primary flex-shrink-0">
<span class="material-symbols-outlined text-[20px]" style="font-variation-settings: 'FILL' 1;">local_offer</span>
</div>
<div class="flex flex-col min-w-0">
<div class="flex items-center gap-space-xs">
<span class="inline-flex items-center px-2 py-0.5 rounded-full bg-secondary-container text-on-secondary-fixed font-label-md text-label-md font-semibold">
              #bạn bè
            </span>
</div>
<span class="font-body-md text-body-md text-secondary mt-0.5 truncate">
            2 giao dịch liên kết
          </span>
</div>
</div>
<button aria-label="Chi tiết thẻ bạn bè" class="w-10 h-10 flex items-center justify-center rounded-full text-outline group-hover:text-primary transition-colors" type="button">
<span class="material-symbols-outlined text-[22px]">chevron_right</span>
</button>
</div>
<!-- Tag 2 -->
<div class="tag-card group flex items-center justify-between p-space-md bg-surface-container-lowest rounded-xl shadow-sm active:scale-[0.99] transition-transform">
<div class="flex items-center gap-space-md min-w-0">
<div class="w-10 h-10 rounded-full bg-tertiary-fixed flex items-center justify-center text-tertiary flex-shrink-0">
<span class="material-symbols-outlined text-[20px]" style="font-variation-settings: 'FILL' 1;">work</span>
</div>
<div class="flex flex-col min-w-0">
<div class="flex items-center gap-space-xs">
<span class="inline-flex items-center px-2 py-0.5 rounded-full bg-tertiary-fixed text-on-tertiary-fixed font-label-md text-label-md font-semibold">
              #đi làm
            </span>
</div>
<span class="font-body-md text-body-md text-secondary mt-0.5 truncate">
            1 giao dịch liên kết
          </span>
</div>
</div>
<button aria-label="Chi tiết thẻ đi làm" class="w-10 h-10 flex items-center justify-center rounded-full text-outline group-hover:text-primary transition-colors" type="button">
<span class="material-symbols-outlined text-[22px]">chevron_right</span>
</button>
</div>
<!-- Tag 3 -->
<div class="tag-card group flex items-center justify-between p-space-md bg-surface-container-lowest rounded-xl shadow-sm active:scale-[0.99] transition-transform">
<div class="flex items-center gap-space-md min-w-0">
<div class="w-10 h-10 rounded-full bg-surface-container-high flex items-center justify-center text-secondary flex-shrink-0">
<span class="material-symbols-outlined text-[20px]">beach_access</span>
</div>
<div class="flex flex-col min-w-0">
<div class="flex items-center gap-space-xs">
<span class="inline-flex items-center px-2 py-0.5 rounded-full bg-surface-container-high text-on-surface-variant font-label-md text-label-md font-semibold">
              #du lịch hè
            </span>
<span class="inline-flex items-center px-1.5 py-0.2 bg-primary-fixed-dim/40 text-primary font-label-sm text-label-sm rounded">
              Mới tạo
            </span>
</div>
<span class="font-body-md text-body-md text-secondary mt-0.5 truncate">
            0 giao dịch
          </span>
</div>
</div>
<button aria-label="Chi tiết thẻ du lịch hè" class="w-10 h-10 flex items-center justify-center rounded-full text-outline group-hover:text-primary transition-colors" type="button">
<span class="material-symbols-outlined text-[22px]">chevron_right</span>
</button>
</div>
</div>
<!-- Decorative Separation Line With Micro Label -->
<div class="relative flex items-center justify-center my-space-sm">
<div class="w-full h-px bg-surface-variant"></div>
<span class="absolute bg-surface px-space-sm font-label-sm text-label-sm text-outline">Gợi ý quản lý</span>
</div>
<!-- Empty-state Preview Variant Card -->
<div class="bg-surface-container-low rounded-xl p-space-lg shadow-sm text-center flex flex-col items-center justify-center relative overflow-hidden my-space-xs">
<!-- Playful Vector Tag Illustration -->
<div class="w-16 h-16 rounded-full bg-secondary-container/60 flex items-center justify-center mb-space-sm shadow-sm relative">
<svg class="w-9 h-9 text-primary transform -rotate-12 transition-transform hover:rotate-0" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8" viewbox="0 0 24 24">
<path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z"></path>
<line x1="7" x2="7.01" y1="7" y2="7"></line>
<circle cx="15" cy="15" fill="currentColor" r="1.5"></circle>
</svg>
<span class="absolute -top-1 -right-1 w-4 h-4 bg-primary rounded-full flex items-center justify-center text-on-primary text-[10px] font-bold">
        +
      </span>
</div>
<h3 class="font-headline-sm text-headline-sm text-on-surface mb-1">
      Chưa có thẻ nào được gắn nhãn?
    </h3>
<p class="font-body-md text-body-md text-on-surface-variant max-w-xs mb-space-md">
      Thêm thẻ ngay để phân loại chi phí theo sự kiện, chuyến đi hoặc dự án cá nhân một cách minh bạch.
    </p>
<!-- Contextual Tip Action Pill -->
<div class="inline-flex items-center gap-space-xs px-space-md py-1.5 rounded-full bg-surface-container-lowest text-primary shadow-sm font-label-md text-label-md cursor-pointer hover:bg-secondary-container transition-colors">
<span class="material-symbols-outlined text-[16px]">lightbulb</span>
<span>Ví dụ: #sinh nhật, #sửa nhà, #cưới</span>
</div>
</div>
<!-- Floating Action Button (FAB) -->
<div class="fixed bottom-6 right-margin z-40">
<button aria-label="Thêm thẻ mới" class="flex items-center gap-space-xs h-14 pl-space-md pr-space-lg rounded-full bg-primary text-on-primary shadow-xl hover:bg-primary-container active:scale-95 transition-all" id="add-tag-fab" type="button">
<span class="material-symbols-outlined text-[24px]">add</span>
<span class="font-label-lg text-label-lg tracking-wide font-medium">Thêm thẻ mới</span>
</button>
</div>
</div>
<script>
  (function() {
    const searchInput = document.getElementById('tag-search-input');
    const clearBtn = document.getElementById('clear-search-btn');
    const tagCards = document.querySelectorAll('.tag-card');

    if (searchInput && clearBtn) {
      searchInput.addEventListener('input', function(e) {
        const query = e.target.value.toLowerCase().trim();
        if (query.length > 0) {
          clearBtn.classList.remove('opacity-0');
          clearBtn.classList.add('opacity-100');
        } else {
          clearBtn.classList.add('opacity-0');
          clearBtn.classList.remove('opacity-100');
        }

        tagCards.forEach(card => {
          const text = card.textContent.toLowerCase();
          if (text.includes(query)) {
            card.style.display = 'flex';
          } else {
            card.style.display = 'none';
          }
        });
      });

      clearBtn.addEventListener('click', function() {
        searchInput.value = '';
        searchInput.focus();
        clearBtn.classList.add('opacity-0');
        clearBtn.classList.remove('opacity-100');
        tagCards.forEach(card => card.style.display = 'flex');
      });
    }
  })();
</script></main></body></html>

<!-- SCR-61 Thêm/Sửa định kỳ -->
<!DOCTYPE html>

<html class="h-full" lang="vi"><head><meta charset="utf-8"/><meta content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no, viewport-fit=cover" name="viewport"/><meta content="mobile_stack" name="shell-type"/><link href="https://fonts.googleapis.com" rel="preconnect"/><link crossorigin="" href="https://fonts.gstatic.com" rel="preconnect"/><link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&amp;display=swap" rel="stylesheet"/><link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:opsz,wght,FILL,GRAD@20..48,100..700,0..1,-50..200" rel="stylesheet"/>
<link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&amp;display=swap" rel="stylesheet"/><script src="https://cdn.tailwindcss.com"></script><script id="tailwind-config">tailwind.config = { darkMode: "class", theme: { extend: { "colors": { "primary": "#005c55", "inverse-on-surface": "#eff1f3", "on-surface": "#191c1e", "on-surface-variant": "#3e4947", "secondary-container": "#d8e6dc", "surface-dim": "#d8dadc", "on-secondary-fixed": "#121e18", "tertiary": "#3b5560", "secondary-fixed": "#d8e6dc", "on-error": "#ffffff", "inverse-surface": "#2d3133", "surface": "#f7f9fb", "on-primary": "#ffffff", "primary-container": "#0f766e", "on-tertiary-container": "#d2eefc", "on-background": "#191c1e", "on-primary-fixed": "#00201d", "inverse-primary": "#80d5cb", "surface-container": "#eceef0", "on-tertiary-fixed-variant": "#304a55", "surface-container-low": "#f2f4f6", "on-secondary": "#ffffff", "on-secondary-fixed-variant": "#3d4a43", "tertiary-fixed-dim": "#afcbd8", "surface-tint": "#006a63", "on-primary-container": "#a3faef", "on-tertiary": "#ffffff", "surface-variant": "#e0e3e5", "surface-container-highest": "#e0e3e5", "surface-container-lowest": "#ffffff", "tertiary-container": "#536d79", "secondary": "#54615a", "outline-variant": "#bdc9c6", "on-secondary-container": "#5a6760", "outline": "#6e7977", "surface-container-high": "#e6e8ea", "background": "#f7f9fb", "primary-fixed": "#9cf2e8", "primary-fixed-dim": "#80d5cb", "on-tertiary-fixed": "#021f29", "secondary-fixed-dim": "#bccac0", "surface-bright": "#f7f9fb", "error": "#ba1a1a", "on-error-container": "#93000a", "on-primary-fixed-variant": "#00504a", "error-container": "#ffdad6", "tertiary-fixed": "#cbe7f5" }, "borderRadius": { "DEFAULT": "0.25rem", "lg": "0.5rem", "xl": "0.75rem", "full": "9999px" }, "spacing": { "gutter": "1rem", "space-xl": "2rem", "space-lg": "1.5rem", "margin-tablet": "1.5rem", "space-sm": "0.5rem", "space-xs": "0.25rem", "space-md": "1rem", "margin": "1rem" }, "fontFamily": { "headline-md": ["Inter"], "label-lg": ["Inter"], "body-md": ["Inter"], "headline-lg": ["Inter"], "display-currency-mobile": ["Inter"], "display-currency": ["Inter"], "label-md": ["Inter"], "headline-sm": ["Inter"], "body-lg": ["Inter"], "label-sm": ["Inter"] }, "fontSize": { "headline-md": ["22px", { "lineHeight": "28px", "letterSpacing": "0em", "fontWeight": "600" }], "label-lg": ["14px", { "lineHeight": "20px", "letterSpacing": "0.02em", "fontWeight": "600" }], "body-md": ["14px", { "lineHeight": "20px", "letterSpacing": "0.01em", "fontWeight": "400" }], "headline-lg": ["28px", { "lineHeight": "36px", "letterSpacing": "-0.01em", "fontWeight": "600" }], "display-currency-mobile": ["30px", { "lineHeight": "38px", "letterSpacing": "-0.01em", "fontWeight": "700" }], "display-currency": ["36px", { "lineHeight": "44px", "letterSpacing": "-0.02em", "fontWeight": "700" }], "label-md": ["12px", { "lineHeight": "16px", "letterSpacing": "0.04em", "fontWeight": "600" }], "headline-sm": ["18px", { "lineHeight": "24px", "letterSpacing": "0em", "fontWeight": "600" }], "body-lg": ["16px", { "lineHeight": "24px", "letterSpacing": "0.01em", "fontWeight": "400" }], "label-sm": ["11px", { "lineHeight": "14px", "letterSpacing": "0.04em", "fontWeight": "500" }] } } } };</script><style>@layer base{html,body{width:100%;margin:0;padding:0;}body{overscroll-behavior-y:none;-webkit-tap-highlight-color:transparent;}.pb-safe{padding-bottom:env(safe-area-inset-bottom,0px);}.pt-safe{padding-top:env(safe-area-inset-top,0px);}main>:first-child{margin-top:0!important;}main>:last-child{margin-bottom:0!important;}}::-webkit-scrollbar{display:none;}</style><style>
    body {
      min-height: max(884px, 100dvh);
    }
  </style>
  </head><body class="bg-background text-on-surface antialiased flex flex-col min-h-full"><header class="fixed top-0 w-full z-50 pt-safe bg-surface/80 backdrop-blur-xl shadow-[0_1px_8px_rgba(0,0,0,0.04)]"><div class="h-14 px-margin flex items-center justify-between gap-space-sm"><div class="flex items-center gap-space-sm min-w-0 flex-1"><button aria-label="Quay lại" class="w-11 h-11 -ml-space-xs flex items-center justify-center rounded-full text-on-surface hover:text-primary transition-colors" onclick="window.history.back()" type="button"><span class="material-symbols-outlined text-[24px]">arrow_back</span></button><h1 class="font-headline-sm text-headline-sm text-on-surface truncate">Thiet Lap Ngan Sach</h1></div><div class="flex items-center gap-space-xs"><button aria-label="Tìm kiếm" class="w-11 h-11 flex items-center justify-center rounded-full text-on-surface-variant hover:text-on-surface transition-colors" type="button"><span class="material-symbols-outlined text-[22px]">search</span></button><button aria-label="Tùy chọn khác" class="w-11 h-11 flex items-center justify-center rounded-full text-on-surface-variant hover:text-on-surface transition-colors" type="button"><span class="material-symbols-outlined text-[22px]">more_vert</span></button><div class="w-8 h-8 rounded-full bg-primary flex items-center justify-center ml-space-xs flex-shrink-0"><span class="material-symbols-outlined text-on-primary text-[18px]">person</span></div></div></div></header><main class="flex-1 flex flex-col relative w-full pt-14 pb-safe bg-surface px-margin"><div class="flex flex-col w-full pb-space-xl">
<!-- Subtle Ambient Glow Element -->
<div class="relative w-full overflow-hidden rounded-2xl bg-surface-container-lowest p-space-md shadow-sm mb-space-md">
<div class="absolute -right-12 -top-12 w-36 h-36 bg-primary-fixed/30 rounded-full blur-2xl pointer-events-none"></div>
<div class="absolute -left-10 -bottom-10 w-28 h-28 bg-secondary-container/40 rounded-full blur-xl pointer-events-none"></div>
<!-- Segmented Control: Chi tiêu / Thu nhập -->
<div class="relative z-10 grid grid-cols-2 p-1 bg-surface-container rounded-xl gap-1">
<button class="h-11 flex items-center justify-center gap-space-xs rounded-lg bg-surface-container-lowest text-primary shadow-sm font-label-lg text-label-lg transition-all" id="tab-expense" type="button">
<span class="material-symbols-outlined text-[18px]">trending_down</span>
<span>Chi tiêu</span>
</button>
<button class="h-11 flex items-center justify-center gap-space-xs rounded-lg text-on-surface-variant font-label-lg text-label-lg transition-all hover:text-on-surface" id="tab-income" type="button">
<span class="material-symbols-outlined text-[18px]">trending_up</span>
<span>Thu nhập</span>
</button>
</div>
<!-- Transaction Name Input -->
<div class="relative z-10 mt-space-md">
<label class="block font-label-md text-label-md text-on-surface-variant mb-space-xs" for="recurring-title">Tên giao dịch</label>
<div class="flex items-center px-space-md h-14 bg-surface-container-low rounded-xl">
<span class="material-symbols-outlined text-outline text-[20px] mr-space-sm">edit_note</span>
<input class="w-full bg-transparent border-0 focus:outline-none font-body-lg text-body-lg text-on-surface placeholder:text-outline" id="recurring-title" placeholder="Nhập tên khoản chi..." type="text" value="Tiền nhà"/>
</div>
</div>
<!-- Hero Amount Display with Inline Stepper/Edit -->
<div class="relative z-10 mt-space-md p-space-md bg-surface-container-low rounded-2xl flex flex-col items-center justify-center">
<span class="font-label-md text-label-md text-on-surface-variant uppercase tracking-wider mb-space-xs">Số tiền định kỳ</span>
<div class="flex items-baseline justify-center gap-space-xs">
<input class="w-48 bg-transparent text-center font-display-currency-mobile text-display-currency-mobile text-primary focus:outline-none font-bold" id="amount-input" type="text" value="3.000.000"/>
<span class="font-headline-md text-headline-md text-primary">₫</span>
</div>
<div class="mt-space-xs flex items-center gap-1.5 px-space-sm py-1 rounded-full bg-surface-container text-on-surface-variant font-label-sm text-label-sm">
<span class="material-symbols-outlined text-[14px] text-primary">verified</span>
<span>Khoản cố định hàng tháng</span>
</div>
</div>
</div>
<!-- Classification Block (Bento-style selectors) -->
<div class="grid grid-cols-2 gap-space-sm mb-space-md">
<!-- Category Picker -->
<button class="group flex flex-col items-start p-space-md rounded-2xl bg-surface-container-lowest shadow-sm text-left transition-transform active:scale-[0.98]" type="button">
<div class="flex items-center justify-between w-full mb-space-sm">
<span class="font-label-md text-label-md text-on-surface-variant">Hạng mục</span>
<span class="material-symbols-outlined text-[18px] text-outline group-hover:text-primary transition-colors">expand_more</span>
</div>
<div class="flex items-center gap-space-xs w-full">
<div class="w-10 h-10 rounded-full bg-secondary-container flex items-center justify-center text-primary flex-shrink-0">
<span class="material-symbols-outlined text-[20px]" style="font-variation-settings: 'FILL' 1;">cottage</span>
</div>
<div class="min-w-0 flex-1">
<div class="font-label-lg text-label-lg text-on-surface truncate">Nhà ở</div>
<div class="font-label-sm text-label-sm text-on-surface-variant truncate">Sinh hoạt phí</div>
</div>
</div>
</button>
<!-- Wallet / Source Picker -->
<button class="group flex flex-col items-start p-space-md rounded-2xl bg-surface-container-lowest shadow-sm text-left transition-transform active:scale-[0.98]" type="button">
<div class="flex items-center justify-between w-full mb-space-sm">
<span class="font-label-md text-label-md text-on-surface-variant">Ví trích tiền</span>
<span class="material-symbols-outlined text-[18px] text-outline group-hover:text-primary transition-colors">expand_more</span>
</div>
<div class="flex items-center gap-space-xs w-full">
<div class="w-10 h-10 rounded-full bg-primary-container/15 flex items-center justify-center text-primary-container flex-shrink-0">
<span class="material-symbols-outlined text-[20px]" style="font-variation-settings: 'FILL' 1;">account_balance</span>
</div>
<div class="min-w-0 flex-1">
<div class="font-label-lg text-label-lg text-on-surface truncate">Vietcombank</div>
<div class="font-label-sm text-label-sm text-on-surface-variant truncate">Số dư: 45.2M ₫</div>
</div>
</div>
</button>
</div>
<!-- Repetition Setup (Chu kỳ lặp lại) -->
<div class="rounded-2xl bg-surface-container-lowest p-space-md shadow-sm mb-space-md">
<div class="flex items-center justify-between mb-space-sm">
<div class="flex items-center gap-space-xs">
<span class="material-symbols-outlined text-primary text-[20px]">update</span>
<span class="font-headline-sm text-headline-sm text-on-surface">Chu kỳ lặp lại</span>
</div>
<span class="font-label-sm text-label-sm px-2 py-0.5 rounded-full bg-primary-fixed text-on-primary-fixed">Tự động hoá</span>
</div>
<!-- Frequency Segments -->
<div class="grid grid-cols-3 p-1 bg-surface-container-low rounded-xl gap-1 mb-space-md">
<button class="freq-btn py-2 text-center rounded-lg text-on-surface-variant font-label-md text-label-md transition-all" type="button">
        Hàng tuần
      </button>
<button class="freq-btn py-2 text-center rounded-lg bg-surface-container-lowest text-primary shadow-sm font-label-lg text-label-lg transition-all" type="button">
        Hàng tháng
      </button>
<button class="freq-btn py-2 text-center rounded-lg text-on-surface-variant font-label-md text-label-md transition-all" type="button">
        Hàng năm
      </button>
</div>
<!-- Start Date Picker Tile -->
<div class="flex items-center justify-between p-space-sm bg-surface-container-low rounded-xl mb-space-sm">
<div class="flex items-center gap-space-sm">
<div class="w-9 h-9 rounded-lg bg-surface-container flex items-center justify-center text-on-surface-variant">
<span class="material-symbols-outlined text-[18px]">calendar_today</span>
</div>
<div>
<div class="font-label-sm text-label-sm text-on-surface-variant">Ngày bắt đầu</div>
<div class="font-label-lg text-label-lg text-on-surface">28/11/2026</div>
</div>
</div>
<button class="h-9 px-space-sm rounded-lg bg-surface-container hover:bg-surface-container-high text-primary font-label-md text-label-md flex items-center gap-1 transition-colors" type="button">
<span>Chọn lại</span>
<span class="material-symbols-outlined text-[16px]">edit_calendar</span>
</button>
</div>
<!-- Infinite Duration Toggle -->
<div class="flex items-center justify-between p-space-sm bg-surface-container-low rounded-xl">
<div class="flex items-center gap-space-sm">
<div class="w-9 h-9 rounded-lg bg-secondary-container/60 flex items-center justify-center text-primary">
<span class="material-symbols-outlined text-[20px]">all_inclusive</span>
</div>
<div>
<div class="font-label-lg text-label-lg text-on-surface">Không có ngày kết thúc</div>
<div class="font-label-sm text-label-sm text-on-surface-variant">Lặp vô hạn cho tới khi bạn dừng</div>
</div>
</div>
<!-- Modern Switch -->
<label class="relative inline-flex items-center cursor-pointer">
<input checked="" class="sr-only peer" id="infinite-toggle" type="checkbox"/>
<div class="w-12 h-7 bg-surface-container peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-surface-container-lowest after:rounded-full after:h-6 after:w-6 after:transition-all peer-checked:bg-primary"></div>
</label>
</div>
</div>
<!-- Logging & Reminder Modes -->
<div class="rounded-2xl bg-surface-container-lowest p-space-md shadow-sm mb-space-lg">
<div class="flex items-center justify-between mb-space-sm">
<div class="flex items-center gap-space-xs">
<span class="material-symbols-outlined text-primary text-[20px]">notifications_active</span>
<span class="font-headline-sm text-headline-sm text-on-surface">Ghi sổ &amp; Nhắc nhở</span>
</div>
</div>
<!-- Mode Selector Segments -->
<div class="grid grid-cols-2 p-1 bg-surface-container-low rounded-xl gap-1 mb-space-md">
<button class="py-2.5 px-space-xs flex items-center justify-center gap-1 rounded-lg text-on-surface-variant font-label-md text-label-md transition-all" id="btn-auto" type="button">
<span class="material-symbols-outlined text-[16px]">bolt</span>
<span>Tự động ghi sổ</span>
</button>
<button class="py-2.5 px-space-xs flex items-center justify-center gap-1 rounded-lg bg-surface-container-lowest text-primary shadow-sm font-label-lg text-label-lg transition-all" id="btn-remind" type="button">
<span class="material-symbols-outlined text-[16px]" style="font-variation-settings: 'FILL' 1;">alarm</span>
<span>Nhắc tôi trước</span>
</button>
</div>
<!-- Active Reminder Parameters -->
<div class="p-space-sm bg-surface-container-low rounded-xl flex flex-col gap-space-xs">
<div class="flex items-center justify-between">
<div class="flex items-center gap-space-sm">
<div class="w-9 h-9 rounded-lg bg-surface-container flex items-center justify-center text-primary">
<span class="material-symbols-outlined text-[18px]">schedule</span>
</div>
<div>
<div class="font-label-lg text-label-lg text-on-surface">Nhắc trước 2 ngày</div>
<div class="font-label-sm text-label-sm text-on-surface-variant">Lúc 09:00 sáng hàng tháng</div>
</div>
</div>
<button class="h-9 px-space-sm rounded-lg bg-surface-container text-primary font-label-md text-label-md hover:bg-surface-container-high transition-colors" type="button">
          Đổi giờ
        </button>
</div>
<!-- Humanized Reminder Note -->
<div class="mt-space-xs pt-space-xs flex items-center gap-1.5 text-on-surface-variant font-label-sm text-label-sm">
<span class="material-symbols-outlined text-[15px] text-primary">info</span>
<span>Hệ thống sẽ gửi thông báo vào 26 hàng tháng để bạn kiểm tra ví.</span>
</div>
</div>
</div>
<!-- Primary Action Footer Button -->
<div class="w-full">
<button class="w-full h-12 rounded-xl bg-primary text-on-primary font-label-lg text-label-lg flex items-center justify-center gap-space-xs shadow-md hover:bg-primary-container active:scale-[0.99] transition-all" id="save-btn" type="button">
<span class="material-symbols-outlined text-[20px]">check_circle</span>
<span>Lưu giao dịch định kỳ</span>
</button>
</div>
</div>
<script>
  // Simple client-side micro-interactions
  const tabExpense = document.getElementById('tab-expense');
  const tabIncome = document.getElementById('tab-income');
  const btnAuto = document.getElementById('btn-auto');
  const btnRemind = document.getElementById('btn-remind');
  const saveBtn = document.getElementById('save-btn');

  // Toggle Type
  tabExpense.addEventListener('click', () => {
    tabExpense.className = "h-11 flex items-center justify-center gap-space-xs rounded-lg bg-surface-container-lowest text-primary shadow-sm font-label-lg text-label-lg transition-all";
    tabIncome.className = "h-11 flex items-center justify-center gap-space-xs rounded-lg text-on-surface-variant font-label-lg text-label-lg transition-all hover:text-on-surface";
  });

  tabIncome.addEventListener('click', () => {
    tabIncome.className = "h-11 flex items-center justify-center gap-space-xs rounded-lg bg-surface-container-lowest text-primary shadow-sm font-label-lg text-label-lg transition-all";
    tabExpense.className = "h-11 flex items-center justify-center gap-space-xs rounded-lg text-on-surface-variant font-label-lg text-label-lg transition-all hover:text-on-surface";
  });

  // Toggle Reminder Mode
  btnAuto.addEventListener('click', () => {
    btnAuto.className = "py-2.5 px-space-xs flex items-center justify-center gap-1 rounded-lg bg-surface-container-lowest text-primary shadow-sm font-label-lg text-label-lg transition-all";
    btnRemind.className = "py-2.5 px-space-xs flex items-center justify-center gap-1 rounded-lg text-on-surface-variant font-label-md text-label-md transition-all";
  });

  btnRemind.addEventListener('click', () => {
    btnRemind.className = "py-2.5 px-space-xs flex items-center justify-center gap-1 rounded-lg bg-surface-container-lowest text-primary shadow-sm font-label-lg text-label-lg transition-all";
    btnAuto.className = "py-2.5 px-space-xs flex items-center justify-center gap-1 rounded-lg text-on-surface-variant font-label-md text-label-md transition-all";
  });

  // Frequency switchers
  const freqBtns = document.querySelectorAll('.freq-btn');
  freqBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      freqBtns.forEach(b => {
        b.className = "freq-btn py-2 text-center rounded-lg text-on-surface-variant font-label-md text-label-md transition-all";
      });
      btn.className = "freq-btn py-2 text-center rounded-lg bg-surface-container-lowest text-primary shadow-sm font-label-lg text-label-lg transition-all";
    });
  });

  // Save animation state
  saveBtn.addEventListener('click', () => {
    saveBtn.innerHTML = '<span class="material-symbols-outlined text-[20px] animate-spin">progress_activity</span><span>Đang lưu...</span>';
    setTimeout(() => {
      saveBtn.innerHTML = '<span class="material-symbols-outlined text-[20px]">done</span><span>Đã lưu thành công!</span>';
      saveBtn.classList.replace('bg-primary', 'bg-primary-container');
    }, 600);
  });
</script></main></body></html>

<!-- SCR-71 Thêm/Sửa mục tiêu -->
<!DOCTYPE html>

<html class="h-full" lang="vi"><head><meta charset="utf-8"/><meta content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no, viewport-fit=cover" name="viewport"/><meta content="mobile_stack" name="shell-type"/><link href="https://fonts.googleapis.com" rel="preconnect"/><link crossorigin="" href="https://fonts.gstatic.com" rel="preconnect"/><link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&amp;display=swap" rel="stylesheet"/><link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:opsz,wght,FILL,GRAD@20..48,100..700,0..1,-50..200" rel="stylesheet"/>
<link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&amp;display=swap" rel="stylesheet"/><script src="https://cdn.tailwindcss.com"></script><script id="tailwind-config">tailwind.config = { darkMode: "class", theme: { extend: { "colors": { "primary": "#005c55", "inverse-on-surface": "#eff1f3", "on-surface": "#191c1e", "on-surface-variant": "#3e4947", "secondary-container": "#d8e6dc", "surface-dim": "#d8dadc", "on-secondary-fixed": "#121e18", "tertiary": "#3b5560", "secondary-fixed": "#d8e6dc", "on-error": "#ffffff", "inverse-surface": "#2d3133", "surface": "#f7f9fb", "on-primary": "#ffffff", "primary-container": "#0f766e", "on-tertiary-container": "#d2eefc", "on-background": "#191c1e", "on-primary-fixed": "#00201d", "inverse-primary": "#80d5cb", "surface-container": "#eceef0", "on-tertiary-fixed-variant": "#304a55", "surface-container-low": "#f2f4f6", "on-secondary": "#ffffff", "on-secondary-fixed-variant": "#3d4a43", "tertiary-fixed-dim": "#afcbd8", "surface-tint": "#006a63", "on-primary-container": "#a3faef", "on-tertiary": "#ffffff", "surface-variant": "#e0e3e5", "surface-container-highest": "#e0e3e5", "surface-container-lowest": "#ffffff", "tertiary-container": "#536d79", "secondary": "#54615a", "outline-variant": "#bdc9c6", "on-secondary-container": "#5a6760", "outline": "#6e7977", "surface-container-high": "#e6e8ea", "background": "#f7f9fb", "primary-fixed": "#9cf2e8", "primary-fixed-dim": "#80d5cb", "on-tertiary-fixed": "#021f29", "secondary-fixed-dim": "#bccac0", "surface-bright": "#f7f9fb", "error": "#ba1a1a", "on-error-container": "#93000a", "on-primary-fixed-variant": "#00504a", "error-container": "#ffdad6", "tertiary-fixed": "#cbe7f5" }, "borderRadius": { "DEFAULT": "0.25rem", "lg": "0.5rem", "xl": "0.75rem", "full": "9999px" }, "spacing": { "gutter": "1rem", "space-xl": "2rem", "space-lg": "1.5rem", "margin-tablet": "1.5rem", "space-sm": "0.5rem", "space-xs": "0.25rem", "space-md": "1rem", "margin": "1rem" }, "fontFamily": { "headline-md": ["Inter"], "label-lg": ["Inter"], "body-md": ["Inter"], "headline-lg": ["Inter"], "display-currency-mobile": ["Inter"], "display-currency": ["Inter"], "label-md": ["Inter"], "headline-sm": ["Inter"], "body-lg": ["Inter"], "label-sm": ["Inter"] }, "fontSize": { "headline-md": ["22px", { "lineHeight": "28px", "letterSpacing": "0em", "fontWeight": "600" }], "label-lg": ["14px", { "lineHeight": "20px", "letterSpacing": "0.02em", "fontWeight": "600" }], "body-md": ["14px", { "lineHeight": "20px", "letterSpacing": "0.01em", "fontWeight": "400" }], "headline-lg": ["28px", { "lineHeight": "36px", "letterSpacing": "-0.01em", "fontWeight": "600" }], "display-currency-mobile": ["30px", { "lineHeight": "38px", "letterSpacing": "-0.01em", "fontWeight": "700" }], "display-currency": ["36px", { "lineHeight": "44px", "letterSpacing": "-0.02em", "fontWeight": "700" }], "label-md": ["12px", { "lineHeight": "16px", "letterSpacing": "0.04em", "fontWeight": "600" }], "headline-sm": ["18px", { "lineHeight": "24px", "letterSpacing": "0em", "fontWeight": "600" }], "body-lg": ["16px", { "lineHeight": "24px", "letterSpacing": "0.01em", "fontWeight": "400" }], "label-sm": ["11px", { "lineHeight": "14px", "letterSpacing": "0.04em", "fontWeight": "500" }] } } } };</script><style>@layer base{html,body{width:100%;margin:0;padding:0;}body{overscroll-behavior-y:none;-webkit-tap-highlight-color:transparent;}.pb-safe{padding-bottom:env(safe-area-inset-bottom,0px);}.pt-safe{padding-top:env(safe-area-inset-top,0px);}main>:first-child{margin-top:0!important;}main>:last-child{margin-bottom:0!important;}}::-webkit-scrollbar{display:none;}</style><style>
    body {
      min-height: max(884px, 100dvh);
    }
  </style>
  </head><body class="bg-background text-on-surface antialiased flex flex-col min-h-full"><header class="fixed top-0 w-full z-50 pt-safe bg-surface/80 backdrop-blur-xl shadow-[0_1px_8px_rgba(0,0,0,0.04)]"><div class="h-14 px-margin flex items-center justify-between gap-space-sm"><div class="flex items-center gap-space-sm min-w-0 flex-1"><button aria-label="Quay lại" class="w-11 h-11 -ml-space-xs flex items-center justify-center rounded-full text-on-surface hover:text-primary transition-colors" onclick="window.history.back()" type="button"><span class="material-symbols-outlined text-[24px]">arrow_back</span></button><h1 class="font-headline-sm text-headline-sm text-on-surface truncate">Quan Ly Vi</h1></div><div class="flex items-center gap-space-xs"><button aria-label="Tìm kiếm" class="w-11 h-11 flex items-center justify-center rounded-full text-on-surface-variant hover:text-on-surface transition-colors" type="button"><span class="material-symbols-outlined text-[22px]">search</span></button><button aria-label="Tùy chọn khác" class="w-11 h-11 flex items-center justify-center rounded-full text-on-surface-variant hover:text-on-surface transition-colors" type="button"><span class="material-symbols-outlined text-[22px]">more_vert</span></button><div class="w-8 h-8 rounded-full bg-primary flex items-center justify-center ml-space-xs flex-shrink-0"><span class="material-symbols-outlined text-on-primary text-[18px]">person</span></div></div></div></header><main class="flex-1 flex flex-col relative w-full pt-14 pb-safe bg-surface px-margin"><div class="flex flex-col w-full pb-8 space-y-space-md">
<!-- Subtle Hero / Context Framing -->
<div class="relative overflow-hidden rounded-xl bg-gradient-to-br from-primary/10 via-secondary-container/40 to-surface-container-low p-space-md flex items-center justify-between shadow-sm">
<div class="space-y-0.5 z-10">
<div class="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-primary/15 text-primary">
<span class="material-symbols-outlined text-[14px]">savings</span>
<span class="font-label-sm text-label-sm font-semibold">Tích lũy chủ động</span>
</div>
<p class="font-headline-sm text-headline-sm text-on-surface">Mục tiêu tài chính mới</p>
<p class="font-body-md text-body-md text-on-surface-variant">Biến kế hoạch thành hiện thực từng ngày</p>
</div>
<div class="relative w-16 h-16 rounded-full bg-primary-fixed flex items-center justify-center text-primary shadow-sm flex-shrink-0">
<span class="material-symbols-outlined text-[32px]">flag_circle</span>
<div class="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-secondary flex items-center justify-center text-on-secondary text-[10px] font-bold">
        ✓
      </div>
</div>
</div>
<!-- Main Configuration Form Card -->
<div class="rounded-xl bg-surface-container-lowest p-space-md shadow-sm space-y-space-md">
<!-- Mục tiêu name field -->
<div class="space-y-1.5">
<label class="font-label-md text-label-md text-on-surface-variant flex items-center gap-1" for="goal-name">
<span>Tên mục tiêu</span>
<span class="text-error">*</span>
</label>
<div class="relative flex items-center bg-surface-container-low rounded-lg px-3 py-3 focus-within:bg-surface-container-lowest focus-within:shadow-sm transition-all">
<span class="material-symbols-outlined text-primary text-[20px] mr-2">edit_note</span>
<input class="w-full bg-transparent font-headline-sm text-headline-sm text-on-surface focus:outline-none placeholder:text-outline-variant" id="goal-name" placeholder="Nhập tên mục tiêu (ví dụ: Mua xe, Du lịch...)" type="text" value="Mua laptop"/>
<button aria-label="Xóa" class="w-8 h-8 flex items-center justify-center text-on-surface-variant hover:text-on-surface rounded-full" type="button">
<span class="material-symbols-outlined text-[18px]">cancel</span>
</button>
</div>
</div>
<!-- Số tiền cần tích lũy Display Input -->
<div class="space-y-1.5">
<div class="flex items-center justify-between">
<label class="font-label-md text-label-md text-on-surface-variant flex items-center gap-1" for="target-amount">
<span>Số tiền cần tích lũy</span>
<span class="text-error">*</span>
</label>
<span class="font-label-sm text-label-sm text-primary font-medium">Việt Nam Đồng (VND)</span>
</div>
<div class="flex items-baseline justify-between bg-surface-container-low rounded-xl p-3.5 focus-within:bg-surface-container-lowest focus-within:shadow-sm transition-all">
<div class="flex items-baseline gap-1 min-w-0 flex-1">
<input class="w-full bg-transparent font-display-currency-mobile text-display-currency-mobile text-primary font-bold focus:outline-none tracking-tight" id="target-amount" type="text" value="30.000.000"/>
</div>
<span class="font-headline-md text-headline-md text-primary font-semibold ml-2 select-none">đ</span>
</div>
<!-- Quick amount chips -->
<div class="flex items-center gap-1.5 overflow-x-auto pt-1 no-scrollbar">
<button class="px-2.5 py-1 rounded-full bg-surface-container text-on-surface-variant font-label-sm text-label-sm hover:bg-secondary-container hover:text-primary transition-colors flex-shrink-0" type="button">
          +5.000.000 đ
        </button>
<button class="px-2.5 py-1 rounded-full bg-surface-container text-on-surface-variant font-label-sm text-label-sm hover:bg-secondary-container hover:text-primary transition-colors flex-shrink-0" type="button">
          +10.000.000 đ
        </button>
<button class="px-2.5 py-1 rounded-full bg-secondary-container text-primary font-label-sm text-label-sm font-semibold flex-shrink-0" type="button">
          Làm tròn triệu
        </button>
</div>
</div>
<!-- Biểu tượng & Màu sắc nhận diện -->
<div class="space-y-2 pt-1">
<label class="font-label-md text-label-md text-on-surface-variant">Biểu tượng &amp; Màu nhận diện</label>
<div class="flex items-center gap-space-md p-3 rounded-lg bg-surface-container-low">
<!-- Active Icon Preview -->
<div class="relative w-12 h-12 rounded-xl bg-primary text-on-primary flex items-center justify-center shadow-md flex-shrink-0">
<span class="material-symbols-outlined text-[26px]">laptop_mac</span>
<span class="absolute -bottom-1 -right-1 w-4 h-4 bg-surface-container-lowest text-primary rounded-full flex items-center justify-center text-[10px]">
<span class="material-symbols-outlined text-[10px]">palette</span>
</span>
</div>
<!-- Preset Picker Choices -->
<div class="flex-1 flex items-center justify-between gap-1 overflow-x-auto">
<!-- Item 1 (Active) -->
<button aria-label="Icon Laptop Teal" class="w-10 h-10 rounded-lg bg-primary-fixed text-primary flex items-center justify-center shadow-sm" type="button">
<span class="material-symbols-outlined text-[20px]">laptop_mac</span>
</button>
<!-- Item 2 -->
<button aria-label="Icon Điện thoại" class="w-10 h-10 rounded-lg bg-surface-container text-on-surface-variant flex items-center justify-center hover:bg-surface-variant" type="button">
<span class="material-symbols-outlined text-[20px]">smartphone</span>
</button>
<!-- Item 3 -->
<button aria-label="Icon Nhà" class="w-10 h-10 rounded-lg bg-surface-container text-on-surface-variant flex items-center justify-center hover:bg-surface-variant" type="button">
<span class="material-symbols-outlined text-[20px]">cottage</span>
</button>
<!-- Item 4 -->
<button aria-label="Icon Xe máy" class="w-10 h-10 rounded-lg bg-surface-container text-on-surface-variant flex items-center justify-center hover:bg-surface-variant" type="button">
<span class="material-symbols-outlined text-[20px]">two_wheeler</span>
</button>
<!-- More options -->
<button aria-label="Xem thêm icon" class="w-10 h-10 rounded-lg bg-surface-container text-on-surface-variant flex items-center justify-center hover:bg-surface-variant" type="button">
<span class="material-symbols-outlined text-[20px]">add</span>
</button>
</div>
</div>
</div>
</div>
<!-- Thiết lập thời gian & Chu kỳ -->
<div class="rounded-xl bg-surface-container-lowest p-space-md shadow-sm space-y-space-md">
<div class="flex items-center justify-between">
<span class="font-headline-sm text-headline-sm text-on-surface">Thời gian dự kiến</span>
<span class="px-2 py-0.5 rounded-md bg-secondary-container text-primary font-label-sm text-label-sm font-semibold">
        Kỳ hạn: 6 tháng
      </span>
</div>
<!-- Date Pickers Grid -->
<div class="grid grid-cols-2 gap-space-sm">
<!-- Ngày bắt đầu -->
<div class="bg-surface-container-low rounded-lg p-2.5 flex flex-col gap-1">
<span class="font-label-sm text-label-sm text-on-surface-variant flex items-center gap-1">
<span class="material-symbols-outlined text-[14px]">calendar_today</span>
          Ngày bắt đầu
        </span>
<span class="font-label-lg text-label-lg text-on-surface font-semibold">26/11/2026</span>
</div>
<!-- Hạn hoàn thành -->
<div class="bg-surface-container-low rounded-lg p-2.5 flex flex-col gap-1">
<span class="font-label-sm text-label-sm text-on-surface-variant flex items-center gap-1">
<span class="material-symbols-outlined text-[14px]">event_available</span>
          Hạn hoàn thành
        </span>
<span class="font-label-lg text-label-lg text-on-surface font-semibold text-primary">26/05/2027</span>
</div>
</div>
<!-- Segmented Control: Chu kỳ tích lũy -->
<div class="space-y-1.5">
<label class="font-label-md text-label-md text-on-surface-variant">Tần suất tích lũy</label>
<div class="flex p-1 bg-surface-container rounded-lg">
<button class="flex-1 py-2 text-center rounded-md font-label-md text-label-md text-on-surface-variant transition-all" id="btn-weekly" onclick="selectCadence('weekly')" type="button">
          Theo tuần
        </button>
<button class="flex-1 py-2 text-center rounded-md bg-surface-container-lowest text-primary shadow-sm font-label-md text-label-md font-semibold transition-all" id="btn-monthly" onclick="selectCadence('monthly')" type="button">
          Theo tháng
        </button>
</div>
</div>
</div>
<!-- Live Preview Calculation Card (Delight & Clarity) -->
<div class="relative overflow-hidden rounded-xl bg-gradient-to-br from-secondary-container via-surface-container-low to-primary-fixed/20 p-space-md shadow-sm space-y-2">
<div class="flex items-start justify-between">
<div class="flex items-center gap-2">
<div class="w-8 h-8 rounded-full bg-primary text-on-primary flex items-center justify-center shadow-xs">
<span class="material-symbols-outlined text-[18px]">trending_up</span>
</div>
<span class="font-label-sm text-label-sm uppercase tracking-wider text-primary font-bold">Kế hoạch đề xuất</span>
</div>
<span class="material-symbols-outlined text-primary/40 text-[20px]">auto_awesome</span>
</div>
<div class="space-y-1 pt-1">
<p class="font-headline-sm text-headline-sm text-primary font-bold" id="calc-highlight">
        Cần tiết kiệm 5.000.000 đ / tháng
      </p>
<p class="font-body-md text-body-md text-on-surface-variant leading-relaxed" id="calc-desc">
        Dựa trên thời hạn 6 tháng còn lại để đạt đúng hạn 30.000.000 đ vào ngày 26/05/2027.
      </p>
</div>
<!-- Progress Visualization Projection -->
<div class="pt-2 space-y-1">
<div class="w-full bg-surface-variant h-2 rounded-full overflow-hidden flex">
<div class="bg-primary h-full rounded-full transition-all duration-500" style="width: 16.66%;"></div>
</div>
<div class="flex justify-between items-center font-label-sm text-label-sm text-on-surface-variant pt-0.5">
<span>Tháng 1: 5.000.000 đ</span>
<span>Mục tiêu: 30.000.000 đ</span>
</div>
</div>
</div>
<!-- Tùy chọn liên kết ví nguồn -->
<div class="rounded-xl bg-surface-container-lowest p-space-md shadow-sm space-y-2">
<label class="font-label-md text-label-md text-on-surface-variant flex items-center justify-between">
<span>Nguồn tiền tự động</span>
<span class="text-primary font-label-sm text-label-sm font-medium">Thay đổi</span>
</label>
<div class="flex items-center justify-between p-3 rounded-lg bg-surface-container-low hover:bg-surface-container transition-colors cursor-pointer">
<div class="flex items-center gap-3 min-w-0">
<div class="w-10 h-10 rounded-full bg-[#005c55] text-on-primary flex items-center justify-center font-bold text-[13px] tracking-tight">
          VCB
        </div>
<div class="min-w-0">
<p class="font-label-lg text-label-lg text-on-surface font-semibold truncate">Trích từ ví ưu tiên: Vietcombank</p>
<p class="font-label-sm text-label-sm text-on-surface-variant">Số dư khả dụng: 42.500.000 đ</p>
</div>
</div>
<span class="material-symbols-outlined text-on-surface-variant text-[20px]">chevron_right</span>
</div>
</div>
<!-- Primary Action Container -->
<div class="pt-2">
<button class="w-full h-12 bg-primary hover:bg-primary-container text-on-primary rounded-lg font-label-lg text-label-lg font-semibold flex items-center justify-center gap-2 shadow-sm active:scale-[0.99] transition-transform" onclick="handleSaveGoal()" type="button">
<span class="material-symbols-outlined text-[20px]">add_task</span>
<span>Tạo mục tiêu tiết kiệm</span>
</button>
<p class="text-center font-label-sm text-label-sm text-on-surface-variant mt-2">
      Bạn có thể linh hoạt điều chỉnh tiến độ và số tiền nạp bất cứ lúc nào.
    </p>
</div>
</div>
<script>
  function selectCadence(cadence) {
    const btnWeekly = document.getElementById('btn-weekly');
    const btnMonthly = document.getElementById('btn-monthly');
    const calcHighlight = document.getElementById('calc-highlight');
    const calcDesc = document.getElementById('calc-desc');

    if (cadence === 'weekly') {
      btnWeekly.className = 'flex-1 py-2 text-center rounded-md bg-surface-container-lowest text-primary shadow-sm font-label-md text-label-md font-semibold transition-all';
      btnMonthly.className = 'flex-1 py-2 text-center rounded-md font-label-md text-label-md text-on-surface-variant transition-all';
      
      calcHighlight.innerText = 'Cần tiết kiệm 1.155.000 đ / tuần';
      calcDesc.innerText = 'Dựa trên khoảng 26 tuần còn lại để tích lũy đủ 30.000.000 đ đúng hạn.';
    } else {
      btnMonthly.className = 'flex-1 py-2 text-center rounded-md bg-surface-container-lowest text-primary shadow-sm font-label-md text-label-md font-semibold transition-all';
      btnWeekly.className = 'flex-1 py-2 text-center rounded-md font-label-md text-label-md text-on-surface-variant transition-all';
      
      calcHighlight.innerText = 'Cần tiết kiệm 5.000.000 đ / tháng';
      calcDesc.innerText = 'Dựa trên thời hạn 6 tháng còn lại để đạt đúng hạn 30.000.000 đ vào ngày 26/05/2027.';
    }
  }

  function handleSaveGoal() {
    const btn = event.currentTarget;
    const originalText = btn.innerHTML;
    btn.innerHTML = '<span class="material-symbols-outlined animate-spin text-[20px]">progress_activity</span><span>Đang khởi tạo...</span>';
    setTimeout(() => {
      btn.innerHTML = '<span class="material-symbols-outlined text-[20px]">check_circle</span><span>Đã tạo thành công!</span>';
      btn.classList.remove('bg-primary');
      btn.classList.add('bg-primary-container');
    }, 600);
  }
</script></main></body></html>

<!-- SCR-23 Sửa thẻ -->
<!DOCTYPE html>

<html lang="vi"><head><meta charset="utf-8"/><meta content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no, viewport-fit=cover" name="viewport"/><meta content="mobile_blank" name="shell-type"/><link href="https://fonts.googleapis.com" rel="preconnect"/><link crossorigin="" href="https://fonts.gstatic.com" rel="preconnect"/><link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&amp;display=swap" rel="stylesheet"/><link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:opsz,wght,FILL,GRAD@20..48,100..700,0..1,-50..200" rel="stylesheet"/>
<link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&amp;display=swap" rel="stylesheet"/>
<link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&amp;display=swap" rel="stylesheet"/><script src="https://cdn.tailwindcss.com"></script><script id="tailwind-config">tailwind.config = { darkMode: "class", theme: { extend: { colors: { "on-secondary-fixed-variant": "#3d4a43", "on-primary": "#ffffff", "inverse-primary": "#80d5cb", "surface-dim": "#d8dadc", "outline-variant": "#bdc9c6", "tertiary-container": "#536d79", "on-surface": "#191c1e", "inverse-on-surface": "#eff1f3", "primary-fixed": "#9cf2e8", "inverse-surface": "#2d3133", "on-secondary": "#ffffff", "surface-container-low": "#f2f4f6", "on-tertiary": "#ffffff", "primary": "#005c55", "tertiary-fixed": "#cbe7f5", "surface-container-highest": "#e0e3e5", "error-container": "#ffdad6", "outline": "#6e7977", "on-error": "#ffffff", "on-surface-variant": "#3e4947", "on-tertiary-container": "#d2eefc", "surface-container-lowest": "#ffffff", "on-secondary-fixed": "#121e18", "on-tertiary-fixed": "#021f29", "on-error-container": "#93000a", "surface-variant": "#e0e3e5", "tertiary-fixed-dim": "#afcbd8", "secondary-container": "#d8e6dc", "on-primary-fixed-variant": "#00504a", "tertiary": "#3b5560", "primary-fixed-dim": "#80d5cb", "on-primary-container": "#a3faef", "on-background": "#191c1e", "surface-bright": "#f7f9fb", "primary-container": "#0f766e", "background": "#f7f9fb", "secondary": "#54615a", "error": "#ba1a1a", "surface-container-high": "#e6e8ea", "on-tertiary-fixed-variant": "#304a55", "on-primary-fixed": "#00201d", "surface-tint": "#006a63", "surface": "#f7f9fb", "surface-container": "#eceef0", "secondary-fixed": "#d8e6dc", "secondary-fixed-dim": "#bccac0", "on-secondary-container": "#5a6760" }, borderRadius: { "DEFAULT": "0.25rem", "lg": "0.5rem", "xl": "0.75rem", "full": "9999px" }, spacing: { "space-xs": "0.25rem", "space-md": "1rem", "space-lg": "1.5rem", "margin-tablet": "1.5rem", "margin": "1rem", "space-xl": "2rem", "gutter": "1rem", "space-sm": "0.5rem" }, fontFamily: { "label-lg": ["Inter"], "display-currency": ["Inter"], "body-lg": ["Inter"], "label-md": ["Inter"], "label-sm": ["Inter"], "headline-md": ["Inter"], "headline-sm": ["Inter"], "body-md": ["Inter"], "headline-lg": ["Inter"], "display-currency-mobile": ["Inter"] }, fontSize: { "label-lg": ["14px", { "lineHeight": "20px", "letterSpacing": "0.02em", "fontWeight": "600" }], "display-currency": ["36px", { "lineHeight": "44px", "letterSpacing": "-0.02em", "fontWeight": "700" }], "body-lg": ["16px", { "lineHeight": "24px", "letterSpacing": "0.01em", "fontWeight": "400" }], "label-md": ["12px", { "lineHeight": "16px", "letterSpacing": "0.04em", "fontWeight": "600" }], "label-sm": ["11px", { "lineHeight": "14px", "letterSpacing": "0.04em", "fontWeight": "500" }], "headline-md": ["22px", { "lineHeight": "28px", "letterSpacing": "0em", "fontWeight": "600" }], "headline-sm": ["18px", { "lineHeight": "24px", "letterSpacing": "0em", "fontWeight": "600" }], "body-md": ["14px", { "lineHeight": "20px", "letterSpacing": "0.01em", "fontWeight": "400" }], "headline-lg": ["28px", { "lineHeight": "36px", "letterSpacing": "-0.01em", "fontWeight": "600" }], "display-currency-mobile": ["30px", { "lineHeight": "38px", "letterSpacing": "-0.01em", "fontWeight": "700" }] } } } };</script><style>@layer base{html,body{width:100%;margin:0;padding:0;min-height:100%;}body{overscroll-behavior-y:none;-webkit-tap-highlight-color:transparent;}.pb-safe{padding-bottom:env(safe-area-inset-bottom,0px);}.pt-safe{padding-top:env(safe-area-inset-top,0px);}}::-webkit-scrollbar{display:none;}</style><style>body { min-height: max(884px, 100dvh); }</style><style>
    body {
      min-height: max(884px, 100dvh);
    }
  </style>
<style>
    body {
      min-height: max(884px, 100dvh);
    }
  </style>
  </head><body class="bg-surface text-on-surface font-body-md text-body-md antialiased selection:bg-secondary-container"><main class="flex flex-col relative w-full min-h-screen bg-transparent"><div class="flex flex-col w-full relative min-h-full">
<!-- Dimmed Parent Screen SCR-22 Context (Quản lý thẻ) -->
<div class="flex flex-col w-full px-margin opacity-35 select-none pointer-events-none filter blur-[1px] space-y-space-md pt-2">
<!-- Header of Background Screen -->
<div class="flex items-center justify-between py-space-sm">
<div class="flex items-center gap-2">
<span class="material-symbols-outlined text-on-surface">arrow_back</span>
<span class="font-headline-sm text-headline-sm text-on-surface">Quản lý thẻ</span>
</div>
<button class="w-10 h-10 rounded-full bg-surface-container-high flex items-center justify-center text-primary">
<span class="material-symbols-outlined">add</span>
</button>
</div>
<!-- Background Tags Mockup -->
<div class="bg-surface-container-lowest p-space-md rounded-xl shadow-sm flex flex-col gap-3">
<div class="flex items-center justify-between">
<div class="flex items-center gap-2">
<span class="px-2.5 py-1 rounded-full bg-secondary-container text-on-secondary-fixed-variant font-label-md text-label-md"># gia đình</span>
<span class="font-body-md text-body-md text-secondary">14 giao dịch</span>
</div>
<span class="material-symbols-outlined text-outline">more_vert</span>
</div>
<div class="flex items-center justify-between">
<div class="flex items-center gap-2">
<span class="px-2.5 py-1 rounded-full bg-primary-fixed text-on-primary-fixed-variant font-label-md text-label-md"># bạn bè</span>
<span class="font-body-md text-body-md text-secondary">2 giao dịch</span>
</div>
<span class="material-symbols-outlined text-primary">edit</span>
</div>
<div class="flex items-center justify-between">
<div class="flex items-center gap-2">
<span class="px-2.5 py-1 rounded-full bg-tertiary-fixed text-on-tertiary-fixed-variant font-label-md text-label-md"># du lịch</span>
<span class="font-body-md text-body-md text-secondary">5 giao dịch</span>
</div>
<span class="material-symbols-outlined text-outline">more_vert</span>
</div>
</div>
</div>
<!-- Modal Scrim Overlay -->
<div class="fixed inset-0 bg-inverse-surface/40 backdrop-blur-[2px] transition-opacity duration-300 z-40" onclick="closeSheet()"></div>
<!-- Material 3 Bottom Sheet Modal (SCR-23: Sửa thẻ) -->
<div class="fixed inset-x-0 bottom-0 z-50 flex flex-col bg-surface-container-lowest rounded-t-[28px] shadow-2xl transition-transform duration-300 transform translate-y-0 max-w-lg mx-auto overflow-hidden pb-safe" id="editTagSheet">
<!-- Drag Handle Area -->
<div class="w-full flex items-center justify-center pt-3 pb-1 cursor-grab active:cursor-grabbing">
<div class="w-8 h-1 rounded-full bg-outline-variant"></div>
</div>
<!-- Sheet Header -->
<div class="flex items-center justify-between px-space-lg pt-2 pb-3">
<div class="flex items-center gap-2">
<span class="material-symbols-outlined text-primary" style="font-variation-settings: 'FILL' 1;">sell</span>
<h2 class="font-headline-sm text-headline-sm text-on-surface">Sửa thẻ</h2>
</div>
<button aria-label="Đóng" class="w-10 h-10 rounded-full flex items-center justify-center text-on-surface-variant hover:bg-surface-container transition-colors active:scale-95" onclick="closeSheet()" type="button">
<span class="material-symbols-outlined text-[20px]">close</span>
</button>
</div>
<!-- Sheet Content Body -->
<div class="flex flex-col px-space-lg pt-1 pb-space-lg space-y-space-lg overflow-y-auto">
<!-- Live Tag Preview Canvas -->
<div class="flex flex-col items-center justify-center p-space-lg rounded-xl bg-surface-container-low space-y-space-xs">
<span class="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider">Xem trước hiển thị</span>
<div class="pt-1">
<span class="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-primary-container text-on-primary font-label-lg text-label-lg shadow-sm transition-all duration-200" id="tagChipPreview">
<span class="material-symbols-outlined text-[16px]">tag</span>
<span id="previewLabel">bạn bè</span>
</span>
</div>
</div>
<!-- Form Inputs Group -->
<div class="flex flex-col space-y-space-xs">
<label class="font-label-md text-label-md text-on-surface-variant px-1" for="tagNameInput">
          Tên thẻ <span class="text-error">*</span>
</label>
<div class="relative flex items-center">
<div class="absolute left-3.5 flex items-center pointer-events-none text-primary">
<span class="material-symbols-outlined text-[20px]">label</span>
</div>
<input autocomplete="off" class="w-full h-14 pl-11 pr-11 bg-surface-container-lowest text-on-surface font-body-lg text-body-lg rounded-xl shadow-sm focus:bg-surface-bright focus:shadow-md outline-none transition-all placeholder:text-outline-variant" id="tagNameInput" placeholder="Nhập tên thẻ..." type="text" value="bạn bè"/>
<button aria-label="Xóa nội dung nhập" class="absolute right-2.5 w-9 h-9 rounded-full flex items-center justify-center text-on-surface-variant hover:bg-surface-container-high transition-colors" id="clearInputBtn" onclick="clearTagInput()" type="button">
<span class="material-symbols-outlined text-[18px]">cancel</span>
</button>
</div>
</div>
<!-- Tag Palettes Quick Picker -->
<div class="flex flex-col space-y-space-xs">
<span class="font-label-md text-label-md text-on-surface-variant px-1">Màu nhận diện</span>
<div class="flex items-center gap-2.5 overflow-x-auto py-1">
<button class="w-9 h-9 rounded-full bg-primary-container text-on-primary flex items-center justify-center shadow-sm" type="button">
<span class="material-symbols-outlined text-[18px]">check</span>
</button>
<button class="w-9 h-9 rounded-full bg-secondary text-on-secondary flex items-center justify-center hover:opacity-90 transition-opacity" type="button">
</button>
<button class="w-9 h-9 rounded-full bg-tertiary text-on-tertiary flex items-center justify-center hover:opacity-90 transition-opacity" type="button">
</button>
<button class="w-9 h-9 rounded-full bg-primary-fixed text-on-primary-fixed flex items-center justify-center hover:opacity-90 transition-opacity" type="button">
</button>
<button class="w-9 h-9 rounded-full bg-secondary-container text-on-secondary-container flex items-center justify-center hover:opacity-90 transition-opacity" type="button">
</button>
</div>
</div>
<!-- Warning & Info Notification Card -->
<div class="flex items-start gap-3 p-space-md rounded-xl bg-error-container text-on-error-container">
<span class="material-symbols-outlined text-error text-[22px] flex-shrink-0 mt-0.5" style="font-variation-settings: 'FILL' 1;">
          warning
        </span>
<div class="flex flex-col">
<span class="font-label-lg text-label-lg text-on-error-container">Lưu ý xóa thẻ</span>
<p class="font-body-md text-body-md text-on-error-container mt-0.5 leading-snug">
            Thẻ sẽ được gỡ khỏi <strong class="font-label-lg text-label-lg text-on-error-container">2 giao dịch</strong> nếu bạn xóa. Các giao dịch này vẫn được giữ nguyên trong sổ thu chi.
          </p>
</div>
</div>
<!-- Action Buttons Container -->
<div class="flex flex-col gap-2 pt-2">
<!-- Primary Action: Save Changes -->
<button class="w-full h-12 rounded-xl bg-primary text-on-primary font-label-lg text-label-lg flex items-center justify-center gap-2 shadow-sm active:scale-[0.99] transition-all" id="btnSaveTag" onclick="handleSaveTag()" type="button">
<span class="material-symbols-outlined text-[20px]">save</span>
<span>Lưu thay đổi</span>
</button>
<!-- Destructive Action: Delete Tag -->
<button class="w-full h-12 rounded-xl bg-transparent text-error font-label-lg text-label-lg flex items-center justify-center gap-2 hover:bg-error-container/30 active:scale-[0.99] transition-all" id="btnDeleteTag" onclick="handleDeleteTag()" type="button">
<span class="material-symbols-outlined text-[20px]">delete</span>
<span>Xóa thẻ</span>
</button>
</div>
</div>
</div>
<!-- Toast Notification Feedback Component -->
<div class="fixed top-6 inset-x-4 max-w-sm mx-auto z-50 pointer-events-none transform -translate-y-16 opacity-0 transition-all duration-300 flex items-center gap-3 bg-inverse-surface text-inverse-on-surface px-4 py-3 rounded-xl shadow-xl" id="feedbackToast">
<span class="material-symbols-outlined text-primary-fixed-dim" id="toastIcon">check_circle</span>
<span class="font-body-md text-body-md flex-1" id="toastMessage">Đã lưu thay đổi thẻ</span>
</div>
</div>
<script>
  const inputEl = document.getElementById('tagNameInput');
  const previewLabel = document.getElementById('previewLabel');
  const clearBtn = document.getElementById('clearInputBtn');
  const sheet = document.getElementById('editTagSheet');

  inputEl.addEventListener('input', (e) => {
    const val = e.target.value.trim();
    previewLabel.textContent = val.length > 0 ? val : 'tên thẻ';
    clearBtn.style.display = e.target.value.length > 0 ? 'flex' : 'none';
  });

  function clearTagInput() {
    inputEl.value = '';
    previewLabel.textContent = 'tên thẻ';
    clearBtn.style.display = 'none';
    inputEl.focus();
  }

  function showToast(msg, icon = 'check_circle', isError = false) {
    const toast = document.getElementById('feedbackToast');
    const toastMsg = document.getElementById('toastMessage');
    const toastIcon = document.getElementById('toastIcon');
    
    toastMsg.textContent = msg;
    toastIcon.textContent = icon;
    toastIcon.className = isError 
      ? 'material-symbols-outlined text-error-container' 
      : 'material-symbols-outlined text-primary-fixed-dim';

    toast.classList.remove('-translate-y-16', 'opacity-0');
    toast.classList.add('translate-y-0', 'opacity-100');

    setTimeout(() => {
      toast.classList.remove('translate-y-0', 'opacity-100');
      toast.classList.add('-translate-y-16', 'opacity-0');
    }, 2400);
  }

  function handleSaveTag() {
    const val = inputEl.value.trim();
    if (!val) {
      showToast('Vui lòng nhập tên thẻ', 'info', true);
      inputEl.focus();
      return;
    }
    showToast('Đã lưu thay đổi "' + val + '" thành công!');
    setTimeout(() => {
      closeSheet();
    }, 900);
  }

  function handleDeleteTag() {
    if (confirm('Bạn có chắc chắn muốn xóa thẻ "#' + inputEl.value + '"? Thẻ sẽ được gỡ khỏi 2 giao dịch.')) {
      showToast('Đã xóa thẻ thành công', 'delete', false);
      setTimeout(() => {
        closeSheet();
      }, 900);
    }
  }

  function closeSheet() {
    sheet.classList.add('translate-y-full');
    setTimeout(() => {
      if (window.history && window.history.length > 1) {
        window.history.back();
      } else {
        sheet.classList.remove('translate-y-full');
      }
    }, 300);
  }
</script></main></body></html>

<!-- SCR-34 Sửa chuyển tiền -->
<!DOCTYPE html>

<html lang="vi"><head><meta charset="utf-8"/><meta content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no, viewport-fit=cover" name="viewport"/><meta content="mobile_stack" name="shell-type"/><link href="https://fonts.googleapis.com" rel="preconnect"/><link crossorigin="" href="https://fonts.gstatic.com" rel="preconnect"/><link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&amp;display=swap" rel="stylesheet"/><link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:opsz,wght,FILL,GRAD@20..48,100..700,0..1,-50..200" rel="stylesheet"/>
<link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&amp;display=swap" rel="stylesheet"/>
<link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&amp;display=swap" rel="stylesheet"/><script src="https://cdn.tailwindcss.com"></script><script id="tailwind-config">tailwind.config = { darkMode: "class", theme: { extend: { colors: { "on-secondary-fixed": "#121e18", "surface-container": "#eceef0", "primary": "#005c55", "on-error": "#ffffff", "on-primary": "#ffffff", "surface-dim": "#d8dadc", "tertiary-fixed": "#cbe7f5", "on-surface": "#191c1e", "tertiary": "#3b5560", "on-error-container": "#93000a", "tertiary-fixed-dim": "#afcbd8", "primary-fixed-dim": "#80d5cb", "tertiary-container": "#536d79", "on-surface-variant": "#3e4947", "secondary-container": "#d8e6dc", "on-primary-container": "#a3faef", "surface-container-high": "#e6e8ea", "on-tertiary-fixed-variant": "#304a55", "outline-variant": "#bdc9c6", "on-primary-fixed-variant": "#00504a", "surface-tint": "#006a63", "secondary": "#54615a", "on-secondary-container": "#5a6760", "surface-container-low": "#f2f4f6", "background": "#f7f9fb", "secondary-fixed-dim": "#bccac0", "secondary-fixed": "#d8e6dc", "primary-container": "#0f766e", "surface-container-highest": "#e0e3e5", "on-primary-fixed": "#00201d", "on-tertiary-container": "#d2eefc", "surface": "#f7f9fb", "surface-bright": "#f7f9fb", "on-background": "#191c1e", "surface-variant": "#e0e3e5", "surface-container-lowest": "#ffffff", "inverse-primary": "#80d5cb", "primary-fixed": "#9cf2e8", "on-tertiary-fixed": "#021f29", "on-tertiary": "#ffffff", "error-container": "#ffdad6", "error": "#ba1a1a", "outline": "#6e7977", "on-secondary": "#ffffff", "on-secondary-fixed-variant": "#3d4a43", "inverse-on-surface": "#eff1f3", "inverse-surface": "#2d3133" }, borderRadius: { "DEFAULT": "0.25rem", "lg": "0.5rem", "xl": "0.75rem", "full": "9999px" }, spacing: { "margin-tablet": "1.5rem", "space-xl": "2rem", "space-sm": "0.5rem", "space-lg": "1.5rem", "space-md": "1rem", "space-xs": "0.25rem", "gutter": "1rem", "margin": "1rem" }, fontFamily: { "headline-md": ["Inter"], "label-sm": ["Inter"], "label-lg": ["Inter"], "headline-lg": ["Inter"], "display-currency": ["Inter"], "body-md": ["Inter"], "body-lg": ["Inter"], "headline-sm": ["Inter"], "display-currency-mobile": ["Inter"], "label-md": ["Inter"] }, fontSize: { "headline-md": ["22px", { "lineHeight": "28px", "letterSpacing": "0em", "fontWeight": "600" }], "label-sm": ["11px", { "lineHeight": "14px", "letterSpacing": "0.04em", "fontWeight": "500" }], "label-lg": ["14px", { "lineHeight": "20px", "letterSpacing": "0.02em", "fontWeight": "600" }], "headline-lg": ["28px", { "lineHeight": "36px", "letterSpacing": "-0.01em", "fontWeight": "600" }], "display-currency": ["36px", { "lineHeight": "44px", "letterSpacing": "-0.02em", "fontWeight": "700" }], "body-md": ["14px", { "lineHeight": "20px", "letterSpacing": "0.01em", "fontWeight": "400" }], "body-lg": ["16px", { "lineHeight": "24px", "letterSpacing": "0.01em", "fontWeight": "400" }], "headline-sm": ["18px", { "lineHeight": "24px", "letterSpacing": "0em", "fontWeight": "600" }], "display-currency-mobile": ["30px", { "lineHeight": "38px", "letterSpacing": "-0.01em", "fontWeight": "700" }], "label-md": ["12px", { "lineHeight": "16px", "letterSpacing": "0.04em", "fontWeight": "600" }] } } } };</script><style>@layer base{html,body{width:100%;margin:0;padding:0;min-height:100%;}body{overscroll-behavior-y:none;-webkit-tap-highlight-color:transparent;}.pb-safe{padding-bottom:env(safe-area-inset-bottom,0px);}.pt-safe{padding-top:env(safe-area-inset-top,0px);}}::-webkit-scrollbar{display:none;}</style><style>
    body {
      min-height: max(884px, 100dvh);
    }
  </style>
<style>
    body {
      min-height: max(884px, 100dvh);
    }
  </style>
  </head><body class="bg-surface text-on-surface font-body-md text-body-md antialiased selection:bg-secondary-container"><header class="fixed top-0 w-full z-50 pt-safe bg-surface/80 backdrop-blur-xl shadow-[0_1px_8px_rgba(0,0,0,0.04)]"><div class="h-16 px-space-xs flex items-center justify-between"><div class="flex items-center gap-space-xs"><button aria-label="Quay lại" class="w-12 h-12 flex items-center justify-center rounded-full text-on-surface hover:bg-surface-container active:bg-surface-container-high transition-colors" onclick="history.back()"><span class="material-symbols-outlined text-[24px]">arrow_back</span></button><h1 class="font-headline-sm text-headline-sm text-on-surface tracking-tight font-semibold line-clamp-1">Scr 34 Sửa Chuyển Tiền</h1></div><div class="flex items-center gap-space-xs pr-space-sm"><button aria-label="Hành động khác" class="w-11 h-11 flex items-center justify-center rounded-full text-on-surface-variant hover:bg-surface-container active:bg-surface-container-high transition-colors"><span class="material-symbols-outlined text-[22px]">more_vert</span></button></div></div></header><main class="flex flex-col relative w-full pt-16 pb-safe bg-surface min-h-screen"><div class="flex flex-col w-full pb-8">
<!-- Interactive Warning Notice (Amber State with dynamic recalculation) -->
<div class="px-margin pt-space-md">
<div class="bg-surface-container-high rounded-xl p-space-md shadow-sm transition-all duration-300" id="amber-alert">
<div class="flex items-start gap-space-sm">
<div class="w-9 h-9 rounded-full bg-secondary-container flex items-center justify-center shrink-0 text-on-secondary-container">
<span class="material-symbols-outlined text-[20px]">warning</span>
</div>
<div class="flex-1 min-w-0">
<div class="flex items-center justify-between">
<h3 class="font-label-lg text-label-lg text-on-surface font-semibold">Cảnh báo biến động số dư lớn</h3>
<span class="font-label-sm text-label-sm px-2 py-0.5 rounded-full bg-secondary-fixed text-on-secondary-fixed">Lưu ý</span>
</div>
<p class="font-body-md text-body-md text-on-surface-variant mt-1 leading-relaxed">
            Số tiền chuyển lớn có thể ảnh hưởng đến số dư an toàn của ví nguồn. Vui lòng xác nhận kỹ số dư khả dụng sau khi chuyển.
          </p>
</div>
</div>
</div>
</div>
<!-- Main Transfer Form Card -->
<div class="px-margin pt-space-md">
<div class="bg-surface-container-lowest rounded-xl shadow-sm p-space-md">
<!-- Wallet Routing Flow (Source -> Swap -> Destination) -->
<div class="relative flex flex-col gap-space-sm">
<!-- Source Wallet -->
<div class="bg-surface-container-low rounded-xl p-space-md transition-colors hover:bg-surface-container" id="source-wallet-box">
<div class="flex items-center justify-between">
<span class="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider">Từ ví nguồn</span>
<span class="font-label-sm text-label-sm text-primary font-medium flex items-center gap-1">
<span class="material-symbols-outlined text-[14px]">verified</span> Đã liên kết
            </span>
</div>
<div class="mt-2 flex items-center justify-between">
<div class="flex items-center gap-space-sm min-w-0">
<div class="w-11 h-11 rounded-full bg-surface-container-high flex items-center justify-center shrink-0">
<span class="material-symbols-outlined text-primary text-[24px]">account_balance</span>
</div>
<div class="min-w-0">
<p class="font-headline-sm text-headline-sm text-on-surface truncate" id="source-name">Vietcombank</p>
<p class="font-body-md text-body-md text-on-surface-variant">
                  Số dư: <span class="font-semibold text-on-surface" id="source-bal">32.800.000 ₫</span>
</p>
</div>
</div>
<button aria-label="Đổi ví nguồn" class="w-10 h-10 rounded-full flex items-center justify-center text-on-surface-variant hover:bg-surface-container-highest active:bg-surface-dim transition-colors" type="button">
<span class="material-symbols-outlined text-[20px]">expand_more</span>
</button>
</div>
</div>
<!-- Swap Floating Button -->
<div class="relative flex justify-center -my-3 z-10">
<button aria-label="Hoán đổi nguồn và đích" class="w-11 h-11 rounded-full bg-primary-container text-on-primary shadow-md flex items-center justify-center active:scale-95 transition-transform" id="swap-btn" type="button">
<span class="material-symbols-outlined text-[22px] transition-transform duration-300" id="swap-icon">swap_vert</span>
</button>
</div>
<!-- Destination Wallet -->
<div class="bg-surface-container-low rounded-xl p-space-md transition-colors hover:bg-surface-container" id="dest-wallet-box">
<div class="flex items-center justify-between">
<span class="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider">Đến ví nhận</span>
<span class="font-label-sm text-label-sm text-secondary font-medium">Nội bộ</span>
</div>
<div class="mt-2 flex items-center justify-between">
<div class="flex items-center gap-space-sm min-w-0">
<div class="w-11 h-11 rounded-full bg-secondary-container flex items-center justify-center shrink-0">
<span class="material-symbols-outlined text-on-secondary-container text-[24px]">payments</span>
</div>
<div class="min-w-0">
<p class="font-headline-sm text-headline-sm text-on-surface truncate" id="dest-name">Ví Tiền mặt</p>
<p class="font-body-md text-body-md text-on-surface-variant">
                  Số dư: <span class="font-semibold text-on-surface" id="dest-bal">500.000 ₫</span>
</p>
</div>
</div>
<button aria-label="Đổi ví đích" class="w-10 h-10 rounded-full flex items-center justify-center text-on-surface-variant hover:bg-surface-container-highest active:bg-surface-dim transition-colors" type="button">
<span class="material-symbols-outlined text-[20px]">expand_more</span>
</button>
</div>
</div>
</div>
<!-- Money Amount Editor -->
<div class="mt-space-lg pt-space-sm">
<label class="block font-label-md text-label-md text-on-surface-variant mb-1" for="amount-input">
          Số tiền chuyển
        </label>
<div class="relative flex items-baseline bg-surface-container-low rounded-xl px-space-md py-3 focus-within:bg-surface-container transition-colors">
<input aria-label="Số tiền chuyển" class="w-full bg-transparent font-display-currency-mobile text-display-currency-mobile text-primary outline-none tracking-tight font-bold selection:bg-secondary-container" id="amount-input" inputmode="numeric" type="text" value="1.000.000"/>
<span class="font-headline-md text-headline-md text-on-surface-variant font-bold ml-2 select-none">₫</span>
</div>
<!-- Quick Preset Increments -->
<div class="flex items-center gap-2 mt-2 overflow-x-auto py-1 no-scrollbar">
<button class="preset-chip px-3 py-1.5 rounded-full bg-surface-container text-on-surface-variant font-label-sm text-label-sm active:bg-surface-container-high transition-colors" data-add="500000" type="button">+500.000 đ</button>
<button class="preset-chip px-3 py-1.5 rounded-full bg-surface-container text-on-surface-variant font-label-sm text-label-sm active:bg-surface-container-high transition-colors" data-add="1000000" type="button">+1.000.000 đ</button>
<button class="preset-chip px-3 py-1.5 rounded-full bg-surface-container text-on-surface-variant font-label-sm text-label-sm active:bg-surface-container-high transition-colors" data-add="2000000" type="button">+2.000.000 đ</button>
<button class="px-3 py-1.5 rounded-full bg-secondary-container text-on-secondary-container font-label-sm text-label-sm active:opacity-80 transition-opacity" id="btn-full-source" type="button">Toàn bộ ví</button>
</div>
</div>
<!-- Transaction Meta: Date & Note -->
<div class="mt-space-lg space-y-space-md">
<!-- Date Selector -->
<div>
<label class="block font-label-md text-label-md text-on-surface-variant mb-1">Ngày giao dịch</label>
<div class="flex items-center justify-between bg-surface-container-low rounded-xl px-space-md py-3.5 hover:bg-surface-container active:bg-surface-container-high transition-colors cursor-pointer">
<div class="flex items-center gap-space-sm">
<span class="material-symbols-outlined text-secondary text-[22px]">calendar_today</span>
<span class="font-label-lg text-label-lg text-on-surface">12/11/2026</span>
</div>
<span class="font-label-sm text-label-sm text-primary font-medium">Thay đổi</span>
</div>
</div>
<!-- Note Field -->
<div>
<label class="block font-label-md text-label-md text-on-surface-variant mb-1" for="transfer-note">Ghi chú chuyển khoản</label>
<div class="flex items-center bg-surface-container-low rounded-xl px-space-md py-3 focus-within:bg-surface-container transition-colors">
<span class="material-symbols-outlined text-secondary text-[22px] mr- space-sm">edit_note</span>
<input class="w-full bg-transparent font-body-md text-body-md text-on-surface outline-none placeholder:text-outline" id="transfer-note" placeholder="Nhập ghi chú hoặc lý do chuyển..." type="text" value="Rút tiền mặt"/>
</div>
</div>
</div>
</div>
</div>
<!-- Internal Accounting Helper Note -->
<div class="px-margin pt-space-md">
<div class="flex items-start gap-space-sm bg-surface-container-low rounded-xl p-space-md">
<span class="material-symbols-outlined text-tertiary text-[20px] shrink-0 mt-0.5">info</span>
<p class="font-body-md text-body-md text-on-surface-variant leading-relaxed">
        Giao dịch điều chuyển nội bộ không tính vào tổng thu/chi trong báo cáo tháng.
      </p>
</div>
</div>
<!-- Bottom Action Group -->
<div class="px-margin pt-space-xl flex flex-col gap-space-sm">
<button class="w-full h-12 rounded-lg bg-primary-container text-on-primary font-label-lg text-label-lg font-semibold flex items-center justify-center gap-2 shadow-sm active:scale-[0.99] transition-all" id="save-transfer-btn" type="button">
<span class="material-symbols-outlined text-[20px]">check</span>
<span>Lưu thay đổi</span>
</button>
<button class="w-full h-12 rounded-lg text-error font-label-lg text-label-lg font-semibold flex items-center justify-center gap-2 hover:bg-error-container/40 active:bg-error-container transition-colors" id="delete-transfer-btn" type="button">
<span class="material-symbols-outlined text-[20px]">delete</span>
<span>Xóa chuyển tiền</span>
</button>
</div>
<!-- Soft confirmation sheet dialog (Client-side interactive) -->
<div class="fixed inset-0 z-50 bg-inverse-surface/40 backdrop-blur-sm hidden items-end justify-center p-space-md" id="delete-modal">
<div class="w-full bg-surface-container-lowest rounded-xl p-space-lg shadow-xl flex flex-col animate-in fade-in slide-in-from-bottom duration-200">
<div class="w-12 h-12 rounded-full bg-error-container text-on-error-container flex items-center justify-center self-center mb-space-sm">
<span class="material-symbols-outlined text-[28px]">delete_forever</span>
</div>
<h3 class="font-headline-sm text-headline-sm text-on-surface text-center font-semibold">Xóa giao dịch này?</h3>
<p class="font-body-md text-body-md text-on-surface-variant text-center mt-2 leading-relaxed">
        Số dư của <strong>Vietcombank</strong> và <strong>Ví Tiền mặt</strong> sẽ được hoàn tác về trạng thái trước khi chuyển.
      </p>
<div class="flex flex-col gap-2 mt-space-lg">
<button class="w-full h-12 rounded-lg bg-error text-on-error font-label-lg text-label-lg font-semibold flex items-center justify-center" id="confirm-delete">
          Xác nhận xóa
        </button>
<button class="w-full h-12 rounded-lg bg-surface-container text-on-surface font-label-lg text-label-lg font-semibold" id="cancel-delete">
          Giữ lại giao dịch
        </button>
</div>
</div>
</div>
<!-- Interactive script for inline state delights -->
<script>
    (function() {
      const swapBtn = document.getElementById('swap-btn');
      const swapIcon = document.getElementById('swap-icon');
      const sourceName = document.getElementById('source-name');
      const sourceBal = document.getElementById('source-bal');
      const destName = document.getElementById('dest-name');
      const destBal = document.getElementById('dest-bal');
      const amountInput = document.getElementById('amount-input');
      const presetChips = document.querySelectorAll('.preset-chip');
      const btnFull = document.getElementById('btn-full-source');
      const deleteBtn = document.getElementById('delete-transfer-btn');
      const deleteModal = document.getElementById('delete-modal');
      const cancelDelete = document.getElementById('cancel-delete');
      const confirmDelete = document.getElementById('confirm-delete');
      const saveBtn = document.getElementById('save-transfer-btn');

      let deg = 0;
      if (swapBtn) {
        swapBtn.addEventListener('click', () => {
          deg += 180;
          swapIcon.style.transform = `rotate(${deg}deg)`;
          
          // Swap label texts
          const tempName = sourceName.textContent;
          const tempBal = sourceBal.textContent;
          
          sourceName.textContent = destName.textContent;
          sourceBal.textContent = destBal.textContent;
          
          destName.textContent = tempName;
          destBal.textContent = tempBal;
        });
      }

      function parseMoney(val) {
        return parseInt(val.replace(/\./g, '') || '0', 10);
      }

      function formatMoney(num) {
        return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
      }

      amountInput.addEventListener('input', (e) => {
        let raw = e.target.value.replace(/[^0-9]/g, '');
        if (raw) {
          e.target.value = formatMoney(parseInt(raw, 10));
        } else {
          e.target.value = '0';
        }
      });

      presetChips.forEach(chip => {
        chip.addEventListener('click', () => {
          const addVal = parseInt(chip.getAttribute('data-add'), 10);
          const current = parseMoney(amountInput.value);
          amountInput.value = formatMoney(current + addVal);
        });
      });

      if (btnFull) {
        btnFull.addEventListener('click', () => {
          amountInput.value = '32.800.000';
        });
      }

      if (deleteBtn && deleteModal) {
        deleteBtn.addEventListener('click', () => {
          deleteModal.classList.remove('hidden');
          deleteModal.classList.add('flex');
        });
      }

      if (cancelDelete && deleteModal) {
        cancelDelete.addEventListener('click', () => {
          deleteModal.classList.add('hidden');
          deleteModal.classList.remove('flex');
        });
      }

      if (confirmDelete) {
        confirmDelete.addEventListener('click', () => {
          confirmDelete.innerText = 'Đang xóa...';
          setTimeout(() => {
            history.back();
          }, 400);
        });
      }

      if (saveBtn) {
        saveBtn.addEventListener('click', () => {
          const originalText = saveBtn.innerHTML;
          saveBtn.innerHTML = '<span class="material-symbols-outlined text-[20px] animate-spin">refresh</span><span>Đang cập nhật...</span>';
          setTimeout(() => {
            history.back();
          }, 500);
        });
      }
    })();
  </script>
</div></main></body></html>

<!-- SCR-05 Lỗi khởi động -->
<!DOCTYPE html>

<html lang="vi"><head><meta charset="utf-8"/><meta content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no, viewport-fit=cover" name="viewport"/><meta content="mobile_blank" name="shell-type"/><link href="https://fonts.googleapis.com" rel="preconnect"/><link crossorigin="" href="https://fonts.gstatic.com" rel="preconnect"/><link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&amp;display=swap" rel="stylesheet"/><link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:opsz,wght,FILL,GRAD@20..48,100..700,0..1,-50..200" rel="stylesheet"/>
<link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&amp;display=swap" rel="stylesheet"/>
<link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&amp;display=swap" rel="stylesheet"/><script src="https://cdn.tailwindcss.com"></script><script id="tailwind-config">tailwind.config = { darkMode: "class", theme: { extend: { colors: { "on-secondary-fixed-variant": "#3d4a43", "on-primary": "#ffffff", "inverse-primary": "#80d5cb", "surface-dim": "#d8dadc", "outline-variant": "#bdc9c6", "tertiary-container": "#536d79", "on-surface": "#191c1e", "inverse-on-surface": "#eff1f3", "primary-fixed": "#9cf2e8", "inverse-surface": "#2d3133", "on-secondary": "#ffffff", "surface-container-low": "#f2f4f6", "on-tertiary": "#ffffff", "primary": "#005c55", "tertiary-fixed": "#cbe7f5", "surface-container-highest": "#e0e3e5", "error-container": "#ffdad6", "outline": "#6e7977", "on-error": "#ffffff", "on-surface-variant": "#3e4947", "on-tertiary-container": "#d2eefc", "surface-container-lowest": "#ffffff", "on-secondary-fixed": "#121e18", "on-tertiary-fixed": "#021f29", "on-error-container": "#93000a", "surface-variant": "#e0e3e5", "tertiary-fixed-dim": "#afcbd8", "secondary-container": "#d8e6dc", "on-primary-fixed-variant": "#00504a", "tertiary": "#3b5560", "primary-fixed-dim": "#80d5cb", "on-primary-container": "#a3faef", "on-background": "#191c1e", "surface-bright": "#f7f9fb", "primary-container": "#0f766e", "background": "#f7f9fb", "secondary": "#54615a", "error": "#ba1a1a", "surface-container-high": "#e6e8ea", "on-tertiary-fixed-variant": "#304a55", "on-primary-fixed": "#00201d", "surface-tint": "#006a63", "surface": "#f7f9fb", "surface-container": "#eceef0", "secondary-fixed": "#d8e6dc", "secondary-fixed-dim": "#bccac0", "on-secondary-container": "#5a6760" }, borderRadius: { "DEFAULT": "0.25rem", "lg": "0.5rem", "xl": "0.75rem", "full": "9999px" }, spacing: { "space-xs": "0.25rem", "space-md": "1rem", "space-lg": "1.5rem", "margin-tablet": "1.5rem", "margin": "1rem", "space-xl": "2rem", "gutter": "1rem", "space-sm": "0.5rem" }, fontFamily: { "label-lg": ["Inter"], "display-currency": ["Inter"], "body-lg": ["Inter"], "label-md": ["Inter"], "label-sm": ["Inter"], "headline-md": ["Inter"], "headline-sm": ["Inter"], "body-md": ["Inter"], "headline-lg": ["Inter"], "display-currency-mobile": ["Inter"] }, fontSize: { "label-lg": ["14px", { "lineHeight": "20px", "letterSpacing": "0.02em", "fontWeight": "600" }], "display-currency": ["36px", { "lineHeight": "44px", "letterSpacing": "-0.02em", "fontWeight": "700" }], "body-lg": ["16px", { "lineHeight": "24px", "letterSpacing": "0.01em", "fontWeight": "400" }], "label-md": ["12px", { "lineHeight": "16px", "letterSpacing": "0.04em", "fontWeight": "600" }], "label-sm": ["11px", { "lineHeight": "14px", "letterSpacing": "0.04em", "fontWeight": "500" }], "headline-md": ["22px", { "lineHeight": "28px", "letterSpacing": "0em", "fontWeight": "600" }], "headline-sm": ["18px", { "lineHeight": "24px", "letterSpacing": "0em", "fontWeight": "600" }], "body-md": ["14px", { "lineHeight": "20px", "letterSpacing": "0.01em", "fontWeight": "400" }], "headline-lg": ["28px", { "lineHeight": "36px", "letterSpacing": "-0.01em", "fontWeight": "600" }], "display-currency-mobile": ["30px", { "lineHeight": "38px", "letterSpacing": "-0.01em", "fontWeight": "700" }] } } } };</script><style>@layer base{html,body{width:100%;margin:0;padding:0;min-height:100%;}body{overscroll-behavior-y:none;-webkit-tap-highlight-color:transparent;}.pb-safe{padding-bottom:env(safe-area-inset-bottom,0px);}.pt-safe{padding-top:env(safe-area-inset-top,0px);}}::-webkit-scrollbar{display:none;}</style><style>body { min-height: max(884px, 100dvh); }</style><style>
    body {
      min-height: max(884px, 100dvh);
    }
  </style>
<style>
    body {
      min-height: max(884px, 100dvh);
    }
  </style>
  </head><body class="bg-surface text-on-surface font-body-md text-body-md antialiased selection:bg-secondary-container"><main class="flex flex-col relative w-full min-h-screen bg-transparent"><div class="flex flex-col w-full px-margin pb-safe pt-space-md justify-between min-h-[calc(100vh-4rem)]">
<div class="flex items-center justify-between w-full h-12">
<div class="flex items-center gap-space-xs text-primary">
<span class="material-symbols-outlined text-[24px]" style="font-variation-settings: 'FILL' 1;">spa</span>
<span class="font-headline-sm text-headline-sm tracking-tight text-primary">Minh Bạch</span>
</div>
<button aria-label="Thông tin chẩn đoán" class="w-12 h-12 rounded-full flex items-center justify-center text-on-surface-variant hover:bg-surface-container active:bg-surface-container-high transition-colors" onclick="triggerInfoModal()" type="button">
<span class="material-symbols-outlined text-[20px]">help_outline</span>
</button>
</div>
<div class="flex flex-col items-center text-center my-auto px-space-xs py-space-md">
<div class="relative flex items-center justify-center mb-space-lg">
<div class="absolute w-36 h-36 rounded-full bg-error-container/40 blur-xl"></div>
<div class="relative w-28 h-28 rounded-full bg-surface-container-lowest shadow-md flex items-center justify-center">
<div class="w-20 h-20 rounded-full bg-error-container flex items-center justify-center text-error animate-pulse">
<span class="material-symbols-outlined text-[44px]" style="font-variation-settings: 'FILL' 1;">cloud_off</span>
</div>
<div class="absolute -bottom-1 -right-1 w-9 h-9 rounded-full bg-error text-on-error flex items-center justify-center shadow-sm">
<span class="material-symbols-outlined text-[20px]">priority_high</span>
</div>
</div>
</div>
<div class="inline-flex items-center gap-space-xs px-space-md py-1 rounded-full bg-error-container/60 text-on-error-container font-label-sm text-label-sm mb-space-sm">
<span class="material-symbols-outlined text-[14px]">sync_problem</span>
<span>Cơ sở dữ liệu tạm thời gián đoạn</span>
</div>
<h1 class="font-headline-lg text-headline-lg text-on-surface tracking-tight mb-space-sm max-w-xs">
      Không mở được dữ liệu
    </h1>
<p class="font-body-md text-body-md text-on-surface-variant max-w-sm mb-space-lg">
      Ứng dụng không thể tải cơ sở dữ liệu trên thiết bị. Dữ liệu của bạn vẫn an toàn và không bị mất.
    </p>
<div class="w-full max-w-sm bg-surface-container-lowest rounded-xl p-space-md shadow-sm mb-space-sm text-left flex items-start gap-space-md">
<div class="w-10 h-10 rounded-full bg-secondary-container text-on-secondary-container flex items-center justify-center shrink-0">
<span class="material-symbols-outlined text-[22px]">shield</span>
</div>
<div class="min-w-0 flex-1">
<div class="font-label-lg text-label-lg text-on-surface truncate">Bảo vệ sổ thu chi</div>
<div class="font-body-md text-body-md text-on-surface-variant text-[13px] leading-[18px]">
          Tập tin nhật ký giao dịch mã hoá cục bộ vẫn nguyên vẹn trên bộ nhớ máy.
        </div>
</div>
</div>
</div>
<div class="flex flex-col items-center w-full gap-space-md max-w-sm mx-auto">
<div class="w-full flex flex-col gap-space-sm">
<button class="w-full h-12 bg-primary-container text-on-primary rounded-lg font-label-lg text-label-lg flex items-center justify-center gap-space-xs shadow-sm active:scale-[0.98] transition-all" id="retry-btn" onclick="handleRetry()" type="button">
<span class="material-symbols-outlined text-[20px]" id="retry-icon">refresh</span>
<span id="retry-text">Thử lại</span>
</button>
<button class="w-full h-12 bg-secondary-container text-on-secondary-container rounded-lg font-label-lg text-label-lg flex items-center justify-center gap-space-xs active:bg-surface-container-high transition-colors" onclick="handleRestore()" type="button">
<span class="material-symbols-outlined text-[18px]">settings_backup_restore</span>
<span>Khôi phục từ bản sao lưu gần nhất</span>
</button>
<button class="w-full h-12 bg-transparent text-primary rounded-lg font-label-lg text-label-lg flex items-center justify-center gap-space-xs hover:bg-surface-container active:bg-surface-container-high transition-colors" onclick="handleSupport()" type="button">
<span class="material-symbols-outlined text-[18px]">support_agent</span>
<span>Liên hệ hỗ trợ kỹ thuật</span>
</button>
</div>
<div class="text-center pt-space-xs pb-space-sm">
<p class="font-label-sm text-label-sm text-outline tracking-wider">
        Mã lỗi: ERR_DB_CORRUPTED_0x8201 · Minh Bạch Finance v1.0.0
      </p>
</div>
</div>
<div class="fixed bottom-6 left-1/2 -translate-x-1/2 bg-inverse-surface text-inverse-on-surface px-space-md py-space-sm rounded-lg font-body-md text-body-md shadow-md opacity-0 pointer-events-none transition-opacity duration-200 z-50 flex items-center gap-space-xs" id="toast">
<span class="material-symbols-outlined text-[18px] text-inverse-primary">info</span>
<span id="toast-msg">Đang xử lý yêu cầu...</span>
</div>
</div>
<script>
  function showToast(msg) {
    const toast = document.getElementById('toast');
    const toastMsg = document.getElementById('toast-msg');
    if (!toast || !toastMsg) return;
    toastMsg.textContent = msg;
    toast.classList.remove('opacity-0', 'pointer-events-none');
    toast.classList.add('opacity-100');
    setTimeout(() => {
      toast.classList.remove('opacity-100');
      toast.classList.add('opacity-0', 'pointer-events-none');
    }, 2800);
  }

  function handleRetry() {
    const icon = document.getElementById('retry-icon');
    const text = document.getElementById('retry-text');
    const btn = document.getElementById('retry-btn');
    if (!icon || !text || !btn) return;
    btn.disabled = true;
    icon.classList.add('animate-spin');
    text.textContent = 'Đang kết nối lại...';
    setTimeout(() => {
      icon.classList.remove('animate-spin');
      text.textContent = 'Thử lại';
      btn.disabled = false;
      showToast('Chưa thể mở tệp. Vui lòng thử khôi phục bản sao lưu.');
    }, 1800);
  }

  function handleRestore() {
    showToast('Đang quét bản sao lưu trên Google Drive & máy...');
  }

  function handleSupport() {
    showToast('Đã sao chép mã lỗi ERR_DB_CORRUPTED_0x8201');
  }

  function triggerInfoModal() {
    showToast('Minh Bạch Finance: Hệ thống tệp SQLite3 v3.42 cần thẩm định');
  }
</script></main></body></html>

<!-- SCR-24 Chọn hạng mục -->
<!DOCTYPE html>

<html lang="vi"><head><meta charset="utf-8"/><meta content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no, viewport-fit=cover" name="viewport"/><meta content="mobile_blank" name="shell-type"/><link href="https://fonts.googleapis.com" rel="preconnect"/><link crossorigin="" href="https://fonts.gstatic.com" rel="preconnect"/><link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&amp;display=swap" rel="stylesheet"/><link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:opsz,wght,FILL,GRAD@20..48,100..700,0..1,-50..200" rel="stylesheet"/>
<link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&amp;display=swap" rel="stylesheet"/>
<link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&amp;display=swap" rel="stylesheet"/><script src="https://cdn.tailwindcss.com"></script><script id="tailwind-config">tailwind.config = { darkMode: "class", theme: { extend: { colors: { "on-secondary-fixed-variant": "#3d4a43", "on-primary": "#ffffff", "inverse-primary": "#80d5cb", "surface-dim": "#d8dadc", "outline-variant": "#bdc9c6", "tertiary-container": "#536d79", "on-surface": "#191c1e", "inverse-on-surface": "#eff1f3", "primary-fixed": "#9cf2e8", "inverse-surface": "#2d3133", "on-secondary": "#ffffff", "surface-container-low": "#f2f4f6", "on-tertiary": "#ffffff", "primary": "#005c55", "tertiary-fixed": "#cbe7f5", "surface-container-highest": "#e0e3e5", "error-container": "#ffdad6", "outline": "#6e7977", "on-error": "#ffffff", "on-surface-variant": "#3e4947", "on-tertiary-container": "#d2eefc", "surface-container-lowest": "#ffffff", "on-secondary-fixed": "#121e18", "on-tertiary-fixed": "#021f29", "on-error-container": "#93000a", "surface-variant": "#e0e3e5", "tertiary-fixed-dim": "#afcbd8", "secondary-container": "#d8e6dc", "on-primary-fixed-variant": "#00504a", "tertiary": "#3b5560", "primary-fixed-dim": "#80d5cb", "on-primary-container": "#a3faef", "on-background": "#191c1e", "surface-bright": "#f7f9fb", "primary-container": "#0f766e", "background": "#f7f9fb", "secondary": "#54615a", "error": "#ba1a1a", "surface-container-high": "#e6e8ea", "on-tertiary-fixed-variant": "#304a55", "on-primary-fixed": "#00201d", "surface-tint": "#006a63", "surface": "#f7f9fb", "surface-container": "#eceef0", "secondary-fixed": "#d8e6dc", "secondary-fixed-dim": "#bccac0", "on-secondary-container": "#5a6760" }, borderRadius: { "DEFAULT": "0.25rem", "lg": "0.5rem", "xl": "0.75rem", "full": "9999px" }, spacing: { "space-xs": "0.25rem", "space-md": "1rem", "space-lg": "1.5rem", "margin-tablet": "1.5rem", "margin": "1rem", "space-xl": "2rem", "gutter": "1rem", "space-sm": "0.5rem" }, fontFamily: { "label-lg": ["Inter"], "display-currency": ["Inter"], "body-lg": ["Inter"], "label-md": ["Inter"], "label-sm": ["Inter"], "headline-md": ["Inter"], "headline-sm": ["Inter"], "body-md": ["Inter"], "headline-lg": ["Inter"], "display-currency-mobile": ["Inter"] }, fontSize: { "label-lg": ["14px", { "lineHeight": "20px", "letterSpacing": "0.02em", "fontWeight": "600" }], "display-currency": ["36px", { "lineHeight": "44px", "letterSpacing": "-0.02em", "fontWeight": "700" }], "body-lg": ["16px", { "lineHeight": "24px", "letterSpacing": "0.01em", "fontWeight": "400" }], "label-md": ["12px", { "lineHeight": "16px", "letterSpacing": "0.04em", "fontWeight": "600" }], "label-sm": ["11px", { "lineHeight": "14px", "letterSpacing": "0.04em", "fontWeight": "500" }], "headline-md": ["22px", { "lineHeight": "28px", "letterSpacing": "0em", "fontWeight": "600" }], "headline-sm": ["18px", { "lineHeight": "24px", "letterSpacing": "0em", "fontWeight": "600" }], "body-md": ["14px", { "lineHeight": "20px", "letterSpacing": "0.01em", "fontWeight": "400" }], "headline-lg": ["28px", { "lineHeight": "36px", "letterSpacing": "-0.01em", "fontWeight": "600" }], "display-currency-mobile": ["30px", { "lineHeight": "38px", "letterSpacing": "-0.01em", "fontWeight": "700" }] } } } };</script><style>@layer base{html,body{width:100%;margin:0;padding:0;min-height:100%;}body{overscroll-behavior-y:none;-webkit-tap-highlight-color:transparent;}.pb-safe{padding-bottom:env(safe-area-inset-bottom,0px);}.pt-safe{padding-top:env(safe-area-inset-top,0px);}}::-webkit-scrollbar{display:none;}</style><style>body { min-height: max(884px, 100dvh); }</style><style>
    body {
      min-height: max(884px, 100dvh);
    }
  </style>
<style>
    body {
      min-height: max(884px, 100dvh);
    }
  </style>
  </head><body class="bg-surface text-on-surface font-body-md text-body-md antialiased selection:bg-secondary-container"><main class="flex flex-col relative w-full min-h-screen bg-transparent"><div class="flex flex-col w-full relative">
<!-- Backdrop Simulated Form Layer (Scr-23 Context) -->
<div class="w-full px-margin opacity-35 filter blur-[1px] pointer-events-none select-none flex flex-col gap-space-md pt-space-sm pb-space-xl">
<div class="flex items-center justify-between">
<div class="w-10 h-10 rounded-full bg-surface-container flex items-center justify-center text-on-surface">
<span class="material-symbols-outlined text-[20px]">arrow_back</span>
</div>
<div class="h-6 w-32 bg-surface-container-high rounded-full"></div>
<div class="w-10 h-10"></div>
</div>
<div class="p-space-lg rounded-xl bg-surface-container-lowest shadow-sm flex flex-col gap-space-sm">
<div class="text-label-md font-label-md text-on-surface-variant">Số tiền giao dịch</div>
<div class="text-display-currency-mobile font-display-currency-mobile text-primary tracking-tight">150.000 ₫</div>
</div>
<div class="p-space-md rounded-xl bg-surface-container-lowest shadow-sm flex items-center gap-space-md">
<div class="w-12 h-12 rounded-full bg-primary-container/15 flex items-center justify-center text-primary-container">
<span class="material-symbols-outlined">restaurant</span>
</div>
<div class="flex flex-col flex-1">
<span class="text-label-sm font-label-sm text-on-surface-variant">Hạng mục đã chọn</span>
<span class="text-headline-sm font-headline-sm text-on-surface">Ăn uống</span>
</div>
</div>
</div>
<!-- Dimming Overlay -->
<div class="absolute inset-0 bg-inverse-surface/40 transition-opacity"></div>
<!-- Material 3 Bottom Sheet Modal Container -->
<div class="relative z-10 flex flex-col w-full bg-surface-container-lowest rounded-t-[28px] shadow-2xl transition-all duration-300 ease-out mt-space-sm pb-safe">
<!-- Drag Handle Area -->
<div class="w-full flex justify-center items-center pt-3 pb-2 cursor-grab active:cursor-grabbing">
<div class="w-10 h-1.5 rounded-full bg-surface-variant"></div>
</div>
<!-- Modal Header -->
<div class="flex items-center justify-between px-space-md pt-1 pb-3">
<div class="flex flex-col">
<h2 class="text-headline-sm font-headline-sm text-on-surface tracking-tight">Chọn hạng mục</h2>
<p class="text-label-sm font-label-sm text-on-surface-variant">Phân loại rõ ràng, quản lý bình an</p>
</div>
<button aria-label="Đóng" class="w-10 h-10 rounded-full flex items-center justify-center text-on-surface-variant hover:bg-surface-container transition-colors active:scale-95" type="button">
<span class="material-symbols-outlined text-[22px]">close</span>
</button>
</div>
<!-- Search Box Component -->
<div class="px-space-md mb-space-md">
<div class="relative flex items-center w-full h-12 px-space-md bg-surface-container-low rounded-xl focus-within:bg-surface-container-lowest focus-within:shadow-md transition-all">
<span class="material-symbols-outlined text-outline text-[20px] mr-2.5">search</span>
<input class="w-full bg-transparent text-body-md font-body-md text-on-surface placeholder:text-outline focus:outline-none" id="category-search" placeholder="Tìm kiếm hạng mục..." type="text"/>
<button class="hidden text-outline hover:text-on-surface p-1" id="clear-search" type="button">
<span class="material-symbols-outlined text-[18px]">cancel</span>
</button>
</div>
</div>
<!-- Segmented Filter Tabs -->
<div class="px-space-md mb-space-lg">
<div class="grid grid-cols-2 p-1 bg-surface-container rounded-xl">
<button class="flex items-center justify-center gap-1.5 py-2.5 rounded-lg bg-surface-container-lowest shadow-sm text-primary font-label-lg text-label-lg transition-all" id="tab-expense" type="button">
<span class="material-symbols-outlined text-[18px]">trending_down</span>
          Chi tiêu
        </button>
<button class="flex items-center justify-center gap-1.5 py-2.5 rounded-lg text-secondary font-label-lg text-label-lg hover:text-on-surface transition-all" id="tab-income" type="button">
<span class="material-symbols-outlined text-[18px]">trending_up</span>
          Thu nhập
        </button>
</div>
</div>
<!-- Category Grid (Chi tiêu - 4 Columns) -->
<div class="grid grid-cols-4 gap-y-5 gap-x-2 px-space-md max-h-[380px] overflow-y-auto" id="category-grid">
<!-- 1. Ăn uống (Selected State) -->
<button class="category-item group flex flex-col items-center text-center gap-1.5 focus:outline-none" data-name="Ăn uống" type="button">
<div class="relative w-14 h-14 rounded-2xl bg-primary text-on-primary shadow-sm flex items-center justify-center transition-transform group-active:scale-95">
<span class="material-symbols-outlined text-[28px]" style="font-variation-settings: 'FILL' 1;">restaurant</span>
<!-- Checkmark Badge -->
<div class="absolute -top-1 -right-1 w-5 h-5 bg-primary-fixed text-on-primary-fixed rounded-full shadow-sm flex items-center justify-center">
<span class="material-symbols-outlined text-[14px] font-bold">check</span>
</div>
</div>
<span class="text-label-md font-label-md text-primary truncate max-w-full">Ăn uống</span>
</button>
<!-- 2. Di chuyển -->
<button class="category-item group flex flex-col items-center text-center gap-1.5 focus:outline-none" data-name="Di chuyển" type="button">
<div class="relative w-14 h-14 rounded-2xl bg-surface-container-high text-on-surface-variant flex items-center justify-center transition-all group-hover:bg-secondary-container group-hover:text-on-secondary-container group-active:scale-95">
<span class="material-symbols-outlined text-[28px]">directions_car</span>
</div>
<span class="text-label-md font-label-md text-on-surface truncate max-w-full">Di chuyển</span>
</button>
<!-- 3. Giải trí -->
<button class="category-item group flex flex-col items-center text-center gap-1.5 focus:outline-none" data-name="Giải trí" type="button">
<div class="relative w-14 h-14 rounded-2xl bg-surface-container-high text-on-surface-variant flex items-center justify-center transition-all group-hover:bg-secondary-container group-hover:text-on-secondary-container group-active:scale-95">
<span class="material-symbols-outlined text-[28px]">sports_esports</span>
</div>
<span class="text-label-md font-label-md text-on-surface truncate max-w-full">Giải trí</span>
</button>
<!-- 4. Hóa đơn & tiện ích -->
<button class="category-item group flex flex-col items-center text-center gap-1.5 focus:outline-none" data-name="Hóa đơn &amp; tiện ích" type="button">
<div class="relative w-14 h-14 rounded-2xl bg-surface-container-high text-on-surface-variant flex items-center justify-center transition-all group-hover:bg-secondary-container group-hover:text-on-secondary-container group-active:scale-95">
<span class="material-symbols-outlined text-[28px]">receipt_long</span>
</div>
<span class="text-label-md font-label-md text-on-surface truncate max-w-full">Hóa đơn</span>
</button>
<!-- 5. Nhà ở -->
<button class="category-item group flex flex-col items-center text-center gap-1.5 focus:outline-none" data-name="Nhà ở" type="button">
<div class="relative w-14 h-14 rounded-2xl bg-surface-container-high text-on-surface-variant flex items-center justify-center transition-all group-hover:bg-secondary-container group-hover:text-on-secondary-container group-active:scale-95">
<span class="material-symbols-outlined text-[28px]">home</span>
</div>
<span class="text-label-md font-label-md text-on-surface truncate max-w-full">Nhà ở</span>
</button>
<!-- 6. Mua sắm -->
<button class="category-item group flex flex-col items-center text-center gap-1.5 focus:outline-none" data-name="Mua sắm" type="button">
<div class="relative w-14 h-14 rounded-2xl bg-surface-container-high text-on-surface-variant flex items-center justify-center transition-all group-hover:bg-secondary-container group-hover:text-on-secondary-container group-active:scale-95">
<span class="material-symbols-outlined text-[28px]">shopping_bag</span>
</div>
<span class="text-label-md font-label-md text-on-surface truncate max-w-full">Mua sắm</span>
</button>
<!-- 7. Sức khỏe -->
<button class="category-item group flex flex-col items-center text-center gap-1.5 focus:outline-none" data-name="Sức khỏe" type="button">
<div class="relative w-14 h-14 rounded-2xl bg-surface-container-high text-on-surface-variant flex items-center justify-center transition-all group-hover:bg-secondary-container group-hover:text-on-secondary-container group-active:scale-95">
<span class="material-symbols-outlined text-[28px]">cardiology</span>
</div>
<span class="text-label-md font-label-md text-on-surface truncate max-w-full">Sức khỏe</span>
</button>
<!-- 8. Giáo dục -->
<button class="category-item group flex flex-col items-center text-center gap-1.5 focus:outline-none" data-name="Giáo dục" type="button">
<div class="relative w-14 h-14 rounded-2xl bg-surface-container-high text-on-surface-variant flex items-center justify-center transition-all group-hover:bg-secondary-container group-hover:text-on-secondary-container group-active:scale-95">
<span class="material-symbols-outlined text-[28px]">school</span>
</div>
<span class="text-label-md font-label-md text-on-surface truncate max-w-full">Giáo dục</span>
</button>
<!-- 9. Quà tặng -->
<button class="category-item group flex flex-col items-center text-center gap-1.5 focus:outline-none" data-name="Quà tặng" type="button">
<div class="relative w-14 h-14 rounded-2xl bg-surface-container-high text-on-surface-variant flex items-center justify-center transition-all group-hover:bg-secondary-container group-hover:text-on-secondary-container group-active:scale-95">
<span class="material-symbols-outlined text-[28px]">featured_seasonal_and_gifts</span>
</div>
<span class="text-label-md font-label-md text-on-surface truncate max-w-full">Quà tặng</span>
</button>
<!-- 10. Thú cưng -->
<button class="category-item group flex flex-col items-center text-center gap-1.5 focus:outline-none" data-name="Thú cưng" type="button">
<div class="relative w-14 h-14 rounded-2xl bg-surface-container-high text-on-surface-variant flex items-center justify-center transition-all group-hover:bg-secondary-container group-hover:text-on-secondary-container group-active:scale-95">
<span class="material-symbols-outlined text-[28px]">pets</span>
</div>
<span class="text-label-md font-label-md text-on-surface truncate max-w-full">Thú cưng</span>
</button>
<!-- 11. Làm đẹp -->
<button class="category-item group flex flex-col items-center text-center gap-1.5 focus:outline-none" data-name="Làm đẹp" type="button">
<div class="relative w-14 h-14 rounded-2xl bg-surface-container-high text-on-surface-variant flex items-center justify-center transition-all group-hover:bg-secondary-container group-hover:text-on-secondary-container group-active:scale-95">
<span class="material-symbols-outlined text-[28px]">spa</span>
</div>
<span class="text-label-md font-label-md text-on-surface truncate max-w-full">Làm đẹp</span>
</button>
<!-- 12. Công nghệ -->
<button class="category-item group flex flex-col items-center text-center gap-1.5 focus:outline-none" data-name="Công nghệ" type="button">
<div class="relative w-14 h-14 rounded-2xl bg-surface-container-high text-on-surface-variant flex items-center justify-center transition-all group-hover:bg-secondary-container group-hover:text-on-secondary-container group-active:scale-95">
<span class="material-symbols-outlined text-[28px]">devices</span>
</div>
<span class="text-label-md font-label-md text-on-surface truncate max-w-full">Công nghệ</span>
</button>
</div>
<!-- Empty State for Search (Hidden by default) -->
<div class="hidden flex-col items-center justify-center py-space-xl px-space-md text-center" id="search-empty-state">
<div class="w-14 h-14 rounded-full bg-surface-container flex items-center justify-center text-outline mb-space-sm">
<span class="material-symbols-outlined text-[28px]">search_off</span>
</div>
<p class="text-headline-sm font-headline-sm text-on-surface">Không tìm thấy hạng mục</p>
<p class="text-body-md font-body-md text-on-surface-variant mt-1">Bạn có thể tạo hoặc tùy biến thêm hạng mục mới bên dưới.</p>
</div>
<!-- Bottom Actions: Redirect to SCR-20 & Done Action -->
<div class="px-space-md pt-space-lg pb-space-lg flex flex-col gap-space-sm bg-gradient-to-t from-surface-container-lowest via-surface-container-lowest to-transparent">
<!-- Quick Redirect to SCR-20 -->
<div class="flex items-center justify-between p-space-sm rounded-xl bg-surface-container-low hover:bg-surface-container transition-colors">
<div class="flex items-center gap-space-sm">
<div class="w-9 h-9 rounded-lg bg-secondary-container text-on-secondary-container flex items-center justify-center">
<span class="material-symbols-outlined text-[20px]">tune</span>
</div>
<div class="flex flex-col text-left">
<span class="text-label-md font-label-md text-on-surface">Bạn muốn chỉnh sửa danh sách?</span>
<span class="text-label-sm font-label-sm text-outline">Thêm biểu tượng, đổi tên hay hạn mức</span>
</div>
</div>
<a class="flex items-center gap-1 px-3 py-2 text-primary font-label-md text-label-md hover:bg-surface-container-lowest rounded-lg transition-all active:scale-95" href="#scr-20">
<span>Quản lý hạng mục</span>
<span class="material-symbols-outlined text-[16px]">arrow_forward</span>
</a>
</div>
<!-- Confirm Action Primary Button -->
<button class="w-full h-12 bg-primary text-on-primary rounded-lg font-label-lg text-label-lg shadow-sm flex items-center justify-center gap-2 hover:bg-primary-container active:scale-[0.99] transition-all" type="button">
<span class="material-symbols-outlined text-[20px]">done</span>
<span>Xác nhận chọn</span>
</button>
</div>
</div>
</div>
<script>
  (function() {
    const searchInput = document.getElementById('category-search');
    const clearBtn = document.getElementById('clear-search');
    const categoryGrid = document.getElementById('category-grid');
    const emptyState = document.getElementById('search-empty-state');
    const categoryItems = document.querySelectorAll('.category-item');
    const tabExpense = document.getElementById('tab-expense');
    const tabIncome = document.getElementById('tab-income');

    // Live search filter logic
    if (searchInput) {
      searchInput.addEventListener('input', function(e) {
        const query = e.target.value.toLowerCase().trim();
        let matchCount = 0;

        if (query.length > 0) {
          clearBtn.classList.remove('hidden');
        } else {
          clearBtn.classList.add('hidden');
        }

        categoryItems.forEach(item => {
          const name = item.getAttribute('data-name')?.toLowerCase() || '';
          if (name.includes(query)) {
            item.classList.remove('hidden');
            matchCount++;
          } else {
            item.classList.add('hidden');
          }
        });

        if (matchCount === 0) {
          emptyState.classList.remove('hidden');
          emptyState.classList.add('flex');
        } else {
          emptyState.classList.add('hidden');
          emptyState.classList.remove('flex');
        }
      });
    }

    if (clearBtn) {
      clearBtn.addEventListener('click', function() {
        searchInput.value = '';
        clearBtn.classList.add('hidden');
        categoryItems.forEach(item => item.classList.remove('hidden'));
        emptyState.classList.add('hidden');
        emptyState.classList.remove('flex');
        searchInput.focus();
      });
    }

    // Toggle Tab Behavior (Chi tiêu vs Thu nhập)
    if (tabExpense && tabIncome) {
      tabExpense.addEventListener('click', function() {
        tabExpense.className = "flex items-center justify-center gap-1.5 py-2.5 rounded-lg bg-surface-container-lowest shadow-sm text-primary font-label-lg text-label-lg transition-all";
        tabIncome.className = "flex items-center justify-center gap-1.5 py-2.5 rounded-lg text-secondary font-label-lg text-label-lg hover:text-on-surface transition-all";
      });

      tabIncome.addEventListener('click', function() {
        tabIncome.className = "flex items-center justify-center gap-1.5 py-2.5 rounded-lg bg-surface-container-lowest shadow-sm text-primary font-label-lg text-label-lg transition-all";
        tabExpense.className = "flex items-center justify-center gap-1.5 py-2.5 rounded-lg text-secondary font-label-lg text-label-lg hover:text-on-surface transition-all";
      });
    }
  })();
</script></main></body></html>

<!-- Báo cáo chi tiêu (SCR-50) - Cập nhật -->
<!DOCTYPE html>

<html lang="vi"><head><meta charset="utf-8"/><meta content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no, viewport-fit=cover" name="viewport"/><meta content="mobile_tab" name="shell-type"/><link href="https://fonts.googleapis.com" rel="preconnect"/><link crossorigin="" href="https://fonts.gstatic.com" rel="preconnect"/><link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&amp;display=swap" rel="stylesheet"/><link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:opsz,wght,FILL,GRAD@20..48,100..700,0..1,-50..200" rel="stylesheet"/>
<link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&amp;display=swap" rel="stylesheet"/><script src="https://cdn.tailwindcss.com"></script><script id="tailwind-config">tailwind.config = { darkMode: "class", theme: { extend: { colors: { "on-secondary-fixed": "#121e18", "surface-container": "#eceef0", "primary": "#005c55", "on-error": "#ffffff", "on-primary": "#ffffff", "surface-dim": "#d8dadc", "tertiary-fixed": "#cbe7f5", "on-surface": "#191c1e", "tertiary": "#3b5560", "on-error-container": "#93000a", "tertiary-fixed-dim": "#afcbd8", "primary-fixed-dim": "#80d5cb", "tertiary-container": "#536d79", "on-surface-variant": "#3e4947", "secondary-container": "#d8e6dc", "on-primary-container": "#a3faef", "surface-container-high": "#e6e8ea", "on-tertiary-fixed-variant": "#304a55", "outline-variant": "#bdc9c6", "on-primary-fixed-variant": "#00504a", "surface-tint": "#006a63", "secondary": "#54615a", "on-secondary-container": "#5a6760", "surface-container-low": "#f2f4f6", "background": "#f7f9fb", "secondary-fixed-dim": "#bccac0", "secondary-fixed": "#d8e6dc", "primary-container": "#0f766e", "surface-container-highest": "#e0e3e5", "on-primary-fixed": "#00201d", "on-tertiary-container": "#d2eefc", "surface": "#f7f9fb", "surface-bright": "#f7f9fb", "on-background": "#191c1e", "surface-variant": "#e0e3e5", "surface-container-lowest": "#ffffff", "inverse-primary": "#80d5cb", "primary-fixed": "#9cf2e8", "on-tertiary-fixed": "#021f29", "on-tertiary": "#ffffff", "error-container": "#ffdad6", "error": "#ba1a1a", "outline": "#6e7977", "on-secondary": "#ffffff", "on-secondary-fixed-variant": "#3d4a43", "inverse-on-surface": "#eff1f3", "inverse-surface": "#2d3133" }, borderRadius: { "DEFAULT": "0.25rem", "lg": "0.5rem", "xl": "0.75rem", "full": "9999px" }, spacing: { "margin-tablet": "1.5rem", "space-xl": "2rem", "space-sm": "0.5rem", "space-lg": "1.5rem", "space-md": "1rem", "space-xs": "0.25rem", "gutter": "1rem", "margin": "1rem" }, fontFamily: { "headline-md": ["Inter"], "label-sm": ["Inter"], "label-lg": ["Inter"], "headline-lg": ["Inter"], "display-currency": ["Inter"], "body-md": ["Inter"], "body-lg": ["Inter"], "headline-sm": ["Inter"], "display-currency-mobile": ["Inter"], "label-md": ["Inter"] }, fontSize: { "headline-md": ["22px", { "lineHeight": "28px", "letterSpacing": "0em", "fontWeight": "600" }], "label-sm": ["11px", { "lineHeight": "14px", "letterSpacing": "0.04em", "fontWeight": "500" }], "label-lg": ["14px", { "lineHeight": "20px", "letterSpacing": "0.02em", "fontWeight": "600" }], "headline-lg": ["28px", { "lineHeight": "36px", "letterSpacing": "-0.01em", "fontWeight": "600" }], "display-currency": ["36px", { "lineHeight": "44px", "letterSpacing": "-0.02em", "fontWeight": "700" }], "body-md": ["14px", { "lineHeight": "20px", "letterSpacing": "0.01em", "fontWeight": "400" }], "body-lg": ["16px", { "lineHeight": "24px", "letterSpacing": "0.01em", "fontWeight": "400" }], "headline-sm": ["18px", { "lineHeight": "24px", "letterSpacing": "0em", "fontWeight": "600" }], "display-currency-mobile": ["30px", { "lineHeight": "38px", "letterSpacing": "-0.01em", "fontWeight": "700" }], "label-md": ["12px", { "lineHeight": "16px", "letterSpacing": "0.04em", "fontWeight": "600" }] } } } };</script><style>@layer base{html,body{width:100%;margin:0;padding:0;min-height:100%;}body{overscroll-behavior-y:none;-webkit-tap-highlight-color:transparent;}.pb-safe{padding-bottom:env(safe-area-inset-bottom,0px);}.pt-safe{padding-top:env(safe-area-inset-top,0px);}}::-webkit-scrollbar{display:none;}</style><style>
    body {
      min-height: max(884px, 100dvh);
    }
  </style>
</head><body class="bg-surface text-on-surface font-body-md text-body-md antialiased selection:bg-secondary-container"><header class="fixed top-0 w-full z-50 pt-safe bg-surface/80 backdrop-blur-xl shadow-[0_1px_8px_rgba(0,0,0,0.04)]"><div class="h-16 px-margin flex items-center justify-between"><div class="flex items-center gap-space-sm"><div class="w-9 h-9 rounded-xl bg-primary-container flex items-center justify-center"><span class="material-symbols-outlined text-on-primary text-[22px]">account_balance_wallet</span></div><h1 class="font-headline-sm text-headline-sm text-on-surface tracking-tight font-semibold">Báo Cáo</h1></div><div class="flex items-center gap-space-xs"><button aria-label="Thông báo" class="w-11 h-11 flex items-center justify-center rounded-full text-on-surface-variant hover:bg-surface-container active:bg-surface-container-high transition-colors"><span class="material-symbols-outlined text-[24px]">notifications</span></button><div class="w-8 h-8 rounded-full bg-primary flex items-center justify-center shadow-sm"><span class="material-symbols-outlined text-on-primary text-[18px]">person</span></div></div></div></header><main class="flex flex-col relative w-full pt-16 pb-24 bg-surface min-h-screen"><div class="flex flex-col w-full pb-8 px-margin gap-space-md">
<!-- Period & Date Selector Header -->
<div class="flex flex-col gap-space-sm pt-space-xs">
<!-- Time Grain Segmented Buttons (Tuần | Tháng | Năm) -->
<div class="bg-surface-container-high p-1 rounded-full flex items-center justify-between shadow-sm">
<button class="flex-1 py-1.5 rounded-full font-label-md text-label-md text-on-surface-variant text-center transition-all hover:text-on-surface">
        Tuần
      </button>
<button class="flex-1 py-1.5 rounded-full font-label-md text-label-md bg-surface-container-lowest text-primary font-semibold shadow-sm text-center transition-all">
        Tháng
      </button>
<button class="flex-1 py-1.5 rounded-full font-label-md text-label-md text-on-surface-variant text-center transition-all hover:text-on-surface">
        Năm
      </button>
</div><div class="text-xs text-outline text-center -mt-1 font-label-sm">Kỳ này chưa kết thúc</div>
<!-- Date Navigation Toolbar -->
<div class="flex items-center justify-between bg-surface-container-lowest px-space-md py-2.5 rounded-xl shadow-sm">
<button aria-label="Tháng trước" class="w-10 h-10 flex items-center justify-center rounded-full text-on-surface-variant hover:bg-surface-container active:scale-95 transition-all">
<span class="material-symbols-outlined text-[20px]">chevron_left</span>
</button>
<div class="flex items-center gap-space-xs text-on-surface">
<span class="material-symbols-outlined text-primary text-[20px]">calendar_month</span>
<span class="font-headline-sm text-headline-sm font-semibold tracking-tight">Tháng 11/2026</span>
</div>
<button aria-label="Tháng sau" class="w-10 h-10 flex items-center justify-center rounded-full text-on-surface-variant hover:bg-surface-container active:scale-95 transition-all">
<span class="material-symbols-outlined text-[20px]">chevron_right</span>
</button>
</div><div class="text-xs text-outline text-center -mt-1 font-label-sm">Kỳ này chưa kết thúc</div>
<!-- Cashflow Mode Toggle (Chi | Thu) -->
<div class="grid grid-cols-2 p-1 bg-surface-container-high rounded-xl gap-1">
<button class="flex items-center justify-center gap-1.5 py-2.5 rounded-lg bg-surface-container-lowest text-primary font-label-lg text-label-lg shadow-sm font-semibold transition-all">
<span class="material-symbols-outlined text-[18px]">arrow_outward</span>
<span>Chi tiêu</span>
</button>
<button class="flex items-center justify-center gap-1.5 py-2.5 rounded-lg text-on-surface-variant font-label-lg text-label-lg transition-all hover:text-on-surface">
<span class="material-symbols-outlined text-[18px]">arrow_downward</span>
<span>Thu nhập</span>
</button>
</div>
</div>
<!-- Main Donut Analysis Card -->
<div class="bg-surface-container-lowest rounded-2xl p-space-lg shadow-sm flex flex-col items-center">
<div class="w-full flex items-center justify-between mb-space-sm">
<span class="font-label-lg text-label-lg text-on-surface-variant font-semibold">Cơ cấu chi tiêu</span>
<span class="inline-flex items-center px-2 py-0.5 rounded-full bg-secondary-container text-on-secondary-container font-label-sm text-label-sm font-semibold">
        4 danh mục
      </span>
</div>
<!-- Interactive / Tactile Donut Chart -->
<div class="relative w-56 h-56 my-2 flex items-center justify-center">
<svg class="w-full h-full -rotate-90" viewbox="0 0 160 160">
<!-- Circumference = 2 * PI * 62 ≈ 389.56 -->
<!-- Track Background -->
<circle cx="80" cy="80" fill="transparent" r="62" stroke="#eceef0" stroke-width="20"></circle>
<!-- Di chuyển: 7.7% -> stroke-dasharray="30 360", offset = -(239.6 + 69.7 + 49.9) = -359.2 -->
<circle class="transition-all duration-700 ease-out" cx="80" cy="80" fill="transparent" r="62" stroke="#38bdf8" stroke-dasharray="30 360" stroke-dashoffset="-359.5" stroke-width="20"></circle>
<!-- Hóa đơn: 12.8% -> stroke-dasharray="49.9 340", offset = -(239.6 + 69.7) = -309.3 -->
<circle class="transition-all duration-700 ease-out" cx="80" cy="80" fill="transparent" r="62" stroke="#f59e0b" stroke-dasharray="49.9 340" stroke-dashoffset="-309.3" stroke-width="20"></circle>
<!-- Giải trí: 17.9% -> stroke-dasharray="69.7 320", offset = -239.6 -->
<circle class="transition-all duration-700 ease-out" cx="80" cy="80" fill="transparent" r="62" stroke="#ea580c" stroke-dasharray="69.7 320" stroke-dashoffset="-239.6" stroke-width="20"></circle>
<!-- Ăn uống: 61.5% -> stroke-dasharray="239.6 150", offset = 0 -->
<circle class="transition-all duration-700 ease-out" cx="80" cy="80" fill="transparent" r="62" stroke="#005c55" stroke-dasharray="239.6 150" stroke-dashoffset="0" stroke-width="20"></circle>
</svg>
<!-- Donut Center Information -->
<div class="absolute inset-0 flex flex-col items-center justify-center pointer-events-none text-center px-4">
<span class="font-label-sm text-label-sm text-on-surface-variant font-medium uppercase tracking-wider">Tổng chi tháng</span>
<span class="font-headline-md text-headline-md font-bold text-on-surface mt-0.5 tracking-tight">3.900.000đ</span>
<span class="mt-1 flex items-center gap-0.5 text-error font-label-sm text-label-sm font-semibold">
<span class="material-symbols-outlined text-[13px]">arrow_upward</span> +30%
        </span>
</div>
</div>
<!-- Category Breakdown Ledger (Legend) -->
<div class="w-full flex flex-col gap-space-sm mt-space-md">
<!-- Item 1: Ăn uống -->
<div class="flex items-center justify-between p-2.5 rounded-xl hover:bg-surface-container-low transition-colors">
<div class="flex items-center gap-space-sm">
<div class="w-10 h-10 rounded-full flex items-center justify-center bg-primary text-on-primary shadow-sm">
<span class="material-symbols-outlined text-[20px]">restaurant</span>
</div>
<div class="flex flex-col">
<span class="font-body-md text-body-md font-semibold text-on-surface">Ăn uống</span>
<div class="flex items-center gap-1.5">
<span class="w-2 h-2 rounded-full bg-[#005c55]"></span>
<span class="font-label-md text-label-md text-on-surface-variant">61,5% chi tiêu</span>
</div>
</div>
</div>
<div class="text-right">
<span class="font-label-lg text-label-lg font-semibold text-on-surface tabular-nums">2.400.000đ</span>
</div>
</div>
<!-- Item 2: Giải trí -->
<div class="flex items-center justify-between p-2.5 rounded-xl hover:bg-surface-container-low transition-colors">
<div class="flex items-center gap-space-sm">
<div class="w-10 h-10 rounded-full flex items-center justify-center bg-[#ea580c] text-on-primary shadow-sm">
<span class="material-symbols-outlined text-[20px]">sports_esports</span>
</div>
<div class="flex flex-col">
<span class="font-body-md text-body-md font-semibold text-on-surface">Giải trí</span>
<div class="flex items-center gap-1.5">
<span class="w-2 h-2 rounded-full bg-[#ea580c]"></span>
<span class="font-label-md text-label-md text-on-surface-variant">17,9% chi tiêu</span>
</div>
</div>
</div>
<div class="text-right">
<span class="font-label-lg text-label-lg font-semibold text-on-surface tabular-nums">700.000đ</span>
</div>
</div>
<!-- Item 3: Hóa đơn & tiện ích -->
<div class="flex items-center justify-between p-2.5 rounded-xl hover:bg-surface-container-low transition-colors">
<div class="flex items-center gap-space-sm">
<div class="w-10 h-10 rounded-full flex items-center justify-center bg-[#f59e0b] text-on-primary shadow-sm">
<span class="material-symbols-outlined text-[20px]">receipt</span>
</div>
<div class="flex flex-col">
<span class="font-body-md text-body-md font-semibold text-on-surface">Hóa đơn &amp; tiện ích</span>
<div class="flex items-center gap-1.5">
<span class="w-2 h-2 rounded-full bg-[#f59e0b]"></span>
<span class="font-label-md text-label-md text-on-surface-variant">12,8% chi tiêu</span>
</div>
</div>
</div>
<div class="text-right">
<span class="font-label-lg text-label-lg font-semibold text-on-surface tabular-nums">500.000đ</span>
</div>
</div>
<!-- Item 4: Di chuyển -->
<div class="flex items-center justify-between p-2.5 rounded-xl hover:bg-surface-container-low transition-colors">
<div class="flex items-center gap-space-sm">
<div class="w-10 h-10 rounded-full flex items-center justify-center bg-[#38bdf8] text-on-primary shadow-sm">
<span class="material-symbols-outlined text-[20px]">directions_car</span>
</div>
<div class="flex flex-col">
<span class="font-body-md text-body-md font-semibold text-on-surface">Di chuyển</span>
<div class="flex items-center gap-1.5">
<span class="w-2 h-2 rounded-full bg-[#38bdf8]"></span>
<span class="font-label-md text-label-md text-on-surface-variant">7,7% chi tiêu</span>
</div>
</div>
</div>
<div class="text-right">
<span class="font-label-lg text-label-lg font-semibold text-on-surface tabular-nums">300.000đ</span>
</div>
</div>
</div>
</div>
<!-- Comparison Card -->
<div class="bg-surface-container-lowest rounded-2xl p-space-md shadow-sm flex flex-col gap-space-sm"><div class="flex items-center justify-between"><div class="flex items-center gap-space-xs"><span class="material-symbols-outlined text-primary text-[20px]">compare_arrows</span><span class="font-headline-sm text-headline-sm font-semibold text-on-surface">So sánh với Tháng 10</span></div><span class="font-label-sm text-label-sm text-on-surface-variant font-medium">Tháng liền kề</span></div><div class="grid grid-cols-3 gap-2 mt-1"><div class="bg-error-container/40 p-2.5 rounded-xl flex flex-col justify-between min-w-0 shadow-xs"><div class="flex items-center gap-1"><div class="w-6 h-6 rounded-full bg-error flex items-center justify-center shrink-0"><span class="material-symbols-outlined text-on-error text-[14px]">arrow_outward</span></div><span class="font-label-sm text-[11px] font-semibold text-on-surface-variant truncate">Chi tiêu</span></div><div class="mt-2"><div class="font-headline-sm text-[13px] font-bold text-error leading-tight">3.900.000đ</div><div class="flex items-center gap-0.5 mt-0.5"><span class="text-[10px] font-bold text-error">+30%</span><span class="text-[9px] text-on-surface-variant truncate">(+900k)</span></div></div></div><div class="bg-secondary-container/60 p-2.5 rounded-xl flex flex-col justify-between min-w-0 shadow-xs"><div class="flex items-center gap-1"><div class="w-6 h-6 rounded-full bg-primary-container flex items-center justify-center shrink-0"><span class="material-symbols-outlined text-on-primary text-[14px]">arrow_downward</span></div><span class="font-label-sm text-[11px] font-semibold text-on-surface-variant truncate">Thu nhập</span></div><div class="mt-2"><div class="font-headline-sm text-[13px] font-bold text-primary leading-tight">17.000.000đ</div><div class="flex items-center gap-0.5 mt-0.5"><span class="text-[10px] font-bold text-primary">+13%</span><span class="text-[9px] text-on-surface-variant truncate">(+2.0M)</span></div></div></div><div class="bg-surface-container-high/60 p-2.5 rounded-xl flex flex-col justify-between min-w-0 shadow-xs"><div class="flex items-center gap-1"><div class="w-6 h-6 rounded-full bg-tertiary-container flex items-center justify-center shrink-0"><span class="material-symbols-outlined text-on-primary text-[14px]">savings</span></div><span class="font-label-sm text-[11px] font-semibold text-on-surface-variant truncate">Chênh lệch</span></div><div class="mt-2"><div class="font-headline-sm text-[13px] font-bold text-primary leading-tight">13.100.000đ</div><div class="flex items-center gap-0.5 mt-0.5"><span class="text-[10px] font-semibold text-primary">Thặng dư</span></div></div></div></div></div>
<!-- Weekly Bar Chart Breakdown -->
<div class="bg-surface-container-lowest rounded-2xl p-space-lg shadow-sm flex flex-col gap-space-md"><div class="flex items-center justify-between"><div class="flex flex-col"><span class="font-headline-sm text-headline-sm font-semibold text-on-surface">Chi tiêu theo tuần</span><span class="font-label-sm text-label-sm text-on-surface-variant">Phân bổ 6 kỳ trong Tháng 11</span></div><div class="flex items-center gap-2"><div class="flex items-center gap-1 bg-surface-container-high px-2 py-0.5 rounded-full text-on-surface-variant font-label-sm text-label-sm"><span class="w-2 h-2 rounded-full bg-primary-container"></span><span>Thu</span></div><div class="flex items-center gap-1 bg-surface-container-high px-2 py-0.5 rounded-full text-on-surface-variant font-label-sm text-label-sm"><span class="w-2 h-2 rounded-full bg-[#ea580c]"></span><span>Chi</span></div></div></div><div class="w-full flex flex-col pt-4"><div class="relative w-full h-44 flex items-end justify-between px-1 pb-2"><div class="absolute inset-x-0 top-3 flex items-center opacity-30 pointer-events-none"><div class="w-full h-px bg-outline"></div></div><span class="absolute right-0 top-0 font-label-sm text-[10px] text-outline font-semibold">6.000k</span><div class="absolute inset-x-0 top-20 flex items-center opacity-20 pointer-events-none"><div class="w-full h-px bg-outline"></div></div><span class="absolute right-0 top-[72px] font-label-sm text-[10px] text-outline font-semibold">3.000k</span><div class="absolute inset-x-0 bottom-2 flex items-center opacity-40"><div class="w-full h-px bg-outline"></div></div><div class="flex flex-col items-center gap-1 z-10"><div class="flex items-end gap-0.5"><div class="w-2.5 bg-primary-container rounded-t-sm shadow-xs" style="height: 20px;" title="Thu: 1.000k"></div><div class="w-2.5 bg-[#ea580c] rounded-t-sm shadow-xs" style="height: 8px;" title="Chi: 350k"></div></div></div><div class="flex flex-col items-center gap-1 z-10"><div class="flex items-end gap-0.5"><div class="w-2.5 bg-primary-container rounded-t-sm shadow-xs" style="height: 120px;" title="Thu: 6.000k (Lương)"></div><div class="w-2.5 bg-[#ea580c] rounded-t-sm shadow-xs" style="height: 18px;" title="Chi: 800k"></div></div></div><div class="flex flex-col items-center gap-1 z-10"><div class="flex items-end gap-0.5"><div class="w-2.5 bg-primary-container rounded-t-sm shadow-xs" style="height: 50px;" title="Thu: 2.500k"></div><div class="w-2.5 bg-[#ea580c] rounded-t-sm shadow-xs" style="height: 15px;" title="Chi: 650k"></div></div></div><div class="flex flex-col items-center gap-1 z-10"><div class="flex items-end gap-0.5"><div class="w-2.5 bg-primary-container rounded-t-sm shadow-xs" style="height: 60px;" title="Thu: 3.000k"></div><div class="w-2.5 bg-[#ea580c] rounded-t-sm shadow-xs" style="height: 16px;" title="Chi: 700k"></div></div></div><div class="flex flex-col items-center gap-1 z-10 relative"><div class="absolute -top-6 px-1 py-0.2 rounded bg-error text-on-error font-label-sm text-[8px] font-bold shadow-xs whitespace-nowrap">1.400k (Đỉnh)</div><div class="flex items-end gap-0.5"><div class="w-2.5 bg-primary-container rounded-t-sm shadow-xs" style="height: 80px;" title="Thu: 4.000k"></div><div class="w-2.5 bg-[#ea580c] rounded-t-sm shadow-sm ring-1 ring-[#ea580c]" style="height: 32px;" title="Chi: 1.400k"></div></div></div><div class="flex flex-col items-center gap-1 z-10"><div class="flex items-end gap-0.5"><div class="w-2.5 bg-primary-container rounded-t-sm shadow-xs" style="height: 10px;" title="Thu: 500k"></div><div class="w-2.5 bg-surface-container-high rounded-full" style="height: 4px;" title="Chi: 0đ"></div></div></div></div><div class="flex justify-between px-0.5 pt-2"><span class="text-center font-label-sm text-[11px] text-on-surface-variant font-medium">1/11</span><span class="text-center font-label-sm text-[11px] text-on-surface-variant font-medium">2–8</span><span class="text-center font-label-sm text-[11px] text-on-surface-variant font-medium">9–15</span><span class="text-center font-label-sm text-[11px] text-on-surface-variant font-medium">16–22</span><span class="text-center font-label-sm text-[11px] text-primary font-bold">23–29</span><span class="text-center font-label-sm text-[11px] text-outline font-medium">30/11</span></div></div></div>
<!-- Footnote & Transparency Reassurance Banner -->
<div class="bg-surface-container-low rounded-xl p-space-md flex items-start gap-space-sm">
<span class="material-symbols-outlined text-primary text-[20px] shrink-0 mt-0.5">info</span>
<p class="font-body-md text-body-md text-on-surface-variant leading-relaxed">
<span class="font-semibold text-on-surface">Lưu ý:</span> Các giao dịch chuyển tiền giữa các ví không được tính vào báo cáo thu/chi để bảo đảm tính chuẩn xác của dòng tiền thực tế.
    </p>
</div>
</div></main><nav class="fixed bottom-0 w-full z-50 pb-safe bg-surface/85 backdrop-blur-xl shadow-[0_-2px_12px_rgba(0,0,0,0.04)]" data-active-classes="text-primary font-semibold"><div class="h-16 px-space-xs flex items-center justify-around"><a class="flex flex-col items-center justify-center min-w-[56px] min-h-[48px] px-1 text-on-surface-variant hover:text-primary transition-colors" data-path="tong-quan" href="#"><span class="material-symbols-outlined text-[24px]">dashboard</span><span class="font-label-sm text-label-sm mt-0.5 tracking-tight">Tổng quan</span></a><a class="flex flex-col items-center justify-center min-w-[56px] min-h-[48px] px-1 text-on-surface-variant hover:text-primary transition-colors" data-path="giao-dich" href="#"><span class="material-symbols-outlined text-[24px]">receipt_long</span><span class="font-label-sm text-label-sm mt-0.5 tracking-tight">Giao dịch</span></a><a class="flex flex-col items-center justify-center min-w-[56px] min-h-[48px] px-1 text-on-surface-variant hover:text-primary transition-colors" data-path="bao-cao" href="#"><span class="material-symbols-outlined text-[24px]">insights</span><span class="font-label-sm text-label-sm mt-0.5 tracking-tight">Báo cáo</span></a><a class="flex flex-col items-center justify-center min-w-[56px] min-h-[48px] px-1 text-on-surface-variant hover:text-primary transition-colors" data-path="ngan-sach" href="#"><span class="material-symbols-outlined text-[24px]">account_balance</span><span class="font-label-sm text-label-sm mt-0.5 tracking-tight">Ngân sách</span></a><a class="flex flex-col items-center justify-center min-w-[56px] min-h-[48px] px-1 text-on-surface-variant hover:text-primary transition-colors" data-path="them" href="#"><span class="material-symbols-outlined text-[24px]">more_horiz</span><span class="font-label-sm text-label-sm mt-0.5 tracking-tight">Thêm</span></a></div></nav></body></html>

