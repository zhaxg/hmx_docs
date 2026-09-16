import { defineConfig } from 'vitepress'

export default defineConfig({
  lang: 'zh-CN',
  title: 'HiMind 工业互联网平台',
  description: 'HMX 技术文档',
  base: '/',
  srcDir: 'docs',
  outDir: 'dist',
  ignoreDeadLinks: true,
  head: [
    ['link', { rel: 'icon', type: 'image/x-icon', href: '/favicon.ico' }],
  ],

  vite: {
    build: {
      chunkSizeWarningLimit: 1000,
    },
    optimizeDeps: {
      include: ['mermaid'],
    },
    ssr: {
      noExternal: ['mermaid'],
    },
  },

  themeConfig: {
    nav: [
      { text: '首页', link: '/' },
      { text: '文档', link: '/关于' },
      { text: '更新日志', link: '/更新日志' },
    ],

    sidebar: [
      {
            "text": "关于",
            "link": "/关于"
      },
      {
            "text": "架构说明",
            "collapsed": false,
            "items": [
                  {
                        "text": "指导思想",
                        "link": "/指导思想"
                  },
                  {
                        "text": "系统架构",
                        "link": "/系统架构"
                  },
                  {
                        "text": "主要技术栈",
                        "link": "/主要技术栈"
                  },
                  {
                        "text": "模块说明",
                        "link": "/模块说明"
                  }
            ]
      },
      {
            "text": "技术特色",
            "collapsed": false,
            "items": [
                  {
                        "text": "主流技术栈",
                        "link": "/主流技术栈"
                  },
                  {
                        "text": "微服务架构",
                        "link": "/微服务架构"
                  },
                  {
                        "text": "服务无状态",
                        "link": "/服务无状态"
                  },
                  {
                        "text": "前后端分离",
                        "link": "/前后端分离"
                  },
                  {
                        "text": "高可用",
                        "link": "/高可用"
                  },
                  {
                        "text": "可扩展",
                        "link": "/可扩展"
                  }
            ]
      },
      {
            "text": "功能设计说明",
            "collapsed": false,
            "items": [
                  {
                        "text": "认证授权实现",
                        "link": "/认证授权实现"
                  },
                  {
                        "text": "权限管理实现",
                        "link": "/权限管理实现"
                  },
                  {
                        "text": "数据处理功能",
                        "link": "/数据处理功能"
                  },
                  {
                        "text": "低代码生成模块",
                        "link": "/低代码生成模块"
                  },
                  {
                        "text": "移动APP支持",
                        "link": "/移动app支持"
                  },
                  {
                        "text": "协同办公工作流",
                        "link": "/协同办公工作流"
                  },
                  {
                        "text": "接口文档模块",
                        "link": "/接口文档模块"
                  },
                  {
                        "text": "报表设计模块",
                        "link": "/报表设计模块"
                  },
                  {
                        "text": "大屏设计模块",
                        "link": "/大屏设计模块"
                  },
                  {
                        "text": "分布式任务调度",
                        "link": "/分布式任务调度"
                  },
                  {
                        "text": "海量文件存储",
                        "link": "/海量文件存储"
                  },
                  {
                        "text": "服务高可用",
                        "link": "/服务高可用"
                  },
                  {
                        "text": "注册配置中心",
                        "link": "/注册配置中心"
                  },
                  {
                        "text": "多数据源解决方案",
                        "link": "/多数据源解决方案"
                  },
                  {
                        "text": "单点登录开放平台",
                        "link": "/单点登录开放平台"
                  },
                  {
                        "text": "分布式事务",
                        "link": "/分布式事务"
                  },
                  {
                        "text": "容器化部署",
                        "link": "/容器化部署"
                  },
                  {
                        "text": "分布式日志系统",
                        "link": "/分布式日志系统"
                  },
                  {
                        "text": "持续集成DevOps",
                        "link": "/持续集成devops"
                  }
            ]
      },
      {
            "text": "服务器搭建",
            "collapsed": false,
            "items": [
                  {
                        "text": "Oracle数据库搭建",
                        "link": "/oracle数据库搭建"
                  },
                  {
                        "text": "Redis缓存服务器搭建",
                        "link": "/redis缓存服务器搭建"
                  },
                  {
                        "text": "K3S容器云服务搭建",
                        "link": "/容器云服务搭建"
                  },
                  {
                        "text": "RabbitMQ消息队列搭建",
                        "link": "/rabbitmq消息队列搭建"
                  },
                  {
                        "text": "Azure-devops服务器搭建",
                        "link": "/azure-devops服务器搭建"
                  },
                  {
                        "text": "Hmx应用服务器搭建",
                        "link": "/hmx应用服务器搭建"
                  },
                  {
                        "text": "帆软报表服务器搭建",
                        "link": "/帆软报表服务器搭建"
                  },
                  {
                        "text": "分布式日志系统搭建",
                        "link": "/分布式日志系统搭建"
                  },
                  {
                        "text": "文件服务器搭建",
                        "link": "/文件服务器搭建"
                  }
            ]
      },
      {
            "text": "开发手册",
            "collapsed": false,
            "items": [
                  {
                        "text": "快速开始",
                        "link": "/快速开始"
                  },
                  {
                        "text": "后端service开发",
                        "link": "/后端service开发"
                  },
                  {
                        "text": "前端winform开发",
                        "link": "/前端winform开发"
                  },
                  {
                        "text": "前端WEB开发",
                        "link": "/前端web开发"
                  },
                  {
                        "text": "移动端开发",
                        "link": "/移动端开发"
                  },
                  {
                        "text": "系统管理",
                        "collapsed": false,
                        "items": [
                              {
                                    "text": "部门管理",
                                    "link": "/部门管理"
                              },
                              {
                                    "text": "用户管理",
                                    "link": "/用户管理"
                              },
                              {
                                    "text": "角色管理",
                                    "link": "/角色管理"
                              },
                              {
                                    "text": "资源管理",
                                    "link": "/资源管理"
                              },
                              {
                                    "text": "键值对维护",
                                    "link": "/键值对维护"
                              },
                              {
                                    "text": "系统配置",
                                    "link": "/系统配置"
                              },
                              {
                                    "text": "低代码管理",
                                    "link": "/低代码管理"
                              },
                              {
                                    "text": "服务日志查询",
                                    "link": "/服务日志查询"
                              }
                        ]
                  },
                  {
                        "text": "模块化",
                        "link": "/模块化"
                  },
                  {
                        "text": "依赖注入",
                        "link": "/依赖注入"
                  },
                  {
                        "text": "全局上下文",
                        "link": "/全局上下文"
                  },
                  {
                        "text": "事件总线",
                        "link": "/事件总线"
                  },
                  {
                        "text": "文件存储服务",
                        "link": "/文件存储服务"
                  },
                  {
                        "text": "任务调度器",
                        "link": "/任务调度器"
                  },
                  {
                        "text": "自动更新",
                        "link": "/自动更新"
                  }
            ]
      },
      {
            "text": "开发规范",
            "collapsed": false,
            "items": [
                  {
                        "text": "开发规范（代码）",
                        "link": "/开发规范-代码"
                  },
                  {
                        "text": "开发规范（UI/UE）",
                        "link": "/开发规范（UI-UE）"
                  },
                  {
                        "text": "源代码管理规范",
                        "link": "/源代码管理规范"
                  }
            ]
      },
      {
            "text": "性能说明",
            "collapsed": false,
            "items": [
                  {
                        "text": "Linq2db压力测试",
                        "link": "/性能说明"
                  },
                  {
                        "text": "Http请求压力测试",
                        "link": "/性能说明#http请求压力测试"
                  },
                  {
                        "text": "RPC请求压力测试",
                        "link": "/性能说明#rpc请求压力测试"
                  },
                  {
                        "text": "二进制序列化性能测试",
                        "link": "/性能说明#二进制序列化性能测试"
                  }
            ]
      }
],

    socialLinks: [
      { icon: 'github', link: 'https://www.nuget.org/packages/Hmx.Http.Core' }
    ],

    footer: {
      message: 'HiMind 工业互联网平台 技术文档',
      copyright: '© 2026 版权所有 红河谷 && 红谷软件'
    },

    search: {
      provider: 'local'
    },

    outline: {
      level: [2, 3],
      label: '页面导航'
    }
  }
})
