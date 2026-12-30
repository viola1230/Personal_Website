<?php
defined('ABSPATH')||defined('VIOLA_STATIC')||exit;
$static=defined('VIOLA_STATIC');$page=vp();$project=isset(VIOLA_PATHS[$page]);
$title=$project?v($page,'title').' · '.v('profile','name'):($page==='404'?vu('notFound'):v('profile','title'));
$other=vl()==='zh'?'en':'zh';
$prefix=$static?vhome().'assets/':ve(get_theme_file_uri('assets/'));
$homeLink=fn($id)=>!$page&&($static||is_front_page())?'#'.$id:vlink('',$id);
?>
<!doctype html>
<html lang="<?=vl()==='zh'?'zh-CN':'en'?>" data-theme="light">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="description" content="<?=$project?v($page,'headline'):v('profile','headline')?>">
<meta property="og:title" content="<?=$title?>">
<meta property="og:description" content="<?=$project?v($page,'headline'):v('profile','headline')?>">
<link rel="icon" href="<?=$prefix?>icon.svg">
<link rel="alternate" hreflang="<?=$other?>" href="<?=vlink($page,'',$other)?>">
<script>
(()=>{const root=document.documentElement,params=new URLSearchParams(location.search);
let lang=params.get('lang')
try{
 if(localStorage.theme==='dark')root.dataset.theme='dark'
 if(localStorage.motion==='off')root.dataset.still=''
 if(!['en','zh'].includes(lang))lang=localStorage.lang
 else localStorage.lang=lang
}catch{}
if(['zh','en'].includes(lang)&&!root.lang.startsWith(lang)&&<?=$page==='404'||(!$static&&!$page&&!is_front_page())?'false':'true'?>){
 const url=new URL(document.querySelector('[hreflang]').href)
 params.set('lang',lang);url.search=params;url.hash=location.hash;location.replace(url)
}
})()
</script>
<?php if($static):?>
<title><?=$title?></title>
<link rel="stylesheet" href="<?=$prefix?>css/site.css">
<script defer src="<?=$prefix?>js/site.js"></script>
<?php else:wp_head();endif;?>
</head>
<body data-page="<?=ve($page)?>" data-lang="<?=vl()?>">
<?php if(!$static)wp_body_open();?>
<a class="sr-only focus:not-sr-only focus:fixed focus:z-50 focus:bg-canvas" href="#main"><?=vu('skip')?></a>
<header id="mast"><div id="progress"></div>
<nav class="frame" aria-label="<?=vu('nav')?>">
 <a class="wordmark" href="<?=$homeLink('top')?>"><?=v('profile','name')?> <span><?=v('profile','chineseName')?></span></a>
 <span class="hidden wide:block col-span-2 text-note"><?=v('profile','location')?></span>
 <a class="action desktop:hidden" href="<?=$homeLink('work')?>"><?=vu('work')?></a>
 <div class="nav-links">
 <?php foreach(['work','agents','products','about'] as $key):?><a class="action" data-nav="<?=$key?>" href="<?=$homeLink($key)?>"><?=vu($key)?></a><?php endforeach;?>
 </div>
 <div class="tools">
 <button class="circle" id="style-toggle" data-dark="<?=vu('dark')?>" data-light="<?=vu('light')?>" aria-label="<?=vu('dark')?>"><span class="symbol" aria-hidden="true"></span></button>
 <a class="action" id="language" href="<?=vlink($page,'',$other)?>" aria-label="<?=vu('lang')?>"><?=vl()==='zh'?'中 / EN':'EN / 中'?></a>
 <?php vcv();?>
 <a href="<?=$homeLink('contact')?>" class="pill primary hidden desktop:inline-flex"><?=vu('contact')?> ↗</a>
 <button class="circle desktop:hidden" id="menu-open" aria-label="<?=vu('menu')?>" aria-expanded="false">☰</button>
 </div>
</nav>
</header>
<dialog id="menu">
 <button class="circle ml-auto" data-close aria-label="<?=vu('close')?>">×</button>
 <?php foreach(['work','agents','products','about','contact'] as $key):?><a href="<?=$homeLink($key)?>" class="action text-sub"><?=vu($key)?> ↗</a><?php endforeach;?>
 <?php vcv();?>
</dialog>
<?php if(isset($_GET['grid'])):?><div id="layout-guide" class="frame fixed inset-0 pointer-events-none z-40" aria-hidden="true"><?php for($j=0;$j<12;$j++):?><div class="bg-accent/10 <?=$j>=4?'hidden pc:block':''?>"></div><?php endfor;?></div><?php endif;?>
