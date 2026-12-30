<section class="chapter" id="results">
 <div class="frame"><div class="col-span-full relative">
 <div class="flex justify-between items-center mb-section-gap">
 <span class="note"><?=v('studio','note')?></span>
 <div class="switches"><button class="pill" id="replay">↺ <?=v('studio','replay')?></button><button class="circle" id="finish" aria-label="<?=v('profile','pause')?>">Ⅱ</button></div></div>
 <div class="statements">
 <div><a href="#brand" data-target="brand"><?=v('studio','first')?> <em><?=v('studio','brand')?></em> ↗</a> <?php vinline('dots');?></div>
 <div><a href="#agents"><?=v('studio','second')?> <em data-target="agents"><?=v('studio','agent')?></em> <?=v('studio','task')?></a> <a class="pill align-middle" href="#luna" data-target="luna"><?=v('studio','luna')?> ↗</a></div>
 <div><a href="#workspace"><?=v('studio','third')?> <em data-target="product">Workspace</em> <?=v('studio','market')?> ↗</a> <?php vinline(vm('wide')?'wide':'demo');?></div>
 </div>
 <div class="agents-layer absolute inset-0 pointer-events-none" aria-hidden="true">
 <?php foreach(viola_content()['studio']['roles'] as $i=>$name):?>
 <div class="pointer" data-role="<?=$i?>"><svg width="22" height="25" viewBox="0 0 22 25"><path d="M2 2L5 22L10 15L20 14Z" stroke="white" stroke-width="2" fill="currentColor" stroke-linejoin="round"/></svg><span><?=ve($name)?></span></div>
 <?php endforeach;?></div></div>
 <div class="note col-span-full border-b border-rule pb-4 mt-section-gap"><?=v('studio','credit')?></div>
 <?php foreach(viola_content()['numbers'] as $metric):?>
 <div class="col-span-2 pc:col-span-3 pt-5"><strong class="block text-xlstat font-display leading-none"><?=ve($metric['value'])?><?=vt($metric['unit'])?></strong><p><?=vt($metric['label'])?></p></div>
 <?php endforeach;?></div>
</section>
<section id="projects" class="frame gap-y-6 chapter">
 <?php vheading('studio','projects','col-span-full mb-4');?>
 <?php foreach(['spadenoir'=>'brand','lunawell'=>'luna','workspace'=>'source'] as $slug=>$pid):?>
 <a href="#<?=VIOLA_PATHS[$slug]?>" class="poster col-span-full pc:col-span-4 aspect-project">
 <?php vpicture(vm($pid));?>
 <span class="media-icon">↘</span>
 <span class="caption"><strong><?=v($slug,'title')?></strong><?=v($slug,'stage')?></span>
 </a>
 <?php endforeach;?>
</section>
