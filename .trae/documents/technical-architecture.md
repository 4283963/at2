## 1. 架构设计

```mermaid
graph TD
    subgraph "前端 React"
        A["编辑器页面 /editor/note"] --> B["内容块管理组件"]
        A --> C["排版样式控制组件"]
        A --> D["JSON 树转换模块"]
        D --> E["API 请求模块"]
    end
    
    subgraph "后端 Spring Boot"
        F["API 层 /api/note/publish"] --> G["参数校验"]
        G --> H["HTML 安全清洗模块"]
        H --> I["内容格式化解析"]
        I --> J["MySQL 持久化"]
        I --> K["Elasticsearch 同步"]
    end
    
    E --> F
```

## 2. 技术描述

### 2.1 前端技术栈
- **框架**: React 18 + TypeScript
- **构建工具**: Vite 5
- **路由**: React Router DOM 6
- **样式**: TailwindCSS 3
- **HTTP 客户端**: Axios
- **图标**: Lucide React

### 2.2 后端技术栈
- **框架**: Spring Boot 3.2.x
- **数据库**: MySQL 8.0
- **搜索引擎**: Elasticsearch 7.17.x
- **ORM**: Spring Data JPA
- **HTML 清洗**: Jsoup 1.17.x
- **安全校验**: OWASP Java HTML Sanitizer

### 2.3 项目结构
```
at2/
├── frontend/                    # React 前端项目
│   ├── src/
│   │   ├── pages/
│   │   │   └── editor/
│   │   │       └── NoteEditor.tsx
│   │   ├── components/
│   │   │   ├── editor/
│   │   │   │   ├── EditorToolbar.tsx
│   │   │   │   ├── ContentBlock.tsx
│   │   │   │   ├── ParagraphBlock.tsx
│   │   │   │   └── ImageBlock.tsx
│   │   │   └── common/
│   │   ├── types/
│   │   │   └── note.ts
│   │   ├── utils/
│   │   │   ├── jsonTreeConverter.ts
│   │   │   └── api.ts
│   │   └── App.tsx
│   └── package.json
└── backend/                     # Spring Boot 后端项目
    ├── src/main/
    │   ├── java/com/at2/note/
    │   │   ├── controller/
    │   │   │   └── NoteController.java
    │   │   ├── service/
    │   │   │   ├── NoteService.java
    │   │   │   ├── HtmlSanitizeService.java
    │   │   │   └── ElasticsearchSyncService.java
    │   │   ├── repository/
    │   │   │   ├── NoteRepository.java
    │   │   │   └── NoteEsRepository.java
    │   │   ├── entity/
    │   │   │   ├── Note.java
    │   │   │   └── NoteEs.java
    │   │   └── dto/
    │   │       ├── NotePublishRequest.java
    │   │       └── NotePublishResponse.java
    │   └── resources/
    │       └── application.yml
    └── pom.xml
```

## 3. 路由定义

| 路由 | 页面/接口 | 说明 |
|-------|---------|------|
| /editor/note | 笔记编辑器页面 | 前端 React 页面，用于创建和编辑图文笔记 |
| /api/note/publish | 发布笔记接口 | 后端 POST 接口，接收 JSON 树并处理存储 |

## 4. API 定义

### 4.1 TypeScript 类型定义

```typescript
// 内容块类型
type BlockType = 'paragraph' | 'image';

// 对齐方式
type Alignment = 'left' | 'center' | 'right';

// 字体粗细
type FontWeight = 'normal' | 'bold';

// 段落样式
interface ParagraphStyle {
  fontWeight?: FontWeight;
  fontSize?: number;
  alignment?: Alignment;
  lineHeight?: number;
  letterSpacing?: number;
  color?: string;
}

// 图片样式
interface ImageStyle {
  alignment?: Alignment;
  width?: number;
  borderRadius?: number;
  shadow?: boolean;
}

// 基础内容块
interface ContentBlock {
  id: string;
  type: BlockType;
  order: number;
}

// 段落块
interface ParagraphBlock extends ContentBlock {
  type: 'paragraph';
  content: string;
  style: ParagraphStyle;
}

// 图片块
interface ImageBlock extends ContentBlock {
  type: 'image';
  url: string;
  alt?: string;
  style: ImageStyle;
}

// 笔记数据结构
interface NoteData {
  title: string;
  blocks: (ParagraphBlock | ImageBlock)[];
}

// JSON 树节点
interface JsonTreeNode {
  tag: string;
  attrs?: Record<string, string>;
  style?: Record<string, string | number>;
  children?: (JsonTreeNode | string)[];
}

// 发布请求
interface NotePublishRequest {
  title: string;
  jsonTree: JsonTreeNode;
  rawContent: NoteData;
}

// 发布响应
interface NotePublishResponse {
  success: boolean;
  noteId: number;
  message: string;
  sanitizedHtml: string;
}
```

### 4.2 请求/响应 Schema

**POST /api/note/publish**

请求体:
```json
{
  "title": "春日穿搭分享",
  "jsonTree": {
    "tag": "div",
    "attrs": { "class": "note-content" },
    "children": [
      {
        "tag": "p",
        "style": { "textAlign": "center", "fontWeight": "bold" },
        "children": ["今天给大家分享一套超美的春日穿搭"]
      },
      {
        "tag": "img",
        "attrs": { "src": "https://...", "alt": "穿搭图片" },
        "style": { "display": "block", "margin": "0 auto" }
      }
    ]
  },
  "rawContent": {
    "title": "春日穿搭分享",
    "blocks": [...]
  }
}
```

响应:
```json
{
  "success": true,
  "noteId": 1001,
  "message": "发布成功",
  "sanitizedHtml": "<div class=\"note-content\"><p style=\"text-align:center;font-weight:bold\">...</p></div>"
}
```

## 5. 服务器架构图

```mermaid
graph TD
    subgraph "Controller 控制层"
        A["NoteController"] --> A1["POST /api/note/publish"]
    end
    
    subgraph "Service 服务层"
        B["NoteService"] --> B1["内容校验与组装"]
        C["HtmlSanitizeService"] --> C1["Jsoup 标签白名单过滤"]
        C --> C2["OWASP XSS 防护清洗"]
        D["ElasticsearchSyncService"] --> D1["异步同步 ES"]
    end
    
    subgraph "Repository 持久层"
        E["NoteRepository - MySQL"]
        F["NoteEsRepository - Elasticsearch"]
    end
    
    A1 --> B1
    B1 --> C1
    C1 --> C2
    C2 --> E
    C2 --> D1
    D1 --> F
```

## 6. 数据模型

### 6.1 ER 图

```mermaid
erDiagram
    NOTE {
        bigint id PK "主键"
        varchar title "笔记标题"
        longtext content_html "清洗后的 HTML 内容"
        json content_json "原始 JSON 数据"
        varchar status "状态: DRAFT/PUBLISHED"
        datetime created_at "创建时间"
        datetime updated_at "更新时间"
    }
    
    NOTE_ES {
        bigint id PK "文档ID"
        varchar title "笔记标题"
        text content "搜索内容"
        datetime created_at "创建时间"
    }
```

### 6.2 DDL 语句

```sql
-- 笔记表
CREATE TABLE `note` (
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

-- Elasticsearch 索引映射
PUT /note
{
  "mappings": {
    "properties": {
      "id": { "type": "long" },
      "title": { 
        "type": "text", 
        "analyzer": "ik_max_word",
        "search_analyzer": "ik_smart"
      },
      "content": { 
        "type": "text", 
        "analyzer": "ik_max_word",
        "search_analyzer": "ik_smart"
      },
      "createdAt": { "type": "date" }
    }
  }
}
```
