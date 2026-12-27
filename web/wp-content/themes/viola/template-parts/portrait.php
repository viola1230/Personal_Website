<section class="relative isolate h-press overflow-clip bg-portrait text-portrait-ink" id="top" <?=viola_attr($ui['intro'])?>>
 <h1 class="absolute inset-0 select-none text-press-fallback font-black grid place-items-center" aria-label="<?=viola_escape($person['name'].' · '.$person['chineseName'])?>">
  <canvas id="portrait" data-name="<?=viola_escape($person['name'])?>" class="absolute inset-0 block size-full touch-pan-y touch-pinch-zoom" aria-hidden="true"></canvas>
  <span class="absolute pointer-events-none"><?=viola_escape($person['name'])?></span>
  <span class="absolute inset-0 pointer-events-none" data-print></span>
  <span class="absolute inset-0 pointer-events-none" data-grain></span>
 </h1>
 <?php if (viola_url($hero['portraitImage'])):?>
  <img hidden data-plate crossorigin="anonymous" src="<?=viola_url($hero['portraitImage'])?>" alt="">
 <?php endif;?>
 <div class="frame relative h-full items-start content-start pointer-events-none">
  <div class="col-span-full pc:col-span-3 mt-press-copy pc:mt-byline" data-opening>
   <strong class="font-semibold text-press-label tracking-tight"><?=viola_text($hero['profileLabel'])?></strong>
   <p class="text-inherit text-note pc:text-base leading-snug mt-1 pc:whitespace-pre-line"><?=viola_text($hero['tagline'])?></p>
   <a class="inline-flex gap-2 items-center min-h-11 pc:mt-2 pointer-events-auto text-note pc:text-base group" href="#work">
    <span class="border-b border-current group-hover:border-transparent"><?=viola_text($ui['explore'])?></span><?=viola_arrow('rotate-90')?>
   </a>
  </div>
  <div class="absolute bottom-dock pc:bottom-overlay left-gutter right-gutter flex items-center gap-x-4 flex-wrap text-note" id="portrait-tools" data-opening>
   <div class="hidden pc:block w-full opacity-80">
    <span data-hint><?=viola_text($hero['portraitHint'])?></span><span data-still hidden><?=viola_text($hero['still'])?></span>
   </div>
   <button id="demo" class="pointer-events-auto min-h-11 group" aria-pressed="false">
     <span class="border-b group-hover:border-transparent group-aria-pressed:hidden"><?=viola_text($hero['demo'])?></span>
     <span class="border-b hidden group-aria-pressed:inline"><?=viola_text($hero['stopDemo'])?></span>
   </button>
   <button id="wave-toggle" class="pointer-events-auto min-h-11 group" aria-pressed="false">
     <span class="border-b group-hover:border-transparent group-aria-pressed:hidden"><?=viola_text($hero['pause'])?></span>
     <span class="border-b hidden group-aria-pressed:inline"><?=viola_text($hero['play'])?></span>
   </button>
  </div>
 </div>
</section>
