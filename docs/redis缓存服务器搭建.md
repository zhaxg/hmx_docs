# Redis缓存服务器搭建

Redis是我们平台强制依赖项；

我们建议redis和数据库服务器共用一个服务器，比如oracle-19c共用，但一定要注意限制redis内存使用，比如512MB。

这里不是绝对的，大致是我们的redis使用量并不大，如果实际情况不符合，建议单独部署redis，并考虑redis的集群和高可用。

我们假设操作系统是 Debian 12.5 (Bookworm)

在安装 Redis 之前，先更新系统的软件包列表和已安装的软件包：

sudo apt update && sudo apt upgrade -y

Debian 官方仓库已包含 Redis 软件包，直接使用 apt 安装即可

sudo apt install redis-server -y

查看 Redis 版本，确认安装成功

redis-cli --version
>
redis-cli 7.0.15

**启动 Redis 服务并设置开机自启**

_\# 启动 Redis 服务_
>
sudo systemctl start redis-server
>
_\# 设置开机自启_
>
sudo systemctl enable redis-server

**检查服务状态**

sudo systemctl status redis-server

**一些常见的配置：**

sudo nano /etc/redis/redis.conf
>
绑定到地址
>
找到并修改这里 bind 127.0.0.1
>
如果需要密码认证，同样编辑配置文件
>
找到并修改这里 requirepass YourStrongPassword
>
找到 # maxmemory &lt;bytes> 配置项，取消注释并修改为 512MB：
>
maxmemory 512mb

**记得重启 sudo systemctl restart redis-server**

更多相关知识请参考官方教程！