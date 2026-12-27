<?php
$film=static function($i)use($studio){ $f=$studio['films'][$i];?>
 <video class="block size-full object-cover rounded-video" aria-hidden="true" muted playsinline loop preload="none" poster="<?=viola_url($f['poster'])?>" src="<?=viola_url($f['video'])?>"></video>
<?php };
$marks=static function($name){?><span aria-hidden="true" class="selection-box text-strategist" data-part="<?=$name?>Box"></span><span aria-hidden="true" class="caret text-strategist" data-part="<?=$name?>Caret"></span><?php };
$a=$studio['first']; $b=$studio['second']; $c=$studio['third'];
?>
<section id="collaboration" class="relative isolate overflow-clip" <?=viola_attr($ui['team'])?>>
<div class="frame min-h-svh content-center py-36 pc:py-28">
<h2 class="col-span-full grid justify-items-center gap-2 text-center font-display text-stage-mobile pc:text-stage tracking-display leading-tight" data-part="copy" lang="en">
 <span class="studio-line" data-part="first"><span aria-hidden="true" class="selection-box text-researcher" data-part="lineBox"></span><?=viola_escape($a['start'])?>
 <span class="relative inline-block text-accent" data-part="create"><em data-part="italic"><?=viola_escape($a['verb'])?></em><span class="draft" aria-hidden="true" data-part="plain"><?=viola_escape($a['verb'])?></span><?php $marks('create'); ?></span>
 <span class="slot" data-part="slot" aria-hidden="true"><span data-part="window" class="block size-full"><span class="relative block size-full origin-top-left" data-part="film1"><?php $film(0);?><span data-part="handles" class="absolute inset-0 border border-director opacity-0"><i class="grip top-0 left-0"></i><i class="grip top-0 left-full"></i><i class="grip top-full left-0"></i><i class="grip top-full left-full"></i></span></span></span></span>
 <?=viola_escape($a['with'])?> <span class="relative inline-block text-accent" data-part="ai"><?=viola_escape($a['keyword'])?><?php $marks('ai');?></span>.</span>
 <span class="studio-line" data-part="second"><?=viola_escape($b['start'])?> <em class="text-accent"><?=viola_escape($b['verb'])?></em> <?=viola_escape($b['middle'])?>
 <span class="slot" data-part="film2"><?php $film(1);?></span> <?=viola_escape($b['end'])?></span>
 <span class="relative" data-part="third"><?=viola_escape($c['start'])?> <em data-part="help" class="text-accent"><?=viola_escape($c['verb'])?></em> <?=viola_escape($c['middle'])?>
 <span class="block pc:inline"><?=viola_escape($c['end'])?> <span class="relative inline-block" data-part="word"><span data-part="final" class="inline-block"><?=viola_escape($c['final'])?></span><span aria-hidden="true" class="draft scale-x-90 origin-left" data-part="draft"><?=viola_escape($c['draft'])?></span><span aria-hidden="true" data-part="editBox" class="selection-box text-editor"></span><span data-part="typing" class="caret text-editor"></span></span>.</span></span>
</h2>
</div>
<div class="absolute inset-0 pointer-events-none select-none" aria-hidden="true">
 <?php foreach($studio['members'] as $key=>$name):?>
 <div data-part="<?=viola_escape($key)?>" class="absolute top-0 left-0 w-fit opacity-0 pointer-events-none">
  <svg class="w-5 pc:w-agent drop-shadow-sm fill-current stroke-white" viewBox="0 0 23 26" stroke-width="1.6" stroke-linejoin="round"><path d="M1.3 1.2 21 13.9l-9 1.5-4.7 9.1z"/></svg>
  <span class="block -mt-1 ml-3 pc:ml-4 py-1 px-2 font-mono text-agent text-white rounded-chip <?= $key==='researcher'?'max-pc:-translate-x-1/2':'' ?>"><?=viola_escape($name)?></span>
 </div>
 <?php endforeach;?>
</div>
<div class="absolute flex gap-3 bottom-stage-tools left-1/2 -translate-x-1/2 motion-reduce:hidden">
 <button id="replay" class="pill border border-muted/60 gap-2 px-4 text-note hover:bg-ink hover:text-canvas" <?=viola_attr($studio['replay'])?>><svg viewBox="0 0 24 24" class="size-4" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M3 11a9 9 0 1 1 2 7M3 4v7h7"/></svg><?=viola_escape($studio['replayLabel'])?></button>
 <?php viola_play($studio['play'],$studio['pause'],'films-toggle');?>
</div>
</section>
