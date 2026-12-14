# Публикация GitHub Pages

Репозиторий: https://github.com/pereplet-bc/bookshelf .
Ожидаемый адрес после успешной публикации: https://pereplet-bc.github.io/bookshelf/ .

- Ветка `main` содержит исходники приложения, миграции и инструкции.
- `.github/workflows/pages.yml` собирает сайт после отправки изменений в `main` и публикует только `dist/` через GitHub Actions.
- В настройках репозитория Pages источником должен быть выбран GitHub Actions.
- В переменных репозитория Actions задайте `VITE_SUPABASE_URL` и `VITE_SUPABASE_PUBLISHABLE_KEY` из локальной настройки новой базы. Это публичные параметры. Секреты бота и service_role не добавляйте.
- Vite, PWA и страница восстановления маршрута используют путь `/bookshelf/`.
- В серверной настройке Supabase `BOOKSHELF_ALLOWED_ORIGINS` должен быть разрешён `https://pereplet-bc.github.io`. Сохраняйте остальные нужные источники.
- Для запрошенной публикации достаточно одной сборки и подтверждения версии на GitHub Pages. Браузер открывайте только по прямому запросу пользователя.
- Настройки и факт публикации проверяйте через GitHub API или командную строку.

Локальная сборка: `npm run build`. Файлы `.env.local`, `credentials/.env.local` и серверные секреты в Git не отправляются.
