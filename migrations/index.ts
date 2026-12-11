import * as migration_20261204_150000_add_blog_blocks from './20261204_150000_add_blog_blocks';
import * as migration_20261204_140000_add_menu_texts from './20261204_140000_add_menu_texts';
import * as migration_20261204_130000_add_page_texts from './20261204_130000_add_page_texts';
import * as migration_20261204_120000_add_page_blocks from './20261204_120000_add_page_blocks';
import * as migration_20260622_084302_init from './20260622_084302_init';
import * as migration_20260622_095924_add_about_method_steps from './20260622_095924_add_about_method_steps';
import * as migration_20260622_103252_remove_pricing_unit from './20260622_103252_remove_pricing_unit';
import * as migration_20260624_120000_add_homepage_gallery from './20260624_120000_add_homepage_gallery';
import * as migration_20260624_140000_add_gallery_page from './20260624_140000_add_gallery_page';
import * as migration_20260624_150000_add_gallery_photos from './20260624_150000_add_gallery_photos';
import * as migration_20260624_160000_add_gallery_page_hero from './20260624_160000_add_gallery_page_hero';
import * as migration_20260626_070000_add_footer_legal_settings from './20260626_070000_add_footer_legal_settings';
import * as migration_20260626_073000_add_legal_pages from './20260626_073000_add_legal_pages';
import * as migration_20260629_070038_autosave_drafts from './20260629_070038_autosave_drafts';
import * as migration_20260701_120000_add_location_page from './20260701_120000_add_location_page';
import * as migration_20260701_130000_fix_location_intro_lexical from './20260701_130000_fix_location_intro_lexical';
import * as migration_20260701_140000_repair_location_intro_lexical from './20260701_140000_repair_location_intro_lexical';
import * as migration_20260702_090000_fix_location_intro_lexical_direction from './20260702_090000_fix_location_intro_lexical_direction';
import * as migration_20260706_120000_repair_legal_rich_text_links from './20260706_120000_repair_legal_rich_text_links';
import * as migration_20260706_130000_set_privacy_policy_content from './20260706_130000_set_privacy_policy_content';
import * as migration_20260707_090000_improve_homepage_local_seo from './20260707_090000_improve_homepage_local_seo';
import * as migration_20260707_100000_add_seo_landing_pages from './20260707_100000_add_seo_landing_pages';
import * as migration_20260707_120000_remove_seo_landing_pages from './20260707_120000_remove_seo_landing_pages';
import * as migration_20260730_120000_add_workshop_date_label from './20260730_120000_add_workshop_date_label';
import * as migration_20261130_010000_contact_choices_location_drafts from './20261130_010000_contact_choices_location_drafts';
import * as migration_20261211_130000_add_reset_password_requested_at from './20261211_130000_add_reset_password_requested_at';

export const migrations = [
  {
    up: migration_20260622_084302_init.up,
    down: migration_20260622_084302_init.down,
    name: '20260622_084302_init',
  },
  {
    up: migration_20260622_095924_add_about_method_steps.up,
    down: migration_20260622_095924_add_about_method_steps.down,
    name: '20260622_095924_add_about_method_steps',
  },
  {
    up: migration_20260622_103252_remove_pricing_unit.up,
    down: migration_20260622_103252_remove_pricing_unit.down,
    name: '20260622_103252_remove_pricing_unit',
  },
  {
    up: migration_20260624_120000_add_homepage_gallery.up,
    down: migration_20260624_120000_add_homepage_gallery.down,
    name: '20260624_120000_add_homepage_gallery',
  },
  {
    up: migration_20260624_140000_add_gallery_page.up,
    down: migration_20260624_140000_add_gallery_page.down,
    name: '20260624_140000_add_gallery_page',
  },
  {
    up: migration_20260624_150000_add_gallery_photos.up,
    down: migration_20260624_150000_add_gallery_photos.down,
    name: '20260624_150000_add_gallery_photos',
  },
  {
    up: migration_20260624_160000_add_gallery_page_hero.up,
    down: migration_20260624_160000_add_gallery_page_hero.down,
    name: '20260624_160000_add_gallery_page_hero',
  },
  {
    up: migration_20260626_070000_add_footer_legal_settings.up,
    down: migration_20260626_070000_add_footer_legal_settings.down,
    name: '20260626_070000_add_footer_legal_settings',
  },
  {
    up: migration_20260626_073000_add_legal_pages.up,
    down: migration_20260626_073000_add_legal_pages.down,
    name: '20260626_073000_add_legal_pages',
  },
  {
    up: migration_20260629_070038_autosave_drafts.up,
    down: migration_20260629_070038_autosave_drafts.down,
    name: '20260629_070038_autosave_drafts'
  },
  {
    up: migration_20260701_120000_add_location_page.up,
    down: migration_20260701_120000_add_location_page.down,
    name: '20260701_120000_add_location_page'
  },
  {
    up: migration_20260701_130000_fix_location_intro_lexical.up,
    down: migration_20260701_130000_fix_location_intro_lexical.down,
    name: '20260701_130000_fix_location_intro_lexical'
  },
  {
    up: migration_20260701_140000_repair_location_intro_lexical.up,
    down: migration_20260701_140000_repair_location_intro_lexical.down,
    name: '20260701_140000_repair_location_intro_lexical'
  },
  {
    up: migration_20260702_090000_fix_location_intro_lexical_direction.up,
    down: migration_20260702_090000_fix_location_intro_lexical_direction.down,
    name: '20260702_090000_fix_location_intro_lexical_direction'
  },
  {
    up: migration_20260706_120000_repair_legal_rich_text_links.up,
    down: migration_20260706_120000_repair_legal_rich_text_links.down,
    name: '20260706_120000_repair_legal_rich_text_links'
  },
  {
    up: migration_20260706_130000_set_privacy_policy_content.up,
    down: migration_20260706_130000_set_privacy_policy_content.down,
    name: '20260706_130000_set_privacy_policy_content'
  },
  {
    up: migration_20260707_090000_improve_homepage_local_seo.up,
    down: migration_20260707_090000_improve_homepage_local_seo.down,
    name: '20260707_090000_improve_homepage_local_seo'
  },
  {
    up: migration_20260707_100000_add_seo_landing_pages.up,
    down: migration_20260707_100000_add_seo_landing_pages.down,
    name: '20260707_100000_add_seo_landing_pages'
  },
  {
    up: migration_20260707_120000_remove_seo_landing_pages.up,
    down: migration_20260707_120000_remove_seo_landing_pages.down,
    name: '20260707_120000_remove_seo_landing_pages'
  },
  {
    up: migration_20260730_120000_add_workshop_date_label.up,
    down: migration_20260730_120000_add_workshop_date_label.down,
    name: '20260730_120000_add_workshop_date_label'
  },
  {
    up: migration_20261130_010000_contact_choices_location_drafts.up,
    down: migration_20261130_010000_contact_choices_location_drafts.down,
    name: '20261130_010000_contact_choices_location_drafts'
  },
  {
    up: migration_20261204_120000_add_page_blocks.up,
    down: migration_20261204_120000_add_page_blocks.down,
    name: '20261204_120000_add_page_blocks',
  },
  {
    up: migration_20261204_130000_add_page_texts.up,
    down: migration_20261204_130000_add_page_texts.down,
    name: '20261204_130000_add_page_texts',
  },
  {
    up: migration_20261204_140000_add_menu_texts.up,
    down: migration_20261204_140000_add_menu_texts.down,
    name: '20261204_140000_add_menu_texts',
  },
  {
    up: migration_20261204_150000_add_blog_blocks.up,
    down: migration_20261204_150000_add_blog_blocks.down,
    name: '20261204_150000_add_blog_blocks',
  },
  {
    up: migration_20261211_130000_add_reset_password_requested_at.up,
    down: migration_20261211_130000_add_reset_password_requested_at.down,
    name: '20261211_130000_add_reset_password_requested_at',
  },
];
