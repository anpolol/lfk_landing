# Публикация сайта

Из корня проекта выполните команду для нового сервера `ru_vdsina_new`.

```sh
rsync -av --delete --no-owner --no-group \
  --exclude='.git' \
  --exclude='.DS_Store' \
  --exclude='.claude' \
  --exclude='.palette-memory.md' \
  --exclude='/.well-known/' \
  ./ ru_vdsina_new:/var/www/lfk_landing/
```
