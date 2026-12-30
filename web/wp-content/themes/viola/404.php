<?php
if(!defined('VIOLA_STATIC'))get_header();?>
<main id="main" class="chapter frame"><h1 id="top" class="col-span-full text-title"><?=vu('notFound')?></h1>
<div class="col-span-full switches"><?php foreach(VIOLA_PATHS as $key=>$anchor)vcase($key,'',v($key,'title'));?></div></main>
<?php if(!defined('VIOLA_STATIC'))get_footer();
