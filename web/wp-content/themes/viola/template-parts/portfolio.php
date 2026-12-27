<?php
defined('ABSPATH') || defined('VIOLA_STATIC') || exit;
$data=viola_content(); $ui=$data['ui']; $person=$data['profile'];
$hero=$data['hero']; $studio=$data['studio'];
$metrics=array_filter($data['metrics'],fn($m)=>trim($m['value'])!=='');
$quotes=array_filter($data['testimonials'],static function($q){
 foreach(['name','role','quote','source'] as $field) if(!trim($q[$field]['zh']) || !trim($q[$field]['en']))return false;
 return true;
});
?>
<main id="main">
<?php require __DIR__.'/hero.php'; require __DIR__.'/studio.php'; ?>
<?php if($metrics): ?>
<section id="outcomes" class="section" <?=viola_attr($ui['evidence'])?>>
 <?php viola_heading('evidence'); ?>
 <dl class="frame gap-y-row">
 <?php foreach($metrics as $metric): ?>
  <div class="col-span-2 pc:col-span-3 border-t border-rule pt-5 flex flex-col-reverse gap-3">
   <dt><?=viola_text($metric['label'])?></dt><dd class="text-xlstat font-serif"><?=viola_escape($metric['value'])?></dd>
  </div>
 <?php endforeach; ?>
 </dl>
</section>
<?php endif;?>
<?php require __DIR__.'/work.php'; ?>
<section id="method" class="section" <?=viola_attr($ui['method'])?>>
 <?php viola_heading('method'); ?>
 <ol>
 <?php foreach($data['principles'] as $i=>$row): ?>
 <li class="frame" data-reveal>
  <div class="subgrid border-t border-rule py-row gap-y-4">
    <span class="eyebrow col-span-1 pt-1"><?=viola_num($i+1)?></span>
    <h3 class="col-span-3 pc:col-span-5"><?=viola_text($row['title'])?></h3>
    <p class="col-span-full pc:col-span-6"><?=viola_text($row['text'])?></p>
  </div>
 </li>
 <?php endforeach;?>
 </ol>
</section>
<section id="lab" class="section" <?=viola_attr($ui['lab'])?>>
 <?php viola_heading('lab'); ?>
 <div class="frame gap-y-section-gap">
 <?php foreach($data['experiments'] as $item): $url=viola_url($item['url']); ?>
 <article class="col-span-full pc:col-span-4 group space-y-4" data-reveal>
   <?php if($url):?><a href="<?=$url?>"><?php endif;?>
   <div class="overflow-hidden rounded-frame relative">
    <img class="art aspect-lab" width="900" height="780" loading="lazy" src="<?=viola_url($item['image'])?>" <?=viola_attr($item['title'],'alt')?>>
    <span class="absolute bottom-4 left-4 bg-label text-black rounded-full px-4 py-2 text-note opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 transition-opacity"><?=viola_text($item['tag'])?></span>
   </div>
   <?php if($url): ?></a><?php endif; ?>
   <div class="flex flex-wrap gap-2 items-center text-note text-muted"><?=viola_text($item['tag'])?><?php if(!$item['tested']):?><span class="badge"><?=viola_text($ui['proposal'])?></span><?php endif;?></div>
   <h3><?=viola_text($item['title'])?><?php if($url)echo viola_arrow('inline -rotate-45');?></h3>
   <p><?=viola_text($item['hypothesis'])?></p>
 </article>
 <?php endforeach;?>
 </div>
</section>
<section id="skills" class="section" <?=viola_attr($ui['skills'])?>>
 <?php viola_heading('skills'); ?>
 <div class="frame gap-y-section-gap">
 <?php foreach($data['capabilities'] as $col):?>
  <div class="col-span-full pc:col-span-6" data-reveal>
   <h3 class="mb-row"><?=viola_text($col['title'])?></h3>
   <ul><?php foreach($col['items'] as $item):?><li class="border-t border-rule py-4 text-body text-read"><?=viola_text($item)?></li><?php endforeach;?></ul>
  </div>
 <?php endforeach;?>
 </div>
</section>
<section id="about" class="section" <?=viola_attr($ui['about'])?>>
 <?php viola_heading('about'); ?>
 <div class="frame gap-y-6" data-reveal>
  <div class="col-span-full pc:col-span-4 space-y-3">
   <?php if(viola_url($person['portrait'])):?><img class="size-36 object-cover rounded-frame" src="<?=viola_url($person['portrait'])?>" loading="lazy" alt="<?=viola_escape($person['name'])?>"><?php endif;?>
   <h3><?=viola_escape($person['name'])?> · <?=viola_escape($person['chineseName'])?></h3>
   <div class="text-muted"><?=viola_text($person['location'])?> · <?=viola_text($person['languages'])?></div>
   <?php if($person['pastEmployer']):?><div><?=viola_text($ui['previous'])?> <?=viola_escape($person['pastEmployer'])?></div><?php endif;?>
  </div>
  <div class="col-span-full pc:col-span-8 space-y-row"><?php foreach($person['bio'] as $copy):?><p><?=viola_text($copy)?></p><?php endforeach;?></div>
 </div>
</section>
<?php if($quotes): ?>
<section id="testimonials" class="section" <?=viola_attr($ui['quotes'])?>>
 <?php viola_heading('quotes'); ?>
 <?php foreach($quotes as $quote):?>
 <figure class="frame py-row" data-reveal>
  <blockquote class="col-span-full pc:col-span-8 pc:col-start-5 font-serif text-sub"><?=viola_text($quote['quote'])?></blockquote>
  <figcaption class="col-span-full pc:col-span-8 pc:col-start-5 text-muted mt-4">
    <?=viola_text($quote['name'])?> · <?=viola_text($quote['role'])?> ·
    <?php if(viola_url($quote['url'])):?><a href="<?=viola_url($quote['url'])?>"><?=viola_text($quote['source'])?> ↗</a><?php else: echo viola_text($quote['source']);endif; ?>
  </figcaption>
 </figure>
 <?php endforeach;?>
</section>
<?php endif;?>
</main>
