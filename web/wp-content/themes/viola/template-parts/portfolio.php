<?php
defined('ABSPATH')||defined('VIOLA_STATIC')||exit;
?>
<main id="main">
<?php foreach(['hero','studio','work'] as $part)require __DIR__.'/'.$part.'.php';?>
<section class="chapter frame gap-y-6" id="agents">
 <div class="col-span-full pc:col-span-5"><div class="eyebrow">02　/　AGENTS</div>
 <h2><?=v('process','title')?></h2><p class="mt-5"><?=v('process','intro')?></p></div>
 <div class="col-span-full pc:col-start-7 pc:col-span-6"><div class="eyebrow"><?=v('process','note')?></div>
 <h3 class="mb-6"><?=v('process','brief')?></h3><?php vsteps('pipeline');?></div>
</section>
<?php foreach(['lunawell','workspace'] as $slug):$luna=$slug==='lunawell';?>
<section class="chapter" id="<?=$luna?'luna':'products'?>">
 <div class="frame gap-y-7" <?=$luna?'':'id="workspace"'?>>
 <div class="col-span-full pc:col-span-5">
 <div class="eyebrow"><?=$luna?'02.2　/　'.ve(viola_content()['lunawell']['title']['en']):'03　/　PRODUCTS'?></div>
 <h2><a href="<?=vlink($slug)?>" data-case><?=v($slug,'title')?> ↗</a></h2>
 <div class="switches mt-5"><span class="badge"><?=v($slug,'stage')?></span><?=v($slug,'role')?></div>
 </div>
 <div class="col-span-full pc:col-span-6 pc:col-start-7 space-y-5"><h3><?=v($slug,'headline')?></h3>
 <p><?=v($slug,'decision')?></p>
 <?php if($luna):?><p><?=v($slug,'team')?></p><?php endif;?>
 <p><?=v($slug,'result')?></p>
 <div class="switches"><?php vcase($slug);if($luna)vcase($slug,'handoff',v($slug,'handoff'));?></div>
 </div>
 <div class="col-span-full pc:col-span-8 pc:col-start-3 mt-5"><?php if($luna)vfigure('luna');else vdemo();?></div>
 <details class="col-span-full mt-6"><summary><?=v('extra',$luna?'pivot':'shop')?></summary><p><?=v('extra',$luna?'pivotBody':'shopBody')?></p><?php if(!$luna)vfigure('store');?></details>
 </div>
</section><?php endforeach;?>
<section id="lab" class="frame chapter gap-y-6">
 <?php vheading('extra','lab','col-span-full pc:col-span-4');?>
 <div class="col-span-full pc:col-span-8"><h3><?=v('extra','skill')?></h3>
 <details class="mt-6"><summary><?=v('extra','test')?></summary><p><?=v('extra','testBody')?></p>
 <?php if(vm('rank')):vfigure('rank');?><p><?=v('extra','rank')?></p><?php endif;?></details></div>
</section>
<section id="about" class="frame chapter gap-y-6">
 <?php vheading('profile','about','col-span-full pc:col-span-4');?>
 <div class="col-span-full pc:col-span-8 space-y-6"><p><?=v('profile','bio')?></p>
 <details><summary><?=v('profile','tools')?></summary><p><?=v('profile','toolText')?></p></details>
 <h3><?=v('profile','question')?></h3></div>
</section></main>
