<?php if ($hero['showPortrait']) { require __DIR__.'/portrait.php'; return; } ?>
<section class="frame relative min-h-svh items-center content-center pt-[calc(var(--header)+var(--spacing)*2)] pb-28 compact:pb-20" id="top" <?=viola_attr($ui['intro'])?>>
 <div class="col-span-full flex justify-end items-center gap-3 text-muted text-note mb-2 pc:mb-0 compact:mb-0" id="wave-tools">
   <span data-hint><?=viola_text($hero['hint'])?></span><span data-still hidden><?=viola_text($hero['still'])?></span>
   <?php viola_play($hero['play'],$hero['pause'],'wave-toggle'); ?>
 </div>
 <h1 class="relative col-span-full h-art text-accent select-none" aria-label="<?=viola_escape($hero['name'])?>">
  <canvas id="wave" class="size-full block touch-pan-y touch-pinch-zoom" aria-hidden="true"></canvas>
  <span aria-hidden="true" class="absolute inset-0 flex justify-center items-center text-logo font-black tracking-tighter pointer-events-none"><?=viola_escape($hero['name'])?></span>
 </h1>
 <div class="subgrid items-center gap-y-5 compact:gap-y-3 mt-5 compact:mt-1 pc:mt-3" data-opening>
  <div class="col-span-full wide:col-span-9">
   <p class="font-serif text-ink text-tagline pc:text-descriptor tracking-title leading-tag whitespace-pre-line pc:whitespace-normal text-balance"><?=viola_text($hero['tagline'])?></p>
   <p class="mt-3 compact:mt-1 max-w-measure"><?=viola_text($hero['intro'])?></p>
  </div>
  <a class="col-span-full wide:col-span-3 wide:justify-self-end pill bg-ink text-canvas px-5 gap-5 h-12 wide:h-primary compact:h-11" href="#work"><?=viola_text($ui['explore'])?><?=viola_arrow('rotate-90')?></a>
 </div>
 <div id="status" class="absolute bottom-dock pc:bottom-overlay compact:bottom-3 inset-x-gutter flex flex-wrap items-center gap-x-3 gap-y-1 compact:gap-y-0 pr-24 text-note compact:text-micro text-body" data-opening>
 <?php foreach(['status','services','availability','workMode'] as $i=>$key):?>
  <span class="whitespace-nowrap"><?=viola_text($person[$key])?></span>
 <?php endforeach;?>
 </div>
</section>
