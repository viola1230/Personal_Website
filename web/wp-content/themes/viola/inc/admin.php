<?php
defined('ABSPATH') || exit;

// One option per chapter, so editing one screen never overwrites another.
function viola_tabs() {
    return [
        'profile'=>'身份与联系','hero'=>'首屏','studio'=>'协作动画','metrics'=>'量化证据',
        'cases'=>'案例','principles'=>'方法','experiments'=>'实验','capabilities'=>'能力',
        'testimonials'=>'背书','offers'=>'合作','navLinks'=>'导航','ui'=>'界面文字',
    ];
}
add_action('admin_menu',static function(){
    $hook=add_menu_page('作品集内容','作品集内容','edit_theme_options','viola','viola_editor','dashicons-art',21);
    add_action("load-$hook",static function(){
        wp_enqueue_media();
        wp_enqueue_script('viola-editor',get_theme_file_uri('assets/js/editor.js'),['media-editor'],wp_get_theme()->get('Version'),true);
    });
});
function viola_field_label($key){
    $labels=[
        'showPortrait'=>'使用半调肖像首屏','portraitImage'=>'替换肖像图片（选填，上传后原图会公开）','profileLabel'=>'首屏定位','portraitHint'=>'肖像交互说明','demo'=>'演示交互','stopDemo'=>'结束演示',
        'zh'=>'中文','en'=>'English','name'=>'名称','chineseName'=>'中文名','location'=>'所在地','email'=>'公开收件邮箱','social'=>'社交链接',
        'href'=>'网址','response'=>'预计回复时间','services'=>'项目类型','availability'=>'档期','workMode'=>'合作地点','pastEmployer'=>'曾任职于',
        'portrait'=>'肖像','status'=>'状态','role'=>'角色 / 身份','languages'=>'工作语言','bio'=>'个人介绍','siteTitle'=>'网页标题','timezone'=>'时区',
        'tagline'=>'定位句','hint'=>'交互说明','still'=>'暂停提示','play'=>'播放','pause'=>'暂停','intro'=>'简介',
        'first'=>'第一句','second'=>'第二句','third'=>'第三句','start'=>'开头','verb'=>'强调动词','keyword'=>'关键词','middle'=>'中间文字','end'=>'结尾',
        'draft'=>'替换前','final'=>'替换后','films'=>'影像','video'=>'视频','poster'=>'封面','members'=>'协作者','replayLabel'=>'重播按钮',
        'value'=>'数值','label'=>'显示名称','title'=>'标题','category'=>'分类','clientType'=>'客户类型','year'=>'年份','source'=>'出处',
        'image'=>'图片','alt'=>'替代文字','problem'=>'问题','delivery'=>'交付物','metric'=>'拟验证指标','result'=>'实际结果','concept'=>'概念案例',
        'text'=>'正文','tag'=>'标签','tested'=>'已实际运行','hypothesis'=>'业务假设','url'=>'链接','items'=>'具体能力','quote'=>'引言','id'=>'目标章节',
    ];
    return $labels[$key]??$key;
}
// The defaults double as a strict schema. Only recognised keys and field types are persisted.
function viola_clean($raw,$schema,$key){
    if(is_array($schema)){
        if(!is_array($raw))$raw=[];
        $out=[];
        if(array_is_list($schema)){
            if($key==='films' && count($raw)!==count($schema))wp_die('请保留两个视频位置。');
            foreach($raw as $row)$out[]=viola_clean($row,$schema[0],'item');
        }else{
            foreach($schema as $child=>$value)$out[$child]=viola_clean($raw[$child]??null,$value,$child);
        }
        return $out;
    }
    if(is_bool($schema))return $raw==='1';
    if(!is_string($raw))return '';
    $entered=str_replace("\r\n","\n",trim($raw));
    if($key==='email' && $entered!=='' && !is_email($entered))wp_die('请检查收件邮箱。');
    if($key==='timezone' && !in_array($entered,timezone_identifiers_list(),true))wp_die('请选择有效时区。');
    if($key==='id')return sanitize_key($entered);
    if(in_array($key,['url','href','video','poster','image','portrait','portraitImage'],true)){
        if(preg_match('~^/(images|films)/[a-zA-Z0-9_.-]+$~D',$entered))return $entered;
        return esc_url_raw($entered,['https','http']);
    }
    return sanitize_textarea_field($entered);
}
add_action('admin_post_viola_save',static function(){
    if(!current_user_can('edit_theme_options'))wp_die('没有编辑权限。',403);
    $key=sanitize_text_field(wp_unslash($_POST['chapter']??''));
    if(!isset(viola_tabs()[$key])||!isset($_POST['complete']))wp_die('表单不完整，请重新提交。');
    check_admin_referer('viola_edit_'.$key);
    $clean=viola_clean(wp_unslash($_POST['entry']??[]),viola_defaults()[$key],$key);
    update_option('viola_'.$key,$clean,false);
    wp_safe_redirect(add_query_arg(['page'=>'viola','tab'=>$key,'saved'=>'1'],admin_url('admin.php')));
    exit;
});
function viola_input($name,$key,$value){
    $field=esc_attr($name);
    echo '<p><label><strong>'.esc_html(viola_field_label($key)).'</strong><br>';
    if(is_bool($value)){
        echo '<input type="checkbox" name="'.$field.'" value="1" '.checked($value,true,false).'>';
    }elseif($key==='id'){
        echo '<select name="'.$field.'">';
        foreach(['top','collaboration','work','method','lab','skills','about','contact'] as $id)
            echo '<option '.selected($value,$id,false).'>'.esc_html($id).'</option>';
        echo '</select>';
    }elseif($key==='timezone'){
        echo '<select name="'.$field.'">';
        foreach(timezone_identifiers_list() as $id)echo '<option '.selected($value,$id,false).'>'.esc_html($id).'</option>';
        echo '</select>';
    }else{
        $media=in_array($key,['image','video','poster','portrait','portraitImage'],true);
        if(!$media && ($key==='zh'||$key==='en'||strlen($value)>90)){
            echo '<textarea class="large-text" name="'.$field.'" rows="'.(strlen($value)>90?4:2).'">'.esc_textarea($value).'</textarea>';
        }else{
            echo '<input class="regular-text" type="'.($key==='email'?'email':'text').'" name="'.$field.'" value="'.esc_attr($value).'">';
        }
        if($media)echo '</label> <button type="button" class="button" data-media="'.($key==='video'?'video':'image').'">选择媒体</button></p>';
    }
    if(empty($media))echo '</label></p>';
}
function viola_fields($name,$values,$schema,$key){
    if(!is_array($schema)){viola_input($name,$key,$values);return;}
    if(array_is_list($schema)){
        $fixed=($key==='films');
        echo '<div data-list>';
        foreach($values as $n=>$item){
           echo '<div class="card" data-row>';
           if(!$fixed)echo '<button type="button" class="button" data-up>上移</button> <button type="button" class="button" data-down>下移</button> <button type="button" class="button-link-delete" data-remove>移除</button>';
           viola_fields($name.'['.$n.']',$item,$schema[0],'item');
           echo '</div>';
        }
        if(!$fixed){
            $marker='new_'.md5($name);
            echo '<template data-marker="'.$marker.'"><div class="card" data-row><button type="button" class="button" data-up>上移</button> <button type="button" class="button" data-down>下移</button> <button type="button" class="button-link-delete" data-remove>移除</button>';
            viola_fields($name.'['.$marker.']',$schema[0],$schema[0],'item');
            echo '</div></template><p><button class="button" type="button" data-add>＋ 添加一项</button></p>';
        }
        echo '</div>';return;
    }
    foreach($schema as $id=>$sub){
        if(is_array($sub))echo '<h3>'.esc_html(viola_field_label($id)).'</h3>';
        viola_fields($name.'['.$id.']',$values[$id]??$sub,$sub,$id);
    }
}
function viola_editor(){
    $tab=sanitize_text_field(wp_unslash($_GET['tab']??'profile'));
    $tabs=viola_tabs();
    if(!isset($tabs[$tab]))$tab='profile';
    $notes=[
      'profile'=>'填写有效收件邮箱后，发送按钮会打开访客的邮件客户端。留空将禁用发送。',
      'cases'=>'正式案例需取消概念标记，并补齐客户类型、年份、结果和可核实的出处网址。',
      'studio'=>'英文宣言按动画片段编辑。建议保持短句。影像按顺序嵌入前两句，每段各选一个视频和封面。',
      'testimonials'=>'引言、姓名、职务与出处的中英文全部填好后才会显示。',
      'metrics'=>'留空的数值不会显示。','hero'=>'默认使用已有网点数据，未包含原照。可选用公开照片替换。关闭半调肖像会切换为波动字标。',
    ];
    echo '<div class="wrap"><h1>作品集内容</h1><nav class="nav-tab-wrapper">';
    foreach($tabs as $id=>$title)echo '<a class="nav-tab '.($tab===$id?'nav-tab-active':'').'" href="'.esc_url(admin_url('admin.php?page=viola&tab='.$id)).'">'.esc_html($title).'</a>';
    echo '</nav>';
    if(isset($_GET['saved']))echo '<div class="notice notice-success"><p>已保存。<a href="'.esc_url(home_url('/')).'">查看首页</a></p></div>';
    echo '<p>'.esc_html($notes[$tab]??'修改后，保存当前章节。').'</p>';
    echo '<form action="'.esc_url(admin_url('admin-post.php')).'" method="post" id="viola-form">';
    wp_nonce_field('viola_edit_'.$tab);
    echo '<input type="hidden" name="action" value="viola_save"><input type="hidden" name="chapter" value="'.esc_attr($tab).'">';
    submit_button('保存当前章节');
    viola_fields('entry',viola_content()[$tab],viola_defaults()[$tab],$tab);
    echo '<input type="hidden" name="complete" value="1">';
    submit_button('保存当前章节');
    echo '</form></div>';
}
