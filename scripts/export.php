<?php
// Use the same PHP templates for a portable build and a snapshot of the local WordPress site.
if (PHP_SAPI !== 'cli') exit;
$root = dirname(__DIR__);
$snapshot = in_array('--wordpress', $argv, true);
$dest = $root . ($snapshot ? '/snapshot' : '/dist');

if ($snapshot) {
    require $root . '/web/wp-load.php';
    if (get_stylesheet() !== 'viola') throw new RuntimeException('Activate the Viola theme first.');
    viola_content(); // Read the live options before switching to relative asset paths.
}
$theme = $root . "/web/wp-content/themes/viola";
define('VIOLA_STATIC', true);
require_once $theme . '/inc/view.php';
function copy_assets($src, $dst) {
    if (!is_dir($dst)) mkdir($dst, 0755, true);
    foreach (new DirectoryIterator($src) as $entry) {
        if ($entry->isDot() || $entry->isLink()) continue;
        $path = $dst . '/' . $entry->getFilename();
        if ($entry->isDir()) copy_assets($entry->getPathname(), $path);
        elseif (!copy($entry->getPathname(), $path)) throw new RuntimeException($path);
    }
}
copy_assets($theme . '/assets', $dest . '/assets');
ob_start();
require $theme . '/header.php';
require $theme . '/template-parts/portfolio.php';
require $theme . '/footer.php';
$html = ob_get_clean();
if ($snapshot) {
    // Copy only referenced, public media under the uploads directory. Never export the database.
    $uploads = wp_get_upload_dir();
    $base = realpath($uploads['basedir']);
    $html = preg_replace_callback('~\b(src|poster)="([^"]+)"~',static function($match) use($uploads,$base,$dest){
        $url = html_entity_decode($match[2], ENT_QUOTES);
        if (!str_starts_with($url,$uploads['baseurl'].'/')) return $match[0];
        $path = realpath($uploads['basedir'].'/'.rawurldecode(substr($url,strlen($uploads['baseurl'])+1)));
        if (!$base || !$path || !str_starts_with($path,$base.'/') || !preg_match('/\.(?:webp|png|gif|jpe?g|avif|mp4|webm|mov)$/iD',$path)) {
            throw new RuntimeException('Check media URL: '.$url);
        }
        $name = 'assets/'.hash_file('sha256',$path).'.'.pathinfo($path,PATHINFO_EXTENSION);
        if (!copy($path,$dest.'/'.$name)) throw new RuntimeException($name);
        return $match[1].'="./'.$name.'"';
    },$html);
} else {
    file_put_contents($root.'/index.html',str_replace('./assets/','./web/wp-content/themes/viola/assets/',$html));
}
file_put_contents($dest.'/index.html',$html);
echo 'Exported '.basename($dest)."/index.html\n";
