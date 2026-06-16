<!DOCTYPE html>

<html class="light" lang="pt-BR"><head>
<meta charset="utf-8"/>
<meta content="width=device-width, initial-scale=1.0" name="viewport"/>
<title>Auditoria - Sistema Operis</title>
<script src="https://cdn.tailwindcss.com?plugins=forms,container-queries"></script>
<link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&amp;display=swap" rel="stylesheet"/>
<link href="https://fonts.googleapis.com" rel="preconnect"/>
<link crossorigin="" href="https://fonts.gstatic.com" rel="preconnect"/>
<link href="https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@400;500;600&amp;family=Inter:wght@600;700&amp;display=swap" rel="stylesheet"/>
<link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&amp;display=swap" rel="stylesheet"/>
<script id="tailwind-config">
        tailwind.config = {
            darkMode: "class",
            theme: {
                extend: {
                    "colors": {
                        "on-secondary-fixed-variant": "#2e4f00",
                        "surface-variant": "#e4e2e2",
                        "on-secondary": "#ffffff",
                        "on-surface-variant": "#40493d",
                        "surface-container-low": "#f5f3f3",
                        "secondary-container": "#b9f474",
                        "surface-container-highest": "#e4e2e2",
                        "error": "#ba1a1a",
                        "on-tertiary": "#ffffff",
                        "primary": "#0d631b",
                        "error-container": "#ffdad6",
                        "on-primary-fixed-variant": "#005312",
                        "surface": "#fbf9f8",
                        "inverse-surface": "#303031",
                        "tertiary-fixed": "#d6e3ff",
                        "primary-container": "#2e7d32",
                        "tertiary-container": "#246dc8",
                        "on-surface": "#1b1c1c",
                        "background": "#fbf9f8",
                        "on-tertiary-fixed-variant": "#00468c",
                        "secondary-fixed": "#b9f474",
                        "on-secondary-fixed": "#0f2000",
                        "on-background": "#1b1c1c",
                        "secondary": "#3e6a00",
                        "on-primary": "#ffffff",
                        "secondary-fixed-dim": "#9ed75b",
                        "on-error-container": "#93000a",
                        "surface-bright": "#fbf9f8",
                        "primary-fixed": "#a3f69c",
                        "on-tertiary-container": "#edf1ff",
                        "surface-container-high": "#e9e8e7",
                        "on-error": "#ffffff",
                        "on-tertiary-fixed": "#001b3d",
                        "tertiary": "#0054a7",
                        "outline-variant": "#bfcaba",
                        "surface-tint": "#1b6d24",
                        "tertiary-fixed-dim": "#a9c7ff",
                        "surface-dim": "#dbdad9",
                        "on-primary-container": "#cbffc2",
                        "inverse-on-surface": "#f2f0f0",
                        "primary-fixed-dim": "#88d982",
                        "inverse-primary": "#88d982",
                        "surface-container": "#efeded",
                        "on-secondary-container": "#437000",
                        "outline": "#707a6c",
                        "surface-container-lowest": "#ffffff",
                        "on-primary-fixed": "#002204"
                    },
                    "borderRadius": {
                        "DEFAULT": "0.25rem",
                        "lg": "0.5rem",
                        "xl": "0.75rem",
                        "full": "9999px"
                    },
                    "spacing": {
                        "gutter": "24px",
                        "unit": "4px",
                        "margin-desktop": "32px",
                        "margin-mobile": "16px",
                        "sidebar-width": "260px",
                        "topbar-height": "64px"
                    },
                    "fontFamily": {
                        "label-sm": ["Be Vietnam Pro"],
                        "body-lg": ["Be Vietnam Pro"],
                        "headline-lg-mobile": ["Inter"],
                        "body-md": ["Be Vietnam Pro"],
                        "headline-md": ["Inter"],
                        "headline-xl": ["Inter"],
                        "headline-lg": ["Inter"],
                        "label-md": ["Be Vietnam Pro"]
                    },
                    "fontSize": {
                        "label-sm": ["11px", { "lineHeight": "14px", "fontWeight": "500" }],
                        "body-lg": ["16px", { "lineHeight": "24px", "fontWeight": "400" }],
                        "headline-lg-mobile": ["20px", { "lineHeight": "28px", "fontWeight": "600" }],
                        "body-md": ["14px", { "lineHeight": "20px", "fontWeight": "400" }],
                        "headline-md": ["20px", { "lineHeight": "28px", "fontWeight": "600" }],
                        "headline-xl": ["32px", { "lineHeight": "40px", "letterSpacing": "-0.02em", "fontWeight": "700" }],
                        "headline-lg": ["24px", { "lineHeight": "32px", "fontWeight": "600" }],
                        "label-md": ["12px", { "lineHeight": "16px", "fontWeight": "600" }]
                    }
                }
            }
        }
    </script>
<style>
        .material-symbols-outlined {
            font-variation-settings: 'FILL' 0, 'wght' 400, 'GRAD' 0, 'opsz' 24;
        }
        .material-symbols-outlined.filled {
            font-variation-settings: 'FILL' 1;
        }
        
        /* Ambient Background */
        body {
            background-color: #F8F9FA;
            background-image: 
                radial-gradient(at 0% 0%, rgba(203, 255, 194, 0.15) 0px, transparent 50%),
                radial-gradient(at 100% 0%, rgba(185, 244, 116, 0.1) 0px, transparent 50%);
            background-attachment: fixed;
        }

        /* Subtle scrollbar */
        ::-webkit-scrollbar {
            width: 8px;
            height: 8px;
        }
        ::-webkit-scrollbar-track {
            background: transparent;
        }
        ::-webkit-scrollbar-thumb {
            background: #bfcaba;
            border-radius: 4px;
        }
        ::-webkit-scrollbar-thumb:hover {
            background: #707a6c;
        }
    </style>

</head>
<body class="bg-background text-on-background font-body-md min-h-screen flex antialiased">
<!-- SideNavBar -->
<aside class="fixed left-0 top-0 h-full flex flex-col py-6 px-4 w-[260px] bg-primary-container dark:bg-on-primary-fixed-variant border-r border-outline-variant dark:border-outline z-50">
<!-- Brand Header -->
<div class="flex items-center gap-3 px-2 mb-8">
<div class="w-10 h-10 rounded-lg bg-surface flex items-center justify-center shadow-sm">
<span class="material-symbols-outlined text-primary text-2xl filled" data-icon="security">security</span>
</div>
<div>
<h1 class="text-headline-md font-headline-md font-bold text-on-primary-container dark:text-primary-fixed tracking-tight">Sistema Operis</h1>
<p class="text-label-sm font-label-sm text-on-primary-container/80">Segurança do Trabalho</p>
</div>
</div>
<!-- Navigation Tabs -->
<nav class="flex-1 overflow-y-auto space-y-1">
<a class="flex items-center gap-3 px-3 py-2.5 rounded-lg text-on-primary-container/80 dark:text-primary-fixed-dim hover:bg-white/10 hover:bg-primary dark:hover:bg-primary-fixed-dim hover:text-white dark:hover:text-on-primary-fixed transition-all duration-150" href="#">
<span class="material-symbols-outlined" data-icon="dashboard">dashboard</span>
<span class="text-body-md font-body-md font-medium">Dashboard</span>
</a>
<a class="flex items-center gap-3 px-3 py-2.5 rounded-lg text-on-primary-container/80 dark:text-primary-fixed-dim hover:bg-white/10 hover:bg-primary dark:hover:bg-primary-fixed-dim hover:text-white dark:hover:text-on-primary-fixed transition-all duration-150" href="#">
<span class="material-symbols-outlined" data-icon="group">group</span>
<span class="text-body-md font-body-md font-medium">Colaboradores</span>
</a>
<a class="flex items-center gap-3 px-3 py-2.5 rounded-lg text-on-primary-container/80 dark:text-primary-fixed-dim hover:bg-white/10 hover:bg-primary dark:hover:bg-primary-fixed-dim hover:text-white dark:hover:text-on-primary-fixed transition-all duration-150" href="#">
<span class="material-symbols-outlined" data-icon="safety_check">safety_check</span>
<span class="text-body-md font-body-md font-medium">EPIs</span>
</a>
<a class="flex items-center gap-3 px-3 py-2.5 rounded-lg text-on-primary-container/80 dark:text-primary-fixed-dim hover:bg-white/10 hover:bg-primary dark:hover:bg-primary-fixed-dim hover:text-white dark:hover:text-on-primary-fixed transition-all duration-150" href="#">
<span class="material-symbols-outlined" data-icon="school">school</span>
<span class="text-body-md font-body-md font-medium">Treinamentos</span>
</a>
<a class="flex items-center gap-3 px-3 py-2.5 rounded-lg text-on-primary-container/80 dark:text-primary-fixed-dim hover:bg-white/10 hover:bg-primary dark:hover:bg-primary-fixed-dim hover:text-white dark:hover:text-on-primary-fixed transition-all duration-150" href="#">
<span class="material-symbols-outlined" data-icon="medical_services">medical_services</span>
<span class="text-body-md font-body-md font-medium">Exames</span>
</a>
<a class="flex items-center gap-3 px-3 py-2.5 rounded-lg text-on-primary-container/80 dark:text-primary-fixed-dim hover:bg-white/10 hover:bg-primary dark:hover:bg-primary-fixed-dim hover:text-white dark:hover:text-on-primary-fixed transition-all duration-150" href="#">
<span class="material-symbols-outlined" data-icon="warning">warning</span>
<span class="text-body-md font-body-md font-medium">Incidentes</span>
</a>
<a class="flex items-center gap-3 px-3 py-2.5 rounded-lg text-on-primary-container/80 dark:text-primary-fixed-dim hover:bg-white/10 hover:bg-primary dark:hover:bg-primary-fixed-dim hover:text-white dark:hover:text-on-primary-fixed transition-all duration-150" href="#">
<span class="material-symbols-outlined" data-icon="domain">domain</span>
<span class="text-body-md font-body-md font-medium">Setores</span>
</a>
<a class="flex items-center gap-3 px-3 py-2.5 rounded-lg text-on-primary-container/80 dark:text-primary-fixed-dim hover:bg-white/10 hover:bg-primary dark:hover:bg-primary-fixed-dim hover:text-white dark:hover:text-on-primary-fixed transition-all duration-150" href="#">
<span class="material-symbols-outlined" data-icon="badge">badge</span>
<span class="text-body-md font-body-md font-medium">Cargos</span>
</a>
<a class="flex items-center gap-3 px-3 py-2.5 rounded-lg text-on-primary-container/80 dark:text-primary-fixed-dim hover:bg-white/10 hover:bg-primary dark:hover:bg-primary-fixed-dim hover:text-white dark:hover:text-on-primary-fixed transition-all duration-150" href="#">
<span class="material-symbols-outlined" data-icon="pending_actions">pending_actions</span>
<span class="text-body-md font-body-md font-medium">Solicitações</span>
</a>
<a class="flex items-center gap-3 px-3 py-2.5 rounded-lg text-on-primary-container/80 dark:text-primary-fixed-dim hover:bg-white/10 hover:bg-primary dark:hover:bg-primary-fixed-dim hover:text-white dark:hover:text-on-primary-fixed transition-all duration-150" href="#">
<span class="material-symbols-outlined" data-icon="person_settings">reset_settings</span>
<span class="text-body-md font-body-md font-medium">Usuários</span>
</a>
<!-- Active State for Auditoria -->
<a class="flex items-center gap-3 px-3 py-2.5 rounded-lg bg-on-primary-fixed-variant/20 dark:bg-primary-fixed/20 text-on-primary-container dark:text-primary-fixed border-l-4 border-on-primary-fixed scale-98 transition-all duration-150" href="#">
<span class="material-symbols-outlined filled" data-icon="policy">policy</span>
<span class="text-body-md font-body-md font-medium">Auditoria</span>
</a>
</nav>
<!-- Bottom Settings/Profile could go here if needed by layout, but omitting to stick strictly to JSON tabs -->
</aside>
<!-- Main Content Wrapper -->
<div class="flex-1 ml-[260px] flex flex-col min-h-screen">
<!-- TopNavBar -->
<header class="fixed top-0 right-0 left-[260px] h-16 flex justify-between items-center px-8 z-40 bg-surface dark:bg-surface-dim border-b border-outline-variant dark:border-outline shadow-sm dark:shadow-none">
<!-- Left Side Search -->
<div class="flex-1 max-w-md">
<div class="relative group">
<span class="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant/60 group-focus-within:text-primary transition-colors" data-icon="search">search</span>
<input class="w-full pl-10 pr-4 py-2 bg-surface-container-low border border-outline-variant rounded-full text-body-md focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all placeholder:text-on-surface-variant/50" placeholder="Buscar registros..." type="text"/>
</div>
</div>
<!-- Right Actions -->
<div class="flex items-center gap-4">
<div class="flex items-center gap-2">
<button class="p-2 rounded-full text-on-surface-variant dark:text-surface-variant hover:bg-surface-container dark:hover:bg-surface-container-high transition-colors">
<span class="material-symbols-outlined" data-icon="notifications">notifications</span>
</button>
<button class="p-2 rounded-full text-on-surface-variant dark:text-surface-variant hover:bg-surface-container dark:hover:bg-surface-container-high transition-colors">
<span class="material-symbols-outlined" data-icon="settings">settings</span>
</button>
</div>
<div class="h-6 w-px bg-outline-variant mx-2"></div>
<div class="flex items-center gap-3">
<div class="flex flex-col items-end">
<span class="text-label-md font-label-md text-on-surface">Admin System</span>
<button class="text-label-sm font-label-sm text-error hover:text-error/80 transition-colors">Sair</button>
</div>
<div class="w-9 h-9 rounded-full bg-secondary-container flex items-center justify-center overflow-hidden border border-outline-variant shadow-sm">
<span class="material-symbols-outlined text-on-secondary-container" data-icon="person">person</span>
</div>
</div>
</div>
</header>
<!-- Main Canvas -->
<main class="flex-1 mt-[64px] p-margin-desktop space-y-6">
<!-- Page Header -->
<div class="flex items-center justify-between">
<div>
<h2 class="text-headline-lg font-headline-lg text-on-surface">Registro de Auditoria</h2>
<p class="text-body-md font-body-md text-on-surface-variant mt-1">Histórico completo de ações e alterações no sistema.</p>
</div>
<div class="flex items-center gap-3">
<button class="flex items-center gap-2 px-4 py-2 border border-outline rounded-lg text-body-md font-body-md text-on-surface hover:bg-surface-container transition-colors shadow-sm bg-surface">
<span class="material-symbols-outlined text-[18px]" data-icon="download">download</span>
                        Exportar CSV
                    </button>
</div>
</div>
<!-- Filters Bento Box -->
<section class="bg-surface border border-outline-variant rounded-xl shadow-[0px_4px_12px_rgba(0,0,0,0.05)] p-5 relative overflow-hidden">
<!-- Subtle decorative background element for the filter card -->
<div class="absolute -right-20 -top-20 w-64 h-64 bg-primary/5 rounded-full blur-3xl pointer-events-none"></div>
<div class="flex flex-wrap items-end gap-4 relative z-10">
<!-- Período -->
<div class="flex-1 min-w-[200px]">
<label class="block text-label-sm font-label-sm text-on-surface-variant mb-1.5 uppercase tracking-wider">Período</label>
<div class="flex items-center border border-outline-variant rounded-lg bg-surface-container-low overflow-hidden focus-within:ring-2 focus-within:ring-primary focus-within:border-transparent transition-all">
<span class="material-symbols-outlined text-on-surface-variant/60 pl-3" data-icon="calendar_month">calendar_month</span>
<select class="w-full bg-transparent border-none text-body-md text-on-surface focus:ring-0 py-2">
<option>Últimos 7 dias</option>
<option>Últimos 30 dias</option>
<option>Este Mês</option>
<option>Mês Passado</option>
<option>Personalizado...</option>
</select>
</div>
</div>
<!-- Tipo de Evento -->
<div class="flex-1 min-w-[200px]">
<label class="block text-label-sm font-label-sm text-on-surface-variant mb-1.5 uppercase tracking-wider">Tipo de Evento</label>
<div class="flex items-center border border-outline-variant rounded-lg bg-surface-container-low overflow-hidden focus-within:ring-2 focus-within:ring-primary focus-within:border-transparent transition-all">
<span class="material-symbols-outlined text-on-surface-variant/60 pl-3" data-icon="filter_list">filter_list</span>
<select class="w-full bg-transparent border-none text-body-md text-on-surface focus:ring-0 py-2">
<option value="all">Todos os Eventos</option>
<option value="create">Criação (Create)</option>
<option value="update">Atualização (Update)</option>
<option value="delete">Exclusão (Delete)</option>
<option value="login">Acesso (Login/Logout)</option>
<option value="permission">Alteração de Permissão</option>
</select>
</div>
</div>
<!-- Entidade -->
<div class="flex-1 min-w-[200px]">
<label class="block text-label-sm font-label-sm text-on-surface-variant mb-1.5 uppercase tracking-wider">Módulo/Entidade</label>
<div class="flex items-center border border-outline-variant rounded-lg bg-surface-container-low overflow-hidden focus-within:ring-2 focus-within:ring-primary focus-within:border-transparent transition-all">
<span class="material-symbols-outlined text-on-surface-variant/60 pl-3" data-icon="view_module">view_module</span>
<select class="w-full bg-transparent border-none text-body-md text-on-surface focus:ring-0 py-2">
<option value="all">Todos os Módulos</option>
<option value="users">Usuários</option>
<option value="roles">Cargos</option>
<option value="departments">Setores</option>
<option value="incidents">Incidentes</option>
<option value="trainings">Treinamentos</option>
</select>
</div>
</div>
<!-- Action Button -->
<div>
<button class="h-[42px] px-6 bg-primary text-on-primary rounded-lg text-label-md font-label-md hover:bg-primary-container shadow-sm transition-all flex items-center gap-2">
<span class="material-symbols-outlined text-[18px]" data-icon="search">search</span>
                            Filtrar
                        </button>
</div>
</div>
</section>
<!-- Data Table Card -->
<div class="bg-surface border border-outline-variant rounded-xl shadow-[0px_4px_12px_rgba(0,0,0,0.05)] overflow-hidden flex flex-col">
<div class="overflow-x-auto">
<table class="w-full text-left border-collapse">
<thead>
<tr class="bg-surface-container-low border-b border-outline-variant">
<th class="px-6 py-4 text-label-sm font-label-sm text-on-surface-variant uppercase tracking-wider font-semibold">Data/Hora</th>
<th class="px-6 py-4 text-label-sm font-label-sm text-on-surface-variant uppercase tracking-wider font-semibold">Evento</th>
<th class="px-6 py-4 text-label-sm font-label-sm text-on-surface-variant uppercase tracking-wider font-semibold">Entidade</th>
<th class="px-6 py-4 text-label-sm font-label-sm text-on-surface-variant uppercase tracking-wider font-semibold">Usuário</th>
<th class="px-6 py-4 text-label-sm font-label-sm text-on-surface-variant uppercase tracking-wider font-semibold">IP Origem</th>
<th class="px-6 py-4 text-label-sm font-label-sm text-on-surface-variant uppercase tracking-wider font-semibold text-right">Ação</th>
</tr>
</thead>
<tbody class="divide-y divide-outline-variant text-body-md">
<!-- Row 1: Delete -->
<tr class="hover:bg-[#F1F8E9] transition-colors group">
<td class="px-6 py-4 whitespace-nowrap">
<div class="text-on-surface font-medium">14/05/2024</div>
<div class="text-label-sm text-on-surface-variant">10:45:22</div>
</td>
<td class="px-6 py-4">
<span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-error-container text-on-error-container text-label-sm font-label-sm border border-error/20">
<span class="w-1.5 h-1.5 rounded-full bg-error"></span>
                                        Exclusão
                                    </span>
</td>
<td class="px-6 py-4">
<div class="flex items-center gap-2">
<span class="material-symbols-outlined text-on-surface-variant text-[18px]" data-icon="badge">badge</span>
<span class="text-on-surface font-medium">Cargo</span>
<span class="text-on-surface-variant text-sm">- ID #1042</span>
</div>
</td>
<td class="px-6 py-4">
<div class="flex items-center gap-2">
<div class="w-6 h-6 rounded-full bg-surface-container-high flex items-center justify-center text-xs font-bold text-on-surface">JP</div>
<div>
<div class="text-on-surface">João Paulo (Admin)</div>
<div class="text-label-sm text-on-surface-variant">joao.admin@operis.com</div>
</div>
</div>
</td>
<td class="px-6 py-4 text-on-surface-variant font-mono text-sm">
                                    192.168.1.45
                                </td>
<td class="px-6 py-4 text-right">
<button class="p-1.5 rounded text-tertiary hover:bg-tertiary-container/20 transition-colors opacity-0 group-hover:opacity-100" title="Ver Detalhes">
<span class="material-symbols-outlined text-[20px]" data-icon="visibility">visibility</span>
</button>
</td>
</tr>
<!-- Row 2: Create -->
<tr class="hover:bg-[#F1F8E9] transition-colors group">
<td class="px-6 py-4 whitespace-nowrap">
<div class="text-on-surface font-medium">14/05/2024</div>
<div class="text-label-sm text-on-surface-variant">09:12:05</div>
</td>
<td class="px-6 py-4">
<span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-primary-container/20 text-primary-container text-label-sm font-label-sm border border-primary-container/30">
<span class="w-1.5 h-1.5 rounded-full bg-primary"></span>
                                        Criação
                                    </span>
</td>
<td class="px-6 py-4">
<div class="flex items-center gap-2">
<span class="material-symbols-outlined text-on-surface-variant text-[18px]" data-icon="warning">warning</span>
<span class="text-on-surface font-medium">Incidente</span>
<span class="text-on-surface-variant text-sm">- Risco Alto</span>
</div>
</td>
<td class="px-6 py-4">
<div class="flex items-center gap-2">
<div class="w-6 h-6 rounded-full bg-surface-container-high flex items-center justify-center text-xs font-bold text-on-surface">MS</div>
<div>
<div class="text-on-surface">Maria Silva (Téc. Seg)</div>
</div>
</div>
</td>
<td class="px-6 py-4 text-on-surface-variant font-mono text-sm">
                                    172.16.2.10
                                </td>
<td class="px-6 py-4 text-right">
<button class="p-1.5 rounded text-tertiary hover:bg-tertiary-container/20 transition-colors opacity-0 group-hover:opacity-100" title="Ver Detalhes">
<span class="material-symbols-outlined text-[20px]" data-icon="visibility">visibility</span>
</button>
</td>
</tr>
<!-- Row 3: Update -->
<tr class="hover:bg-[#F1F8E9] transition-colors group">
<td class="px-6 py-4 whitespace-nowrap">
<div class="text-on-surface font-medium">13/05/2024</div>
<div class="text-label-sm text-on-surface-variant">16:30:11</div>
</td>
<td class="px-6 py-4">
<span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-tertiary-container/20 text-tertiary text-label-sm font-label-sm border border-tertiary/20">
<span class="w-1.5 h-1.5 rounded-full bg-tertiary"></span>
                                        Atualização
                                    </span>
</td>
<td class="px-6 py-4">
<div class="flex items-center gap-2">
<span class="material-symbols-outlined text-on-surface-variant text-[18px]" data-icon="school">school</span>
<span class="text-on-surface font-medium">Treinamento</span>
<span class="text-on-surface-variant text-sm">- NR-35</span>
</div>
</td>
<td class="px-6 py-4">
<div class="flex items-center gap-2">
<div class="w-6 h-6 rounded-full bg-surface-container-high flex items-center justify-center text-xs font-bold text-on-surface">CR</div>
<div>
<div class="text-on-surface">Carlos Roberto</div>
</div>
</div>
</td>
<td class="px-6 py-4 text-on-surface-variant font-mono text-sm">
                                    192.168.1.15
                                </td>
<td class="px-6 py-4 text-right">
<button class="p-1.5 rounded text-tertiary hover:bg-tertiary-container/20 transition-colors opacity-0 group-hover:opacity-100" title="Ver Detalhes">
<span class="material-symbols-outlined text-[20px]" data-icon="visibility">visibility</span>
</button>
</td>
</tr>
<!-- Row 4: Login -->
<tr class="hover:bg-[#F1F8E9] transition-colors group">
<td class="px-6 py-4 whitespace-nowrap">
<div class="text-on-surface font-medium">13/05/2024</div>
<div class="text-label-sm text-on-surface-variant">08:00:02</div>
</td>
<td class="px-6 py-4">
<span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-surface-variant text-on-surface-variant text-label-sm font-label-sm border border-outline-variant">
<span class="w-1.5 h-1.5 rounded-full bg-outline"></span>
                                        Acesso
                                    </span>
</td>
<td class="px-6 py-4">
<div class="flex items-center gap-2">
<span class="material-symbols-outlined text-on-surface-variant text-[18px]" data-icon="login">login</span>
<span class="text-on-surface font-medium">Sistema</span>
<span class="text-on-surface-variant text-sm">- Login Sucesso</span>
</div>
</td>
<td class="px-6 py-4">
<div class="flex items-center gap-2">
<div class="w-6 h-6 rounded-full bg-surface-container-high flex items-center justify-center text-xs font-bold text-on-surface">JP</div>
<div>
<div class="text-on-surface">João Paulo (Admin)</div>
</div>
</div>
</td>
<td class="px-6 py-4 text-on-surface-variant font-mono text-sm">
                                    192.168.1.45
                                </td>
<td class="px-6 py-4 text-right">
<button class="p-1.5 rounded text-tertiary hover:bg-tertiary-container/20 transition-colors opacity-0 group-hover:opacity-100" title="Ver Detalhes">
<span class="material-symbols-outlined text-[20px]" data-icon="visibility">visibility</span>
</button>
</td>
</tr>
<!-- Row 5: Permission -->
<tr class="hover:bg-[#F1F8E9] transition-colors group">
<td class="px-6 py-4 whitespace-nowrap">
<div class="text-on-surface font-medium">12/05/2024</div>
<div class="text-label-sm text-on-surface-variant">14:20:00</div>
</td>
<td class="px-6 py-4">
<span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-secondary-container/30 text-on-secondary-container text-label-sm font-label-sm border border-secondary-container">
<span class="w-1.5 h-1.5 rounded-full bg-secondary"></span>
                                        Permissão
                                    </span>
</td>
<td class="px-6 py-4">
<div class="flex items-center gap-2">
<span class="material-symbols-outlined text-on-surface-variant text-[18px]" data-icon="key">key</span>
<span class="text-on-surface font-medium">Usuário</span>
<span class="text-on-surface-variant text-sm">- ID #005 Alterado</span>
</div>
</td>
<td class="px-6 py-4">
<div class="flex items-center gap-2">
<div class="w-6 h-6 rounded-full bg-surface-container-high flex items-center justify-center text-xs font-bold text-on-surface">JP</div>
<div>
<div class="text-on-surface">João Paulo (Admin)</div>
</div>
</div>
</td>
<td class="px-6 py-4 text-on-surface-variant font-mono text-sm">
                                    192.168.1.45
                                </td>
<td class="px-6 py-4 text-right">
<button class="p-1.5 rounded text-tertiary hover:bg-tertiary-container/20 transition-colors opacity-0 group-hover:opacity-100" title="Ver Detalhes">
<span class="material-symbols-outlined text-[20px]" data-icon="visibility">visibility</span>
</button>
</td>
</tr>
</tbody>
</table>
</div>
<!-- Pagination Footer -->
<div class="px-6 py-4 border-t border-outline-variant bg-surface flex items-center justify-between">
<span class="text-body-md text-on-surface-variant">Mostrando <span class="font-medium text-on-surface">1</span> a <span class="font-medium text-on-surface">5</span> de <span class="font-medium text-on-surface">1,240</span> registros</span>
<div class="flex items-center gap-1">
<button class="p-2 rounded border border-outline-variant text-on-surface-variant hover:bg-surface-container disabled:opacity-50 disabled:cursor-not-allowed" disabled="">
<span class="material-symbols-outlined text-[20px]" data-icon="chevron_left">chevron_left</span>
</button>
<button class="w-8 h-8 rounded bg-primary text-on-primary text-label-md font-label-md flex items-center justify-center">1</button>
<button class="w-8 h-8 rounded border border-outline-variant text-on-surface text-label-md font-label-md flex items-center justify-center hover:bg-surface-container">2</button>
<button class="w-8 h-8 rounded border border-outline-variant text-on-surface text-label-md font-label-md flex items-center justify-center hover:bg-surface-container">3</button>
<span class="px-2 text-on-surface-variant">...</span>
<button class="w-8 h-8 rounded border border-outline-variant text-on-surface text-label-md font-label-md flex items-center justify-center hover:bg-surface-container">248</button>
<button class="p-2 rounded border border-outline-variant text-on-surface-variant hover:bg-surface-container">
<span class="material-symbols-outlined text-[20px]" data-icon="chevron_right">chevron_right</span>
</button>
</div>
</div>
</div>
</main>
</div>
</body></html>

<!DOCTYPE html>

<html class="light" lang="pt-BR"><head>
<meta charset="utf-8"/>
<meta content="width=device-width, initial-scale=1.0" name="viewport"/>
<title>Gestão de Usuários - Sistema Operis</title>
<!-- Material Symbols -->
<link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&amp;display=swap" rel="stylesheet"/>
<!-- Google Fonts -->
<link href="https://fonts.googleapis.com" rel="preconnect"/>
<link crossorigin="" href="https://fonts.gstatic.com" rel="preconnect"/>
<link href="https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@400;500;600&amp;family=Inter:wght@400;600;700&amp;display=swap" rel="stylesheet"/>
<link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&amp;display=swap" rel="stylesheet"/>
<!-- Tailwind CSS -->
<script src="https://cdn.tailwindcss.com?plugins=forms,container-queries"></script>
<!-- Tailwind Config injected from design system -->
<script id="tailwind-config">
        tailwind.config = {
            darkMode: "class",
            theme: {
                extend: {
                    "colors": {
                        "on-secondary-fixed-variant": "#2e4f00",
                        "surface-variant": "#e4e2e2",
                        "on-secondary": "#ffffff",
                        "on-surface-variant": "#40493d",
                        "surface-container-low": "#f5f3f3",
                        "secondary-container": "#b9f474",
                        "surface-container-highest": "#e4e2e2",
                        "error": "#ba1a1a",
                        "on-tertiary": "#ffffff",
                        "primary": "#0d631b",
                        "error-container": "#ffdad6",
                        "on-primary-fixed-variant": "#005312",
                        "surface": "#fbf9f8",
                        "inverse-surface": "#303031",
                        "tertiary-fixed": "#d6e3ff",
                        "primary-container": "#2e7d32",
                        "tertiary-container": "#246dc8",
                        "on-surface": "#1b1c1c",
                        "background": "#fbf9f8",
                        "on-tertiary-fixed-variant": "#00468c",
                        "secondary-fixed": "#b9f474",
                        "on-secondary-fixed": "#0f2000",
                        "on-background": "#1b1c1c",
                        "secondary": "#3e6a00",
                        "on-primary": "#ffffff",
                        "secondary-fixed-dim": "#9ed75b",
                        "on-error-container": "#93000a",
                        "surface-bright": "#fbf9f8",
                        "primary-fixed": "#a3f69c",
                        "on-tertiary-container": "#edf1ff",
                        "surface-container-high": "#e9e8e7",
                        "on-error": "#ffffff",
                        "on-tertiary-fixed": "#001b3d",
                        "tertiary": "#0054a7",
                        "outline-variant": "#bfcaba",
                        "surface-tint": "#1b6d24",
                        "tertiary-fixed-dim": "#a9c7ff",
                        "surface-dim": "#dbdad9",
                        "on-primary-container": "#cbffc2",
                        "inverse-on-surface": "#f2f0f0",
                        "primary-fixed-dim": "#88d982",
                        "inverse-primary": "#88d982",
                        "surface-container": "#efeded",
                        "on-secondary-container": "#437000",
                        "outline": "#707a6c",
                        "surface-container-lowest": "#ffffff",
                        "on-primary-fixed": "#002204"
                    },
                    "borderRadius": {
                        "DEFAULT": "0.25rem",
                        "lg": "0.5rem",
                        "xl": "0.75rem",
                        "full": "9999px"
                    },
                    "spacing": {
                        "gutter": "24px",
                        "unit": "4px",
                        "margin-desktop": "32px",
                        "margin-mobile": "16px",
                        "sidebar-width": "260px",
                        "topbar-height": "64px"
                    },
                    "fontFamily": {
                        "label-sm": ["Be Vietnam Pro"],
                        "body-lg": ["Be Vietnam Pro"],
                        "headline-lg-mobile": ["Inter"],
                        "body-md": ["Be Vietnam Pro"],
                        "headline-md": ["Inter"],
                        "headline-xl": ["Inter"],
                        "headline-lg": ["Inter"],
                        "label-md": ["Be Vietnam Pro"]
                    },
                    "fontSize": {
                        "label-sm": ["11px", {"lineHeight": "14px", "fontWeight": "500"}],
                        "body-lg": ["16px", {"lineHeight": "24px", "fontWeight": "400"}],
                        "headline-lg-mobile": ["20px", {"lineHeight": "28px", "fontWeight": "600"}],
                        "body-md": ["14px", {"lineHeight": "20px", "fontWeight": "400"}],
                        "headline-md": ["20px", {"lineHeight": "28px", "fontWeight": "600"}],
                        "headline-xl": ["32px", {"lineHeight": "40px", "letterSpacing": "-0.02em", "fontWeight": "700"}],
                        "headline-lg": ["24px", {"lineHeight": "32px", "fontWeight": "600"}],
                        "label-md": ["12px", {"lineHeight": "16px", "fontWeight": "600"}]
                    }
                }
            }
        }
    </script>
<style>
        .material-symbols-outlined {
            font-variation-settings: 'FILL' 0, 'wght' 400, 'GRAD' 0, 'opsz' 24;
        }
        .material-symbols-outlined[data-weight="fill"] {
            font-variation-settings: 'FILL' 1, 'wght' 400, 'GRAD' 0, 'opsz' 24;
        }
    </style>
</head>
<body class="bg-background text-on-background font-body-md antialiased overflow-x-hidden min-h-screen">
<!-- Shell Layout Wrapper -->
<div class="flex h-screen w-full">
<!-- SideNavBar Component -->
<nav class="hidden md:flex flex-col py-6 px-4 fixed left-0 top-0 h-full w-[260px] bg-primary-container dark:bg-on-primary-fixed-variant border-r border-outline-variant dark:border-outline z-50">
<!-- Header -->
<div class="mb-8 px-4">
<div class="flex items-center gap-3">
<div class="w-8 h-8 bg-on-primary-container rounded flex items-center justify-center">
<span class="material-symbols-outlined text-primary-container text-sm" data-weight="fill">admin_panel_settings</span>
</div>
<div>
<h1 class="text-headline-md font-headline-md font-bold text-on-primary-container dark:text-primary-fixed">Sistema Operis</h1>
<p class="text-label-sm font-label-sm text-on-primary-container/70 mt-0.5">Segurança do Trabalho</p>
</div>
</div>
</div>
<!-- Navigation Links -->
<div class="flex flex-col gap-1 flex-1 overflow-y-auto">
<a class="flex items-center gap-3 px-4 py-3 rounded-lg text-on-primary-container/80 dark:text-primary-fixed-dim hover:bg-white/10 hover:bg-primary dark:hover:bg-primary-fixed-dim hover:text-white dark:hover:text-on-primary-fixed transition-all duration-150" href="#">
<span class="material-symbols-outlined">dashboard</span>
<span class="text-body-md font-body-md">Dashboard</span>
</a>
<a class="flex items-center gap-3 px-4 py-3 rounded-lg text-on-primary-container/80 dark:text-primary-fixed-dim hover:bg-white/10 hover:bg-primary dark:hover:bg-primary-fixed-dim hover:text-white dark:hover:text-on-primary-fixed transition-all duration-150" href="#">
<span class="material-symbols-outlined">group</span>
<span class="text-body-md font-body-md">Colaboradores</span>
</a>
<a class="flex items-center gap-3 px-4 py-3 rounded-lg text-on-primary-container/80 dark:text-primary-fixed-dim hover:bg-white/10 hover:bg-primary dark:hover:bg-primary-fixed-dim hover:text-white dark:hover:text-on-primary-fixed transition-all duration-150" href="#">
<span class="material-symbols-outlined">safety_check</span>
<span class="text-body-md font-body-md">EPIs</span>
</a>
<a class="flex items-center gap-3 px-4 py-3 rounded-lg text-on-primary-container/80 dark:text-primary-fixed-dim hover:bg-white/10 hover:bg-primary dark:hover:bg-primary-fixed-dim hover:text-white dark:hover:text-on-primary-fixed transition-all duration-150" href="#">
<span class="material-symbols-outlined">school</span>
<span class="text-body-md font-body-md">Treinamentos</span>
</a>
<a class="flex items-center gap-3 px-4 py-3 rounded-lg text-on-primary-container/80 dark:text-primary-fixed-dim hover:bg-white/10 hover:bg-primary dark:hover:bg-primary-fixed-dim hover:text-white dark:hover:text-on-primary-fixed transition-all duration-150" href="#">
<span class="material-symbols-outlined">medical_services</span>
<span class="text-body-md font-body-md">Exames</span>
</a>
<a class="flex items-center gap-3 px-4 py-3 rounded-lg text-on-primary-container/80 dark:text-primary-fixed-dim hover:bg-white/10 hover:bg-primary dark:hover:bg-primary-fixed-dim hover:text-white dark:hover:text-on-primary-fixed transition-all duration-150" href="#">
<span class="material-symbols-outlined">warning</span>
<span class="text-body-md font-body-md">Incidentes</span>
</a>
<a class="flex items-center gap-3 px-4 py-3 rounded-lg text-on-primary-container/80 dark:text-primary-fixed-dim hover:bg-white/10 hover:bg-primary dark:hover:bg-primary-fixed-dim hover:text-white dark:hover:text-on-primary-fixed transition-all duration-150" href="#">
<span class="material-symbols-outlined">domain</span>
<span class="text-body-md font-body-md">Setores</span>
</a>
<a class="flex items-center gap-3 px-4 py-3 rounded-lg text-on-primary-container/80 dark:text-primary-fixed-dim hover:bg-white/10 hover:bg-primary dark:hover:bg-primary-fixed-dim hover:text-white dark:hover:text-on-primary-fixed transition-all duration-150" href="#">
<span class="material-symbols-outlined">badge</span>
<span class="text-body-md font-body-md">Cargos</span>
</a>
<a class="flex items-center gap-3 px-4 py-3 rounded-lg text-on-primary-container/80 dark:text-primary-fixed-dim hover:bg-white/10 hover:bg-primary dark:hover:bg-primary-fixed-dim hover:text-white dark:hover:text-on-primary-fixed transition-all duration-150" href="#">
<span class="material-symbols-outlined">pending_actions</span>
<span class="text-body-md font-body-md">Solicitações</span>
</a>
<!-- Active Item -->
<a class="flex items-center gap-3 px-4 py-3 rounded-lg bg-on-primary-fixed-variant/20 dark:bg-primary-fixed/20 text-on-primary-container dark:text-primary-fixed border-l-4 border-on-primary-fixed scale-[0.98] transition-all duration-150" href="#">
<span class="material-symbols-outlined" data-weight="fill">reset_settings</span>
<span class="text-body-md font-body-md font-medium">Usuários</span>
</a>
<a class="flex items-center gap-3 px-4 py-3 rounded-lg text-on-primary-container/80 dark:text-primary-fixed-dim hover:bg-white/10 hover:bg-primary dark:hover:bg-primary-fixed-dim hover:text-white dark:hover:text-on-primary-fixed transition-all duration-150" href="#">
<span class="material-symbols-outlined">policy</span>
<span class="text-body-md font-body-md">Auditoria</span>
</a>
</div>
<!-- User Profile Snippet (Bottom of SideNav) -->
<div class="mt-auto pt-4 border-t border-outline-variant/30 flex items-center gap-3 px-4">
<img alt="Admin Profile" class="w-10 h-10 rounded-full border border-outline-variant/50" src="https://lh3.googleusercontent.com/aida-public/AB6AXuC7ckRGvw-NfSAFH9ircYkyrC_SeYgonsDeEg4XbYcPREcHjJfGA8wVqgpcnTqaWUHeomJL6CHT4YPMMRKSajY78xiDa1TW0ynJESh-T8URv5-KyYKNLoG7i9X3voawqUte4jZgoF_w9mSUu3m55YJnGtFUFkOWS8lTRMdLnne0Zv-ez8FHe1INVTH_NCeqA7Hsi7P_d2u4YzBt7XipmuDCHK2vdI7SYyMkZidNthqWC9xOty7fSVwpj5H4WY6VfD9jTI8tKdGWf8rC"/>
<div class="flex-1 min-w-0">
<p class="text-body-md font-body-md text-on-primary-container truncate">Admin Principal</p>
<p class="text-label-sm font-label-sm text-on-primary-container/70 truncate">admin@operis.com</p>
</div>
</div>
</nav>
<!-- Main Content Area -->
<div class="flex-1 flex flex-col md:ml-[260px] min-h-screen relative bg-surface">
<!-- TopNavBar Component -->
<header class="fixed top-0 right-0 left-0 md:left-[260px] h-16 flex justify-between items-center px-8 z-40 bg-surface dark:bg-surface-dim border-b border-outline-variant dark:border-outline shadow-sm dark:shadow-none transition-colors">
<!-- Left: Search Bar -->
<div class="flex-1 max-w-md hidden md:flex items-center relative">
<span class="material-symbols-outlined absolute left-3 text-on-surface-variant text-lg">search</span>
<input class="w-full pl-10 pr-4 py-2 bg-surface-container-low border border-surface-variant rounded-full text-body-md font-body-md focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all" placeholder="Buscar no sistema..." type="text"/>
</div>
<!-- Right: Actions -->
<div class="flex items-center gap-4 ml-auto">
<button class="w-10 h-10 rounded-full flex items-center justify-center text-on-surface-variant hover:bg-surface-container dark:hover:bg-surface-container-high transition-colors relative">
<span class="material-symbols-outlined">notifications</span>
<span class="absolute top-2 right-2 w-2 h-2 bg-error rounded-full"></span>
</button>
<button class="w-10 h-10 rounded-full flex items-center justify-center text-on-surface-variant hover:bg-surface-container dark:hover:bg-surface-container-high transition-colors">
<span class="material-symbols-outlined">settings</span>
</button>
<div class="h-6 w-px bg-outline-variant mx-2"></div>
<button class="text-label-md font-label-md font-medium text-error hover:bg-error-container hover:text-on-error-container px-3 py-1.5 rounded transition-colors flex items-center gap-2">
<span class="material-symbols-outlined text-sm">logout</span>
                        Sair
                    </button>
</div>
</header>
<!-- Page Canvas -->
<main class="flex-1 pt-24 pb-12 px-margin-mobile md:px-margin-desktop overflow-y-auto">
<!-- Page Header -->
<div class="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
<div>
<h2 class="text-headline-lg font-headline-lg text-on-surface mb-1">Gestão de Usuários</h2>
<p class="text-body-md font-body-md text-on-surface-variant">Gerencie o acesso, perfis e status dos operadores do sistema.</p>
</div>
<div class="flex gap-3">
<button class="flex items-center justify-center gap-2 px-4 py-2 bg-surface border border-outline-variant text-primary rounded-lg text-body-md font-body-md font-medium hover:bg-surface-container transition-colors shadow-sm">
<span class="material-symbols-outlined text-lg">download</span>
                            Exportar
                        </button>
<button class="flex items-center justify-center gap-2 px-5 py-2 bg-primary text-on-primary rounded-lg text-body-md font-body-md font-medium hover:bg-primary-container transition-colors shadow-sm">
<span class="material-symbols-outlined text-lg">add</span>
                            Novo Usuário
                        </button>
</div>
</div>
<!-- Stats Cards (Bento-style top row) -->
<div class="grid grid-cols-1 md:grid-cols-3 gap-gutter mb-8">
<!-- Stat Card 1 -->
<div class="bg-surface-container-lowest rounded-xl p-5 border border-surface-variant shadow-[0px_4px_12px_rgba(0,0,0,0.02)] flex items-center gap-4">
<div class="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center text-primary">
<span class="material-symbols-outlined" data-weight="fill">group</span>
</div>
<div>
<p class="text-label-md font-label-md text-on-surface-variant uppercase tracking-wider mb-1">Total de Usuários</p>
<h3 class="text-headline-lg font-headline-lg text-on-surface">142</h3>
</div>
</div>
<!-- Stat Card 2 -->
<div class="bg-surface-container-lowest rounded-xl p-5 border border-surface-variant shadow-[0px_4px_12px_rgba(0,0,0,0.02)] flex items-center gap-4">
<div class="w-12 h-12 rounded-lg bg-tertiary/10 flex items-center justify-center text-tertiary">
<span class="material-symbols-outlined" data-weight="fill">admin_panel_settings</span>
</div>
<div>
<p class="text-label-md font-label-md text-on-surface-variant uppercase tracking-wider mb-1">Administradores</p>
<h3 class="text-headline-lg font-headline-lg text-on-surface">12</h3>
</div>
</div>
<!-- Stat Card 3 -->
<div class="bg-surface-container-lowest rounded-xl p-5 border border-surface-variant shadow-[0px_4px_12px_rgba(0,0,0,0.02)] flex items-center gap-4">
<div class="w-12 h-12 rounded-lg bg-error/10 flex items-center justify-center text-error">
<span class="material-symbols-outlined" data-weight="fill">person_off</span>
</div>
<div>
<p class="text-label-md font-label-md text-on-surface-variant uppercase tracking-wider mb-1">Inativos</p>
<h3 class="text-headline-lg font-headline-lg text-on-surface">8</h3>
</div>
</div>
</div>
<!-- Main Data Table Card -->
<div class="bg-surface-container-lowest rounded-xl border border-surface-variant shadow-[0px_4px_12px_rgba(0,0,0,0.05)] overflow-hidden flex flex-col">
<!-- Table Toolbar -->
<div class="p-5 border-b border-surface-variant flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-surface-bright">
<div class="relative w-full sm:w-72">
<span class="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant text-sm">search</span>
<input class="w-full pl-9 pr-3 py-2 bg-surface border border-outline-variant rounded-md text-body-md font-body-md focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary transition-all" placeholder="Buscar por nome ou email..." type="text"/>
</div>
<div class="flex items-center gap-2">
<span class="text-label-sm font-label-sm text-on-surface-variant">Filtrar por:</span>
<select class="bg-surface border border-outline-variant rounded-md text-body-md font-body-md px-3 py-1.5 focus:outline-none focus:ring-1 focus:ring-primary">
<option>Todos os Perfis</option>
<option>Administrador</option>
<option>Gerente</option>
<option>Técnico</option>
</select>
<select class="bg-surface border border-outline-variant rounded-md text-body-md font-body-md px-3 py-1.5 focus:outline-none focus:ring-1 focus:ring-primary">
<option>Status</option>
<option>Ativo</option>
<option>Inativo</option>
</select>
</div>
</div>
<!-- Table Wrapper -->
<div class="overflow-x-auto">
<table class="w-full text-left border-collapse">
<thead>
<tr class="border-b border-surface-variant bg-surface-container-low/50">
<th class="px-6 py-4 text-label-md font-label-md text-on-surface-variant uppercase tracking-wider font-semibold">Nome &amp; Email</th>
<th class="px-6 py-4 text-label-md font-label-md text-on-surface-variant uppercase tracking-wider font-semibold">Perfil de Acesso</th>
<th class="px-6 py-4 text-label-md font-label-md text-on-surface-variant uppercase tracking-wider font-semibold">Status</th>
<th class="px-6 py-4 text-label-md font-label-md text-on-surface-variant uppercase tracking-wider font-semibold text-right">Ações</th>
</tr>
</thead>
<tbody class="divide-y divide-surface-variant">
<!-- Row 1 -->
<tr class="hover:bg-[#F1F8E9] transition-colors group">
<td class="px-6 py-4">
<div class="flex items-center gap-3">
<div class="w-9 h-9 rounded-full bg-primary-container text-on-primary-container flex items-center justify-center font-bold text-label-md">
                                                CS
                                            </div>
<div>
<div class="text-body-md font-body-md font-medium text-on-surface">Carlos Silva</div>
<div class="text-label-sm font-label-sm text-on-surface-variant">carlos.silva@operis.com</div>
</div>
</div>
</td>
<td class="px-6 py-4">
<!-- Badge: ADMINISTRATOR (Purple conceptual mapping, using tertiary for cool corporate tone if strict purple isn't in config, but prompt asks for roxo. Using a custom subtle inline style for the strict color request while keeping token structure, or best mapping. Let's use tertiary for Admin as it's a deep blue/purple vibe in the config) -->
<span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-label-sm font-label-sm font-semibold bg-purple-100 text-purple-800 border border-purple-200">
                                            ADMINISTRATOR
                                        </span>
</td>
<td class="px-6 py-4">
<span class="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-label-sm font-label-sm font-medium bg-primary/10 text-primary border border-primary/20">
<span class="w-1.5 h-1.5 rounded-full bg-primary"></span>
                                            Ativo
                                        </span>
</td>
<td class="px-6 py-4 text-right">
<button class="p-1.5 text-on-surface-variant hover:text-primary rounded-md hover:bg-primary/10 transition-colors tooltip-trigger" title="Editar Usuário">
<span class="material-symbols-outlined text-[20px]">edit</span>
</button>
<button class="p-1.5 text-on-surface-variant hover:text-error rounded-md hover:bg-error/10 transition-colors ml-1 tooltip-trigger" title="Desativar Usuário">
<span class="material-symbols-outlined text-[20px]">block</span>
</button>
</td>
</tr>
<!-- Row 2 -->
<tr class="hover:bg-[#F1F8E9] transition-colors group">
<td class="px-6 py-4">
<div class="flex items-center gap-3">
<div class="w-9 h-9 rounded-full bg-tertiary-container text-on-tertiary-container flex items-center justify-center font-bold text-label-md">
                                                MR
                                            </div>
<div>
<div class="text-body-md font-body-md font-medium text-on-surface">Mariana Rocha</div>
<div class="text-label-sm font-label-sm text-on-surface-variant">m.rocha@operis.com</div>
</div>
</div>
</td>
<td class="px-6 py-4">
<!-- Badge: MANAGER (Blue) -->
<span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-label-sm font-label-sm font-semibold bg-blue-100 text-blue-800 border border-blue-200">
                                            MANAGER
                                        </span>
</td>
<td class="px-6 py-4">
<span class="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-label-sm font-label-sm font-medium bg-primary/10 text-primary border border-primary/20">
<span class="w-1.5 h-1.5 rounded-full bg-primary"></span>
                                            Ativo
                                        </span>
</td>
<td class="px-6 py-4 text-right">
<button class="p-1.5 text-on-surface-variant hover:text-primary rounded-md hover:bg-primary/10 transition-colors tooltip-trigger" title="Editar Usuário">
<span class="material-symbols-outlined text-[20px]">edit</span>
</button>
<button class="p-1.5 text-on-surface-variant hover:text-error rounded-md hover:bg-error/10 transition-colors ml-1 tooltip-trigger" title="Desativar Usuário">
<span class="material-symbols-outlined text-[20px]">block</span>
</button>
</td>
</tr>
<!-- Row 3 -->
<tr class="hover:bg-[#F1F8E9] transition-colors group">
<td class="px-6 py-4">
<div class="flex items-center gap-3">
<img alt="Avatar" class="w-9 h-9 rounded-full border border-outline-variant" src="https://lh3.googleusercontent.com/aida-public/AB6AXuA1UDo8B0788KK_1k-dAbnQ9wOtD7tzOBWhkePTVKSCNQ6odmyrbDnAbp7e7rr7E-k2YEVlTBBsT1ABlMuGSBCQE2juybxD--6QOmJq7DAg3Vzhe8unHyzRRdo1ElrAqnz_Uwb4h2pM6em8kv_KXyc2pRyOmBuLK_eCVRkRhLZYhNnBoNI6JocZxW9RlotVS8zVBIOYT-Y4HI1EzAoBW3MO9e9qKmyDN_bmM4ISQEi5rAQVOa_gj77ijYIOuj9gJNyhmFnGNxt6t_Gc"/>
<div>
<div class="text-body-md font-body-md font-medium text-on-surface">Roberto Alves</div>
<div class="text-label-sm font-label-sm text-on-surface-variant">ralves@operis.com</div>
</div>
</div>
</td>
<td class="px-6 py-4">
<!-- Badge: TECHNICIAN (Green) -->
<span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-label-sm font-label-sm font-semibold bg-green-100 text-green-800 border border-green-200">
                                            TECHNICIAN
                                        </span>
</td>
<td class="px-6 py-4">
<span class="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-label-sm font-label-sm font-medium bg-surface-variant text-on-surface-variant border border-outline-variant">
<span class="w-1.5 h-1.5 rounded-full bg-on-surface-variant"></span>
                                            Inativo
                                        </span>
</td>
<td class="px-6 py-4 text-right">
<button class="p-1.5 text-on-surface-variant hover:text-primary rounded-md hover:bg-primary/10 transition-colors tooltip-trigger" title="Editar Usuário">
<span class="material-symbols-outlined text-[20px]">edit</span>
</button>
<button class="p-1.5 text-on-surface-variant hover:text-secondary rounded-md hover:bg-secondary/10 transition-colors ml-1 tooltip-trigger" title="Reativar Usuário">
<span class="material-symbols-outlined text-[20px]">settings_backup_restore</span>
</button>
</td>
</tr>
<!-- Row 4 -->
<tr class="hover:bg-[#F1F8E9] transition-colors group">
<td class="px-6 py-4">
<div class="flex items-center gap-3">
<div class="w-9 h-9 rounded-full bg-surface-variant text-on-surface-variant flex items-center justify-center font-bold text-label-md">
                                                FL
                                            </div>
<div>
<div class="text-body-md font-body-md font-medium text-on-surface">Fernanda Lima</div>
<div class="text-label-sm font-label-sm text-on-surface-variant">fernanda.lima@operis.com</div>
</div>
</div>
</td>
<td class="px-6 py-4">
<span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-label-sm font-label-sm font-semibold bg-green-100 text-green-800 border border-green-200">
                                            TECHNICIAN
                                        </span>
</td>
<td class="px-6 py-4">
<span class="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-label-sm font-label-sm font-medium bg-primary/10 text-primary border border-primary/20">
<span class="w-1.5 h-1.5 rounded-full bg-primary"></span>
                                            Ativo
                                        </span>
</td>
<td class="px-6 py-4 text-right">
<button class="p-1.5 text-on-surface-variant hover:text-primary rounded-md hover:bg-primary/10 transition-colors tooltip-trigger" title="Editar Usuário">
<span class="material-symbols-outlined text-[20px]">edit</span>
</button>
<button class="p-1.5 text-on-surface-variant hover:text-error rounded-md hover:bg-error/10 transition-colors ml-1 tooltip-trigger" title="Desativar Usuário">
<span class="material-symbols-outlined text-[20px]">block</span>
</button>
</td>
</tr>
</tbody>
</table>
</div>
<!-- Table Pagination Footer -->
<div class="p-4 border-t border-surface-variant bg-surface flex items-center justify-between">
<span class="text-label-sm font-label-sm text-on-surface-variant">Mostrando 1-4 de 142 usuários</span>
<div class="flex items-center gap-1">
<button class="w-8 h-8 flex items-center justify-center rounded text-on-surface-variant hover:bg-surface-variant transition-colors disabled:opacity-50" disabled="">
<span class="material-symbols-outlined text-sm">chevron_left</span>
</button>
<button class="w-8 h-8 flex items-center justify-center rounded bg-primary text-on-primary text-label-md font-label-md font-medium">1</button>
<button class="w-8 h-8 flex items-center justify-center rounded text-on-surface-variant hover:bg-surface-variant transition-colors text-label-md font-label-md">2</button>
<button class="w-8 h-8 flex items-center justify-center rounded text-on-surface-variant hover:bg-surface-variant transition-colors text-label-md font-label-md">3</button>
<span class="px-1 text-on-surface-variant">...</span>
<button class="w-8 h-8 flex items-center justify-center rounded text-on-surface-variant hover:bg-surface-variant transition-colors text-label-md font-label-md">36</button>
<button class="w-8 h-8 flex items-center justify-center rounded text-on-surface-variant hover:bg-surface-variant transition-colors">
<span class="material-symbols-outlined text-sm">chevron_right</span>
</button>
</div>
</div>
</div>
</main>
</div>
</div>
</body></html>
