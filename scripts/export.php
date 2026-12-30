<?php
// Build a standalone public tree. Private editor data never enters a rendered page.
if(PHP_SAPI!=='cli')exit;
$root=dirname(__DIR__);
$snapshot=in_array('--wordpress',$argv,true);
if($snapshot){
    require $root.'/web/wp-load.php';
    if(get_stylesheet()!=='viola')throw new RuntimeException('Activate Viola first.');
}
define('VIOLA_STATIC',true);
$theme=$root.'/web/wp-content/themes/viola';
require_once $theme.'/inc/view.php';
$dest=$root.($snapshot?'/snapshot':'/dist');
$stage=$dest.'.build-'.getmypid();
function store_public($path,$bytes){
    if(!is_dir(dirname($path)))mkdir(dirname($path),0755,true);
    if(file_put_contents($path,$bytes)===false)throw new RuntimeException($path);
}
function render_portfolio($page,$lang,$base){
    global $theme;
    $GLOBALS['viola_page']=$page;
    $GLOBALS['viola_lang']=$lang;
    $GLOBALS['viola_root']=$base;
    ob_start();
    require $theme.'/header.php';
    require $theme.'/'.match($page){''=>'template-parts/portfolio.php','404'=>'404.php',default=>'single-viola_project.php'};
    require $theme.'/footer.php';
    return ob_get_clean();
}
function snapshot_media($html,$base,$stage){
    $uploads=wp_get_upload_dir();
    return preg_replace_callback('~"(https?://[^"]+)"~',static function($m) use($uploads,$base,$stage){
        $url=html_entity_decode($m[1],ENT_QUOTES);
        $prefix=$uploads['baseurl'].'/';
        if(!str_starts_with($url,$prefix))return $m[0];
        $path=realpath($uploads['basedir'].'/'.rawurldecode(substr($url,strlen($prefix))));
        $directory=realpath($uploads['basedir']);
        if(!$directory||!$path||!str_starts_with($path,$directory.'/')||!preg_match('/\.(webp|png|gif|jpe?g|avif|mp4|webm|mov|pdf)$/iD',$path,$extension))
            throw new RuntimeException('Invalid media reference');
        $name='assets/work/'.hash_file('sha256',$path).'.'.$extension[1];
        if(!is_dir($stage.'/assets/work'))mkdir($stage.'/assets/work',0755,true);
        if(!copy($path,$stage.'/'.$name))throw new RuntimeException('Copy failed');
        return '"'.$base.$name.'"';
    },$html);
}
foreach(['',...array_keys(VIOLA_PATHS),'404'] as $page){
    $folder=isset(VIOLA_PATHS[$page])?'work/'.$page.'/':'';
    $base=$folder?'../../':'./';
    foreach(['zh','en'] as $lang){
        $filename=$folder.($page==='404'?'404':'index').($lang==='en'?'.en':'').'.html';
        $html=render_portfolio($page,$lang,$base);
        if($snapshot)$html=snapshot_media($html,$base,$stage);
        store_public($stage.'/'.$filename,$html);
        if(!$snapshot)store_public($root.'/'.$filename,str_replace($base.'assets/',$base.'web/wp-content/themes/viola/assets/',$html));
    }
}
$files=['/css/site.css','/js/site.js','/fallback.svg','/icon.svg',...array_keys($GLOBALS['viola_files']??[])];
foreach(glob($theme.'/assets/fonts/*') as $font)$files[]='/fonts/'.basename($font);
foreach($files as $file){
    if(!is_file($theme.'/assets'.$file))throw new RuntimeException($file);
    store_public($stage.'/assets'.$file,file_get_contents($theme.'/assets'.$file));
}
// Only replace our own generated folders. Keep user-managed files out of the swap.
if(file_exists($dest)){
    if(!file_exists($dest.'/.viola-build'))throw new RuntimeException('Move the previous export directory before building.');
    rename($dest,$stage.'.old');
}
store_public($stage.'/.viola-build','1.1');
rename($stage,$dest);
if(is_dir($stage.'.old')){
    foreach(new RecursiveIteratorIterator(new RecursiveDirectoryIterator($stage.'.old',FilesystemIterator::SKIP_DOTS),RecursiveIteratorIterator::CHILD_FIRST) as $file){
        if($file->isDir()&&!$file->isLink())rmdir($file);else unlink($file);
    }
    rmdir($stage.'.old');
}
echo basename($dest)." · 4 pages × 2 languages + 404\n";
