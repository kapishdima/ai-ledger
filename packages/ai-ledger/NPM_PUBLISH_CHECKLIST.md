# NPM Publish Checklist for ai-ledger

## ✅ Что готово:

- [x] package.json - обновлен с правильными полями
- [x] README.md - обновлен с полной документацией  
- [x] LICENSE - MIT лицензия создана
- [x] .npmignore - создан для исключения ненужных файлов
- [x] tsconfig.json - обновлен для генерации .d.ts файлов

## 📋 Что НУЖНО СДЕЛАТЬ перед публикацией:

### 1. Заполнить информацию о себе:

В package.json замените:
- `author` - ваше имя и email
- `repository.url` - URL вашего GitHub репозитория
- `bugs.url` - URL issues на GitHub
- `homepage` - URL homepage

### 2. Создать GitHub репозиторий:

```bash
git init
git add .
git commit -m "Initial release"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/ai-ledger.git
git push -u origin main
```

### 3. Тестировать локально:

```bash
cd /Users/dev_wandry/projects/opensource/ai-ledger/packages/ai-ledger

# Собрать пакет
bun run build

# Проверить dist
ls -la dist/

# Проверить package.json
cat package.json

# Создать тестовый архив
npm pack --dry-run
```

### 4. Опубликовать:

```bash
# Аутентифицироваться
npm login

# Опубликовать публично
npm publish --access public
```

## 🎯 Файлы, которые войдут в пакет:

- dist/index.js (основной код)
- dist/index.d.ts (TypeScript типы)
- README.md (документация)
- drizzle.config.ts (конфигурация)
- package.json (метаданные)
- LICENSE (лицензия)

## 🔍 Проверка финальной версии:

```bash
cd /Users/dev_wandry/projects/opensource/ai-ledger/packages/ai-ledger

# 1. Собрать
bun run build

# 2. Проверить dist
ls -lh dist/

# 3. Создать тестовый архив
npm pack --dry-run

# 4. Просмотреть содержимое
tar -tf ai-ledger-0.1.0.tgz
```
