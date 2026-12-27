<section id="work" class="section" <?=viola_attr($ui['work'])?>>
<?php viola_heading('work'); ?>
<div class="space-y-chapter">
<?php foreach($data['cases'] as $index=>$case):
 $n=viola_num($index+1);
 $verified=!$case['concept'] && $case['year'] && viola_url($case['source']) && $case['clientType']['zh'] && $case['clientType']['en'] && $case['result']['zh'] && $case['result']['en'];
?>
<article id="case-<?=$n?>" class="frame gap-y-row">
 <div class="col-span-full pc:col-span-4 eyebrow self-center"><?=$n?> &nbsp;/&nbsp; <?=viola_text($case['category'])?></div>
 <div class="col-span-full pc:col-span-8 flex items-center gap-4 flex-wrap">
  <h3 class="text-head"><?=viola_text($case['title'])?></h3>
  <?php if($verified):?><span class="text-muted"><?=viola_text($case['clientType'])?> · <?=viola_escape($case['year'])?></span>
  <?php else:?><span class="badge"><?=viola_text($ui['concept'])?></span><?php endif;?>
 </div>
 <a class="relative group col-span-full rounded-frame overflow-hidden" data-art href="#details-<?=$n?>" <?=viola_attr($case['title'])?>>
  <img class="art aspect-phone pc:aspect-case" width="1800" height="880" loading="lazy" src="<?=viola_url($case['image'])?>" <?=viola_attr($case['alt'],'alt')?>>
  <span class="pointer-events-none absolute left-1/2 top-1/2 -translate-1/2 bg-label text-black rounded-full size-badge inline-flex justify-center items-center opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 transition-opacity"><?=viola_text($ui['view'])?></span>
 </a>
 <dl id="details-<?=$n?>" class="subgrid">
  <?php foreach(['problem'=>'problem','role'=>'role','delivery'=>'delivery',($verified?'outcome':'target')=>($verified?'result':'metric')] as $label=>$value):?>
  <div class="subgrid py-5 border-t border-rule wide:col-start-5 wide:col-end-13">
    <dt class="col-span-1 pc:col-span-3 wide:col-span-2 text-muted text-note pt-1"><?=viola_text($ui[$label])?></dt>
    <dd class="col-span-3 pc:col-span-9 wide:col-span-6"><?=viola_text($case[$value])?>
     <?php if($label==='outcome'):?><a href="<?=viola_url($case['source'])?>"><?=viola_text($ui['source'])?> ↗</a><?php endif;?>
    </dd>
  </div>
  <?php endforeach;?>
 </dl>
</article>
<?php endforeach;?>
</div>
</section>
