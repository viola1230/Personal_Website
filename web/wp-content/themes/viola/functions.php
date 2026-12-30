<?php
defined('ABSPATH') || exit;
require_once __DIR__.'/inc/view.php';
if(is_admin())require_once __DIR__.'/inc/admin.php';
add_action('after_setup_theme',static function(){
    add_theme_support('title-tag');
    add_theme_support('post-thumbnails');
    add_theme_support('responsive-embeds');
    add_theme_support('html5',['gallery','caption','search-form','style','script','comment-form','comment-list']);
});
add_action('template_redirect',static function(){
    $GLOBALS['viola_lang']=($_GET['lang']??'')==='en'?'en':'zh';
    $path=trim(parse_url($_SERVER['REQUEST_URI'],PHP_URL_PATH),'/');
    $prefix=trim(parse_url(home_url('/'),PHP_URL_PATH),'/');
    if($prefix&&str_starts_with($path,$prefix.'/'))$path=substr($path,strlen($prefix)+1);
    if(!preg_match('~^work(?:/(.*))?$~D',$path,$matches))return;
    $slug=$matches[1]??'';
    $GLOBALS['viola_page']=isset(VIOLA_PATHS[$slug])?$slug:'404';
    remove_action('template_redirect','redirect_canonical');
    status_header(vp()==='404'?404:200);
    add_filter('template_include',static fn()=>__DIR__.'/'.(vp()==='404'?'404':'single-viola_project').'.php');
},1);
add_filter('pre_get_document_title',static function($title){
    if(vp()==='404')return vu('notFound');
    if(vp())return v(vp(),'title').' · '.v('profile','name');
    return is_front_page()?v('profile','title'):$title;
});
add_action('wp_enqueue_scripts',static function(){
    foreach(['css','js'] as $type){
        $file="assets/$type/site.$type";
        $version=(string)filemtime(get_theme_file_path($file));
        if($type==='css')wp_enqueue_style('viola',get_theme_file_uri($file),[],$version);
        else wp_enqueue_script('viola',get_theme_file_uri($file),[],$version,['in_footer'=>true,'strategy'=>'defer']);
    }
});
