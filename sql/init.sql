CREATE DATABASE IF NOT EXISTS `at2_note`
  DEFAULT CHARACTER SET utf8mb4
  DEFAULT COLLATE utf8mb4_unicode_ci;

USE `at2_note`;

CREATE TABLE IF NOT EXISTS `note` (
  `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT '主键ID',
  `title` VARCHAR(200) NOT NULL COMMENT '笔记标题',
  `content_html` LONGTEXT NOT NULL COMMENT '清洗后的安全HTML内容',
  `content_json` JSON NOT NULL COMMENT '原始JSON树数据',
  `status` VARCHAR(20) NOT NULL DEFAULT 'PUBLISHED' COMMENT '状态：DRAFT-草稿，PUBLISHED-已发布',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  KEY `idx_title` (`title`),
  KEY `idx_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='笔记表';

INSERT INTO `note` (`title`, `content_html`, `content_json`, `status`) VALUES
(
  '欢迎使用图文笔记编辑器',
  '<div class=\"note-content\"><p style=\"text-align:center;font-weight:700;font-size:18px\">欢迎使用图文笔记编辑器！</p><p style=\"text-align:left\">这是一个类似小红书的长图文笔记发布和排版系统。</p><p style=\"text-align:left\">您可以：</p><p style=\"text-align:left\">1. 添加段落和图片内容块</p><p style=\"text-align:left\">2. 设置字体样式、对齐方式</p><p style=\"text-align:left\">3. 调整图片大小、圆角和阴影</p><p style=\"text-align:left\">4. 实时预览排版效果</p><p style=\"text-align:left\">5. 一键发布到服务器</p></div>',
  '{\"title\": \"欢迎使用图文笔记编辑器\", \"blocks\": []}',
  'PUBLISHED'
);
