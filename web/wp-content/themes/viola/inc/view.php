<?php
defined('ABSPATH') || defined('VIOLA_STATIC') || exit;
const VIOLA_PATHS = ['spadenoir'=>'brand','lunawell'=>'luna','workspace'=>'workspace'];
function viola_defaults(){
    static $data;
    return $data ??= json_decode(file_get_contents(dirname(__DIR__).'/data/content.json'),true,512,JSON_THROW_ON_ERROR);
}
function viola_content(){
    static $data;
    if ($data===null) {
        $data=viola_defaults();
        if(defined('ABSPATH'))foreach($data as $id=>$default){
            $saved=get_option('viola11_'.$id,null);
            if($id==='profile'&&$saved===null){
                $old=get_option('viola_profile',[]);
                $saved=array_filter(array_intersect_key($old,array_flip(['name','chineseName','email'])));
                $portrait=get_option('viola_hero',[])['portraitImage']??'';
                if($portrait)$saved['portraitImage']=$portrait;
            }
            if(is_array($saved))$data[$id]=array_is_list($default)?$saved:array_replace($default,$saved);
        }
    }
    return $data;
}
function ve($text){return htmlspecialchars((string)$text,ENT_QUOTES|ENT_SUBSTITUTE,'UTF-8');}
function vl(){return $GLOBALS['viola_lang']??'zh';}
function vp(){return $GLOBALS['viola_page']??'';}
function vt($value){return ve(is_array($value)?$value[vl()]:$value);}
function v($group,$key){return vt(viola_content()[$group][$key]);}
function vu($key){return v('ui',$key);}
function vhome(){return defined('VIOLA_STATIC')?($GLOBALS['viola_root']??'./'):trailingslashit(home_url('/'));}
function vlink($page='',$anchor='',$lang=null){
    $lang??=vl();
    if($page==='404'&&defined('VIOLA_STATIC'))return ve(vhome().'404'.($lang==='en'?'.en':'').'.html?lang='.$lang);
    if($page==='404')return ve(add_query_arg('lang',$lang,home_url('/work/not-found/')));
    $url=vhome().($page?'work/'.$page.'/':'');
    if(defined('VIOLA_STATIC')&&$lang==='en')$url.='index.en.html';
    return ve($url.'?lang='.$lang.($anchor?'#'.$anchor:''));
}
function va($path){
    if(preg_match('~^/work/[a-z0-9-]+\.jpg$~D',$path)){
        if(defined('VIOLA_STATIC')){
            $GLOBALS['viola_files'][$path]=true;
            return ve(vhome().'assets'.$path);
        }
        return esc_url(get_theme_file_uri('assets'.$path));
    }
    return preg_match('~^https?://~i',$path)?ve($path):'';
}
function vm($id){
    static $map;
    if(!isset($map)){
        $map=[];
        foreach(viola_content()['media'] as $m){
            if(!$m['published']||isset($map[$m['id']]))continue;
            foreach(['label','caption'] as $k)if(!$m[$k]['zh']||!$m[$k]['en'])continue 2;
            if($m['video']&&(!$m['image']||!(float)$m['duration']))$m['video']='';
            $map[$m['id']]=$m;
        }
    }
    return $map[$id]??null;
}
function vitems($list){
    $out=[];
    foreach(viola_content()[$list] as $row){
        $id=$row['ref'];$m=vm($id);
        if($m&&($m['image']||($id==='aurora'&&$list==='gallery')))$out[$id]=$m;
    }
    return $out;
}
function vn($n){return str_pad((string)$n,2,'0',STR_PAD_LEFT);}
function vpicture($m,$class='size-full object-cover'){
    if(!$m||!$m['image'])return;
    ob_start();
    $src=va($m['image']);$alt=vt($m['label']).' · '.vt($m['caption']);
    $crop=['cream'=>'737 355 316 389','mirror'=>'1092 355 315 389','camellia'=>'1092 355 315 389'][$m['id']]??null;
    if($crop&&in_array($m['image'],['/work/gallery.jpg','/work/cuts.jpg'],true)){
        echo '<svg class="'.$class.'" viewBox="'.$crop.'" preserveAspectRatio="xMidYMid slice" role="img" aria-label="'.$alt.'"><image width="1440" height="900" href="'.$src.'"/></svg>';
    }else echo '<img class="'.$class.'" loading="lazy" src="'.$src.'" alt="'.$alt.'">';
    $html=ob_get_clean();
    // The gallery and project posters sit well beyond the first screen.
    if(!vp()&&$class==='size-full object-cover'&&!in_array($m['id'],['dots','demo','wide'],true)){
        echo '<template data-artwork>'.$html.'</template><noscript>'.$html.'</noscript>';
    }else echo $html;
}
function vmedia($m,$class,$label='',$preview=false,$start=null){
    $film=$m['video']!=='';
    $url=va($film?$m['video']:$m['image']);
    $note=vt($m['caption']);
    $citation='';
    if($film)$note.=' · '.ve($m['duration']).vu('seconds').' · '.vu($m['audio']?'sound':'silent');
    elseif($m['kind']==='film')$note.=' · '.vu('still');
    if(va($m['source'])&&$m['date']&&$m['performance']['zh']&&$m['performance']['en']){
        $note.=' · '.ve($m['date']).' · '.vt($m['performance']);
        $citation=' data-source="'.va($m['source']).'"';
    }
    return 'class="'.$class.'" href="'.$url.'" data-open="'.ve($m['id']).'" data-label="'.vt($m['label']).'" data-info="'.$note.'" data-cover="'.va($m['image']).'"'.
        $citation.($label?' aria-label="'.$label.'"':'').($film?' data-film data-audio="'.(int)$m['audio'].'"':'').
        ($start!==null?' data-start="'.(float)$start.'"':'').
        ($film&&$preview&&$m['preview']?' data-preview="'.va($m['preview']).'"':'');
}
function vfigure($id,$class=''){
    if(!($m=vm($id))||!$m['image'])return;
    echo '<figure class="'.$class.'"><a '.vmedia($m,'art group',$m['video']?vu('watch').' · '.vt($m['label']):'',$m['video']!=='').'>';
    vpicture($m,'w-full max-h-evidence object-contain');
    echo '<span class="media-icon" aria-hidden="true">'.($m['video']?'▶':'↗').'</span></a><figcaption class="note mt-3">'.vt($m['caption']).'</figcaption></figure>';
}
function vheading($group,$key,$class=''){
    echo '<h2 class="'.$class.'">'.v($group,$key);
    if(vl()==='zh')echo ' <em lang="en">'.ve(viola_content()[$group][$key]['en']).'</em>';
    echo '</h2>';
}
function vcase($slug,$hash='',$label=''){
    echo '<a class="pill primary" data-case href="'.vlink($slug,$hash).'">'.($label?:vu('read')).' ↗</a>';
}
function vsteps($name){
    $steps=viola_content()[$name];$dialogue=$name==='handoff';
    echo '<div class="steps" data-steps="'.$name.'"><div class="switches">';
    foreach($steps as $i=>$s)echo '<button class="pill" data-select="'.$i.'">'.vn($i+1).' '.vt($s['label']).'</button>';
    if($dialogue)echo '<button class="pill" data-select="all">'.vu('expand').'</button>';
    echo '</div><div aria-live="polite">';
    foreach($steps as $i=>$s){
        echo '<div data-panel class="step-panel"><span class="step-no">'.vn($i+1).'</span><div><h3>'.vt($s['label']).'</h3><p class="my-4">'.vt($s['text']).'</p><div class="note">'.vt($s['evidence']).'</div>';
        if(!$dialogue&&$i===2&&($m=vm('aurora'))&&$m['video'])echo '<a '.vmedia($m,'pill mt-3').'>'.vu('watch').' ↗</a>';
        if(!$dialogue&&$i===count($steps)-1&&vp()==='')vcase('spadenoir','pipeline',v('process','read'));
        echo '</div></div>';
    }
    echo '</div><div class="switches mt-4"><button class="pill" data-delta="-1">← '.vu('previous').'</button><button class="pill" data-delta="1">'.vu('forward').' →</button><button class="pill" data-reset>↺ '.vu('reset').'</button></div></div>';
}
function vslides($name,$items){
    if(!$items)return;
    echo '<div data-steps="'.$name.'"><div class="switches mb-5">';
    foreach($items as $i=>$m){
        echo '<button data-select="'.$i.'" class="pill">';
        if($name==='launch')vpicture($m,'size-8 rounded-chip object-cover');
        echo ($name==='boards'?vt($m['label']):vn($i+1)).'</button>';
    }
    echo '</div>';
    foreach($items as $m){echo '<div data-panel>';vfigure($m['id']);echo '</div>';}
    echo '<div class="switches mt-3"><button class="circle" data-delta="-1" aria-label="'.vu('prev').'">←</button><span data-count aria-live="polite"></span><button class="circle" data-delta="1" aria-label="'.vu('next').'">→</button></div></div>';
}
function vdemo(){
    $available=[];
    foreach(['wide','tall'] as $id)if(($m=vm($id))&&$m['video'])$available[$id]=$m;
    echo '<div class="demo">';
    if(!$available)vfigure('demo');
    else{
        echo '<div data-steps="versions"><div class="switches mb-4">';
        foreach(array_keys($available) as $i=>$id)echo '<button class="pill" data-select="'.$i.'">'.v('workspace',$id).'</button>';
        echo '</div>';
        foreach($available as $id=>$m){
            $times=explode(',',viola_content()['clips'][$id]);
            echo '<div data-panel data-version="'.$id.'">';vfigure($id);
            echo '<div class="switches mt-4">';
            foreach(['source','assign','review'] as $i=>$point)echo '<a '.vmedia($m,'pill','',false,$times[$i]).'>'.v('workspace',$point).'</a>';
            echo '</div><p class="note">'.vu('silent').'</p></div>';
        }
        echo '</div>';
    }
    echo '<p class="note mt-4">'.v('workspace','note').'</p></div>';
}
function vcv(){
    foreach(['cvZh','cvEn'] as $cv)if($url=va(viola_content()['profile'][$cv]))echo '<a class="action" href="'.$url.'" target="_blank" rel="noopener">'.vu($cv).' ↗</a>';
}

function vinline($id){
    if(!($m=vm($id))||!$m['image'])return;
    echo '<a '.vmedia($m,'inline-preview',vt($m['label']).' · '.($m['video']?vu('watch'):vu('still')),true).'>';
    vpicture($m);
    echo '<span aria-hidden="true">'.($m['video']?'▶':'↗').'</span></a>';
}
