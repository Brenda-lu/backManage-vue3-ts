-- =============================================================
-- 商城后台管理系统数据库初始化脚本
-- 数据库: cms
-- 说明: 包含建库、建表以及初始种子数据, 可重复执行(会重建表)
-- 默认账号:
--   coderwhy  / 123456  (超级管理员, 拥有全部权限)
--   coderdemo / 123456  (运营角色, 仅部分权限)
-- =============================================================

CREATE DATABASE IF NOT EXISTS `cms` DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci;
USE `cms`;

-- -------------------------------------------------------------
-- 1. 部门表
-- -------------------------------------------------------------
DROP TABLE IF EXISTS `department`;
CREATE TABLE `department` (
  `id` INT NOT NULL AUTO_INCREMENT COMMENT '部门id',
  `name` VARCHAR(50) NOT NULL COMMENT '部门名称',
  `leader` VARCHAR(50) DEFAULT NULL COMMENT '部门领导',
  `parentId` INT DEFAULT NULL COMMENT '上级部门id',
  `createAt` DATETIME DEFAULT NULL COMMENT '创建时间',
  `updateAt` DATETIME DEFAULT NULL COMMENT '更新时间',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='部门表';

-- -------------------------------------------------------------
-- 2. 角色表
-- -------------------------------------------------------------
DROP TABLE IF EXISTS `role`;
CREATE TABLE `role` (
  `id` INT NOT NULL AUTO_INCREMENT COMMENT '角色id',
  `name` VARCHAR(50) NOT NULL COMMENT '角色名称',
  `intro` VARCHAR(200) DEFAULT NULL COMMENT '角色介绍',
  `createAt` DATETIME DEFAULT NULL COMMENT '创建时间',
  `updateAt` DATETIME DEFAULT NULL COMMENT '更新时间',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='角色表';

-- -------------------------------------------------------------
-- 3. 用户表
-- -------------------------------------------------------------
DROP TABLE IF EXISTS `users`;
CREATE TABLE `users` (
  `id` INT NOT NULL AUTO_INCREMENT COMMENT '用户id',
  `name` VARCHAR(50) NOT NULL COMMENT '登录用户名',
  `password` VARCHAR(100) NOT NULL COMMENT '密码(md5 加密)',
  `realname` VARCHAR(50) DEFAULT NULL COMMENT '真实姓名',
  `cellphone` VARCHAR(20) DEFAULT NULL COMMENT '手机号码',
  `enable` INT DEFAULT 1 COMMENT '状态: 1启用 0禁用',
  `departmentId` INT DEFAULT NULL COMMENT '部门id',
  `roleId` INT DEFAULT NULL COMMENT '角色id',
  `createAt` DATETIME DEFAULT NULL COMMENT '创建时间',
  `updateAt` DATETIME DEFAULT NULL COMMENT '更新时间',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_name` (`name`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='用户表';

-- -------------------------------------------------------------
-- 4. 菜单表 (type: 1目录 2菜单 3按钮权限)
-- -------------------------------------------------------------
DROP TABLE IF EXISTS `menu`;
CREATE TABLE `menu` (
  `id` INT NOT NULL AUTO_INCREMENT COMMENT '菜单id',
  `name` VARCHAR(50) NOT NULL COMMENT '菜单名称',
  `type` INT DEFAULT 1 COMMENT '类型: 1目录 2菜单 3按钮',
  `url` VARCHAR(200) DEFAULT NULL COMMENT '路由地址',
  `icon` VARCHAR(100) DEFAULT NULL COMMENT '图标',
  `sort` INT DEFAULT 0 COMMENT '排序',
  `permission` VARCHAR(100) DEFAULT NULL COMMENT '按钮权限标识',
  `parentId` INT DEFAULT NULL COMMENT '父菜单id',
  `createAt` DATETIME DEFAULT NULL COMMENT '创建时间',
  `updateAt` DATETIME DEFAULT NULL COMMENT '更新时间',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='菜单表';

-- -------------------------------------------------------------
-- 5. 角色-菜单关联表 (多对多)
-- -------------------------------------------------------------
DROP TABLE IF EXISTS `role_menu`;
CREATE TABLE `role_menu` (
  `roleId` INT NOT NULL COMMENT '角色id',
  `menuId` INT NOT NULL COMMENT '菜单id',
  PRIMARY KEY (`roleId`, `menuId`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='角色菜单关联表';

-- -------------------------------------------------------------
-- 6. 商品分类表
-- -------------------------------------------------------------
DROP TABLE IF EXISTS `category`;
CREATE TABLE `category` (
  `id` INT NOT NULL AUTO_INCREMENT COMMENT '分类id',
  `name` VARCHAR(50) NOT NULL COMMENT '分类名称',
  `createAt` DATETIME DEFAULT NULL COMMENT '创建时间',
  `updateAt` DATETIME DEFAULT NULL COMMENT '更新时间',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='商品分类表';

-- -------------------------------------------------------------
-- 7. 商品表
-- -------------------------------------------------------------
DROP TABLE IF EXISTS `goods`;
CREATE TABLE `goods` (
  `id` INT NOT NULL AUTO_INCREMENT COMMENT '商品id',
  `name` VARCHAR(100) NOT NULL COMMENT '商品名称',
  `oldPrice` DECIMAL(10,2) DEFAULT NULL COMMENT '原价',
  `newPrice` DECIMAL(10,2) DEFAULT NULL COMMENT '现价',
  `desc` VARCHAR(500) DEFAULT NULL COMMENT '商品描述',
  `status` INT DEFAULT 1 COMMENT '状态: 1上架 0下架',
  `imgUrl` VARCHAR(500) DEFAULT NULL COMMENT '图片地址',
  `inventoryCount` INT DEFAULT 0 COMMENT '库存数量',
  `saleCount` INT DEFAULT 0 COMMENT '销量',
  `favorCount` INT DEFAULT 0 COMMENT '收藏量',
  `address` VARCHAR(100) DEFAULT NULL COMMENT '产地/城市',
  `categoryId` INT DEFAULT NULL COMMENT '分类id',
  `createAt` DATETIME DEFAULT NULL COMMENT '创建时间',
  `updateAt` DATETIME DEFAULT NULL COMMENT '更新时间',
  PRIMARY KEY (`id`),
  KEY `idx_categoryId` (`categoryId`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='商品表';

-- -------------------------------------------------------------
-- 8. 故事表
-- -------------------------------------------------------------
DROP TABLE IF EXISTS `story`;
CREATE TABLE `story` (
  `id` INT NOT NULL AUTO_INCREMENT COMMENT '故事id',
  `title` VARCHAR(100) NOT NULL COMMENT '标题',
  `content` TEXT COMMENT '内容',
  `createAt` DATETIME DEFAULT NULL COMMENT '创建时间',
  `updateAt` DATETIME DEFAULT NULL COMMENT '更新时间',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='故事表';

-- =============================================================
-- 种子数据
-- =============================================================

-- 部门
INSERT INTO `department` (`id`, `name`, `leader`, `parentId`, `createAt`, `updateAt`) VALUES
(1, '总裁办', '张总', NULL, '2023-06-15 10:30:00', '2023-07-20 16:20:00'),
(2, '技术部', '李工', 1, '2023-06-15 10:30:00', '2023-07-20 16:20:00'),
(3, '人事部', '王经理', 1, '2023-06-15 10:30:00', '2023-07-20 16:20:00'),
(4, '财务部', '赵总监', 1, '2023-06-15 10:30:00', '2023-07-20 16:20:00');

-- 角色
INSERT INTO `role` (`id`, `name`, `intro`, `createAt`, `updateAt`) VALUES
(1, '超级管理员', '拥有所有权限', '2023-06-15 10:30:00', '2023-07-20 16:20:00'),
(2, '运营', '拥有部分权限', '2023-06-15 10:30:00', '2023-07-20 16:20:00');

-- 用户 (密码均为 123456 的 md5 加密结果)
INSERT INTO `users` (`id`, `name`, `password`, `realname`, `cellphone`, `enable`, `departmentId`, `roleId`, `createAt`, `updateAt`) VALUES
(1, 'coderwhy', 'e10adc3949ba59abbe56e057f20f883e', '王老师', '18888888888', 1, 1, 1, '2023-06-15 10:30:00', '2023-07-20 16:20:00'),
(2, 'coderdemo', 'e10adc3949ba59abbe56e057f20f883e', '演示用户', '16666666666', 1, 2, 2, '2023-06-15 10:30:00', '2023-07-20 16:20:00');

-- 菜单
INSERT INTO `menu` (`id`, `name`, `type`, `url`, `icon`, `sort`, `permission`, `parentId`, `createAt`, `updateAt`) VALUES
(1, '系统总览', 1, '/main/analysis', 'Monitor', 1, '', NULL, '2023-06-15 10:30:00', '2023-07-20 16:20:00'),
(2, '核心技术', 2, '/main/analysis/overview', 'Document', 1, '', 1, '2023-06-15 10:30:00', '2023-07-20 16:20:00'),
(3, '商品统计', 2, '/main/analysis/dashboard', 'TrendCharts', 2, '', 1, '2023-06-15 10:30:00', '2023-07-20 16:20:00'),
(4, '系统管理', 1, '/main/system', 'Setting', 2, '', NULL, '2023-06-15 10:30:00', '2023-07-20 16:20:00'),
(5, '用户管理', 2, '/main/system/user', 'User', 1, '', 4, '2023-06-15 10:30:00', '2023-07-20 16:20:00'),
(51, '创建用户', 3, '', '', 1, 'users:create', 5, '2023-06-15 10:30:00', '2023-07-20 16:20:00'),
(52, '删除用户', 3, '', '', 2, 'users:delete', 5, '2023-06-15 10:30:00', '2023-07-20 16:20:00'),
(53, '修改用户', 3, '', '', 3, 'users:update', 5, '2023-06-15 10:30:00', '2023-07-20 16:20:00'),
(54, '查询用户', 3, '', '', 4, 'users:query', 5, '2023-06-15 10:30:00', '2023-07-20 16:20:00'),
(6, '角色管理', 2, '/main/system/role', 'UserFilled', 2, '', 4, '2023-06-15 10:30:00', '2023-07-20 16:20:00'),
(7, '菜单管理', 2, '/main/system/menu', 'Menu', 3, '', 4, '2023-06-15 10:30:00', '2023-07-20 16:20:00'),
(8, '部门管理', 2, '/main/system/department', 'OfficeBuilding', 4, '', 4, '2023-06-15 10:30:00', '2023-07-20 16:20:00'),
(9, '商品中心', 1, '/main/product', 'Goods', 3, '', NULL, '2023-06-15 10:30:00', '2023-07-20 16:20:00'),
(10, '商品类别', 2, '/main/product/category', 'Collection', 1, '', 9, '2023-06-15 10:30:00', '2023-07-20 16:20:00'),
(11, '商品信息', 2, '/main/product/goods', 'ShoppingCart', 2, '', 9, '2023-06-15 10:30:00', '2023-07-20 16:20:00'),
(12, '随便聊聊', 1, '/main/story', 'ChatLineRound', 4, '', NULL, '2023-06-15 10:30:00', '2023-07-20 16:20:00'),
(13, '你的故事', 2, '/main/story/chat', 'ChatDotRound', 1, '', 12, '2023-06-15 10:30:00', '2023-07-20 16:20:00'),
(14, '故事列表', 2, '/main/story/list', 'List', 2, '', 12, '2023-06-15 10:30:00', '2023-07-20 16:20:00');

-- 角色-菜单关联
INSERT INTO `role_menu` (`roleId`, `menuId`) VALUES
(1, 1), (1, 2), (1, 3), (1, 4), (1, 5), (1, 51), (1, 52), (1, 53), (1, 54),
(1, 6), (1, 7), (1, 8), (1, 9), (1, 10), (1, 11), (1, 12), (1, 13), (1, 14),
(2, 1), (2, 3), (2, 4), (2, 5), (2, 54);

-- 商品分类
INSERT INTO `category` (`id`, `name`, `createAt`, `updateAt`) VALUES
(1, '女装', '2023-06-15 10:30:00', '2023-07-20 16:20:00'),
(2, '男装', '2023-06-15 10:30:00', '2023-07-20 16:20:00'),
(3, '美妆', '2023-06-15 10:30:00', '2023-07-20 16:20:00'),
(4, '数码', '2023-06-15 10:30:00', '2023-07-20 16:20:00'),
(5, '家居', '2023-06-15 10:30:00', '2023-07-20 16:20:00');

-- 商品
INSERT INTO `goods` (`id`, `name`, `oldPrice`, `newPrice`, `desc`, `status`, `imgUrl`, `inventoryCount`, `saleCount`, `favorCount`, `address`, `categoryId`, `createAt`, `updateAt`) VALUES
(1, '连衣裙', 199.00, 149.00, '夏季新款连衣裙', 1, 'http://img.example.com/dress.png', 200, 500, 120, '北京市', 1, '2023-06-15 10:30:00', '2023-07-20 16:20:00'),
(2, '纯棉T恤', 99.00, 79.00, '舒适纯棉T恤', 1, 'http://img.example.com/tshirt.png', 300, 400, 90, '上海市', 1, '2023-06-15 10:30:00', '2023-07-20 16:20:00'),
(3, '牛仔裤', 159.00, 129.00, '修身牛仔裤', 1, 'http://img.example.com/jeans.png', 250, 350, 80, '北京市', 2, '2023-06-15 10:30:00', '2023-07-20 16:20:00'),
(4, '商务西装', 599.00, 499.00, '商务正装西装', 1, 'http://img.example.com/suit.png', 100, 150, 60, '上海市', 2, '2023-06-15 10:30:00', '2023-07-20 16:20:00'),
(5, '正红口红', 199.00, 169.00, '经典正红色口红', 1, 'http://img.example.com/lipstick.png', 400, 600, 200, '广东省', 3, '2023-06-15 10:30:00', '2023-07-20 16:20:00'),
(6, '补水面膜', 99.00, 69.00, '深层补水面膜', 1, 'http://img.example.com/mask.png', 500, 700, 180, '广东省', 3, '2023-06-15 10:30:00', '2023-07-20 16:20:00'),
(7, '旗舰手机', 4999.00, 4599.00, '旗舰智能手机', 1, 'http://img.example.com/phone.png', 80, 200, 150, '广东省', 4, '2023-06-15 10:30:00', '2023-07-20 16:20:00'),
(8, '无线耳机', 299.00, 249.00, '降噪无线耳机', 1, 'http://img.example.com/earphone.png', 300, 450, 130, '浙江省', 4, '2023-06-15 10:30:00', '2023-07-20 16:20:00'),
(9, '护眼台灯', 129.00, 99.00, 'LED护眼台灯', 1, 'http://img.example.com/lamp.png', 350, 300, 70, '浙江省', 5, '2023-06-15 10:30:00', '2023-07-20 16:20:00'),
(10, '布艺沙发', 2999.00, 2599.00, '简约布艺沙发', 1, 'http://img.example.com/sofa.png', 50, 80, 40, '江苏省', 5, '2023-06-15 10:30:00', '2023-07-20 16:20:00');

-- 故事
INSERT INTO `story` (`id`, `title`, `content`, `createAt`, `updateAt`) VALUES
(1, '我与地坛', '宇宙以其不息的欲望将一个歌舞炼为永恒。这欲望有怎样一个人间的姓名，大可忽略不计。', '2023-06-15 10:30:00', '2023-07-20 16:20:00'),
(2, '平凡的世界', '其实我们每个人的生活都是一个世界，即使最平凡的人也要为他生活的那个世界而奋斗。', '2023-06-15 10:30:00', '2023-07-20 16:20:00');
