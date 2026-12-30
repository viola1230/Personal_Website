<section id="top" class="relative isolate overflow-clip bg-portrait text-portrait-ink">
 <h1 class="absolute inset-0 select-none font-black grid place-items-center">
  <span class="sr-only"><?=v('profile','chineseName')?> <?=v('profile','name')?></span>
  <canvas id="portrait" data-name="<?=v('profile','name')?>" class="absolute inset-0 block size-full touch-pan-y touch-pinch-zoom" aria-hidden="true"></canvas>
  <span class="fallback" aria-hidden="true"><img src="<?=defined('VIOLA_STATIC')?vhome().'assets/':ve(get_theme_file_uri('assets/'))?>fallback.svg" alt=""><?=v('profile','name')?></span>
  <span class="absolute inset-0 pointer-events-none" data-print></span>
  <span class="absolute inset-0 pointer-events-none" data-grain></span>
 </h1>
 <?php if($plate=va(viola_content()['profile']['portraitImage'])):?><img hidden data-plate crossorigin="anonymous" src="<?=$plate?>" alt=""><?php endif;?>
 <div class="frame relative pointer-events-none">
 <div id="byline">
 <strong class="font-semibold tracking-tight text-press-label"><?=v('profile','role')?></strong>
 <div class="wide:hidden text-note mt-1"><?=v('profile','location')?></div>
 <p class="mt-2 leading-relaxed text-inherit text-balance"><?=v('profile','headline')?></p>
 <div class="switches mt-5"><a class="pill primary" href="#work"><?=v('profile','work')?> ↓</a><a class="pill" href="#projects"><?=v('profile','projects')?> ↓</a></div>
 </div></div>
 <div class="frame absolute bottom-dock inset-x-0 pointer-events-none">
 <div id="portrait-tools" class="col-span-full">
 <span class="hidden desktop:block text-note mb-2" data-hint><?=v('profile','hint')?></span>
 <div class="switches">
 <button id="demo" class="pill" aria-pressed="false"><span><?=v('profile','demo')?></span><span><?=v('profile','stop')?></span></button>
 <button id="wave-toggle" class="pill" aria-pressed="false"><span><?=v('profile','pause')?></span><span><?=v('profile','play')?></span></button>
 </div></div></div>
</section>
