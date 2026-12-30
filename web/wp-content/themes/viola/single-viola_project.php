<?php
if(!defined('VIOLA_STATIC'))get_header();
$slug=vp();
?>
<main id="main">
 <section id="top" class="frame project-top gap-y-7">
 <div class="col-span-full"><div class="switches justify-between"><a data-return class="action" href="<?=vlink('',VIOLA_PATHS[$slug])?>">↙ <?=vu('return')?></a><button class="pill" data-share><?=vu('share')?> ↗</button></div></div>
 <div class="col-span-full pc:col-span-4"><div class="eyebrow"><?=v($slug,'chapter')?></div><h2><?=v($slug,'title')?></h2></div>
 <div class="col-span-full pc:col-span-8 space-y-6"><h1 class="text-title font-serif leading-display"><?=v($slug,'headline')?></h1>
 <div class="switches"><span class="badge"><?=v($slug,'stage')?></span><?=v($slug,'role')?></div>
 <p><?=v($slug,'decision')?></p><p><?=v($slug,'result')?></p></div></section>
 <?php if($slug==='spadenoir'):?>
 <div class="frame"><div class="col-span-full switches"><?php foreach(['visual','boards','cuts','pipeline'] as $id):?><a class="pill" href="#<?=$id?>"><?=v($slug,$id)?> ↓</a><?php endforeach;?></div></div>
 <section id="visual" class="chapter frame gap-y-6">
 <div class="col-span-full wide:col-span-5"><div class="pinned" data-sticky>
 <?php foreach(['brand','rain','dots'] as $id)vfigure($id);?></div></div>
 <div class="col-span-full wide:col-start-7 wide:col-span-6">
 <div class="reading"><h2><?=v($slug,'visual')?></h2><p><?=v($slug,'problem')?></p></div>
 <div class="reading"><h3><?=vt(vm('rain')['label']??'')?></h3><p><?=v($slug,'decision')?></p></div>
 <div class="reading"><h3><?=vt(vm('dots')['label']??'')?></h3><p><?=v($slug,'cutText')?></p></div>
 </div></section>
 <section class="chapter frame gap-y-6" id="boards">
 <h2 class="col-span-full pc:col-span-5"><?=v($slug,'boards')?></h2>
 <div class="col-span-full pc:col-start-7 pc:col-span-6"><?php vslides('boards',array_values(array_filter(array_map('vm',['color','outfit','mood']))));?></div></section>
 <section class="chapter frame gap-y-6" id="cuts">
 <h2 class="col-span-full"><?=v($slug,'cuts')?></h2>
 <?php foreach(['dots','camellia'] as $id)vfigure($id,'col-span-full pc:col-span-6');?>
 <details class="col-span-full"><summary><?=v($slug,'notes')?></summary><p><?=v($slug,'revision')?></p>
 <?php foreach(['initial'=>'original','aurora'=>'revised'] as $id=>$label):if(($m=vm($id))&&$m['video']):?>
 <button class="pill" data-clip="<?=v('clips',$id)?>" data-src="<?=va($m['video'])?>"><?=v($slug,$label)?></button>
 <a <?=vmedia($m,'action')?>><?=vu('fromStart')?></a>
 <?php endif;endforeach;?>
 <div id="listen"></div></details></section>
 <section class="chapter frame gap-y-6" id="pipeline">
 <div class="col-span-full pc:col-span-5 space-y-5"><h2><?=v($slug,'pipeline')?></h2><p><?=v($slug,'evolution')?></p><p><?=v($slug,'future')?></p></div>
 <div class="col-span-full pc:col-span-6 pc:col-start-7"><div class="eyebrow"><?=v('process','note')?></div><?php vsteps('pipeline');?></div></section>
 <?php elseif($slug==='lunawell'):?>
 <section class="chapter frame gap-y-6" id="handoff">
 <div class="col-span-full pc:col-span-5 space-y-5"><h2><?=v($slug,'handoff')?></h2><p><?=v($slug,'team')?></p><?php vfigure('luna');?></div>
 <div class="col-span-full pc:col-span-6 pc:col-start-7"><div class="eyebrow"><?=v($slug,'simulation')?></div><?php vsteps('handoff');?></div></section>
 <div class="frame gap-y-5"><h3 class="col-span-full pc:col-span-5"><?=v($slug,'future')?></h3><p class="col-span-full pc:col-span-6 pc:col-start-7"><?=v($slug,'test')?></p></div>
 <?php else:?>
 <section class="chapter frame gap-y-6">
 <div class="col-span-full pc:col-span-5 space-y-6"><h2><?=v('workspace','motto')?></h2><p><?=v($slug,'problem')?></p><p><?=v($slug,'context')?></p></div>
 <div class="col-span-full pc:col-start-7 pc:col-span-6"><?php vdemo();?></div></section>
 <section class="chapter frame gap-y-6" id="launch">
 <div class="col-span-full pc:col-span-5"><h2><?=v($slug,'launch')?></h2><p class="mt-6"><?=v($slug,'test')?></p></div>
 <div class="col-span-full pc:col-span-6 pc:col-start-7"><?php vslides('launch',array_values(vitems('launch')));?></div></section>
 <?php endif;?>
 <div class="frame my-section-gap"><div class="col-span-full switches justify-between"><a data-return class="action" href="<?=vlink('',VIOLA_PATHS[$slug])?>">↙ <?=vu('return')?></a>
 <?php if($slug==='workspace'):?><a class="pill primary" href="<?=vlink('','work')?>"><?=v('profile','work')?> ↗</a>
 <?php else:$next=$slug==='spadenoir'?'lunawell':'workspace';vcase($next,'',vu('nextCase').' · '.v($next,'title'));endif;?></div></div>
</main>
<?php if(!defined('VIOLA_STATIC'))get_footer();
