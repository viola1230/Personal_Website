<?php $list=vitems('gallery');?>
<section class="chapter" id="brand">
<div class="frame mb-section-gap gap-y-5">
 <div class="col-span-full pc:col-span-5"><div class="eyebrow">01　/　<?=ve(viola_content()['spadenoir']['title']['en'])?></div>
 <h2><?=v('spadenoir','title')?></h2><p class="mt-4"><?=v('spadenoir','role')?> · <?=v('spadenoir','stage')?></p></div>
 <div class="col-span-full pc:col-start-7 pc:col-span-6 space-y-5"><h3><?=v('spadenoir','problem')?></h3>
 <p><?=v('spadenoir','decision')?></p><div class="switches"><?php vcase('spadenoir');?><a class="pill" href="#agents"><?=v('spadenoir','pipeline')?> ↓</a></div></div>
</div>
<div id="work">
 <div class="frame gap-y-5 mb-5">
 <?php vheading('spadenoir','work','col-span-full');?>
 <?php if($list):?>
 <div class="col-span-full flex flex-wrap items-center justify-between gap-y-3">
 <div class="switches" id="filters">
 <?php foreach(['all','film','image','board'] as $kind):if($kind!=='all'&&!in_array($kind,array_column($list,'kind'),true))continue;?>
 <button class="pill" data-filter="<?=$kind?>" aria-pressed="<?=$kind==='all'?'true':'false'?>"><?=vu($kind)?></button>
 <?php endforeach;?></div>
 <div class="switches"><span id="index" class="note mr-2" aria-live="polite"></span>
 <button class="circle" data-move="-1" aria-label="<?=vu('prev')?>">←</button><button class="circle" data-move="1" aria-label="<?=vu('next')?>">→</button></div>
 </div><?php endif;?></div>
 <div id="gallery"><div id="track">
 <?php foreach(array_values($list) as $i=>$m):
  $id=$m['id'];$path=$id==='boards'?vlink('spadenoir','boards'):($id==='aurora'&&!$m['video']?'#agents':'');?>
 <a <?=$path?'class="poster" href="'.$path.'"':vmedia($m,'poster','',true)?> data-kind="<?=ve($m['kind'])?>" data-card="<?=ve($id)?>" draggable="false">
 <?php if($m['image'])vpicture($m);else echo '<span class="process-print">✳<br>15″</span>';?>
 <i class="sequence"><?=vn($i+1)?></i><span class="media-icon"><?=$m['video']?'▶':'↗'?></span>
 <span class="caption"><strong><?=vt($m['label'])?></strong><?=vt($m['caption'])?><?=$m['video']?'　/　'.ve($m['duration']).vu('seconds'):($m['kind']==='film'&&!$path?' · '.vu('still'):'')?></span>
 </a>
 <?php endforeach;?></div></div>
</div></section>
