<?php
defined('ABSPATH') || defined('VIOLA_STATIC') || exit;
$static=defined('VIOLA_STATIC');
if($static || is_front_page()):
$data=viola_content(); $ui=$data['ui']; $person=$data['profile']; $social=$person['social'];
$recipient=filter_var($person['email'],FILTER_VALIDATE_EMAIL)?:'';
?>
<footer id="contact" class="bg-end text-end-ink pt-contact pb-28" <?=viola_attr($ui['collaborate'])?>>
 <div class="frame gap-y-section-gap">
  <div class="subgrid items-baseline gap-y-4">
   <div class="col-span-full pc:col-span-4 uppercase tracking-footnote text-note text-end-muted">(<span data-number></span>) &nbsp; <?=viola_escape($ui['collaborate']['en'])?></div>
   <h2 class="col-span-full pc:col-span-8"><?=viola_text($ui['collaborate'])?></h2>
  </div>
  <div class="subgrid gap-y-6">
   <?php foreach($data['offers'] as $item):?>
   <div class="col-span-full pc:col-span-4 border-t border-end-rule pt-5">
    <h3 class="mb-3"><?=viola_text($item['title'])?></h3>
    <p class="text-end-muted"><?=viola_text($item['text'])?></p>
   </div>
   <?php endforeach;?>
  </div>
  <div class="subgrid gap-y-6 border-t border-end-rule pt-row">
   <div class="col-span-full pc:col-span-4 space-y-4">
    <h3 class="text-head"><?=viola_text($ui['write'])?></h3>
    <?php if($recipient):?><a href="mailto:<?=viola_escape($recipient)?>" class="flex items-center"><?=viola_escape($recipient)?><?=viola_arrow('-rotate-45')?></a><?php endif;?>
    <?php if(viola_url($social['href'])):?><a class="flex items-center" href="<?=viola_url($social['href'])?>"><?=viola_escape($social['name'])?> <?=viola_arrow('-rotate-45')?></a><?php endif;?>
    <div class="text-end-muted text-note"><?=viola_text($ui['response'])?> · <?=viola_text($person['response']['zh'] && $person['response']['en'] ? $person['response'] : $ui['unconfirmed'])?></div>
   </div>
   <form class="col-span-full pc:col-span-8 grid grid-cols-subgrid gap-y-5" data-recipient="<?=viola_escape($recipient)?>" data-subject-zh="<?=viola_escape($ui['subject']['zh'])?>" data-subject-en="<?=viola_escape($ui['subject']['en'])?>">
    <label class="col-span-full pc:col-span-4"><?=viola_text($ui['sender'])?><input required class="field" name="sender" autocomplete="name"/></label>
    <label class="col-span-full pc:col-span-4"><?=viola_text($ui['contactInfo'])?><input required class="field" name="contact" <?=viola_attr($ui['emailOrPhone'],'placeholder')?>/></label>
    <label class="col-span-full"><?=viola_text($ui['message'])?><textarea rows="4" class="field resize-y" required name="message" <?=viola_attr($ui['placeholder'],'placeholder')?>></textarea></label>
    <div class="flex items-center justify-between gap-4 col-span-full">
     <span id="send-note" class="text-end-muted text-note"><?=viola_text($recipient?$ui['mail']:$ui['unavailable'])?></span>
     <button class="pill px-5 gap-3 bg-end-ink text-end disabled:opacity-40 disabled:cursor-not-allowed" type="submit" aria-describedby="send-note" disabled><?=viola_text($ui['send'])?><?=viola_arrow('-rotate-45')?></button>
    </div>
   </form>
  </div>
  <div class="subgrid items-center border-t border-end-rule pt-6">
   <span class="wordmark col-span-2"><?=viola_escape($person['name'])?></span>
   <a href="#top" class="inline-flex justify-self-end col-span-2 pc:col-start-11 items-center text-note gap-2"><?=viola_text($ui['top'])?><?=viola_arrow('-rotate-90')?></a>
  </div>
 </div>
</footer>
<div id="dock" class="fixed bottom-0 inset-x-0 z-30 pointer-events-none">
 <div class="frame items-end pb-dock pc:pb-overlay">
  <div class="col-span-3 pc:col-span-8 wide:col-span-4">
   <div id="chapter" class="hidden items-center gap-2 text-note bg-canvas border-t border-rule h-rail fixed bottom-0 inset-x-0 px-gutter">
    <span id="count" class="text-muted"></span><span id="current"></span>
   </div>
   <nav class="pointer-events-auto relative hidden items-center gap-1 wide:flex-col-reverse wide:items-start wide:gap-0" id="stack" <?=viola_attr($ui['work'])?>>
   <?php foreach($data['cases'] as $i=>$case):?>
    <a class="case-link" href="#case-<?=viola_num($i+1)?>" <?=viola_attr($case['title'])?>><span class="font-serif text-lg"><?=viola_num($i+1)?></span><strong class="truncate font-normal"><?=viola_text($case['title'])?></strong></a>
   <?php endforeach;?>
   </nav>
  </div>
  <div class="relative col-start-4 pc:col-start-11 pc:col-span-2 justify-self-end pointer-events-auto text-black" id="style-choice">
   <div id="styles" hidden class="absolute bottom-full right-0 mb-2 p-2 rounded-frame bg-label text-sm shadow-lg">
    <?php foreach(['dark','light'] as $mode):?><button class="w-full rounded-full py-2 px-6 hover:bg-panel aria-pressed:bg-button aria-pressed:text-white" data-mode="<?=$mode?>"><?=viola_text($ui[$mode])?></button><?php endforeach;?>
   </div>
   <button id="style-toggle" class="pill gap-2 px-3 pc:px-5 bg-panel text-note shadow-md" aria-expanded="false" aria-controls="styles" <?=viola_attr($ui['style'])?>><i class="size-4 rounded-full border border-black overflow-hidden"><span class="block w-1/2 h-full bg-black"></span></i><?=viola_escape($ui['styleLabel'])?></button>
  </div>
 </div>
</div>
<?php endif; if(!$static)wp_footer(); ?>
</body>
</html>
