<?php
defined('ABSPATH')||defined('VIOLA_STATIC')||exit;
$email=v('profile','email');
?>
<footer id="contact" tabindex="-1">
 <div class="frame gap-y-8">
 <h2 class="col-span-full pc:col-span-4"><?=v('profile','contact')?></h2>
 <div class="col-span-full pc:col-span-8">
 <a class="email" href="mailto:<?=$email?>"><?=$email?></a>
 <div class="switches mt-5">
 <button class="pill" data-copy="<?=$email?>"><?=vu('copy')?></button><?php vcv();?>
 <a class="action" href="#top"><?=vu('home')?> ↑</a>
 </div></div>
 <div class="signature"><?=v('profile','name')?></div>
 </div>
</footer>
<dialog id="viewer" aria-labelledby="viewer-title">
 <div class="flex items-center justify-between gap-3">
 <h2 class="text-sub" id="viewer-title"></h2>
 <div class="flex gap-2">
 <button id="zoom" class="circle" aria-label="<?=vu('zoom')?>">＋</button>
 <button class="circle" data-close autofocus aria-label="<?=vu('close')?>">×</button></div>
 </div>
 <div id="screen"></div>
 <div id="waiting" role="status" hidden><?=vu('loading')?></div>
 <div id="failed" role="alert" hidden><?=vu('error')?> <button class="pill"><?=vu('retry')?></button></div>
 <div id="choices" class="switches"></div><a id="post" class="action" rel="noopener" target="_blank" hidden><?=vu('post')?> ↗</a><p id="info" class="note"></p>
</dialog>
<div id="feedback" role="status" data-ok="<?=vu('copied')?>" data-fail="<?=vu('manual')?>" hidden></div>
<?php if(!defined('VIOLA_STATIC'))wp_footer();?>
</body></html>
