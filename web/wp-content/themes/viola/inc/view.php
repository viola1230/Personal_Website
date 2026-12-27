<?php
defined('ABSPATH') || defined('VIOLA_STATIC') || exit;
function viola_defaults() {
    static $data;
    return $data ??= json_decode(file_get_contents(dirname(__DIR__).'/data/content.json'),true,512,JSON_THROW_ON_ERROR);
}
function viola_content() {
    static $data;
    if ($data===null) {
        $data=viola_defaults();
        if (!defined('VIOLA_STATIC')) {
            foreach ($data as $key=>$value) {
                $saved=get_option('viola_'.$key,$value);
                $data[$key]=array_is_list($value) ? $saved : array_replace($value,$saved);
            }
        }
    }
    return $data;
}
function viola_escape($value) {
    return htmlspecialchars((string)$value,ENT_QUOTES|ENT_SUBSTITUTE,'UTF-8');
}
function viola_text($pair) {
    return '<span data-en="'.viola_escape($pair['en']).'">'.viola_escape($pair['zh']).'</span>';
}
function viola_attr($pair,$attr='aria-label') {
    return $attr.'="'.viola_escape($pair['zh']).'" data-en-'.$attr.'="'.viola_escape($pair['en']).'"';
}
function viola_url($path) {
    if (!$path) return '';
    if (str_starts_with($path,'/images/') || str_starts_with($path,'/films/') || $path==='/icon.svg') {
        return viola_escape(defined('VIOLA_STATIC') ? './assets'.$path : get_theme_file_uri('assets'.$path));
    }
    if (!preg_match('~^https?://~i',$path)) return '';
    return defined('VIOLA_STATIC') ? viola_escape($path) : esc_url($path,['https','http']);
}
function viola_num($n) {return str_pad((string)$n,2,'0',STR_PAD_LEFT);}
function viola_arrow($rotation='') {
    return '<svg aria-hidden="true" class="size-5 shrink-0 '.viola_escape($rotation).'" fill="none" stroke="currentColor" stroke-width="1.5" viewBox="0 0 24 24"><path d="M3 12h17m-7-7 7 7-7 7"/></svg>';
}
function viola_play($play,$pause,$id) { ?>
    <button type="button" class="circle group" id="<?= viola_escape($id) ?>" <?=viola_attr($pause)?> data-play-zh="<?= viola_escape($play['zh']) ?>" data-play-en="<?= viola_escape($play['en']) ?>" aria-pressed="false">
        <svg class="size-4 fill-current" viewBox="0 0 16 16" aria-hidden="true"><path class="hidden group-aria-pressed:block" d="M4 2 14 8 4 14Z"/><path class="group-aria-pressed:hidden" d="M4 2h2.5v12H4zm5.5 0H12v12H9.5z"/></svg>
    </button>
<?php }
function viola_heading($key) {
    $label=viola_content()['ui'][$key]; ?>
    <div class="frame items-baseline gap-y-3 mb-section-gap" data-reveal>
      <div class="eyebrow col-span-full pc:col-span-4">(<span data-number></span>) &nbsp; <?=viola_escape($label['en'])?></div>
      <h2 class="col-span-full pc:col-span-8"><?=viola_text($label)?></h2>
    </div>
<?php }
