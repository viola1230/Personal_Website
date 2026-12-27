<?php
defined('ABSPATH') || defined('VIOLA_STATIC') || exit;
$data=viola_content(); $ui=$data['ui']; $person=$data['profile'];
$static=defined('VIOLA_STATIC'); $front=$static || is_front_page();
$home=$front ? '' : esc_url(home_url('/'));
?>
<!doctype html>
<html lang="zh-CN" data-theme="dark">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="description" content="<?=viola_escape($data['hero']['intro']['zh'])?>" data-english="<?=viola_escape($data['hero']['intro']['en'])?>">
<link rel="icon" href="<?=viola_url('/icon.svg')?>" type="image/svg+xml">
<script>try{document.documentElement.dataset.theme=localStorage.getItem("theme")==="light"?"light":"dark"}catch{}</script>
<?php if($static): ?>
<title><?=viola_escape($person['siteTitle']['zh'])?></title>
<link rel="stylesheet" href="./assets/css/site.css">
<script defer src="./assets/js/site.js"></script>
<?php else: wp_head(); endif; ?>
</head>
<body <?php if(!$static){body_class();} ?> data-title="<?=viola_escape($person['siteTitle']['en'])?>">
<?php if(!$static)wp_body_open(); ?>
<a class="sr-only focus:not-sr-only focus:fixed focus:z-50 focus:bg-canvas" href="#main"><?=viola_text($ui['skip'])?></a>
<?php if($front): ?>
<div id="progress" class="fixed z-50 top-0 inset-x-0 h-progress bg-accent scale-x-0 origin-left pointer-events-none" aria-hidden="true"></div>
<div id="pointer" class="hidden fixed z-50 size-4 bg-cursor rounded-full mix-blend-difference pointer-events-none -translate-1/2 left-0 top-0" aria-hidden="true"></div>
<?php endif; ?>
<header id="mast" class="fixed z-30 inset-x-0 backdrop-blur-glass">
<nav class="frame h-(--header) items-center content-center gap-y-1" <?=viola_attr($ui['nav'])?>>
 <a href="<?=$home?>#top" class="wordmark col-span-2 pc:col-span-3"><?=viola_escape($person['name'])?> <span class="ml-1 wide:ml-3"><?=viola_escape($person['chineseName'])?></span></a>
 <span class="hidden wide:block col-span-2 text-note text-balance"><?=viola_text($person['role'])?></span>
 <div class="col-span-2 row-start-2 flex gap-4 pc:gap-6 pc:row-auto pc:col-span-4 wide:col-span-3 pc:justify-center text-note pc:text-base">
  <?php foreach($data['navLinks'] as $link): ?>
   <a class="py-2 hover:text-muted" href="<?=$home?>#<?=viola_escape($link['id'])?>"><?=viola_text($link['label'])?></a>
  <?php endforeach; ?>
 </div>
 <span class="flex items-center justify-end pc:justify-center col-span-2 text-note gap-1 whitespace-nowrap row-start-2 pc:row-auto">
   <svg class="size-4" viewBox="0 0 20 20" fill="none" stroke="currentColor" aria-hidden="true"><circle cx="10" cy="10" r="8.5"/><ellipse cx="10" cy="10" rx="4" ry="8.5"/><path d="M1 10h18"/></svg>
   <?=viola_text($person['location'])?> <time class="tabular-nums text-body" data-zone="<?=viola_escape($person['timezone'])?>"></time>
 </span>
 <div class="col-span-2 col-start-3 row-start-1 pc:row-auto pc:col-span-3 wide:col-span-2 flex items-center justify-end gap-3 wide:gap-6 text-note">
  <?php if($front): ?><button id="language" class="whitespace-nowrap py-2 flex gap-1" <?=viola_attr($ui['toggle'])?>><span><?=viola_escape($ui['zhLabel'])?></span><span class="text-muted">/</span><span><?=viola_escape($ui['enLabel'])?></span></button><?php endif;?>
  <a class="pill bg-button text-white gap-1 px-3 wide:px-5" href="<?=$home?>#contact"><?=viola_text($ui['contact'])?><?=viola_arrow('-rotate-45')?></a>
 </div>
</nav>
</header>
