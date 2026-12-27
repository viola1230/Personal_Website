<?php
defined('ABSPATH') || exit;
get_header(); ?>
<main id="main" class="frame pt-chapter pb-section-gap">
 <div class="col-span-full pc:col-start-3 pc:col-span-8 space-y-row">
 <?php while(have_posts()): the_post(); ?>
 <article <?php post_class('space-y-6'); ?>>
   <h1 class="text-title font-serif"><a href="<?php the_permalink();?>"><?php the_title(); ?></a></h1>
   <?php the_content(); wp_link_pages(); ?>
 </article>
 <?php endwhile; the_posts_pagination(); ?>
 </div>
</main>
<?php get_footer();
