<?php
defined('ABSPATH') || exit;
require_once __DIR__ . '/inc/view.php';
if (is_admin()) require_once __DIR__ . '/inc/admin.php';
add_action('after_setup_theme',static function () {
    add_theme_support('title-tag');
    add_theme_support('post-thumbnails');
    add_theme_support('responsive-embeds');
    add_theme_support('html5',['gallery','caption','search-form','style','script','comment-form','comment-list']);
});
add_filter('pre_get_document_title',static fn($title)=>is_front_page() ? viola_content()['profile']['siteTitle']['zh'] : $title);
add_action('wp_enqueue_scripts',static function () {
    foreach (['css','js'] as $type) {
        $file = "assets/$type/site.$type";
        $version = (string)filemtime(get_theme_file_path($file));
        if ($type === 'css') wp_enqueue_style('viola',get_theme_file_uri($file),[],$version);
        elseif (is_front_page()) wp_enqueue_script('viola',get_theme_file_uri($file),[],$version,['in_footer'=>true,'strategy'=>'defer']);
    }
});
