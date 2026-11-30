> 返回 [README](../README.md) · Back to [README](../README.md)
>
> **先备份。** 迁移前请把 `$APP_ROOT`（通常是 `./data`）整个目录备份一份，尤其是默认的 SQLite 库 `./data/data.db`。

# 🔧 从 SQLite 迁移到 MySQL / PostgreSQL

## ✅ 第 1 步：配置数据库连接

在 `docker-compose.yaml` 同目录下准备 `.env`（可从 `.env.example` 复制），填好 Telegram 凭据和数据库变量。

**MySQL**

```env
DB_TYPE=mysql
DB_HOST=telegram-files-mysql
DB_PORT=3306
DB_USER=mysql
DB_PASSWORD=password
DB_NAME=telegram-files
```

**PostgreSQL**

```env
DB_TYPE=postgres
DB_HOST=telegram-files-postgres
DB_PORT=5432
DB_USER=postgres
DB_PASSWORD=postgres
DB_NAME=telegram-files
```

```env
TELEGRAM_API_ID=your_api_id
TELEGRAM_API_HASH=your_api_hash
```

> 保留 `APP_ROOT=/app/data`，SQLite 库和历史文件仍然会在原来的位置，便于回滚。

---

## ✅ 第 2 步：用 profile 启动数据库服务

`docker-compose.yaml` 里的 `telegram-files-mysql` / `telegram-files-postgres` 两个服务都放在 compose profile 后面，
默认不会启动，指定 profile 才会拉起（数据目录分别是 `./data/db/mysql`、`./data/db/postgres`）：

**MySQL**

```sh
docker compose --profile mysql up -d
```

**PostgreSQL**

```sh
docker compose --profile postgres up -d
```

数据库容器起来后会先跑自带的 healthcheck，`telegram-files` 服务通过 `depends_on` 的 `required: false`
条件等待它就绪，因此不需要手工改 `depends_on`。

---

## ✅ 第 3 步：让应用建好新库的表结构

`DB_*` 变量已生效时，应用启动会自动在新库里创建所需表结构：

```sh
docker compose logs -f telegram-files
```

看到启动成功（API server started）后，新库里已经有一份空表。**到这一步先别急着导数据**，导之前建议停掉容器，
避免写入冲突：

```sh
docker compose stop telegram-files
```

---

## ✅ 第 4 步：导出 SQLite 数据

宿主机需要装 `sqlite3`（容器内没有）。默认库文件是 `./data/data.db`：

```sh
sqlite3 ./data/data.db ".tables"                       # 先确认库文件路径正确
sqlite3 ./data/data.db .dump > sqlite_dump.sql
```

SQLite 的 `.dump` 会带上 `PRAGMA`、`BEGIN TRANSACTION`、`CREATE TABLE` 等语句，直接灌进 MySQL/PostgreSQL 会报错。
建议只保留 `INSERT INTO` 行（表结构交给应用创建）：

```sh
grep -E "^INSERT INTO" sqlite_dump.sql > data_only.sql
```

> 如果新版应用的表结构有变化（字段增删），`INSERT` 列不对时应改用
> `sqlite3 -header -csv ./data/data.db "SELECT * FROM <表>" > <表>.csv` 再按列导入。

---

## ✅ 第 5 步：导入数据

**导入 MySQL**

```sh
docker exec -i telegram-files-mysql mysql -u root -p"$DB_PASSWORD" "$DB_NAME" < data_only.sql
```

**导入 PostgreSQL**

```sh
docker cp data_only.sql telegram-files-postgres:/tmp/data_only.sql
docker exec -it telegram-files-postgres psql -U "$DB_USER" -d "$DB_NAME" -f /tmp/data_only.sql
```

SQLite 的双引号字符串与 MySQL/PostgreSQL 的语法基本兼容；若遇到 `\"` 转义报错，可在导入前统一替换为 `''`。

---

## ✅ 第 6 步：校验并启动

先确认行数对得上：

```sh
# PostgreSQL
docker exec -it telegram-files-postgres psql -U "$DB_USER" -d "$DB_NAME" -c "SELECT COUNT(*) FROM file_record;"
# MySQL
docker exec -it telegram-files-mysql mysql -u root -p"$DB_PASSWORD" "$DB_NAME" -e "SELECT COUNT(*) FROM file_record;"
```

再启动应用：

```sh
docker compose --profile postgres up -d      # 或 --profile mysql
```

打开界面确认文件列表、设置、自动化规则都在。**回滚方式**：把 `.env` 里的 `DB_*` 变量清空，应用会回到
`$APP_ROOT/data.db` 这份 SQLite 库，原数据一直没动过。
